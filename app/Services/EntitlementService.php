<?php

namespace App\Services;

use App\Models\AccessEvent;
use App\Models\AuditLog;
use App\Models\DigitalAsset;
use App\Models\Entitlement;
use App\Models\Tool;
use App\Models\User;
use App\Services\Providers\ProviderRegistry;
use Illuminate\Support\Facades\URL;

class EntitlementService
{
    public function __construct(private readonly ProviderRegistry $providers)
    {
    }

    public function provisionToolEntitlement(Entitlement $entitlement): void
    {
        $tool = $entitlement->tool;
        $user = $entitlement->user;

        if (! $tool || ! $user) {
            $entitlement->update([
                'provisioning_status' => 'failed',
                'provisioning_note' => 'Missing tool or user reference.',
            ]);
            return;
        }

        $adapter = $this->providers->resolve($tool->provider_key);
        if (! $adapter->isConfigured()) {
            $entitlement->update([
                'provisioning_status' => 'requires_setup',
                'provisioning_note' => 'Provider integration requires setup.',
            ]);
            AuditLog::record($user->id, 'provisioning.requires_setup', $entitlement, ['tool_id' => $tool->id]);
            return;
        }

        try {
            $result = $adapter->provision($user, $tool, $entitlement);
            $entitlement->update([
                'provisioning_status' => $result['status'],
                'provisioning_note' => $result['note'],
            ]);
        } catch (\Throwable $e) {
            $entitlement->update([
                'provisioning_status' => 'failed',
                'provisioning_note' => 'Provisioning failed: ' . $e->getMessage(),
            ]);
            AuditLog::record($user->id, 'provisioning.failed', $entitlement, [
                'tool_id' => $tool->id,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Check all entitlement gates and launch tool if authorized.
     *
     * @return array{ok: bool, mode: string, message: string}
     */
    public function launchTool(User $user, Tool $tool, ?string $ip = null, ?string $ua = null): array
    {
        if (! $user->isActive()) {
            return ['ok' => false, 'mode' => 'denied', 'message' => 'Your account is suspended.'];
        }

        if ($tool->availability_status !== 'available') {
            return ['ok' => false, 'mode' => 'unavailable', 'message' => $tool->availability_note ?: 'This tool is currently unavailable.'];
        }

        $entitlement = $this->findActiveToolEntitlement($user, $tool);
        if (! $entitlement) {
            return ['ok' => false, 'mode' => 'denied', 'message' => 'No active subscription or entitlement found for this tool.'];
        }

        if ($entitlement->provisioning_status !== 'provisioned') {
            $this->logEvent($user, $entitlement, $tool, null, 'launch', 'failed', $ip, $ua, 'Provisioning status: ' . $entitlement->provisioning_status);
            return ['ok' => false, 'mode' => $entitlement->provisioning_status, 'message' => $entitlement->provisioning_note ?: 'Tool access is still pending provisioning.'];
        }

        // Enforce daily usage limit if configured
        $today = now()->toDateString();
        if ($entitlement->usage_reset_date?->toDateString() !== $today) {
            $entitlement->usage_count_today = 0;
            $entitlement->usage_reset_date = $today;
            $entitlement->save();
        }

        $dailyLimit = $this->resolveDailyLimit($entitlement, $tool);
        if ($dailyLimit !== null && $entitlement->usage_count_today >= $dailyLimit) {
            $this->logEvent($user, $entitlement, $tool, null, 'launch', 'denied', $ip, $ua, 'Daily usage limit reached');
            return ['ok' => false, 'mode' => 'limit_reached', 'message' => "Daily usage limit ({$dailyLimit}) reached for today."];
        }

        $adapter = $this->providers->resolve($tool->provider_key);
        $result = $adapter->launch($user, $tool, $entitlement);

        if ($result['ok']) {
            $entitlement->increment('usage_count_today');
            $this->logEvent($user, $entitlement, $tool, null, 'launch', 'granted', $ip, $ua, $result['mode']);
        } else {
            $this->logEvent($user, $entitlement, $tool, null, 'launch', 'failed', $ip, $ua, $result['message']);
        }

        return $result;
    }

    public function findActiveToolEntitlement(User $user, Tool $tool): ?Entitlement
    {
        return Entitlement::query()
            ->where('user_id', $user->id)
            ->where('type', 'tool')
            ->where('tool_id', $tool->id)
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->orderByDesc('expires_at')
            ->first();
    }

    public function findActiveAssetEntitlement(User $user, DigitalAsset $asset): ?Entitlement
    {
        return Entitlement::query()
            ->where('user_id', $user->id)
            ->where('type', 'digital_asset')
            ->where('digital_asset_id', $asset->id)
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->first();
    }

    public function generateSignedAssetUrl(User $user, DigitalAsset $asset): ?string
    {
        if (! $user->isActive() || ! $this->findActiveAssetEntitlement($user, $asset)) {
            return null;
        }

        return URL::temporarySignedRoute(
            'dashboard.assets.download',
            now()->addMinutes(5),
            ['asset' => $asset->id]
        );
    }

    public function logEvent(
        User $user,
        Entitlement $entitlement,
        ?Tool $tool,
        ?DigitalAsset $asset,
        string $action,
        string $status,
        ?string $ip,
        ?string $ua,
        ?string $note = null
    ): void {
        AccessEvent::query()->create([
            'user_id' => $user->id,
            'entitlement_id' => $entitlement->id,
            'tool_id' => $tool?->id,
            'digital_asset_id' => $asset?->id,
            'action' => $action,
            'status' => $status,
            'ip_address' => $ip,
            'user_agent' => $ua ? substr($ua, 0, 250) : null,
            'note' => $note ? substr($note, 0, 250) : null,
        ]);
    }

    private function resolveDailyLimit(Entitlement $entitlement, Tool $tool): ?int
    {
        if ($entitlement->subscription?->plan) {
            $pivot = $entitlement->subscription->plan->tools()
                ->where('tools.id', $tool->id)
                ->first()?->pivot;
            if ($pivot && $pivot->daily_limit !== null) {
                return (int) $pivot->daily_limit;
            }
        }

        return $tool->usage_limit_daily !== null ? (int) $tool->usage_limit_daily : null;
    }
}
