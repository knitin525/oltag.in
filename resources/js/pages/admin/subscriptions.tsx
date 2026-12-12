import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface SubRow {
    id: number;
    status: string;
    starts_at: string;
    expires_at: string;
    user: { email: string };
    plan: { name: string };
}

export default function AdminSubscriptions({ subscriptions }: { subscriptions: { data: SubRow[] } }) {
    return (
        <AdminLayout title="Subscriptions">
            <Head title="Admin Subscriptions" />
            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                        <tr>
                            <th className="px-5 py-3">Customer</th>
                            <th className="px-5 py-3">Plan</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3">Starts (IST)</th>
                            <th className="px-5 py-3">Expires (IST)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--oltag-border)]">
                        {subscriptions.data.map((s) => (
                            <tr key={s.id}>
                                <td className="px-5 py-3 text-xs">{s.user?.email}</td>
                                <td className="px-5 py-3 font-semibold">{s.plan?.name}</td>
                                <td className="px-5 py-3"><StatusBadge status={s.status} /></td>
                                <td className="px-5 py-3 text-xs">{formatIstDate(s.starts_at, true)}</td>
                                <td className="px-5 py-3 text-xs">{formatIstDate(s.expires_at, true)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
