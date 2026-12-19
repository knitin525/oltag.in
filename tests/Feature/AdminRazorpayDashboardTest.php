<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminRazorpayDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_razorpay_dashboard_with_live_payments_and_no_leaked_secret(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        Setting::setValue('razorpay_enabled', '1', false, 'payments');
        Setting::setValue('razorpay_key_id', 'rzp_live_1234567890abcd', false, 'payments');
        Setting::setValue('razorpay_key_secret', 'super_secret_should_never_leak', true, 'secrets');
        Setting::setValue('razorpay_webhook_secret', 'whsec_never_leak', true, 'secrets');

        Http::fake([
            'https://api.razorpay.com/v1/payments*' => Http::response([
                'items' => [
                    [
                        'id' => 'pay_test001',
                        'order_id' => 'order_test001',
                        'amount' => 49900,
                        'currency' => 'INR',
                        'status' => 'captured',
                        'method' => 'upi',
                        'email' => 'buyer@example.com',
                        'contact' => '+919876543210',
                        'fee' => 998,
                        'tax' => 180,
                        'created_at' => 1765950000,
                    ],
                ],
            ], 200),
            'https://api.razorpay.com/v1/settlements*' => Http::response([
                'items' => [
                    [
                        'id' => 'setl_test001',
                        'amount' => 48722,
                        'fees' => 998,
                        'tax' => 180,
                        'status' => 'processed',
                        'utr' => 'UTR123456789',
                        'created_at' => 1765960000,
                    ],
                ],
            ], 200),
        ]);

        $response = $this->actingAs($admin)->get('/admin/razorpay');

        $response->assertOk()
            ->assertDontSee('super_secret_should_never_leak')
            ->assertDontSee('whsec_never_leak')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/razorpay')
                ->where('razorpayStatus.mode', 'live')
                ->where('razorpayStatus.configured', true)
                ->where('razorpayStatus.webhook_configured', true)
                ->where('razorpayStatus.dashboard_url', 'https://dashboard.razorpay.com/app/dashboard')
                ->where('razorpayStatus.key_id_masked', 'rzp_live_••••abcd')
                ->where('paymentsFeed.connected', true)
                ->has('paymentsFeed.items', 1)
                ->where('paymentsFeed.items.0.id', 'pay_test001')
                ->where('settlementsFeed.connected', true)
                ->has('settlementsFeed.items', 1)
            );
    }

    public function test_admin_overview_includes_razorpay_status_without_secrets(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Setting::setValue('razorpay_enabled', '1', false, 'payments');
        Setting::setValue('razorpay_key_id', 'rzp_test_abcdef123456', false, 'payments');
        Setting::setValue('razorpay_key_secret', 'secret_key_xyz', true, 'secrets');

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertDontSee('secret_key_xyz')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/index')
                ->where('razorpayStatus.mode', 'test')
                ->where('razorpayStatus.dashboard_url', 'https://dashboard.razorpay.com/app/dashboard')
            );
    }

    public function test_customer_and_support_cannot_access_razorpay_console(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $support = User::factory()->create(['role' => 'support']);

        $this->actingAs($customer)->get('/admin/razorpay')->assertForbidden();
        $this->actingAs($customer)->post('/admin/razorpay/refresh')->assertForbidden();
        $this->actingAs($support)->get('/admin/razorpay')->assertForbidden();
        $this->actingAs($support)->post('/admin/razorpay/refresh')->assertForbidden();
    }

    public function test_razorpay_console_handles_unconfigured_and_api_errors_gracefully(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get('/admin/razorpay')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/razorpay')
                ->where('razorpayStatus.keys_present', false)
                ->where('razorpayStatus.mode', 'unconfigured')
                ->where('paymentsFeed.connected', false)
            );

        Setting::setValue('razorpay_enabled', '1', false, 'payments');
        Setting::setValue('razorpay_key_id', 'rzp_test_failcase1234', false, 'payments');
        Setting::setValue('razorpay_key_secret', 'bad_secret', true, 'secrets');

        Http::fake([
            'https://api.razorpay.com/*' => Http::response([
                'error' => ['description' => 'Authentication failed'],
            ], 401),
        ]);

        $this->actingAs($admin)
            ->post('/admin/razorpay/refresh')
            ->assertRedirect()
            ->assertSessionHas('error', 'Authentication failed');
    }
}
