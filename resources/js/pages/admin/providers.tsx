import React from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';

interface ProviderStatus {
    key: string;
    label: string;
    configured: boolean;
}

interface FailedEntitlement {
    id: number;
    provisioning_status: string;
    provisioning_note: string | null;
    user: { email: string };
    tool: { name: string };
}

export default function AdminProviders({
    providers,
    failedEntitlements,
}: {
    providers: ProviderStatus[];
    failedEntitlements: FailedEntitlement[];
}) {
    return (
        <AdminLayout title="Providers & Provisioning">
            <Head title="Admin Providers" />

            <div className="space-y-6">
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <h2 className="text-base font-bold mb-4">Registered Provider Adapters</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {providers.map((p) => (
                            <div key={p.key} className="rounded-xl border border-[var(--oltag-border)] p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-sm">{p.label}</p>
                                    <p className="text-xs font-mono text-[var(--oltag-muted)]">{p.key}</p>
                                </div>
                                <StatusBadge
                                    status={p.configured ? 'operational' : 'requires_setup'}
                                    label={p.configured ? 'Configured' : 'Requires Setup'}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                    <div className="border-b border-[var(--oltag-border)] px-6 py-4">
                        <h2 className="text-base font-bold">Pending / Failed Provisioning Queue</h2>
                    </div>
                    {failedEntitlements.length === 0 ? (
                        <div className="p-6 text-sm text-[var(--oltag-muted)]">No provisioning failures recorded.</div>
                    ) : (
                        <div className="divide-y divide-[var(--oltag-border)]">
                            {failedEntitlements.map((e) => (
                                <div key={e.id} className="flex items-center justify-between px-6 py-4 gap-4">
                                    <div>
                                        <p className="font-semibold text-sm">
                                            {e.tool?.name} &bull; {e.user?.email}
                                        </p>
                                        <p className="text-xs text-[var(--oltag-muted)]">{e.provisioning_note}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={e.provisioning_status} />
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/admin/entitlements/${e.id}/retry`)}
                                            className="rounded-lg bg-[var(--oltag-primary)] px-3 py-1.5 text-xs font-semibold text-white"
                                        >
                                            Retry
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
