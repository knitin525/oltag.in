import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr, formatIstDate } from '@/lib/format';

interface SubItem {
    id: number;
    status: string;
    starts_at: string;
    expires_at: string;
    plan: {
        id: number;
        name: string;
        slug: string;
        type: string;
        billing_duration_days: number;
        price_paise: number;
    };
}

interface PortalIntegration {
    configured: boolean;
    connected: boolean;
    sso_configured?: boolean;
    portal_url: string;
    member_url?: string;
    has_active_subscription: boolean;
    portal_user_id: number | null;
    portal_login: string | null;
    subscriptions: { product_id: number | string; expires_at: string }[];
    error: string | null;
}

export default function DashboardSubscriptions({
    subscriptions,
    portalIntegration,
}: {
    subscriptions: { data: SubItem[] };
    portalIntegration?: PortalIntegration;
}) {
    const cancel = (id: number) => {
        router.post(`/dashboard/subscriptions/${id}/cancel`);
    };

    const syncPortal = () => {
        router.post('/dashboard/portal/sync');
    };

    return (
        <CustomerLayout title="Subscriptions">
            <Head title="Subscriptions" />

            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                <div className="border-b border-[var(--oltag-border)] px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-bold">Your Subscriptions</h2>
                    <Link
                        href="/pricing"
                        className="rounded-lg bg-[var(--oltag-primary)] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                        Add / Renew Plan
                    </Link>
                </div>

                {subscriptions.data.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[var(--oltag-muted)]">
                        No subscriptions found.
                    </div>
                ) : (
                    <div className="divide-y divide-[var(--oltag-border)]">
                        {subscriptions.data.map((sub) => (
                            <div
                                key={sub.id}
                                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-sm">{sub.plan.name}</p>
                                        <StatusBadge status={sub.status} />
                                    </div>
                                    <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                        {formatInr(sub.plan.price_paise)} / {sub.plan.billing_duration_days} days &bull;
                                        Started: {formatIstDate(sub.starts_at)} &bull; Expires (IST):{' '}
                                        {formatIstDate(sub.expires_at, true)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/checkout/plan/${sub.plan.slug}`}
                                        className="rounded-lg border border-[var(--oltag-border)] px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                                    >
                                        Renew
                                    </Link>
                                    {sub.status === 'active' && (
                                        <button
                                            type="button"
                                            onClick={() => cancel(sub.id)}
                                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                                        >
                                            Cancel at Period End
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {portalIntegration && (
                <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold">app.oltagdigital.in Subscriptions</h3>
                                <StatusBadge status={portalIntegration.has_active_subscription ? 'active' : 'inactive'} />
                            </div>
                            <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                {portalIntegration.has_active_subscription
                                    ? `${portalIntegration.subscriptions.length} active portal subscription(s)`
                                    : portalIntegration.error
                                      ? portalIntegration.error
                                      : 'Sync your active plan or open the member dashboard directly.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {portalIntegration.configured && (
                                <button
                                    type="button"
                                    onClick={syncPortal}
                                    className="rounded-lg border border-[var(--oltag-border)] px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-50"
                                >
                                    Sync Portal
                                </button>
                            )}
                            <a
                                href="/dashboard/portal/open"
                                className="rounded-lg bg-[var(--oltag-primary)] px-3.5 py-1.5 text-xs font-semibold text-white"
                            >
                                Open Member Dashboard
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </CustomerLayout>
    );
}
