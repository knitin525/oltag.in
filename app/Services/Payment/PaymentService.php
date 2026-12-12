<?php

namespace App\Services\Payment;

use App\Models\AuditLog;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\PaymentWebhookEvent;
use App\Services\SubscriptionService;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function __construct(
        private readonly RazorpayGateway $razorpay,
        private readonly LocalTestGateway $localTest,
        private readonly SubscriptionService $subscriptions
    ) {
    }

    public function activeGateway(): ?PaymentGatewayInterface
    {
        if ($this->razorpay->isConfigured()) {
            return $this->razorpay;
        }

        if ($this->localTest->isConfigured()) {
            return $this->localTest;
        }

        return null;
    }

    public function resolveGateway(string $key): PaymentGatewayInterface
    {
        return match ($key) {
            'razorpay' => $this->razorpay,
            'local_test' => $this->localTest,
            default => throw new \InvalidArgumentException("Unsupported payment gateway: {$key}"),
        };
    }

    public function verifyAndCapture(
        Order $order,
        string $gatewayOrderId,
        string $gatewayPaymentId,
        string $signature,
        int $reportedAmountPaise,
        string $reportedCurrency
    ): bool {
        if ($order->status === 'paid') {
            return true;
        }

        if ($order->gateway_order_id !== $gatewayOrderId) {
            $this->recordFailedAttempt($order, $gatewayOrderId, $gatewayPaymentId, $reportedAmountPaise, $reportedCurrency, 'Gateway order mismatch');
            return false;
        }

        if ($reportedAmountPaise !== (int) $order->total_paise || strtoupper($reportedCurrency) !== strtoupper($order->currency)) {
            $this->recordFailedAttempt($order, $gatewayOrderId, $gatewayPaymentId, $reportedAmountPaise, $reportedCurrency, 'Amount or currency mismatch');
            return false;
        }

        $gateway = $this->resolveGateway($order->payment_gateway);
        if (! $gateway->verifyCheckoutSignature($gatewayOrderId, $gatewayPaymentId, $signature)) {
            $this->recordFailedAttempt($order, $gatewayOrderId, $gatewayPaymentId, $reportedAmountPaise, $reportedCurrency, 'Invalid payment signature');
            return false;
        }

        return DB::transaction(function () use ($order, $gatewayOrderId, $gatewayPaymentId, $reportedAmountPaise, $reportedCurrency) {
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'paid') {
                return true;
            }

            $locked->update([
                'status' => 'paid',
                'paid_at' => now(),
            ]);

            if ($locked->coupon_id) {
                Coupon::query()->whereKey($locked->coupon_id)->increment('uses_count');
            }

            PaymentTransaction::query()->create([
                'order_id' => $locked->id,
                'gateway' => $locked->payment_gateway,
                'gateway_order_id' => $gatewayOrderId,
                'gateway_payment_id' => $gatewayPaymentId,
                'amount_paise' => $reportedAmountPaise,
                'currency' => strtoupper($reportedCurrency),
                'status' => 'captured',
                'signature_verified' => true,
            ]);

            $this->subscriptions->activateFromOrder($locked);
            AuditLog::record($locked->user_id, 'payment.captured', $locked, [
                'order_number' => $locked->order_number,
                'gateway_payment_id' => $gatewayPaymentId,
            ]);

            return true;
        });
    }

    /**
     * Handle incoming webhook idempotently.
     */
    public function handleWebhook(string $gatewayKey, string $eventId, string $eventType, array $payload, string $rawBody, string $signature): array
    {
        $gateway = $this->resolveGateway($gatewayKey);
        if (! $gateway->verifyWebhookSignature($rawBody, $signature)) {
            return ['status' => 401, 'message' => 'Invalid webhook signature'];
        }

        return DB::transaction(function () use ($gatewayKey, $eventId, $eventType, $payload) {
            // Idempotency check
            $existing = PaymentWebhookEvent::query()
                ->where('gateway', $gatewayKey)
                ->where('event_id', $eventId)
                ->first();

            if ($existing) {
                return ['status' => 200, 'message' => 'Duplicate event ignored'];
            }

            $gwOrderId = data_get($payload, 'payload.payment.entity.order_id')
                ?? data_get($payload, 'payload.order.entity.id');

            $event = PaymentWebhookEvent::query()->create([
                'gateway' => $gatewayKey,
                'event_id' => $eventId,
                'event_type' => $eventType,
                'gateway_order_id' => $gwOrderId,
                'status' => 'processed',
                'payload' => $payload,
                'processed_at' => now(),
            ]);

            if (! $gwOrderId) {
                return ['status' => 200, 'message' => 'Event recorded (no order_id)'];
            }

            $order = Order::query()->where('gateway_order_id', $gwOrderId)->lockForUpdate()->first();
            if (! $order) {
                $event->update(['status' => 'ignored']);
                return ['status' => 200, 'message' => 'Order not found; ignored'];
            }

            if ($eventType === 'payment.captured' || $eventType === 'order.paid') {
                $amount = (int) (data_get($payload, 'payload.payment.entity.amount') ?? $order->total_paise);
                $currency = strtoupper((string) (data_get($payload, 'payload.payment.entity.currency') ?? $order->currency));
                $paymentId = data_get($payload, 'payload.payment.entity.id');

                if ($amount !== (int) $order->total_paise || $currency !== strtoupper($order->currency)) {
                    $event->update(['status' => 'failed']);
                    return ['status' => 422, 'message' => 'Amount or currency mismatch'];
                }

                if ($order->status !== 'paid') {
                    $order->update(['status' => 'paid', 'paid_at' => now()]);
                    if ($order->coupon_id) {
                        Coupon::query()->whereKey($order->coupon_id)->increment('uses_count');
                    }
                    PaymentTransaction::query()->create([
                        'order_id' => $order->id,
                        'gateway' => $gatewayKey,
                        'gateway_order_id' => $gwOrderId,
                        'gateway_payment_id' => $paymentId,
                        'amount_paise' => $amount,
                        'currency' => $currency,
                        'status' => 'captured',
                        'signature_verified' => true,
                        'raw_payload' => $payload,
                    ]);
                    $this->subscriptions->activateFromOrder($order);
                }
            } elseif ($eventType === 'payment.failed') {
                // Out-of-order protection: never downgrade an already-paid order
                if ($order->status === 'pending') {
                    $order->update(['status' => 'failed']);
                }
            }

            return ['status' => 200, 'message' => 'Webhook processed'];
        });
    }

    public function reconcilePendingOrders(): int
    {
        $count = 0;
        $pending = Order::query()
            ->where('status', 'pending')
            ->where('payment_gateway', 'razorpay')
            ->whereNotNull('gateway_order_id')
            ->where('created_at', '<=', now()->subMinutes(5))
            ->get();

        foreach ($pending as $order) {
            try {
                $remote = $this->razorpay->fetchOrderStatus($order->gateway_order_id);
                if ($remote['status'] === 'captured' && $remote['amount_paise'] === (int) $order->total_paise) {
                    DB::transaction(function () use ($order, $remote) {
                        $locked = Order::query()->whereKey($order->id)->lockForUpdate()->first();
                        if ($locked && $locked->status === 'pending') {
                            $locked->update(['status' => 'paid', 'paid_at' => now()]);
                            $this->subscriptions->activateFromOrder($locked);
                        }
                    });
                    $count++;
                }
            } catch (\Throwable) {
                // Keep pending for next scheduled run
            }
        }

        return $count;
    }

    private function recordFailedAttempt(
        Order $order,
        string $gatewayOrderId,
        string $gatewayPaymentId,
        int $amountPaise,
        string $currency,
        string $reason
    ): void {
        PaymentTransaction::query()->create([
            'order_id' => $order->id,
            'gateway' => $order->payment_gateway,
            'gateway_order_id' => $gatewayOrderId,
            'gateway_payment_id' => $gatewayPaymentId,
            'amount_paise' => $amountPaise,
            'currency' => strtoupper($currency),
            'status' => 'failed',
            'signature_verified' => false,
            'raw_payload' => ['reason' => $reason],
        ]);
    }
}
