<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Plan;
use App\Models\User;
use App\Services\Payment\PaymentService;
use App\Services\PricingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SignupController extends Controller
{
    public function __construct(
        private readonly PricingService $pricing,
        private readonly PaymentService $payments
    ) {
    }

    public function show(Request $request): Response
    {
        $plans = Plan::published()
            ->orderBy('sort_order')
            ->get(['id', 'name', 'slug', 'type', 'billing_duration_days', 'price_paise', 'currency']);

        return Inertia::render('auth/signup', [
            'plans' => $plans,
            'preselectedPlan' => $request->query('plan'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'plan_id' => ['required', 'exists:plans,id'],
            'currency' => ['required', 'string', 'in:INR,USD'],
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'human_verified' => ['accepted'],
            'payment_method' => ['required', 'string', 'in:offline,upi,stripe,paypal'],
        ]);

        $gateway = $this->payments->activeGateway();
        if (! $gateway) {
            throw ValidationException::withMessages([
                'payment_method' => 'Checkout is currently unavailable because no payment gateway is configured.',
            ]);
        }

        $plan = Plan::published()->findOrFail($data['plan_id']);

        [$user, $order] = DB::transaction(function () use ($data, $plan, $gateway) {
            $user = User::query()->create([
                'name' => trim($data['first_name'] . ' ' . $data['last_name']),
                'email' => strtolower(trim($data['email'])),
                'phone' => ! empty($data['phone']) ? trim($data['phone']) : null,
                'password' => Hash::make($data['password']),
                'role' => User::ROLE_CUSTOMER,
                'status' => User::STATUS_ACTIVE,
                'notification_preferences' => [
                    'expiry_reminders' => true,
                    'sms_reminders' => true,
                    'whatsapp_reminders' => true,
                    'announcements' => true,
                ],
            ]);
            $user->markEmailAsVerified();

            $calc = $this->pricing->calculate(
                $plan->price_paise,
                1,
                $plan->tax_inclusive,
                null,
                $user,
                $plan->id
            );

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
                    'selected_currency' => $data['currency'],
                    'selected_payment_channel' => $data['payment_method'],
                ],
            ]);

            OrderItem::query()->create([
                'order_id' => $order->id,
                'item_type' => 'plan',
                'plan_id' => $plan->id,
                'digital_asset_id' => null,
                'title_snapshot' => $plan->name,
                'duration_days_snapshot' => $plan->billing_duration_days,
                'unit_price_paise' => $plan->price_paise,
                'quantity' => 1,
                'total_paise' => $calc['total_paise'],
                'terms_snapshot' => [
                    'refund_rule' => $plan->refund_rule,
                    'tax_inclusive' => $plan->tax_inclusive,
                    'auto_renew' => false,
                ],
            ]);

            $gwOrder = $gateway->createOrder($order);
            $order->update(['gateway_order_id' => $gwOrder['gateway_order_id']]);
            session()->put("checkout_payload_{$order->id}", $gwOrder['checkout_payload']);

            return [$user, $order];
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('checkout.payment', $order);
    }
}
