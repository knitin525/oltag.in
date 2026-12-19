import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface PortalIntegration {
    configured: boolean;
    connected: boolean;
    sso_configured?: boolean;
    redirect_on_login?: boolean;
    portal_url: string;
    member_url?: string;
    has_active_subscription: boolean;
    portal_user_id: number | null;
    portal_login: string | null;
    subscriptions: { product_id: number | string; expires_at: string }[];
    resources: string[];
    error: string | null;
}

interface DashboardProps {
    activeSubscriptions: {
        id: number;
        status: string;
        expires_at: string;
        plan: { id: number; name: string; slug: string; type: string };
    }[];
    toolEntitlements: {
        id: number;
        provisioning_status: string;
        expires_at: string | null;
        tool: { id: number; name: string; slug: string; availability_status: string; usage_limit_label: string | null };
    }[];
    announcements: { id: number; title: string; body: string; published_at: string }[];
    portalIntegration?: PortalIntegration;
    stats: { active_subscriptions: number; active_tools: number; open_tickets: number };
}

export default function DashboardIndex({
    activeSubscriptions,
    toolEntitlements,
    announcements,
    portalIntegration,
    stats,
}: DashboardProps) {
    const syncPortal = () => {
        router.post('/dashboard/portal/sync');
    };
    return (
        <CustomerLayout title="Dashboard Overview">
            <Head title="Dashboard" />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Active Subscriptions</p>
                    <p className="mt-2 text-3xl font-extrabold">{stats.active_subscriptions}</p>
                </div>
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Accessible Tools</p>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--oltag-primary)]">{stats.active_tools}</p>
                </div>
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Open Support Tickets</p>
                    <p className="mt-2 text-3xl font-extrabold">{stats.open_tickets}</p>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Active Subscriptions */}
                <div className="lg:col-span-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold">Active Plans &amp; Expiry</h2>
                        <Link href="/dashboard/subscriptions" className="text-xs font-semibold text-[var(--oltag-primary)]">
                            View all &rarr;
                        </Link>
                    </div>
                    {activeSubscriptions.length === 0 ? (
                        <div className="mt-4 rounded-xl bg-[var(--oltag-bg)] p-5 text-sm text-[var(--oltag-muted)]">
                            You have no active subscriptions yet.{' '}
                            <Link href="/pricing" className="font-semibold text-[var(--oltag-primary)] underline">
                                Browse plans
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {activeSubscriptions.map((sub) => (
                                <div
                                    key={sub.id}
                                    className="flex items-center justify-between rounded-xl border border-[var(--oltag-border)] p-4"
                                >
                                    <div>
                                        <p className="font-semibold text-sm">{sub.plan?.name}</p>
                                        <p className="text-xs text-[var(--oltag-muted)]">
                                            Expires (IST): {formatIstDate(sub.expires_at, true)}
                                        </p>
                                    </div>
                                    <StatusBadge status={sub.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* My Tools Quick List */}
                <div className="lg:col-span-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold">My Tools</h2>
                        <Link href="/dashboard/tools" className="text-xs font-semibold text-[var(--oltag-primary)]">
                            Open My Tools &rarr;
                        </Link>
                    </div>
                    {toolEntitlements.length === 0 ? (
                        <div className="mt-4 rounded-xl bg-[var(--oltag-bg)] p-5 text-sm text-[var(--oltag-muted)]">
                            Purchased tools will appear here once your subscription is active.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {toolEntitlements.map((ent) => (
                                <div
                                    key={ent.id}
                                    className="flex items-center justify-between rounded-xl border border-[var(--oltag-border)] p-4"
                                >
                                    <div>
                                        <p className="font-semibold text-sm">{ent.tool?.name}</p>
                                        <p className="text-xs text-[var(--oltag-muted)]">
                                            {ent.tool?.usage_limit_label || 'Configured allowance'}
                                        </p>
                                    </div>
                                    <StatusBadge status={ent.provisioning_status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* App Portal Integration */}
            {portalIntegration && (
                <div className="mt-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold">Tools Portal (app.oltagdigital.in)</h2>
                                <StatusBadge
                                    status={
                                        portalIntegration.has_active_subscription
                                            ? 'active'
                                            : portalIntegration.configured
                                              ? 'pending'
                                              : 'inactive'
                                    }
                                />
                            </div>
                            <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                {portalIntegration.has_active_subscription
                                    ? `Active portal subscription synced${portalIntegration.portal_login ? ` (${portalIntegration.portal_login})` : ''}.`
                                    : portalIntegration.error
                                      ? portalIntegration.error
                                      : portalIntegration.configured
                                        ? 'No active subscription detected on app.oltagdigital.in yet.'
                                        : 'Open your member dashboard on app.oltagdigital.in/member directly or ask admin to configure API/SSO sync.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {portalIntegration.configured && (
                                <button
                                    type="button"
                                    onClick={syncPortal}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--oltag-border)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    Sync Subscription
                                </button>
                            )}
                            <a
                                href="/dashboard/portal/open"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                            >
                                Open Member Dashboard
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>

                    {portalIntegration.subscriptions.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {portalIntegration.subscriptions.map((sub) => (
                                <div
                                    key={String(sub.product_id)}
                                    className="rounded-xl border border-[var(--oltag-border)] bg-[var(--oltag-bg)] p-3.5 text-xs"
                                >
                                    <p className="font-semibold">Portal Product #{sub.product_id}</p>
                                    <p className="mt-1 text-[var(--oltag-muted)]">Expires: {sub.expires_at}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {announcements.length > 0 && (
                <div className="mt-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold">Service Announcements</h2>
                        <Link href="/dashboard/notifications" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--oltag-primary)]">
                            Preferences <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {announcements.map((a) => (
                            <div key={a.id} className="rounded-xl bg-[var(--oltag-bg)] p-4">
                                <p className="font-semibold text-sm">{a.title}</p>
                                <p className="mt-1 text-xs text-[var(--oltag-muted)]">{a.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </CustomerLayout>
    );
}
