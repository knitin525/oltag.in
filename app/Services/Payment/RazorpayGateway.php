<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class RazorpayGateway implements PaymentGatewayInterface
{
    public function key(): string
    {
        return 'razorpay';
    }

    public function isConfigured(): bool
    {
        return ! empty($this->keyId()) && ! empty($this->keySecret())
            && Setting::getValue('razorpay_enabled', '0') === '1';
    }

    public function keyId(): string
    {
        return (string) (Setting::getValue('razorpay_key_id') ?: config('services.razorpay.key_id', ''));
    }

    private function keySecret(): string
    {
        return (string) (Setting::getValue('razorpay_key_secret') ?: config('services.razorpay.key_secret', ''));
    }

    private function webhookSecret(): string
    {
        return (string) (Setting::getValue('razorpay_webhook_secret') ?: config('services.razorpay.webhook_secret', ''));
    }

    public function createOrder(Order $order): array
    {
        $response = Http::withBasicAuth($this->keyId(), $this->keySecret())
            ->timeout(15)
            ->post('https://api.razorpay.com/v1/orders', [
                'amount' => $order->total_paise,
                'currency' => $order->currency,
                'receipt' => $order->order_number,
                'notes' => [
                    'order_id' => (string) $order->id,
                    'user_id' => (string) $order->user_id,
                ],
            ]);

        if (! $response->successful()) {
            throw new \RuntimeException('Failed to create Razorpay order: ' . $response->body());
        }

        $data = $response->json();

        return [
            'gateway_order_id' => $data['id'],
            'checkout_payload' => [
                'key' => $this->keyId(),
                'amount' => $order->total_paise,
                'currency' => $order->currency,
                'name' => 'Oltag Digital',
                'description' => 'Order ' . $order->order_number,
                'order_id' => $data['id'],
            ],
        ];
    }

    public function verifyCheckoutSignature(string $gatewayOrderId, string $gatewayPaymentId, string $signature): bool
    {
        $secret = $this->keySecret();
        if ($secret === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $gatewayOrderId . '|' . $gatewayPaymentId, $secret);
        return hash_equals($expected, $signature);
    }

    public function verifyWebhookSignature(string $rawBody, string $signature): bool
    {
        $secret = $this->webhookSecret();
        if ($secret === '' || $signature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $rawBody, $secret);
        return hash_equals($expected, $signature);
    }

    public function fetchOrderStatus(string $gatewayOrderId): array
    {
        $response = Http::withBasicAuth($this->keyId(), $this->keySecret())
            ->timeout(15)
            ->get("https://api.razorpay.com/v1/orders/{$gatewayOrderId}");

        if (! $response->successful()) {
            throw new \RuntimeException('Unable to fetch Razorpay order status.');
        }

        $data = $response->json();
        $status = ($data['status'] ?? '') === 'paid' ? 'captured' : 'pending';

        return [
            'status' => $status,
            'amount_paise' => (int) ($data['amount'] ?? 0),
            'currency' => (string) ($data['currency'] ?? 'INR'),
            'gateway_payment_id' => null,
        ];
    }

    public function mode(): string
    {
        $keyId = $this->keyId();
        if (str_starts_with($keyId, 'rzp_live_')) {
            return 'live';
        }
        if (str_starts_with($keyId, 'rzp_test_')) {
            return 'test';
        }

        return 'unconfigured';
    }

    public function maskedKeyId(): string
    {
        $keyId = $this->keyId();
        if ($keyId === '') {
            return '';
        }
        if (strlen($keyId) <= 12) {
            return substr($keyId, 0, 4) . '••••';
        }

        return substr($keyId, 0, 9) . '••••' . substr($keyId, -4);
    }

    /**
     * @return array<string, string>
     */
    public function dashboardLinks(): array
    {
        return [
            'dashboard' => 'https://dashboard.razorpay.com/app/dashboard',
            'payments' => 'https://dashboard.razorpay.com/app/payments',
            'orders' => 'https://dashboard.razorpay.com/app/orders',
            'settlements' => 'https://dashboard.razorpay.com/app/settlements',
            'refunds' => 'https://dashboard.razorpay.com/app/refunds',
            'webhooks' => 'https://dashboard.razorpay.com/app/webhooks',
            'api_keys' => 'https://dashboard.razorpay.com/app/keys',
        ];
    }

    /**
     * Non-secret status metadata safe to pass to admin frontend props.
     *
     * @return array{
     *   enabled: bool,
     *   configured: bool,
     *   keys_present: bool,
     *   key_id_masked: string,
     *   webhook_configured: bool,
     *   mode: string,
     *   dashboard_url: string,
     *   links: array<string, string>
     * }
     */
    public function dashboardStatus(): array
    {
        $keysPresent = ! empty($this->keyId()) && ! empty($this->keySecret());
        $enabled = Setting::getValue('razorpay_enabled', '0') === '1';

        return [
            'enabled' => $enabled,
            'configured' => $keysPresent && $enabled,
            'keys_present' => $keysPresent,
            'key_id_masked' => $this->maskedKeyId(),
            'webhook_configured' => ! empty($this->webhookSecret()),
            'mode' => $this->mode(),
            'dashboard_url' => 'https://dashboard.razorpay.com/app/dashboard',
            'links' => $this->dashboardLinks(),
        ];
    }

    public function clearDashboardCache(): void
    {
        Cache::forget('razorpay_admin_payments_15');
        Cache::forget('razorpay_admin_payments_10');
        Cache::forget('razorpay_admin_settlements_5');
    }

    /**
     * Fetch recent payments directly from Razorpay REST API (server-side only).
     *
     * @return array{
     *   connected: bool,
     *   items: array<int, array<string, mixed>>,
     *   error: string|null,
     *   fetched_at: string|null
     * }
     */
    public function fetchRecentPayments(int $count = 15, bool $fresh = false): array
    {
        if (empty($this->keyId()) || empty($this->keySecret())) {
            return [
                'connected' => false,
                'items' => [],
                'error' => null,
                'fetched_at' => null,
            ];
        }

        $safeCount = max(1, min(50, $count));
        $cacheKey = "razorpay_admin_payments_{$safeCount}";
        if ($fresh) {
            Cache::forget($cacheKey);
        }

        return Cache::remember($cacheKey, now()->addSeconds(60), function () use ($safeCount) {
            try {
                $response = Http::withBasicAuth($this->keyId(), $this->keySecret())
                    ->timeout(6)
                    ->acceptJson()
                    ->get('https://api.razorpay.com/v1/payments', ['count' => $safeCount]);

                if (! $response->successful()) {
                    $apiMsg = data_get($response->json(), 'error.description');

                    return [
                        'connected' => false,
                        'items' => [],
                        'error' => $apiMsg ?: 'Razorpay API returned HTTP ' . $response->status(),
                        'fetched_at' => now()->toIso8601String(),
                    ];
                }

                $rawItems = $response->json('items');
                $items = [];
                if (is_array($rawItems)) {
                    foreach ($rawItems as $p) {
                        if (! is_array($p)) {
                            continue;
                        }
                        $items[] = [
                            'id' => (string) ($p['id'] ?? ''),
                            'order_id' => isset($p['order_id']) ? (string) $p['order_id'] : null,
                            'amount' => (int) ($p['amount'] ?? 0),
                            'currency' => (string) ($p['currency'] ?? 'INR'),
                            'status' => (string) ($p['status'] ?? 'unknown'),
                            'method' => (string) ($p['method'] ?? '—'),
                            'email' => isset($p['email']) ? (string) $p['email'] : null,
                            'contact' => isset($p['contact']) ? (string) $p['contact'] : null,
                            'fee' => (int) ($p['fee'] ?? 0),
                            'tax' => (int) ($p['tax'] ?? 0),
                            'description' => isset($p['description']) ? (string) $p['description'] : null,
                            'error_description' => isset($p['error_description']) ? (string) $p['error_description'] : null,
                            'created_at' => isset($p['created_at'])
                                ? date(DATE_ATOM, (int) $p['created_at'])
                                : null,
                        ];
                    }
                }

                return [
                    'connected' => true,
                    'items' => $items,
                    'error' => null,
                    'fetched_at' => now()->toIso8601String(),
                ];
            } catch (\Throwable $e) {
                return [
                    'connected' => false,
                    'items' => [],
                    'error' => 'Unable to reach Razorpay API: ' . $e->getMessage(),
                    'fetched_at' => now()->toIso8601String(),
                ];
            }
        });
    }

    /**
     * Fetch recent settlements directly from Razorpay REST API (fails gracefully).
     *
     * @return array{
     *   connected: bool,
     *   items: array<int, array<string, mixed>>,
     *   error: string|null
     * }
     */
    public function fetchSettlementSummary(bool $fresh = false): array
    {
        if (empty($this->keyId()) || empty($this->keySecret())) {
            return [
                'connected' => false,
                'items' => [],
                'error' => null,
            ];
        }

        $cacheKey = 'razorpay_admin_settlements_5';
        if ($fresh) {
            Cache::forget($cacheKey);
        }

        return Cache::remember($cacheKey, now()->addSeconds(60), function () {
            try {
                $response = Http::withBasicAuth($this->keyId(), $this->keySecret())
                    ->timeout(6)
                    ->acceptJson()
                    ->get('https://api.razorpay.com/v1/settlements', ['count' => 5]);

                if (! $response->successful()) {
                    $apiMsg = data_get($response->json(), 'error.description');

                    return [
                        'connected' => false,
                        'items' => [],
                        'error' => $apiMsg ?: 'Settlements unavailable (HTTP ' . $response->status() . ').',
                    ];
                }

                $rawItems = $response->json('items');
                $items = [];
                if (is_array($rawItems)) {
                    foreach ($rawItems as $s) {
                        if (! is_array($s)) {
                            continue;
                        }
                        $items[] = [
                            'id' => (string) ($s['id'] ?? ''),
                            'amount' => (int) ($s['amount'] ?? 0),
                            'fees' => (int) ($s['fees'] ?? 0),
                            'tax' => (int) ($s['tax'] ?? 0),
                            'status' => (string) ($s['status'] ?? 'unknown'),
                            'utr' => isset($s['utr']) ? (string) $s['utr'] : null,
                            'created_at' => isset($s['created_at'])
                                ? date(DATE_ATOM, (int) $s['created_at'])
                                : null,
                        ];
                    }
                }

                return [
                    'connected' => true,
                    'items' => $items,
                    'error' => null,
                ];
            } catch (\Throwable $e) {
                return [
                    'connected' => false,
                    'items' => [],
                    'error' => 'Unable to reach Razorpay Settlements API.',
                ];
            }
        });
    }
}
