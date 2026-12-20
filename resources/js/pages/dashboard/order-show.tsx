import React from 'react';
import { Head, Link } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr, formatIstDate } from '@/lib/format';

interface OrderDetail {
    id: number;
    order_number: string;
    subtotal_paise: number;
    discount_paise: number;
    tax_paise: number;
    total_paise: number;
    status: string;
    payment_gateway: string;
    created_at: string;
    paid_at: string | null;
    items: {
        id: number;
        title_snapshot: string;
        item_type: string;
        duration_days_snapshot: number | null;
        total_paise: number;
    }[];
}

export default function DashboardOrderShow({ order }: { order: OrderDetail }) {
    return (
        <CustomerLayout title={`Order ${order.order_number}`}>
            <Head title={`Order ${order.order_number}`} />

            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold">{order.order_number}</h2>
                        <p className="text-xs text-[var(--oltag-muted)]">
                            Created: {formatIstDate(order.created_at, true)} &bull; Gateway: {order.payment_gateway}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <StatusBadge status={order.status} />
                        <a
                            href={`/dashboard/orders/${order.id}/invoice`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                        >
                            Download Invoice
                        </a>
                    </div>
                </div>

                <div className="rounded-xl bg-[var(--oltag-bg)] p-4 space-y-2 text-sm">
                    {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                            <span>
                                {item.title_snapshot}{' '}
                                {item.duration_days_snapshot ? `(${item.duration_days_snapshot} days)` : ''}
                            </span>
                            <span className="font-semibold">{formatInr(item.total_paise)}</span>
                        </div>
                    ))}
                    <div className="border-t border-[var(--oltag-border)] pt-2 flex justify-between font-bold">
                        <span>Total</span>
                        <span>{formatInr(order.total_paise)}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {order.status === 'paid' && (
                        <a
                            href="/dashboard/portal/open"
                            className="inline-block rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                        >
                            Open Member Dashboard &rarr;
                        </a>
                    )}
                    {order.status === 'pending' && (
                        <Link
                            href={`/checkout/orders/${order.id}/payment`}
                            className="inline-block rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white"
                        >
                            Complete Pending Payment
                        </Link>
                    )}
                </div>
            </div>
        </CustomerLayout>
    );
}
