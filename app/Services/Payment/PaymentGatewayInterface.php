<?php

namespace App\Services\Payment;

use App\Models\Order;

interface PaymentGatewayInterface
{
    public function key(): string;

    public function isConfigured(): bool;

    /**
     * Create a gateway order for checkout.
     *
     * @return array{gateway_order_id: string, checkout_payload: array<string, mixed>}
     */
    public function createOrder(Order $order): array;

    /**
     * Verify client-submitted payment callback signature.
     */
    public function verifyCheckoutSignature(string $gatewayOrderId, string $gatewayPaymentId, string $signature): bool;

    /**
     * Verify incoming webhook signature.
     */
    public function verifyWebhookSignature(string $rawBody, string $signature): bool;

    /**
     * Fetch authoritative payment/order status from gateway API.
     *
     * @return array{status: string, amount_paise: int, currency: string, gateway_payment_id: ?string}
     */
    public function fetchOrderStatus(string $gatewayOrderId): array;
}
