<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Setting;
use App\Models\Subscription;
use App\Models\Tool;
use App\Models\User;
use App\Services\Payment\LocalTestGateway;
use Database\Seeders\OltagCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SignupPaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(OltagCatalogSeeder::class);
    }

    public function test_signup_redirects_to_payment_and_activates_user_login_after_verification(): void
    {
        $plan = Plan::published()->firstOrFail();

        $response = $this->post('/signup', [
            'plan_id' => $plan->id,
            'currency' => 'USD',
            'first_name' => 'Aarav',
            'last_name' => 'Sharma',
            'email' => 'aarav@example.com',
            'password' => 'Oltag@2026!Secure',
            'password_confirmation' => 'Oltag@2026!Secure',
            'human_verified' => true,
            'payment_method' => 'stripe',
        ]);

        $user = User::where('email', 'aarav@example.com')->firstOrFail();
        $order = Order::where('user_id', $user->id)->firstOrFail();

        $response->assertRedirect(route('checkout.payment', $order));
        $this->assertEquals('pending', $order->status);
        $this->assertEquals('stripe', $order->billing_snapshot['selected_payment_channel']);
        $this->assertEquals('USD', $order->billing_snapshot['selected_currency']);
        $this->assertAuthenticatedAs($user);

        // Payment page renders
        $this->get(route('checkout.payment', $order))->assertOk();

        // Verify payment with valid signature
        $gateway = app(LocalTestGateway::class);
        $sig = $gateway->sign($order->gateway_order_id, 'pay_signup_1');

        $verifyResponse = $this->post(route('checkout.verify', $order), [
            'gateway_order_id' => $order->gateway_order_id,
            'gateway_payment_id' => 'pay_signup_1',
            'signature' => $sig,
            'amount_paise' => $order->total_paise,
            'currency' => $order->currency,
        ]);

        $verifyResponse->assertRedirect(route('dashboard.orders.show', $order));
        $order->refresh();
        $this->assertEquals('paid', $order->status);
        $this->assertEquals(1, Subscription::where('user_id', $user->id)->where('status', 'active')->count());

        // User can log out and log back in to access dashboard
        $this->post('/logout');
        $this->assertGuest();

        $this->post('/login', [
            'email' => 'aarav@example.com',
            'password' => 'Oltag@2026!Secure',
        ])->assertRedirect();

        $this->assertAuthenticatedAs($user);
        $this->get('/dashboard/tools')->assertOk();
    }

    public function test_24_hour_expiry_reminder_sends_sms_and_whatsapp_once(): void
    {
        Http::fake([
            'https://sms.example.test/*' => Http::response(['ok' => true], 200),
            'https://wa.example.test/*' => Http::response(['ok' => true], 200),
        ]);

        Setting::setValue('sms_webhook_url', 'https://sms.example.test/send', false, 'messaging');
        Setting::setValue('whatsapp_webhook_url', 'https://wa.example.test/send', false, 'messaging');

        $plan = Plan::published()->firstOrFail();
        $user = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $user->update([
            'phone' => '+919876543210',
            'notification_preferences' => [
                'expiry_reminders' => true,
                'sms_reminders' => true,
                'whatsapp_reminders' => true,
                'announcements' => true,
            ],
        ]);

        $order = Order::create([
            'order_number' => 'OLT-REM-001',
            'user_id' => $user->id,
            'subtotal_paise' => $plan->price_paise,
            'discount_paise' => 0,
            'tax_paise' => 0,
            'total_paise' => $plan->price_paise,
            'currency' => 'INR',
            'status' => 'paid',
            'payment_gateway' => 'local_test',
            'paid_at' => now(),
        ]);

        $dueSub = Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'order_id' => $order->id,
            'status' => 'active',
            'starts_at' => now()->subDays(29),
            'expires_at' => now()->addHours(12),
        ]);

        $laterSub = Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'order_id' => $order->id,
            'status' => 'active',
            'starts_at' => now()->subDays(20),
            'expires_at' => now()->addHours(48),
        ]);

        $this->artisan('oltag:send-expiry-reminders')
            ->expectsOutputToContain('Sent 24h expiry reminders for 1 subscriptions.')
            ->assertExitCode(0);

        Http::assertSentCount(2);
        $dueSub->refresh();
        $laterSub->refresh();

        $this->assertNotNull($dueSub->expiry_reminded_at);
        $this->assertNull($laterSub->expiry_reminded_at);
        $this->assertEquals(
            1,
            AuditLog::where('action', 'subscription.expiry_reminder_sent')
                ->where('target_id', $dueSub->id)
                ->count()
        );

        // Second run must not duplicate reminder
        $this->artisan('oltag:send-expiry-reminders')
            ->expectsOutputToContain('Sent 24h expiry reminders for 0 subscriptions.')
            ->assertExitCode(0);

        Http::assertSentCount(2);
    }

    public function test_only_admin_can_add_and_remove_tools(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $admin = User::where('email', 'admin@oltagdigital.in')->firstOrFail();
        $category = Category::firstOrFail();

        // Customer cannot access admin tools routes
        $this->actingAs($customer)->get('/admin/tools')->assertForbidden();
        $this->actingAs($customer)->post('/admin/tools', [
            'category_id' => $category->id,
            'name' => 'Blocked Tool',
            'short_description' => 'Should not be created',
            'availability_status' => 'available',
            'provider_key' => 'local_demo',
            'access_method' => 'api_seat',
        ])->assertForbidden();

        // Admin can add and remove a tool (with 2FA verified in session)
        $this->actingAs($admin)
            ->withSession(['two_factor_passed_at' => now()->timestamp])
            ->post('/admin/tools', [
                'category_id' => $category->id,
                'name' => 'Admin Added Tool',
                'short_description' => 'Added from admin dashboard',
                'availability_status' => 'available',
                'provider_key' => 'local_demo',
                'access_method' => 'api_seat',
            ])
            ->assertRedirect();

        $tool = Tool::where('name', 'Admin Added Tool')->firstOrFail();

        $this->actingAs($admin)
            ->withSession(['two_factor_passed_at' => now()->timestamp])
            ->delete("/admin/tools/{$tool->id}")
            ->assertRedirect();

        $this->assertNull(Tool::find($tool->id));
    }
}
