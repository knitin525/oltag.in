import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { formatIstDate } from '@/lib/format';

interface AuditRow {
    id: number;
    action: string;
    target_type: string | null;
    target_id: number | null;
    ip_address: string | null;
    created_at: string;
    actor: { email: string } | null;
}

export default function AdminAuditLogs({ logs }: { logs: { data: AuditRow[] } }) {
    return (
        <AdminLayout title="Audit Logs">
            <Head title="Admin Audit Logs" />
            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                        <tr>
                            <th className="px-5 py-3">Time (IST)</th>
                            <th className="px-5 py-3">Actor</th>
                            <th className="px-5 py-3">Action</th>
                            <th className="px-5 py-3">Target</th>
                            <th className="px-5 py-3">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--oltag-border)]">
                        {logs.data.map((l) => (
                            <tr key={l.id}>
                                <td className="px-5 py-3 text-xs">{formatIstDate(l.created_at, true)}</td>
                                <td className="px-5 py-3 text-xs">{l.actor?.email || 'System'}</td>
                                <td className="px-5 py-3 font-mono text-xs font-semibold">{l.action}</td>
                                <td className="px-5 py-3 text-xs text-[var(--oltag-muted)]">
                                    {l.target_type ? `${l.target_type} #${l.target_id}` : '—'}
                                </td>
                                <td className="px-5 py-3 text-xs">{l.ip_address || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
