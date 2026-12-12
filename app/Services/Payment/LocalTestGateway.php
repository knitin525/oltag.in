<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\Setting;
use Illuminate\Support\Str;

class LocalTestGateway implements PaymentGatewayInterface
{
    public function key(): string
    {
        return 'local_test';
    }

    public function isConfigured(): bool
    {
        if (app()->environment('production')) {
            return false;
        }

        return Setting::getValue('local_test_gateway_enabled', '1') === '1';
    }

    public function createOrder(Order $order): array
    {
        $gwOrderId = 'order_test_' . Str::upper(Str::random(12));

        return [
            'gateway_order_id' => $gwOrderId,
            'checkout_payload' => [
                'mode' => 'local_test',
                'order_id' => $gwOrderId,
                'amount' => $order->total_paise,
                'currency' => $order->currency,
                'test_signature' => $this->sign($gwOrderId, 'pay_test_' . $order->id),
                'test_payment_id' => 'pay_test_' . $order->id,
            ],
        ];
    }

    public function verifyCheckoutSignature(string $gatewayOrderId, string $gatewayPaymentId, string $signature): bool
    {
        return hash_equals($this->sign($gatewayOrderId, $gatewayPaymentId), $signature);
    }

    public function verifyWebhookSignature(string $rawBody, string $signature): bool
    {
        $secret = (string) config('app.key');
        return hash_equals(hash_hmac('sha256', $rawBody, $secret), $signature);
    }

    public function fetchOrderStatus(string $gatewayOrderId): array
    {
        return [
            'status' => 'pending',
            'amount_paise' => 0,
            'currency' => 'INR',
            'gateway_payment_id' => null,
        ];
    }

    public function sign(string $gatewayOrderId, string $gatewayPaymentId): string
    {
        return hash_hmac('sha256', $gatewayOrderId . '|' . $gatewayPaymentId, (string) config('app.key'));
    }
}
