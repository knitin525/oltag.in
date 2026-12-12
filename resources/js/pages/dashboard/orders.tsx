import React from 'react';
import { Head, Link } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr, formatIstDate } from '@/lib/format';

interface OrderItem {
    id: number;
    order_number: string;
    total_paise: number;
    status: string;
    created_at: string;
    items: { id: number; title_snapshot: string }[];
}

export default function DashboardOrders({ orders }: { orders: { data: OrderItem[] } }) {
    return (
        <CustomerLayout title="Orders & Invoices">
            <Head title="Orders & Invoices" />

            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                {orders.data.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[var(--oltag-muted)]">No orders yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                                <tr>
                                    <th className="px-6 py-3">Order #</th>
                                    <th className="px-6 py-3">Item</th>
                                    <th className="px-6 py-3">Date (IST)</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--oltag-border)]">
                                {orders.data.map((order) => (
                                    <tr key={order.id}>
                                        <td className="px-6 py-4 font-semibold">{order.order_number}</td>
                                        <td className="px-6 py-4">{order.items.map((i) => i.title_snapshot).join(', ')}</td>
                                        <td className="px-6 py-4 text-xs text-[var(--oltag-muted)]">
                                            {formatIstDate(order.created_at, true)}
                                        </td>
                                        <td className="px-6 py-4 font-semibold">{formatInr(order.total_paise)}</td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-3">
                                            <Link
                                                href={`/dashboard/orders/${order.id}`}
                                                className="text-xs font-semibold text-[var(--oltag-primary)] hover:underline"
                                            >
                                                View
                                            </Link>
                                            <a
                                                href={`/dashboard/orders/${order.id}/invoice`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-semibold text-slate-600 hover:underline"
                                            >
                                                Invoice
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </CustomerLayout>
    );
}
