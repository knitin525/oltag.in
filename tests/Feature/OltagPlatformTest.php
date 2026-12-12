<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\DigitalAsset;
use App\Models\Entitlement;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Setting;
use App\Models\Subscription;
use App\Models\SupportTicket;
use App\Models\Tool;
use App\Models\User;
use App\Services\Payment\LocalTestGateway;
use App\Services\Payment\PaymentService;
use App\Services\SubscriptionService;
use App\Services\TotpService;
use Database\Seeders\OltagCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class OltagPlatformTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(OltagCatalogSeeder::class);
    }

    public function test_public_pages_and_seo_routes_render_successfully(): void
    {
        $this->get('/')->assertOk();
        $this->get('/tools')->assertOk();
        $this->get('/tools/rankpulse-seo-suite')->assertOk();
        $this->get('/pricing')->assertOk();
        $this->get('/assets')->assertOk();
        $this->get('/free-tools')->assertOk();
        $this->get('/how-it-works')->assertOk();
        $this->get('/about')->assertOk();
        $this->get('/faq')->assertOk();
        $this->get('/status')->assertOk();
        $this->get('/blog')->assertOk();
        $this->get('/policies/terms')->assertOk();
        $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml');
        $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /admin');
        $this->get('/index.html')->assertRedirect('/');
        $this->get('/product.html')->assertRedirect('/assets');
    }

    public function test_role_authorization_enforced_for_customer_support_and_admin(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $support = User::where('email', 'support@oltagdigital.in')->firstOrFail();
        $admin = User::where('email', 'admin@oltagdigital.in')->firstOrFail();

        $this->actingAs($customer)->get('/admin')->assertForbidden();
        $this->actingAs($support)->get('/admin')->assertOk();
        $this->actingAs($support)->get('/admin/orders')->assertOk();
        $this->actingAs($support)->get('/admin/settings')->assertForbidden();
        $this->actingAs($admin)->get('/admin/settings')->assertOk();
    }

    public function test_customer_record_ownership_is_enforced(): void
    {
        $customerA = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $customerB = User::factory()->create(['email_verified_at' => now()]);

        $orderA = Order::create([
            'order_number' => 'OLT-OWN-001',
            'user_id' => $customerA->id,
            'subtotal_paise' => 24900,
            'discount_paise' => 0,
            'tax_paise' => 0,
            'total_paise' => 24900,
            'currency' => 'INR',
            'status' => 'paid',
            'payment_gateway' => 'local_test',
        ]);

        $ticketA = SupportTicket::create([
            'ticket_number' => 'OLT-TKT-01',
            'user_id' => $customerA->id,
            'subject' => 'Private billing question',
            'category' => 'billing',
            'status' => 'open',
            'priority' => 'normal',
        ]);

        $asset = DigitalAsset::firstOrFail();
        Entitlement::create([
            'user_id' => $customerA->id,
            'digital_asset_id' => $asset->id,
            'order_id' => $orderA->id,
            'type' => 'digital_asset',
            'status' => 'active',
            'provisioning_status' => 'provisioned',
        ]);

        $signedUrl = URL::temporarySignedRoute('dashboard.assets.download', now()->addMinutes(5), ['asset' => $asset->id]);

        $this->actingAs($customerB)->get("/dashboard/orders/{$orderA->id}")->assertForbidden();
        $this->actingAs($customerB)->get("/dashboard/orders/{$orderA->id}/invoice")->assertForbidden();
        $this->actingAs($customerB)->get("/dashboard/tickets/{$ticketA->id}")->assertForbidden();
        $this->actingAs($customerB)->get($signedUrl)->assertForbidden();

        $this->actingAs($customerA)->get("/dashboard/orders/{$orderA->id}")->assertOk();
        $this->actingAs($customerA)->get($signedUrl)->assertOk();
    }

    public function test_unconfigured_tool_plan_cannot_be_purchased(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $unconfiguredTool = Tool::where('slug', 'adspy-funnel-tracker')->firstOrFail();

        $plan = Plan::create([
            'name' => 'Unconfigured Plan',
            'slug' => 'unconfigured-plan',
            'type' => 'individual',
            'billing_duration_days' => 30,
            'price_paise' => 39900,
            'currency' => 'INR',
            'is_active' => true,
        ]);
        $plan->tools()->sync([$unconfiguredTool->id]);

        $this->actingAs($customer)
            ->post('/checkout/orders', ['item_type' => 'plan', 'item_id' => $plan->id])
            ->assertSessionHasErrors('item_id');
    }

    public function test_server_side_pricing_and_coupon_restrictions(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $plan = Plan::where('slug', 'seo-pro-monthly')->firstOrFail(); // 54900 paise

        $this->actingAs($customer)
            ->postJson('/checkout/preview', [
                'item_type' => 'plan',
                'item_id' => $plan->id,
                'coupon_code' => 'OLTAG10',
            ])
            ->assertOk()
            ->assertJson([
                'subtotal_paise' => 54900,
                'discount_paise' => 5490,
                'total_paise' => 49410,
            ]);

        Coupon::create([
            'code' => 'EXPIRED99',
            'discount_type' => 'percent',
            'discount_value' => 50,
            'min_order_paise' => 0,
            'expires_at' => now()->subDay(),
            'is_active' => true,
        ]);

        $this->actingAs($customer)
            ->postJson('/checkout/preview', [
                'item_type' => 'plan',
                'item_id' => $plan->id,
                'coupon_code' => 'EXPIRED99',
            ])
            ->assertStatus(422);
    }

    public function test_payment_signature_mismatch_amount_mismatch_and_valid_capture(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $plan = Plan::where('slug', 'seo-pro-monthly')->firstOrFail();

        $this->actingAs($customer)
            ->post('/checkout/orders', [
                'item_type' => 'plan',
                'item_id' => $plan->id,
                'coupon_code' => 'OLTAG10',
            ])
            ->assertRedirect();

        $order = Order::latest('id')->firstOrFail();
        $this->assertEquals(49410, $order->total_paise);
        $this->assertEquals('pending', $order->status);

        // 1. Invalid signature must NOT activate
        $this->actingAs($customer)->post("/checkout/orders/{$order->id}/verify", [
            'gateway_order_id' => $order->gateway_order_id,
            'gateway_payment_id' => 'pay_bad',
            'signature' => 'bad_sig',
            'amount_paise' => $order->total_paise,
            'currency' => 'INR',
        ])->assertRedirect();

        $order->refresh();
        $this->assertEquals('pending', $order->status);
        $this->assertEquals(0, Subscription::where('user_id', $customer->id)->count());

        // 2. Amount mismatch must NOT activate
        $gateway = app(LocalTestGateway::class);
        $validSig = $gateway->sign($order->gateway_order_id, 'pay_good_1');

        $this->actingAs($customer)->post("/checkout/orders/{$order->id}/verify", [
            'gateway_order_id' => $order->gateway_order_id,
            'gateway_payment_id' => 'pay_good_1',
            'signature' => $validSig,
            'amount_paise' => 100, // tampered amount
            'currency' => 'INR',
        ])->assertRedirect();

        $order->refresh();
        $this->assertEquals('pending', $order->status);

        // 3. Valid signature & matching amount activates subscription and entitlements
        $this->actingAs($customer)->post("/checkout/orders/{$order->id}/verify", [
            'gateway_order_id' => $order->gateway_order_id,
            'gateway_payment_id' => 'pay_good_1',
            'signature' => $validSig,
            'amount_paise' => $order->total_paise,
            'currency' => 'INR',
        ])->assertRedirect();

        $order->refresh();
        $this->assertEquals('paid', $order->status);
        $this->assertEquals(1, Subscription::where('user_id', $customer->id)->where('status', 'active')->count());
        $this->assertEquals(1, Entitlement::where('user_id', $customer->id)->where('provisioning_status', 'provisioned')->count());

        // Launch tool succeeds
        $tool = Tool::where('slug', 'rankpulse-seo-suite')->firstOrFail();
        $this->actingAs($customer)
            ->post("/dashboard/tools/{$tool->id}/launch")
            ->assertSessionHas('success');
    }

    public function test_webhook_idempotency_invalid_signature_and_out_of_order_events(): void
    {
        Setting::setValue('razorpay_webhook_secret', 'whsec_test_123', true, 'secrets');
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();

        $order = Order::create([
            'order_number' => 'OLT-WH-001',
            'user_id' => $customer->id,
            'subtotal_paise' => 54900,
            'discount_paise' => 0,
            'tax_paise' => 0,
            'total_paise' => 54900,
            'currency' => 'INR',
            'status' => 'pending',
            'payment_gateway' => 'razorpay',
            'gateway_order_id' => 'order_rzp_123',
        ]);

        $plan = Plan::where('slug', 'seo-pro-monthly')->firstOrFail();
        $order->items()->create([
            'item_type' => 'plan',
            'plan_id' => $plan->id,
            'title_snapshot' => $plan->name,
            'duration_days_snapshot' => 30,
            'unit_price_paise' => 54900,
            'quantity' => 1,
            'total_paise' => 54900,
        ]);

        $payload = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_rzp_123',
                        'order_id' => 'order_rzp_123',
                        'amount' => 54900,
                        'currency' => 'INR',
                    ],
                ],
            ],
        ]);

        // Invalid signature -> 401
        $this->postJson('/webhooks/razorpay', json_decode($payload, true), [
            'X-Razorpay-Signature' => 'invalid',
            'X-Razorpay-Event-Id' => 'evt_1',
        ])->assertStatus(401);

        $sig = hash_hmac('sha256', $payload, 'whsec_test_123');

        // Valid webhook -> 200 & activates once
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $sig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_1',
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk();

        $this->assertEquals('paid', $order->fresh()->status);
        $this->assertEquals(1, Subscription::where('order_id', $order->id)->count());

        // Duplicate webhook replay -> 200, no duplicate subscription
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $sig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_1',
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk();

        $this->assertEquals(1, Subscription::where('order_id', $order->id)->count());

        // Out-of-order payment.failed must not downgrade paid order
        $failPayload = json_encode([
            'event' => 'payment.failed',
            'payload' => ['payment' => ['entity' => ['order_id' => 'order_rzp_123']]],
        ]);
        $failSig = hash_hmac('sha256', $failPayload, 'whsec_test_123');
        $this->call('POST', '/webhooks/razorpay', [], [], [], [
            'HTTP_X_RAZORPAY_SIGNATURE' => $failSig,
            'HTTP_X_RAZORPAY_EVENT_ID' => 'evt_2',
            'CONTENT_TYPE' => 'application/json',
        ], $failPayload)->assertOk();

        $this->assertEquals('paid', $order->fresh()->status);
    }

    public function test_renewal_expiry_refund_and_overlapping_entitlement_preservation(): void
    {
        $customer = User::where('email', 'customer@oltagdigital.in')->firstOrFail();
        $seoPlan = Plan::where('slug', 'seo-pro-monthly')->firstOrFail();
        $bundlePlan = Plan::where('slug', 'creator-seo-bundle-monthly')->firstOrFail();
        $seoTool = Tool::where('slug', 'rankpulse-seo-suite')->firstOrFail();

        $subs = app(SubscriptionService::class);

        // Order 1: Individual SEO Plan
        $order1 = Order::create([
            'order_number' => 'OLT-REN-1',
            'user_id' => $customer->id,
            'subtotal_paise' => 54900,
            'discount_paise' => 0,
            'tax_paise' => 0,
            'total_paise' => 54900,
            'currency' => 'INR',
            'status' => 'paid',
            'payment_gateway' => 'local_test',
        ]);
        $order1->items()->create([
            'item_type' => 'plan',
            'plan_id' => $seoPlan->id,
            'title_snapshot' => $seoPlan->name,
            'duration_days_snapshot' => 30,
            'unit_price_paise' => 54900,
            'quantity' => 1,
            'total_paise' => 54900,
        ]);
        $subs->activateFromOrder($order1);

        // Order 2: Bundle Plan (overlapping entitlement for RankPulse SEO Suite)
        $order2 = Order::create([
            'order_number' => 'OLT-REN-2',
            'user_id' => $customer->id,
            'subtotal_paise' => 99900,
            'discount_paise' => 0,
            'tax_paise' => 0,
            'total_paise' => 99900,
            'currency' => 'INR',
            'status' => 'paid',
            'payment_gateway' => 'local_test',
        ]);
        $order2->items()->create([
            'item_type' => 'plan',
            'plan_id' => $bundlePlan->id,
            'title_snapshot' => $bundlePlan->name,
            'duration_days_snapshot' => 30,
            'unit_price_paise' => 99900,
            'quantity' => 1,
            'total_paise' => 99900,
        ]);
        $subs->activateFromOrder($order2);

        // Refund Order 1 -> Order 1 entitlement revoked, but Order 2 bundle entitlement STILL allows launch!
        $subs->refundOrder($order1, 'Customer switched to bundle');
        $this->assertEquals('refunded', $order1->fresh()->status);

        $this->actingAs($customer)
            ->post("/dashboard/tools/{$seoTool->id}/launch")
            ->assertSessionHas('success');

        // Expire Order 2 subscription -> launch now denied
        Subscription::where('order_id', $order2->id)->update(['expires_at' => now()->subMinute()]);
        Entitlement::where('order_id', $order2->id)->update(['expires_at' => now()->subMinute()]);
        $subs->expireDueSubscriptions();

        $this->actingAs($customer)
            ->post("/dashboard/tools/{$seoTool->id}/launch")
            ->assertSessionHas('error');
    }

    public function test_two_factor_challenge_and_secret_settings_isolation(): void
    {
        $admin = User::where('email', 'admin@oltagdigital.in')->firstOrFail();
        $totp = app(TotpService::class);
        $secret = $totp->generateSecret();
        $admin->update([
            'two_factor_secret' => $secret,
            'two_factor_confirmed_at' => now(),
        ]);

        // Accessing admin without 2FA session redirects to challenge
        $this->actingAs($admin)->get('/admin')->assertRedirect('/two-factor-challenge');

        // Verify valid TOTP code
        $code = $totp->getCode($secret);
        $this->actingAs($admin)->post('/two-factor-challenge', ['code' => $code])->assertRedirect('/admin');
        $this->actingAs($admin)->get('/admin')->assertOk();

        // Secret settings never leak in Inertia props
        Setting::setValue('razorpay_key_secret', 'super_secret_rzp_key', true, 'secrets');
        $res = $this->actingAs($admin)->get('/admin/settings');
        $res->assertOk();
        $this->assertStringNotContainsString('super_secret_rzp_key', $res->getContent());
    }
}
