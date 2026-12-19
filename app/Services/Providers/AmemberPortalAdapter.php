<?php

namespace App\Services\Providers;

use App\Models\Entitlement;
use App\Models\Tool;
use App\Models\User;
use App\Services\Portal\AppOltagPortalService;

class AmemberPortalAdapter implements ProviderAdapterInterface
{
    public function __construct(private readonly AppOltagPortalService $portal)
    {
    }

    public function key(): string
    {
        return 'app_oltagdigital';
    }

    public function label(): string
    {
        return 'App Oltag Digital Portal (app.oltagdigital.in)';
    }

    public function isConfigured(): bool
    {
        return $this->portal->isConfigured();
    }

    public function provision(User $user, Tool $tool, Entitlement $entitlement): array
    {
        $productId = (int) ($tool->provider_config['product_id'] ?? $this->portal->defaultProductId() ?? 0);

        if ($productId <= 0) {
            return [
                'status' => 'requires_setup',
                'note' => 'No app.oltagdigital.in product_id configured for this tool or in portal settings.',
            ];
        }

        $result = $this->portal->activateSubscription(
            $user,
            $productId,
            $entitlement->starts_at,
            $entitlement->expires_at
        );

        if (! $result['ok']) {
            return [
                'status' => 'failed',
                'note' => $result['message'],
            ];
        }

        return [
            'status' => 'provisioned',
            'note' => $result['message'],
        ];
    }

    public function launch(User $user, Tool $tool, Entitlement $entitlement): array
    {
        $access = $this->portal->checkAccessByEmail($user->email);
        $launchUrl = $this->portal->loginDestinationUrl($user);

        if (! $access['has_active_subscription']) {
            // Allow portal redirect if portal API had a transient network/HTTP error, since local entitlement is active
            if ($access['error'] !== null && ! $access['connected']) {
                return [
                    'ok' => true,
                    'mode' => 'portal_redirect',
                    'message' => "Opening app.oltagdigital.in member dashboard for {$tool->name}.",
                    'launch_url' => $launchUrl,
                ];
            }

            return [
                'ok' => false,
                'mode' => 'denied',
                'message' => 'No active subscription found on app.oltagdigital.in.',
            ];
        }

        return [
            'ok' => true,
            'mode' => 'portal_redirect',
            'message' => "Active subscription verified on app.oltagdigital.in for {$tool->name}.",
            'launch_url' => $launchUrl,
        ];
    }
}
