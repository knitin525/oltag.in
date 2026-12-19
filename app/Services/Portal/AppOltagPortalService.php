<?php

namespace App\Services\Portal;

use App\Models\Setting;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AppOltagPortalService
{
    public function baseUrl(): string
    {
        $url = Setting::getValue('app_oltag_url')
            ?: config('services.app_oltagdigital.url', 'https://app.oltagdigital.in');

        $url = rtrim(trim((string) $url), '/');

        // Normalize if an admin accidentally pasted the /member URL into base URL settings
        if (str_ends_with(strtolower($url), '/member')) {
            $url = substr($url, 0, -strlen('/member'));
        }

        return $url !== '' ? rtrim($url, '/') : 'https://app.oltagdigital.in';
    }

    public function memberUrl(): string
    {
        return $this->baseUrl() . '/member';
    }

    public function apiKey(): ?string
    {
        $key = Setting::getValue('app_oltag_api_key')
            ?: config('services.app_oltagdigital.api_key');

        return is_string($key) && trim($key) !== '' ? trim($key) : null;
    }

    public function ssoSecret(): ?string
    {
        $secret = Setting::getValue('app_oltag_sso_secret')
            ?: config('services.app_oltagdigital.sso_secret');

        return is_string($secret) && trim($secret) !== '' ? trim($secret) : null;
    }

    public function redirectOnLogin(): bool
    {
        $default = config('services.app_oltagdigital.redirect_on_login', true) ? '1' : '0';

        return Setting::getValue('app_oltag_redirect_on_login', $default) === '1';
    }

    public function defaultProductId(): ?int
    {
        $raw = Setting::getValue('app_oltag_default_product_id')
            ?: config('services.app_oltagdigital.default_product_id');

        $id = (int) $raw;

        return $id > 0 ? $id : null;
    }

    public function isConfigured(): bool
    {
        return $this->baseUrl() !== '' && ! empty($this->apiKey());
    }

    public function isSsoConfigured(): bool
    {
        return $this->baseUrl() !== '' && ! empty($this->ssoSecret());
    }

    /**
     * Build a signed HMAC-SHA256 SSO URL for app.oltagdigital.in/oltag-sso.php.
     */
    public function buildSsoUrl(User $user, string $redirectPath = '/member'): string
    {
        $secret = $this->ssoSecret();
        $safeRedirect = $this->sanitizeRedirectPath($redirectPath);

        if (! $secret) {
            return $this->baseUrl() . $safeRedirect;
        }

        $email = strtolower(trim($user->email));
        $name = trim((string) $user->name);
        $ts = time();
        $nonce = bin2hex(random_bytes(8));
        $payload = "{$email}|{$ts}|{$nonce}|{$safeRedirect}";
        $sig = hash_hmac('sha256', $payload, $secret);

        return $this->baseUrl() . '/oltag-sso.php?' . http_build_query([
            'email' => $email,
            'name' => $name,
            'ts' => $ts,
            'nonce' => $nonce,
            'redirect' => $safeRedirect,
            'sig' => $sig,
        ]);
    }

    /**
     * Destination URL after customer login (signed SSO when configured, else /member directly).
     */
    public function loginDestinationUrl(User $user): string
    {
        if ($this->isSsoConfigured()) {
            return $this->buildSsoUrl($user, '/member');
        }

        return $this->memberUrl();
    }

    private function sanitizeRedirectPath(string $path): string
    {
        $path = trim(str_replace(["\r", "\n"], '', $path));
        if ($path === '' || ! str_starts_with($path, '/') || str_starts_with($path, '//')) {
            return '/member';
        }

        return $path;
    }

    /**
     * Check active subscriptions & resources for a user email on app.oltagdigital.in.
     *
     * @return array{
     *   configured: bool,
     *   connected: bool,
     *   sso_configured: bool,
     *   redirect_on_login: bool,
     *   portal_url: string,
     *   member_url: string,
     *   has_active_subscription: bool,
     *   portal_user_id: int|null,
     *   portal_login: string|null,
     *   subscriptions: array<int, array{product_id: int|string, expires_at: string}>,
     *   resources: array<int, string>,
     *   error: string|null
     * }
     */
    public function checkAccessByEmail(string $email, bool $fresh = false): array
    {
        $portalUrl = $this->baseUrl();
        $memberUrl = $this->memberUrl();
        $ssoConfigured = $this->isSsoConfigured();
        $redirectOnLogin = $this->redirectOnLogin();

        if (! $this->isConfigured()) {
            return [
                'configured' => false,
                'connected' => false,
                'sso_configured' => $ssoConfigured,
                'redirect_on_login' => $redirectOnLogin,
                'portal_url' => $portalUrl,
                'member_url' => $memberUrl,
                'has_active_subscription' => false,
                'portal_user_id' => null,
                'portal_login' => null,
                'subscriptions' => [],
                'resources' => [],
                'error' => null,
            ];
        }

        $cacheKey = 'portal_access_' . md5(strtolower(trim($email)));
        if ($fresh) {
            Cache::forget($cacheKey);
        }

        return Cache::remember($cacheKey, now()->addSeconds(60), function () use ($email, $portalUrl, $memberUrl, $ssoConfigured, $redirectOnLogin) {
            try {
                $response = Http::timeout(6)
                    ->acceptJson()
                    ->withHeaders(['X-API-Key' => $this->apiKey()])
                    ->get($portalUrl . '/api/check-access/by-email', [
                        'email' => strtolower(trim($email)),
                    ]);

                if (! $response->successful()) {
                    $status = $response->status();
                    $error = $status === 404
                        ? 'aMember REST API returned HTTP 404. Enable the REST API module in app.oltagdigital.in Admin → Setup → Plugins.'
                        : 'Portal API returned HTTP ' . $status;

                    return [
                        'configured' => true,
                        'connected' => false,
                        'sso_configured' => $ssoConfigured,
                        'redirect_on_login' => $redirectOnLogin,
                        'portal_url' => $portalUrl,
                        'member_url' => $memberUrl,
                        'has_active_subscription' => false,
                        'portal_user_id' => null,
                        'portal_login' => null,
                        'subscriptions' => [],
                        'resources' => [],
                        'error' => $error,
                    ];
                }

                $payload = $response->json() ?? [];
                if (empty($payload['ok'])) {
                    return [
                        'configured' => true,
                        'connected' => true,
                        'sso_configured' => $ssoConfigured,
                        'redirect_on_login' => $redirectOnLogin,
                        'portal_url' => $portalUrl,
                        'member_url' => $memberUrl,
                        'has_active_subscription' => false,
                        'portal_user_id' => null,
                        'portal_login' => null,
                        'subscriptions' => [],
                        'resources' => [],
                        'error' => $payload['msg'] ?? null,
                    ];
                }

                $rawSubs = is_array($payload['subscriptions'] ?? null) ? $payload['subscriptions'] : [];
                $subscriptions = [];
                foreach ($rawSubs as $productId => $expiresAt) {
                    $subscriptions[] = [
                        'product_id' => $productId,
                        'expires_at' => (string) $expiresAt,
                    ];
                }

                return [
                    'configured' => true,
                    'connected' => true,
                    'sso_configured' => $ssoConfigured,
                    'redirect_on_login' => $redirectOnLogin,
                    'portal_url' => $portalUrl,
                    'member_url' => $memberUrl,
                    'has_active_subscription' => count($subscriptions) > 0,
                    'portal_user_id' => isset($payload['user_id']) ? (int) $payload['user_id'] : null,
                    'portal_login' => $payload['login'] ?? null,
                    'subscriptions' => $subscriptions,
                    'resources' => is_array($payload['resources'] ?? null) ? array_values($payload['resources']) : [],
                    'error' => null,
                ];
            } catch (\Throwable $e) {
                return [
                    'configured' => true,
                    'connected' => false,
                    'sso_configured' => $ssoConfigured,
                    'redirect_on_login' => $redirectOnLogin,
                    'portal_url' => $portalUrl,
                    'member_url' => $memberUrl,
                    'has_active_subscription' => false,
                    'portal_user_id' => null,
                    'portal_login' => null,
                    'subscriptions' => [],
                    'resources' => [],
                    'error' => 'Unable to reach portal API: ' . $e->getMessage(),
                ];
            }
        });
    }

    /**
     * Find an existing user on app.oltagdigital.in by email, or create one.
     */
    public function findOrCreateUser(User $user): ?int
    {
        if (! $this->isConfigured()) {
            return null;
        }

        $access = $this->checkAccessByEmail($user->email, true);
        if (! empty($access['portal_user_id'])) {
            return (int) $access['portal_user_id'];
        }

        $portalUrl = $this->baseUrl();
        $email = strtolower(trim($user->email));

        try {
            $lookup = Http::timeout(6)
                ->acceptJson()
                ->withHeaders(['X-API-Key' => $this->apiKey()])
                ->get($portalUrl . '/api/users', [
                    '_filter' => ['email' => $email],
                ]);

            if ($lookup->successful()) {
                $rows = $lookup->json();
                if (is_array($rows)) {
                    foreach ($rows as $row) {
                        if (is_array($row) && ! empty($row['user_id'])) {
                            return (int) $row['user_id'];
                        }
                    }
                }
            }

            $parts = preg_split('/\s+/', trim($user->name), 2) ?: [];
            $firstName = $parts[0] ?? 'Oltag';
            $lastName = $parts[1] ?? 'Member';
            $loginBase = Str::slug(Str::before($email, '@'), '_');
            $login = ($loginBase !== '' ? $loginBase : 'oltag_user') . '_' . $user->id;

            $create = Http::timeout(8)
                ->asForm()
                ->acceptJson()
                ->withHeaders(['X-API-Key' => $this->apiKey()])
                ->post($portalUrl . '/api/users', [
                    'login' => $login,
                    'email' => $email,
                    'name_f' => $firstName,
                    'name_l' => $lastName,
                    'pass' => Str::random(24),
                ]);

            if ($create->successful()) {
                $created = $create->json();
                if (is_array($created)) {
                    if (! empty($created['user_id'])) {
                        return (int) $created['user_id'];
                    }
                    if (! empty($created[0]['user_id'])) {
                        return (int) $created[0]['user_id'];
                    }
                }
            }
        } catch (\Throwable) {
            return null;
        }

        return null;
    }

    /**
     * Grant or extend an active subscription in app.oltagdigital.in via /api/access.
     *
     * @return array{ok: bool, portal_user_id?: int, product_id?: int, message: string}
     */
    public function activateSubscription(
        User $user,
        int $productId,
        ?CarbonInterface $startsAt = null,
        ?CarbonInterface $expiresAt = null
    ): array {
        if (! $this->isConfigured()) {
            return [
                'ok' => false,
                'message' => 'app.oltagdigital.in API key is not configured.',
            ];
        }

        $portalUserId = $this->findOrCreateUser($user);
        if (! $portalUserId) {
            return [
                'ok' => false,
                'message' => 'Failed to locate or create user on app.oltagdigital.in. Check that the aMember REST API module is enabled and the API key has users permissions.',
            ];
        }

        $beginDate = ($startsAt ?? now())->format('Y-m-d');
        $expireDate = ($expiresAt ?? now()->addDays(30))->format('Y-m-d');

        try {
            $response = Http::timeout(8)
                ->asForm()
                ->acceptJson()
                ->withHeaders(['X-API-Key' => $this->apiKey()])
                ->post($this->baseUrl() . '/api/access', [
                    'user_id' => $portalUserId,
                    'product_id' => $productId,
                    'begin_date' => $beginDate,
                    'expire_date' => $expireDate,
                ]);
        } catch (\Throwable $e) {
            return [
                'ok' => false,
                'message' => 'Unable to reach app.oltagdigital.in API: ' . $e->getMessage(),
            ];
        }

        if (! $response->successful()) {
            return [
                'ok' => false,
                'message' => 'Failed to activate portal subscription (HTTP ' . $response->status() . ').',
            ];
        }

        Cache::forget('portal_access_' . md5(strtolower(trim($user->email))));

        return [
            'ok' => true,
            'portal_user_id' => $portalUserId,
            'product_id' => $productId,
            'message' => "Activated subscription on app.oltagdigital.in (User #{$portalUserId}, Product #{$productId}).",
        ];
    }
}
