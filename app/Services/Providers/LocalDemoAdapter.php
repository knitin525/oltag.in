<?php

namespace App\Services\Providers;

use App\Models\Entitlement;
use App\Models\Tool;
use App\Models\User;

class LocalDemoAdapter implements ProviderAdapterInterface
{
    public function key(): string
    {
        return 'local_demo';
    }

    public function label(): string
    {
        return 'Local Demo Adapter (Development Only)';
    }

    public function isConfigured(): bool
    {
        return true;
    }

    public function provision(User $user, Tool $tool, Entitlement $entitlement): array
    {
        return [
            'status' => 'provisioned',
            'note' => 'Provisioned via local demo adapter (no external vendor call).',
        ];
    }

    public function launch(User $user, Tool $tool, Entitlement $entitlement): array
    {
        return [
            'ok' => true,
            'mode' => 'demo_workspace',
            'message' => "Access verified for {$tool->name}. Demo session recorded without exposing vendor credentials.",
        ];
    }
}
