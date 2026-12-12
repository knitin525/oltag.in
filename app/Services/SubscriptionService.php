<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Entitlement;
use App\Models\Order;
use App\Models\Subscription;
use Illuminate\Support\Facades\DB;

class SubscriptionService
{
    public function __construct(private readonly EntitlementService $entitlementService)
    {
    }

    /**
     * Activate subscriptions and entitlements from a verified paid order.
     * Idempotent: if entitlements already exist for this order, skips duplicate creation.
     */
    public function activateFromOrder(Order $order): void
    {
        DB::transaction(function () use ($order) {
            $order->loadMissing(['items.plan.tools', 'items.digitalAsset', 'user']);

            if ($order->entitlements()->exists()) {
                return;
            }

            $now = now();

            foreach ($order->items as $item) {
                if ($item->item_type === 'plan' && $item->plan) {
                    $plan = $item->plan;
                    $durationDays = max(1, (int) ($item->duration_days_snapshot ?? $plan->billing_duration_days));

                    // Check for existing active/valid subscription to renew from max(expiry, now)
                    $existing = Subscription::query()
                        ->where('user_id', $order->user_id)
                        ->where('plan_id', $plan->id)
                        ->whereIn('status', ['active', 'cancelled'])
                        ->where('expires_at', '>', $now)
                        ->orderByDesc('expires_at')
                        ->first();

                    $startsAt = $existing ? $existing->expires_at : $now;
                    $expiresAt = $startsAt->copy()->addDays($durationDays);

                    $subscription = Subscription::query()->create([
                        'user_id' => $order->user_id,
                        'plan_id' => $plan->id,
                        'order_id' => $order->id,
                        'status' => 'active',
                        'starts_at' => $startsAt,
                        'expires_at' => $expiresAt,
                        'cancel_at_period_end' => true,
                        'auto_renew' => false,
                    ]);

                    foreach ($plan->tools as $tool) {
                        $entitlement = Entitlement::query()->create([
                            'user_id' => $order->user_id,
                            'tool_id' => $tool->id,
                            'subscription_id' => $subscription->id,
                            'order_id' => $order->id,
                            'type' => 'tool',
                            'status' => 'active',
                            'provisioning_status' => 'pending',
                            'starts_at' => $startsAt,
                            'expires_at' => $expiresAt,
                        ]);

                        $this->entitlementService->provisionToolEntitlement($entitlement);
                    }
                } elseif ($item->item_type === 'digital_asset' && $item->digitalAsset) {
                    Entitlement::query()->create([
                        'user_id' => $order->user_id,
                        'digital_asset_id' => $item->digitalAsset->id,
                        'order_id' => $order->id,
                        'type' => 'digital_asset',
                        'status' => 'active',
                        'provisioning_status' => 'provisioned',
                        'provisioning_note' => 'Digital asset download unlocked.',
                        'starts_at' => $now,
                        'expires_at' => null,
                    ]);
                }
            }
        });
    }

    public function cancelAtPeriodEnd(Subscription $subscription): void
    {
        $subscription->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'cancel_at_period_end' => true,
            'auto_renew' => false,
        ]);
    }

    /**
     * Refund an order and revoke entitlements tied to it,
     * while preserving access if another valid subscription grants the same tool.
     */
    public function refundOrder(Order $order, string $reason, ?int $actorId = null): void
    {
        DB::transaction(function () use ($order, $reason, $actorId) {
            $order->update([
                'status' => 'refunded',
                'refunded_at' => now(),
                'refund_reason' => $reason,
            ]);

            $order->subscriptions()->update([
                'status' => 'refunded',
                'cancelled_at' => now(),
            ]);

            $order->entitlements()->update([
                'status' => 'revoked',
                'provisioning_note' => 'Revoked due to order refund.',
            ]);

            AuditLog::record($actorId, 'order.refunded', $order, [
                'order_number' => $order->order_number,
                'reason' => $reason,
            ]);
        });
    }

    public function expireDueSubscriptions(): int
    {
        $now = now();

        $expiredSubs = Subscription::query()
            ->whereIn('status', ['active', 'cancelled'])
            ->where('expires_at', '<=', $now)
            ->update(['status' => 'expired']);

        Entitlement::query()
            ->where('status', 'active')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', $now)
            ->update(['status' => 'expired']);

        return $expiredSubs;
    }
}
