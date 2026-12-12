import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Play } from 'lucide-react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface ToolEntitlement {
    id: number;
    status: string;
    provisioning_status: string;
    provisioning_note: string | null;
    expires_at: string | null;
    usage_count_today: number;
    tool: {
        id: number;
        name: string;
        slug: string;
        availability_status: string;
        usage_limit_label: string | null;
        usage_limit_daily: number | null;
        category?: { name: string };
    };
    subscription?: { plan?: { name: string } };
}

export default function DashboardTools({ entitlements }: { entitlements: ToolEntitlement[] }) {
    const launch = (toolId: number) => {
        router.post(`/dashboard/tools/${toolId}/launch`);
    };

    return (
        <CustomerLayout title="My Tools">
            <Head title="My Tools" />

            {entitlements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-12 text-center">
                    <h2 className="text-lg font-bold">No tools unlocked yet</h2>
                    <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                        Choose an individual tool plan or bundle to start accessing tools from your dashboard.
                    </p>
                    <Link
                        href="/pricing"
                        className="mt-4 inline-block rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        Explore Plans
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {entitlements.map((ent) => {
                        const canLaunch =
                            ent.status === 'active' &&
                            ent.provisioning_status === 'provisioned' &&
                            ent.tool.availability_status === 'available';

                        return (
                            <div
                                key={ent.id}
                                className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                            {ent.tool.category?.name}
                                        </span>
                                        <div className="flex gap-1.5">
                                            <StatusBadge status={ent.status} />
                                            <StatusBadge status={ent.provisioning_status} />
                                        </div>
                                    </div>
                                    <h2 className="mt-2 text-lg font-bold">{ent.tool.name}</h2>
                                    <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                        Plan: {ent.subscription?.plan?.name || 'Direct Entitlement'} &bull; Expires:{' '}
                                        {formatIstDate(ent.expires_at, true)}
                                    </p>

                                    <div className="mt-4 rounded-xl bg-[var(--oltag-bg)] p-3 text-xs space-y-1">
                                        <p>
                                            <span className="text-[var(--oltag-muted)]">Configured Allowance:</span>{' '}
                                            <strong>{ent.tool.usage_limit_label || 'Fair use'}</strong>
                                        </p>
                                        {ent.tool.usage_limit_daily !== null && (
                                            <p>
                                                <span className="text-[var(--oltag-muted)]">Measured Launches Today:</span>{' '}
                                                <strong>
                                                    {ent.usage_count_today} / {ent.tool.usage_limit_daily}
                                                </strong>
                                            </p>
                                        )}
                                        {ent.provisioning_note && (
                                            <p className="text-slate-600">{ent.provisioning_note}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3">
                                    <Link
                                        href={`/tools/${ent.tool.slug}`}
                                        className="text-xs font-semibold text-[var(--oltag-muted)] hover:text-[var(--oltag-primary)]"
                                    >
                                        Tool details
                                    </Link>
                                    <button
                                        type="button"
                                        disabled={!canLaunch}
                                        onClick={() => launch(ent.tool.id)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--oltag-primary-hover)] disabled:opacity-40"
                                    >
                                        <Play className="h-3.5 w-3.5" />
                                        Launch Tool
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </CustomerLayout>
    );
}
