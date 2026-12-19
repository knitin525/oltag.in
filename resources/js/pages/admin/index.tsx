import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ExternalLink, Landmark } from 'lucide-react';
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
}

interface Metrics {
    captured_revenue_paise: number;
    refunded_paise: number;
    paid_orders: number;
    active_subscriptions: number;
    provisioning_issues: number;
    open_tickets: number;
    total_users: number;
}

interface OrderRow {
    id: number;
    order_number: string;
    total_paise: number;
    status: string;
    created_at: string;
    user: { name: string; email: string };
    items: { title_snapshot: string }[];
}

export default function AdminIndex({
    metrics,
    recentOrders,
    razorpayStatus,
}: {
    metrics: Metrics;
    recentOrders: OrderRow[];
    razorpayStatus?: RazorpayStatus;
}) {
    const { auth } = usePage().props as { auth?: { user?: { role: string } } };
    const isAdmin = auth?.user?.role === 'admin';

    const cards = [
        { label: 'Captured Revenue', value: formatInr(metrics.captured_revenue_paise) },
        { label: 'Refunded Total', value: formatInr(metrics.refunded_paise) },
        { label: 'Paid Orders', value: metrics.paid_orders },
        { label: 'Active Subscriptions', value: metrics.active_subscriptions },
        { label: 'Provisioning Issues', value: metrics.provisioning_issues },
        { label: 'Open Tickets', value: metrics.open_tickets },
        { label: 'Total Users', value: metrics.total_users },
    ];

    return (
        <AdminLayout title="Admin Overview & Reports">
            <Head title="Admin Overview" />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {cards.map((c) => (
                    <div key={c.label} className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5">
                        <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">{c.label}</p>
                        <p className="mt-2 text-2xl font-extrabold">{c.value}</p>
                    </div>
                ))}
            </div>

            {isAdmin && razorpayStatus && (
                <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
                                <Landmark className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-bold">Razorpay Payment Console</h2>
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
                                                : 'Setup Needed'
                                        }
                                    />
                                    {razorpayStatus.webhook_configured && (
                                        <StatusBadge status="active" label="Webhook Ready" />
                                    )}
                                </div>
                                <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                    {razorpayStatus.keys_present
                                        ? `API Key: ${razorpayStatus.key_id_masked} · Sync payments, settlements, and refunds securely server-side.`
                                        : 'Configure Razorpay API keys in Settings to sync live payments and settlements here.'}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/admin/razorpay"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--oltag-border)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
                            >
                                Open Panel View
                            </Link>
                            <a
                                href={razorpayStatus.dashboard_url || 'https://dashboard.razorpay.com/app/dashboard'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                            >
                                Razorpay Dashboard
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                <div className="border-b border-[var(--oltag-border)] px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-bold">Recent Orders</h2>
                    <Link href="/admin/orders" className="text-xs font-semibold text-[var(--oltag-primary)]">
                        Manage all &rarr;
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                            <tr>
                                <th className="px-6 py-3">Order #</th>
                                <th className="px-6 py-3">Customer</th>
                                <th className="px-6 py-3">Items</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Date (IST)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--oltag-border)]">
                            {recentOrders.map((o) => (
                                <tr key={o.id}>
                                    <td className="px-6 py-3 font-semibold">{o.order_number}</td>
                                    <td className="px-6 py-3 text-xs">{o.user?.email}</td>
                                    <td className="px-6 py-3 text-xs">{o.items.map((i) => i.title_snapshot).join(', ')}</td>
                                    <td className="px-6 py-3 font-semibold">{formatInr(o.total_paise)}</td>
                                    <td className="px-6 py-3"><StatusBadge status={o.status} /></td>
                                    <td className="px-6 py-3 text-xs text-[var(--oltag-muted)]">{formatIstDate(o.created_at, true)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
