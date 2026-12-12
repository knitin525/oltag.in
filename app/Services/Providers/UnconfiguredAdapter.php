<?php

namespace App\Services\Providers;

use App\Models\Entitlement;
use App\Models\Tool;
use App\Models\User;

class UnconfiguredAdapter implements ProviderAdapterInterface
{
    public function key(): string
    {
        return 'unconfigured';
    }

    public function label(): string
    {
        return 'Unconfigured Provider (Requires Setup)';
    }

    public function isConfigured(): bool
    {
        return false;
    }

    public function provision(User $user, Tool $tool, Entitlement $entitlement): array
    {
        return [
            'status' => 'requires_setup',
            'note' => 'Provider adapter is not configured yet. Admin setup required.',
        ];
    }

    public function launch(User $user, Tool $tool, Entitlement $entitlement): array
    {
        return [
            'ok' => false,
            'mode' => 'unavailable',
            'message' => "{$tool->name} requires provider configuration before access can be launched.",
        ];
    }
}
