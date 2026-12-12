<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class PricingService
{
    /**
     * Calculate server-side pricing in integer minor units (paise).
     *
     * @return array{subtotal_paise: int, discount_paise: int, tax_paise: int, total_paise: int, coupon: ?Coupon}
     */
    public function calculate(
        int $unitPricePaise,
        int $quantity,
        bool $taxInclusive,
        ?string $couponCode,
        User $user,
        ?int $planId = null
    ): array {
        $subtotal = max(0, $unitPricePaise * max(1, $quantity));
        $discount = 0;
        $coupon = null;

        if ($couponCode !== null && trim($couponCode) !== '') {
            $coupon = $this->validateCoupon(strtoupper(trim($couponCode)), $subtotal, $user, $planId);
            $discount = $this->computeDiscount($coupon, $subtotal);
        }

        $afterDiscount = max(0, $subtotal - $discount);
        $taxRate = (float) (Setting::getValue('tax_rate_percent', '0') ?? '0');
        $tax = 0;
        if (! $taxInclusive && $taxRate > 0) {
            $tax = (int) round($afterDiscount * ($taxRate / 100));
        }

        return [
            'subtotal_paise' => $subtotal,
            'discount_paise' => $discount,
            'tax_paise' => $tax,
            'total_paise' => $afterDiscount + $tax,
            'coupon' => $coupon,
        ];
    }

    public function validateCoupon(string $code, int $subtotalPaise, User $user, ?int $planId = null): Coupon
    {
        $coupon = Coupon::query()->where('code', $code)->first();

        if (! $coupon || ! $coupon->is_active) {
            throw ValidationException::withMessages(['coupon_code' => 'This coupon code is invalid or inactive.']);
        }

        $now = now();
        if ($coupon->starts_at && $coupon->starts_at->isAfter($now)) {
            throw ValidationException::withMessages(['coupon_code' => 'This coupon is not active yet.']);
        }
        if ($coupon->expires_at && $coupon->expires_at->isBefore($now)) {
            throw ValidationException::withMessages(['coupon_code' => 'This coupon has expired.']);
        }
        if ($coupon->max_uses !== null && $coupon->uses_count >= $coupon->max_uses) {
            throw ValidationException::withMessages(['coupon_code' => 'This coupon has reached its redemption limit.']);
        }
        if ($subtotalPaise < $coupon->min_order_paise) {
            $minInr = number_format($coupon->min_order_paise / 100, 0);
            throw ValidationException::withMessages(['coupon_code' => "Minimum order of ₹{$minInr} required for this coupon."]);
        }
        if ($planId !== null && ! empty($coupon->applicable_plan_ids) && ! in_array($planId, $coupon->applicable_plan_ids, true)) {
            throw ValidationException::withMessages(['coupon_code' => 'This coupon is not valid for the selected plan.']);
        }
        if ($coupon->per_user_limit > 0) {
            $userUses = Order::query()
                ->where('user_id', $user->id)
                ->where('coupon_id', $coupon->id)
                ->where('status', 'paid')
                ->count();
            if ($userUses >= $coupon->per_user_limit) {
                throw ValidationException::withMessages(['coupon_code' => 'You have already used this coupon the maximum number of times.']);
            }
        }

        return $coupon;
    }

    private function computeDiscount(Coupon $coupon, int $subtotalPaise): int
    {
        if ($coupon->discount_type === 'percent') {
            $discount = (int) round($subtotalPaise * ($coupon->discount_value / 100));
            if ($coupon->max_discount_paise !== null) {
                $discount = min($discount, $coupon->max_discount_paise);
            }
            return min($discount, $subtotalPaise);
        }

        return min((int) $coupon->discount_value, $subtotalPaise);
    }
}
