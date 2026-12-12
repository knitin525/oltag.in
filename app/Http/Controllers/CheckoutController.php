<?php

namespace App\Http\Controllers;

use App\Models\DigitalAsset;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Plan;
use App\Services\Payment\PaymentService;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly PricingService $pricing,
        private readonly PaymentService $payments
    ) {
    }

    public function showPlan(Request $request, string $slug): Response
    {
        $plan = Plan::published()->with('tools:id,name,slug,availability_status,provider_key,access_method')->where('slug', $slug)->firstOrFail();

        if (! $plan->isFulfillmentReady()) {
            abort(422, 'This plan includes tools that require setup before purchase.');
        }

        $calc = $this->pricing->calculate($plan->price_paise, 1, $plan->tax_inclusive, null, $request->user(), $plan->id);
        $gateway = $this->payments->activeGateway();

        return Inertia::render('checkout/show', [
            'itemType' => 'plan',
            'item' => [
                'id' => $plan->id,
                'slug' => $plan->slug,
                'title' => $plan->name,
                'description' => $plan->description,
                'billing_duration_days' => $plan->billing_duration_days,
                'unit_price_paise' => $plan->price_paise,
                'tax_inclusive' => $plan->tax_inclusive,
                'refund_rule' => $plan->refund_rule,
                'tools' => $plan->tools->map(fn ($t) => $t->name),
            ],
            'pricing' => [
                'subtotal_paise' => $calc['subtotal_paise'],
                'discount_paise' => $calc['discount_paise'],
                'tax_paise' => $calc['tax_paise'],
                'total_paise' => $calc['total_paise'],
            ],
            'gatewayAvailable' => $gateway !== null,
            'gatewayKey' => $gateway?->key(),
        ]);
    }

    public function showAsset(Request $request, string $slug): Response
    {
        $asset = DigitalAsset::published()->where('slug', $slug)->firstOrFail();
        $calc = $this->pricing->calculate($asset->price_paise, 1, true, null, $request->user(), null);
        $gateway = $this->payments->activeGateway();

        return Inertia::render('checkout/show', [
            'itemType' => 'digital_asset',
            'item' => [
                'id' => $asset->id,
                'slug' => $asset->slug,
                'title' => $asset->title,
                'description' => $asset->description,
                'billing_duration_days' => null,
                'unit_price_paise' => $asset->price_paise,
                'tax_inclusive' => true,
                'refund_rule' => 'Non-refundable once downloaded except for corrupted files.',
                'tools' => [],
            ],
            'pricing' => [
                'subtotal_paise' => $calc['subtotal_paise'],
                'discount_paise' => $calc['discount_paise'],
                'tax_paise' => $calc['tax_paise'],
                'total_paise' => $calc['total_paise'],
            ],
            'gatewayAvailable' => $gateway !== null,
            'gatewayKey' => $gateway?->key(),
        ]);
    }

    public function previewPrice(Request $request): JsonResponse
    {
        $data = $request->validate([
            'item_type' => ['required', 'in:plan,digital_asset'],
            'item_id' => ['required', 'integer'],
            'coupon_code' => ['nullable', 'string', 'max:64'],
        ]);

        if ($data['item_type'] === 'plan') {
            $plan = Plan::published()->findOrFail($data['item_id']);
            $calc = $this->pricing->calculate($plan->price_paise, 1, $plan->tax_inclusive, $data['coupon_code'] ?? null, $request->user(), $plan->id);
        } else {
            $asset = DigitalAsset::published()->findOrFail($data['item_id']);
            $calc = $this->pricing->calculate($asset->price_paise, 1, true, $data['coupon_code'] ?? null, $request->user(), null);
        }

        return response()->json([
            'subtotal_paise' => $calc['subtotal_paise'],
            'discount_paise' => $calc['discount_paise'],
            'tax_paise' => $calc['tax_paise'],
            'total_paise' => $calc['total_paise'],
            'coupon_code' => $calc['coupon']?->code,
        ]);
    }

    public function placeOrder(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'item_type' => ['required', 'in:plan,digital_asset'],
            'item_id' => ['required', 'integer'],
            'coupon_code' => ['nullable', 'string', 'max:64'],
        ]);

        $gateway = $this->payments->activeGateway();
        if (! $gateway) {
            throw ValidationException::withMessages([
                'payment' => 'Checkout is currently disabled because no payment gateway is configured.',
            ]);
        }

        $user = $request->user();

        $order = DB::transaction(function () use ($data, $user, $gateway) {
            if ($data['item_type'] === 'plan') {
                $plan = Plan::published()->with('tools')->findOrFail($data['item_id']);
                if (! $plan->isFulfillmentReady()) {
                    throw ValidationException::withMessages([
                        'item_id' => 'This plan cannot be purchased until its tools are configured.',
                    ]);
                }
                $calc = $this->pricing->calculate($plan->price_paise, 1, $plan->tax_inclusive, $data['coupon_code'] ?? null, $user, $plan->id);
                $title = $plan->name;
                $durationDays = $plan->billing_duration_days;
                $unitPrice = $plan->price_paise;
                $terms = [
                    'refund_rule' => $plan->refund_rule,
                    'tax_inclusive' => $plan->tax_inclusive,
                    'auto_renew' => false,
                ];
            } else {
                $asset = DigitalAsset::published()->findOrFail($data['item_id']);
                $calc = $this->pricing->calculate($asset->price_paise, 1, true, $data['coupon_code'] ?? null, $user, null);
                $title = $asset->title;
                $durationDays = null;
                $unitPrice = $asset->price_paise;
                $terms = [
                    'license_type' => $asset->license_type,
                    'refund_rule' => 'Non-refundable once downloaded.',
                ];
            }

            $order = Order::query()->create([
                'order_number' => 'OLT-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6)),
                'user_id' => $user->id,
                'coupon_id' => $calc['coupon']?->id,
                'subtotal_paise' => $calc['subtotal_paise'],
                'discount_paise' => $calc['discount_paise'],
                'tax_paise' => $calc['tax_paise'],
                'total_paise' => $calc['total_paise'],
                'currency' => 'INR',
                'status' => 'pending',
                'payment_gateway' => $gateway->key(),
                'billing_snapshot' => [
                    'customer_name' => $user->name,
                    'customer_email' => $user->email,
                    'customer_phone' => $user->phone,
                    'coupon_code' => $calc['coupon']?->code,
                ],
            ]);

            OrderItem::query()->create([
                'order_id' => $order->id,
                'item_type' => $data['item_type'],
                'plan_id' => $data['item_type'] === 'plan' ? $data['item_id'] : null,
                'digital_asset_id' => $data['item_type'] === 'digital_asset' ? $data['item_id'] : null,
                'title_snapshot' => $title,
                'duration_days_snapshot' => $durationDays,
                'unit_price_paise' => $unitPrice,
                'quantity' => 1,
                'total_paise' => $calc['total_paise'],
                'terms_snapshot' => $terms,
            ]);

            $gwOrder = $gateway->createOrder($order);
            $order->update(['gateway_order_id' => $gwOrder['gateway_order_id']]);
            session()->put("checkout_payload_{$order->id}", $gwOrder['checkout_payload']);

            return $order;
        });

        return redirect()->route('checkout.payment', $order);
    }

    public function paymentPage(Request $request, Order $order): Response
    {
        $this->authorize('view', $order);
        $order->load('items');

        $payload = session()->get("checkout_payload_{$order->id}");
        if (! $payload && $order->status === 'pending') {
            $gateway = $this->payments->resolveGateway($order->payment_gateway);
            if ($gateway->key() === 'local_test' && $gateway->isConfigured() && $order->gateway_order_id) {
                $payload = [
                    'mode' => 'local_test',
                    'order_id' => $order->gateway_order_id,
                    'amount' => $order->total_paise,
                    'currency' => $order->currency,
                    'test_payment_id' => 'pay_test_' . $order->id,
                    'test_signature' => $gateway->sign($order->gateway_order_id, 'pay_test_' . $order->id),
                ];
            }
        }

        return Inertia::render('checkout/payment', [
            'order' => $order,
            'checkoutPayload' => $payload,
        ]);
    }

    public function verifyPayment(Request $request, Order $order): RedirectResponse
    {
        $this->authorize('view', $order);

        $data = $request->validate([
            'gateway_order_id' => ['required', 'string'],
            'gateway_payment_id' => ['required', 'string'],
            'signature' => ['required', 'string'],
            'amount_paise' => ['nullable', 'integer'],
            'currency' => ['nullable', 'string', 'size:3'],
        ]);

        $verified = $this->payments->verifyAndCapture(
            $order,
            $data['gateway_order_id'],
            $data['gateway_payment_id'],
            $data['signature'],
            (int) ($data['amount_paise'] ?? $order->total_paise),
            (string) ($data['currency'] ?? $order->currency)
        );

        if (! $verified) {
            return redirect()->route('checkout.payment', $order)->with('error', 'Payment verification failed. No access was activated.');
        }

        return redirect()->route('dashboard.orders.show', $order)->with('success', 'Payment verified! Your access is now active.');
    }

    public function cancelOrder(Request $request, Order $order): RedirectResponse
    {
        $this->authorize('view', $order);

        if ($order->status === 'pending') {
            $order->update(['status' => 'cancelled']);
        }

        return redirect()->route('checkout.payment', $order)->with('warning', 'Order was cancelled.');
    }
}
