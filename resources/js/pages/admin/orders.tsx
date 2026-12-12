import React from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr, formatIstDate } from '@/lib/format';

interface OrderRow {
    id: number;
    order_number: string;
    total_paise: number;
    status: string;
    created_at: string;
    user: { email: string };
    items: { title_snapshot: string }[];
}

export default function AdminOrders({ orders }: { orders: { data: OrderRow[] } }) {
    const { auth } = usePage().props as { auth?: { user?: { role: string } } };
    const isAdmin = auth?.user?.role === 'admin';

    const refund = (id: number) => {
        const reason = window.prompt('Enter refund reason:');
        if (reason) {
            router.post(`/admin/orders/${id}/refund`, { reason });
        }
    };

    return (
        <AdminLayout title="Orders & Refunds">
            <Head title="Admin Orders" />
            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                        <tr>
                            <th className="px-5 py-3">Order #</th>
                            <th className="px-5 py-3">Customer</th>
                            <th className="px-5 py-3">Items</th>
                            <th className="px-5 py-3">Total</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3">Date (IST)</th>
                            <th className="px-5 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--oltag-border)]">
                        {orders.data.map((o) => (
                            <tr key={o.id}>
                                <td className="px-5 py-3 font-semibold">{o.order_number}</td>
                                <td className="px-5 py-3 text-xs">{o.user?.email}</td>
                                <td className="px-5 py-3 text-xs">{o.items.map((i) => i.title_snapshot).join(', ')}</td>
                                <td className="px-5 py-3 font-semibold">{formatInr(o.total_paise)}</td>
                                <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                                <td className="px-5 py-3 text-xs text-[var(--oltag-muted)]">{formatIstDate(o.created_at, true)}</td>
                                <td className="px-5 py-3">
                                    {isAdmin && o.status === 'paid' && (
                                        <button
                                            type="button"
                                            onClick={() => refund(o.id)}
                                            className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                                        >
                                            Refund
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
