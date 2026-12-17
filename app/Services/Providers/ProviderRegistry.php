<?php

namespace App\Services\Providers;

class ProviderRegistry
{
    /** @var array<string, ProviderAdapterInterface> */
    private array $adapters = [];

    public function __construct(AmemberPortalAdapter $amemberPortalAdapter)
    {
        $this->register(new LocalDemoAdapter());
        $this->register(new UnconfiguredAdapter());
        $this->register($amemberPortalAdapter);
    }

    public function register(ProviderAdapterInterface $adapter): void
    {
        $this->adapters[$adapter->key()] = $adapter;
    }

    public function resolve(?string $key): ProviderAdapterInterface
    {
        if ($key !== null && isset($this->adapters[$key])) {
            return $this->adapters[$key];
        }

        return $this->adapters['unconfigured'];
    }

    /**
     * @return array<int, array{key: string, label: string, configured: bool}>
     */
    public function listStatuses(): array
    {
        return array_values(array_map(fn (ProviderAdapterInterface $a) => [
            'key' => $a->key(),
            'label' => $a->label(),
            'configured' => $a->isConfigured(),
        ], $this->adapters));
    }
}
