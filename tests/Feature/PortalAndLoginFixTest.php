<?php

namespace Tests\Feature;

use App\Models\Entitlement;
use App\Models\Plan;
use App\Models\Setting;
use App\Models\Subscription;
use App\Models\Tool;
use App\Models\User;
use App\Services\Providers\AmemberPortalAdapter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortalAndLoginFixTest extends TestCase
{
    use RefreshDatabase;

    public function test_registered_user_is_auto_verified_and_can_access_dashboard(): void
    {
        $response = $this->post('/register', [
            'name' => 'Nitin Test',
            'email' => 'nitin.register@example.com',
            'password' => 'Oltag@2026!Secure',
            'password_confirmation' => 'Oltag@2026!Secure',
        ]);

        $response->assertRedirect('https://app.oltagdigital.in/member');

        $user = User::where('email', 'nitin.register@example.com')->firstOrFail();
        $this->assertTrue($user->hasVerifiedEmail());

        $this->get('/dashboard')->assertRedirect('https://app.oltagdigital.in/member');
        $this->get('/dashboard?local=1')->assertOk();
    }

    public function test_unverified_user_logging_in_is_not_blocked_by_verify_email(): void
    {
        $user = User::factory()->unverified()->create([
            'password' => bcrypt('Oltag@2026!Secure'),
        ]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'Oltag@2026!Secure',
        ]);

        $response->assertRedirect('https://app.oltagdigital.in/member');
        $this->assertTrue($user->fresh()->hasVerifiedEmail());

        $this->get('/dashboard')->assertRedirect('https://app.oltagdigital.in/member');
        $this->get('/dashboard?local=1')->assertOk();
    }

    public function test_dashboard_displays_active_subscription_from_app_oltagdigital_portal(): void
    {
        Setting::setValue('app_oltag_url', 'https://app.oltagdigital.in', false, 'portal');
        Setting::setValue('app_oltag_api_key', 'test_amember_api_key_12345', true, 'secrets');

        Http::fake([
            'https://app.oltagdigital.in/api/check-access/by-email*' => Http::response([
                'ok' => true,
                'user_id' => 42,
                'login' => 'nitin42',
                'email' => 'portaluser@example.com',
                'subscriptions' => [
                    '7' => '2027-01-17',
                ],
                'resources' => ['https://app.oltagdigital.in/tools'],
            ], 200),
        ]);

        $user = User::factory()->create(['email' => 'portaluser@example.com']);

        $this->actingAs($user)
            ->get('/dashboard?local=1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard/index')
                ->where('portalIntegration.configured', true)
                ->where('portalIntegration.has_active_subscription', true)
                ->where('portalIntegration.portal_user_id', 42)
                ->where('portalIntegration.portal_login', 'nitin42')
                ->where('portalIntegration.portal_url', 'https://app.oltagdigital.in')
                ->has('portalIntegration.subscriptions', 1)
            );
    }

    public function test_sync_portal_activates_subscription_on_app_oltagdigital(): void
    {
        Setting::setValue('app_oltag_url', 'https://app.oltagdigital.in', false, 'portal');
        Setting::setValue('app_oltag_api_key', 'test_amember_api_key_12345', true, 'secrets');
        Setting::setValue('app_oltag_default_product_id', '9', false, 'portal');

        Http::fake([
            'https://app.oltagdigital.in/api/check-access/by-email*' => Http::response([
                'ok' => false,
                'code' => -1,
                'msg' => 'Failure',
            ], 200),
            'https://app.oltagdigital.in/api/users*' => Http::sequence()
                ->push([], 200)
                ->push(['user_id' => 77], 200),
            'https://app.oltagdigital.in/api/access' => Http::response([
                'access_id' => 501,
            ], 200),
        ]);

        $user = User::factory()->create(['email' => 'syncuser@example.com']);
        $plan = Plan::create([
            'name' => 'Pro Bundle',
            'slug' => 'pro-bundle',
            'type' => 'bundle',
            'billing_duration_days' => 30,
            'price_paise' => 49900,
            'currency' => 'INR',
            'is_published' => true,
        ]);

        Subscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'status' => 'active',
            'starts_at' => now(),
            'expires_at' => now()->addDays(30),
        ]);

        $this->actingAs($user)
            ->post('/dashboard/portal/sync')
            ->assertRedirect()
            ->assertSessionHas('success');

        Http::assertSent(fn ($request) => str_contains($request->url(), '/api/access')
            && $request['user_id'] == 77
            && $request['product_id'] == 9
        );
    }

    public function test_amember_portal_adapter_provisions_and_launches(): void
    {
        Setting::setValue('app_oltag_url', 'https://app.oltagdigital.in', false, 'portal');
        Setting::setValue('app_oltag_api_key', 'test_amember_api_key_12345', true, 'secrets');
        Setting::setValue('app_oltag_default_product_id', '5', false, 'portal');

        Http::fake([
            'https://app.oltagdigital.in/api/check-access/by-email*' => Http::response([
                'ok' => true,
                'user_id' => 88,
                'login' => 'adapter88',
                'subscriptions' => ['5' => '2027-01-17'],
                'resources' => [],
            ], 200),
            'https://app.oltagdigital.in/api/access' => Http::response(['access_id' => 900], 200),
        ]);

        $user = User::factory()->create(['email' => 'adapter@example.com']);
        $tool = new Tool([
            'name' => 'Semrush Portal',
            'slug' => 'semrush-portal',
            'provider_key' => 'app_oltagdigital',
            'availability_status' => 'available',
        ]);
        $entitlement = new Entitlement([
            'starts_at' => now(),
            'expires_at' => now()->addDays(30),
        ]);

        $adapter = app(AmemberPortalAdapter::class);
        $prov = $adapter->provision($user, $tool, $entitlement);
        $this->assertEquals('provisioned', $prov['status']);

        $launch = $adapter->launch($user, $tool, $entitlement);
        $this->assertTrue($launch['ok']);
        $this->assertEquals('https://app.oltagdigital.in/member', $launch['launch_url']);
    }

    public function test_login_uses_signed_sso_url_when_secret_is_configured(): void
    {
        Setting::setValue('app_oltag_url', 'https://app.oltagdigital.in/member', false, 'portal');
        Setting::setValue('app_oltag_sso_secret', 'super_shared_sso_secret_123456', true, 'secrets');

        $user = User::factory()->create([
            'name' => 'Nitin Kumar',
            'email' => 'sso.user@example.com',
            'password' => bcrypt('Oltag@2026!Secure'),
        ]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'Oltag@2026!Secure',
        ]);

        $response->assertRedirect();
        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://app.oltagdigital.in/oltag-sso.php?', $location);
        $this->assertStringContainsString('redirect=%2Fmember', $location);
        $this->assertStringContainsString('sig=', $location);
    }

    public function test_suspended_user_cannot_login(): void
    {
        $user = User::factory()->create([
            'status' => User::STATUS_SUSPENDED,
            'password' => bcrypt('Oltag@2026!Secure'),
        ]);

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'Oltag@2026!Secure',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_customer_login_ignores_stale_admin_intended_url(): void
    {
        $user = User::factory()->create([
            'role' => User::ROLE_CUSTOMER,
            'password' => bcrypt('Oltag@2026!Secure'),
        ]);

        $response = $this->withSession(['url.intended' => url('/admin/settings')])
            ->post('/login', [
                'email' => $user->email,
                'password' => 'Oltag@2026!Secure',
            ]);

        $response->assertRedirect('https://app.oltagdigital.in/member');
    }

    public function test_support_login_ignores_admin_only_intended_url(): void
    {
        $user = User::factory()->create([
            'role' => User::ROLE_SUPPORT,
            'password' => bcrypt('Oltag@2026!Secure'),
        ]);

        $response = $this->withSession(['url.intended' => url('/admin/settings')])
            ->post('/login', [
                'email' => $user->email,
                'password' => 'Oltag@2026!Secure',
            ]);

        $response->assertRedirect(route('admin.index', absolute: false));
    }

    public function test_customer_visiting_dashboard_redirects_to_signed_sso_when_configured(): void
    {
        Setting::setValue('app_oltag_url', 'https://app.oltagdigital.in', false, 'portal');
        Setting::setValue('app_oltag_sso_secret', 'super_shared_sso_secret_123456', true, 'secrets');

        $user = User::factory()->create([
            'role' => User::ROLE_CUSTOMER,
            'email' => 'dash.sso@example.com',
        ]);

        $response = $this->actingAs($user)->get('/dashboard');
        $response->assertRedirect();
        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://app.oltagdigital.in/oltag-sso.php?', $location);
        $this->assertStringContainsString('redirect=%2Fmember', $location);
        $this->assertStringContainsString('sig=', $location);
    }

    public function test_staff_visiting_dashboard_stays_on_local_overview(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->actingAs($admin)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('dashboard/index'));
    }

    public function test_customer_visiting_dashboard_stays_local_when_redirect_setting_disabled(): void
    {
        Setting::setValue('app_oltag_redirect_on_login', '0', false, 'portal');
        $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

        $this->actingAs($customer)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('dashboard/index'));
    }
}
