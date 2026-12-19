import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    Copy,
    ExternalLink,
    KeyRound,
    Landmark,
    RefreshCw,
    Settings,
    ShieldCheck,
} from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr, formatIstDate } from '@/lib/format';

interface RazorpayStatus {
    enabled: boolean;
    configured: boolean;
    keys_present: boolean;
    key_id_masked: string;
    webhook_configured: boolean;
    mode: string;
    dashboard_url: string;
    links: Record<string, string>;
}

interface RazorpayPaymentItem {
    id: string;
    order_id: string | null;
    amount: number;
    currency: string;
    status: string;
    method: string;
    email: string | null;
    contact: string | null;
    fee: number;
    tax: number;
    description: string | null;
    error_description: string | null;
    created_at: string | null;
}

interface RazorpaySettlementItem {
    id: string;
    amount: number;
    fees: number;
    tax: number;
    status: string;
    utr: string | null;
    created_at: string | null;
}

interface PaymentsFeed {
    connected: boolean;
    items: RazorpayPaymentItem[];
    error: string | null;
    fetched_at: string | null;
}

interface SettlementsFeed {
    connected: boolean;
    items: RazorpaySettlementItem[];
    error: string | null;
}

interface LocalSummary {
    captured_revenue_paise: number;
    paid_orders: number;
    pending_orders: number;
    refunded_orders: number;
}

const QUICK_LINKS = [
    { key: 'dashboard', label: 'Dashboard Home' },
    { key: 'payments', label: 'Payments' },
    { key: 'orders', label: 'Orders' },
    { key: 'settlements', label: 'Settlements' },
    { key: 'refunds', label: 'Refunds' },
    { key: 'webhooks', label: 'Webhooks' },
    { key: 'api_keys', label: 'API Keys' },
];

export default function AdminRazorpay({
    razorpayStatus,
    paymentsFeed,
    settlementsFeed,
    localSummary,
    webhookUrl,
}: {
    razorpayStatus: RazorpayStatus;
    paymentsFeed: PaymentsFeed;
    settlementsFeed: SettlementsFeed;
    localSummary: LocalSummary;
    webhookUrl: string;
}) {
    const [refreshing, setRefreshing] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleRefresh = () => {
        setRefreshing(true);
        router.post(
            '/admin/razorpay/refresh',
            {},
            {
                preserveScroll: true,
                onFinish: () => setRefreshing(false),
            }
        );
    };

    const copyWebhook = async () => {
        try {
            await navigator.clipboard.writeText(webhookUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    return (
        <AdminLayout title="Razorpay Dashboard">
            <Head title="Razorpay Dashboard" />

            {/* Header Hero Card */}
            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
                            <Landmark className="h-6 w-6" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-lg font-bold">Razorpay Merchant Console</h2>
                                <StatusBadge
                                    status={
                                        razorpayStatus.configured
                                            ? razorpayStatus.mode === 'live'
                                                ? 'active'
                                                : 'in_progress'
                                            : 'requires_setup'
                                    }
                                    label={
                                        razorpayStatus.configured
                                            ? `${razorpayStatus.mode.toUpperCase()} MODE`
                                            : razorpayStatus.keys_present
                                              ? 'Keys Saved (Disabled)'
                                              : 'Not Configured'
                                    }
                                />
                                <StatusBadge
                                    status={razorpayStatus.webhook_configured ? 'active' : 'pending'}
                                    label={razorpayStatus.webhook_configured ? 'Webhook Configured' : 'No Webhook Secret'}
                                />
                            </div>
                            <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                {razorpayStatus.keys_present
                                    ? `Key ID: ${razorpayStatus.key_id_masked} · API secrets remain encrypted server-side and are never sent to the browser.`
                                    : 'Add your Razorpay Key ID, Key Secret, and Webhook Secret in Settings to activate live payment syncing.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--oltag-border)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-60"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                            Refresh Live Data
                        </button>
                        <Link
                            href="/admin/settings"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--oltag-border)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
                        >
                            <Settings className="h-3.5 w-3.5" />
                            API Settings
                        </Link>
                        <a
                            href={razorpayStatus.dashboard_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                        >
                            Open Razorpay Dashboard
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                    </div>
                </div>

                {/* Security notice */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-sky-700" />
                    <p>
                        For security, Razorpay blocks embedding <strong>dashboard.razorpay.com</strong> in iframes and
                        does not allow automatic login using stored passwords. Sign in directly via the{' '}
                        <a
                            href={razorpayStatus.dashboard_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                        >
                            official Razorpay Dashboard
                        </a>
                        , while this panel securely syncs live payments and settlements over Razorpay&apos;s REST API.
                    </p>
                </div>

                {/* Quick deep-links */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {QUICK_LINKS.map((item) => {
                        const href = razorpayStatus.links?.[item.key] || razorpayStatus.dashboard_url;
                        return (
                            <a
                                key={item.key}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--oltag-border)] bg-[var(--oltag-bg)] px-3 py-1.5 text-xs font-medium text-[var(--oltag-text)] hover:border-sky-300 hover:bg-sky-50"
                            >
                                {item.label}
                                <ExternalLink className="h-3 w-3 text-[var(--oltag-muted)]" />
                            </a>
                        );
                    })}
                </div>
            </div>

            {/* Summary KPI Cards */}
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Site Revenue (Razorpay)</p>
                    <p className="mt-2 text-2xl font-extrabold">{formatInr(localSummary.captured_revenue_paise)}</p>
                </div>
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Paid Orders</p>
                    <p className="mt-2 text-2xl font-extrabold">{localSummary.paid_orders}</p>
                </div>
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Pending Orders</p>
                    <p className="mt-2 text-2xl font-extrabold">{localSummary.pending_orders}</p>
                </div>
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                    <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Refunded Orders</p>
                    <p className="mt-2 text-2xl font-extrabold">{localSummary.refunded_orders}</p>
                </div>
            </div>

            {/* Webhook Endpoint Card */}
            <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <KeyRound className="h-4 w-4 shrink-0 text-[var(--oltag-muted)]" />
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">
                                Razorpay Webhook Endpoint
                            </p>
                            <p className="mt-0.5 text-sm font-mono font-medium truncate">{webhookUrl}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={copyWebhook}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--oltag-border)] px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                    >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy URL'}
                    </button>
                </div>
            </div>

            {/* Live Payments Table */}
            <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--oltag-border)] px-6 py-4">
                    <div>
                        <h3 className="text-base font-bold">Recent Live Payments (Razorpay API)</h3>
                        {paymentsFeed.fetched_at && (
                            <p className="text-xs text-[var(--oltag-muted)]">
                                Last synced: {formatIstDate(paymentsFeed.fetched_at, true)}
                            </p>
                        )}
                    </div>
                    <a
                        href={razorpayStatus.links?.payments || razorpayStatus.dashboard_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--oltag-primary)] hover:underline"
                    >
                        View all on Razorpay
                        <ExternalLink className="h-3 w-3" />
                    </a>
                </div>

                {!razorpayStatus.keys_present ? (
                    <div className="p-8 text-center">
                        <p className="text-sm font-semibold">Razorpay API keys are not configured yet.</p>
                        <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                            Enter your Key ID and Key Secret in Admin Settings to display real-time payments here.
                        </p>
                        <Link
                            href="/admin/settings"
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                        >
                            Configure Razorpay Keys
                        </Link>
                    </div>
                ) : paymentsFeed.error ? (
                    <div className="p-6 text-sm text-red-700 bg-red-50/60">{paymentsFeed.error}</div>
                ) : paymentsFeed.items.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[var(--oltag-muted)]">
                        Connected to Razorpay API — no payments found yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                                <tr>
                                    <th className="px-6 py-3">Payment ID</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Method</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Date (IST)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--oltag-border)]">
                                {paymentsFeed.items.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-6 py-3 font-mono text-xs">
                                            <div className="font-semibold text-[var(--oltag-text)]">{p.id}</div>
                                            {p.order_id && (
                                                <div className="text-[var(--oltag-muted)]">{p.order_id}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-3 text-xs">
                                            <div>{p.email || '—'}</div>
                                            {p.contact && (
                                                <div className="text-[var(--oltag-muted)]">{p.contact}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-3 text-xs uppercase">{p.method}</td>
                                        <td className="px-6 py-3 font-semibold">{formatInr(p.amount)}</td>
                                        <td className="px-6 py-3">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-6 py-3 text-xs text-[var(--oltag-muted)]">
                                            {formatIstDate(p.created_at, true)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Recent Settlements */}
            {razorpayStatus.keys_present && (
                <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--oltag-border)] px-6 py-4">
                        <h3 className="text-base font-bold">Recent Settlements</h3>
                        <a
                            href={razorpayStatus.links?.settlements || razorpayStatus.dashboard_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--oltag-primary)] hover:underline"
                        >
                            Settlements report
                            <ExternalLink className="h-3 w-3" />
                        </a>
                    </div>
                    {settlementsFeed.error ? (
                        <div className="p-6 text-xs text-[var(--oltag-muted)]">{settlementsFeed.error}</div>
                    ) : settlementsFeed.items.length === 0 ? (
                        <div className="p-6 text-xs text-[var(--oltag-muted)]">No settlements recorded yet.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                                    <tr>
                                        <th className="px-6 py-3">Settlement ID</th>
                                        <th className="px-6 py-3">UTR</th>
                                        <th className="px-6 py-3">Amount</th>
                                        <th className="px-6 py-3">Fees</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Date (IST)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--oltag-border)]">
                                    {settlementsFeed.items.map((s) => (
                                        <tr key={s.id}>
                                            <td className="px-6 py-3 font-mono text-xs font-semibold">{s.id}</td>
                                            <td className="px-6 py-3 font-mono text-xs text-[var(--oltag-muted)]">
                                                {s.utr || '—'}
                                            </td>
                                            <td className="px-6 py-3 font-semibold">{formatInr(s.amount)}</td>
                                            <td className="px-6 py-3 text-xs text-[var(--oltag-muted)]">
                                                {formatInr(s.fees + s.tax)}
                                            </td>
                                            <td className="px-6 py-3">
                                                <StatusBadge status={s.status} />
                                            </td>
                                            <td className="px-6 py-3 text-xs text-[var(--oltag-muted)]">
                                                {formatIstDate(s.created_at, true)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </AdminLayout>
    );
}
