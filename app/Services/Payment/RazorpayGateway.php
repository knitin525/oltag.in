<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\Setting;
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
}
