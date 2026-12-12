<?php

namespace App\Services\Providers;

use App\Models\Entitlement;
use App\Models\Tool;
use App\Models\User;

interface ProviderAdapterInterface
{
    public function key(): string;

    public function label(): string;

    public function isConfigured(): bool;

    /**
     * Provision access for a user's entitlement.
     *
     * @return array{status: string, note: string}
     */
    public function provision(User $user, Tool $tool, Entitlement $entitlement): array;

    /**
     * Launch or issue a safe access session for an already-entitled user.
     * Must never return shared passwords, raw vendor cookies, or secrets.
     *
     * @return array{ok: bool, mode: string, message: string, launch_url?: string}
     */
    public function launch(User $user, Tool $tool, Entitlement $entitlement): array;
}
