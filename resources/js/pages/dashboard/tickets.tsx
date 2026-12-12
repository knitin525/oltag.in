import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    category: string;
    status: string;
    last_reply_at: string;
}

export default function DashboardTickets({ tickets }: { tickets: { data: Ticket[] } }) {
    const { data, setData, post, processing, reset } = useForm({
        subject: '',
        category: 'general',
        message: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/tickets', { onSuccess: () => reset() });
    };

    return (
        <CustomerLayout title="Support Tickets">
            <Head title="Support Tickets" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={submit}
                    className="lg:col-span-5 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4 h-fit"
                >
                    <h2 className="text-lg font-bold">Open New Ticket</h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                        <select
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        >
                            <option value="general">General</option>
                            <option value="billing">Billing &amp; Invoices</option>
                            <option value="technical">Tool Provisioning / Access</option>
                            <option value="refund">Refund Request</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                        <input
                            type="text"
                            value={data.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                            required
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                        <textarea
                            rows={4}
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            required
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                        {processing ? 'Creating...' : 'Create Ticket'}
                    </button>
                </form>

                <div className="lg:col-span-7 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                    <div className="border-b border-[var(--oltag-border)] px-6 py-4">
                        <h2 className="text-base font-bold">Your Tickets</h2>
                    </div>
                    {tickets.data.length === 0 ? (
                        <div className="p-8 text-center text-sm text-[var(--oltag-muted)]">No support tickets yet.</div>
                    ) : (
                        <div className="divide-y divide-[var(--oltag-border)]">
                            {tickets.data.map((t) => (
                                <Link
                                    key={t.id}
                                    href={`/dashboard/tickets/${t.id}`}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-slate-50"
                                >
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--oltag-primary)]">
                                            {t.ticket_number} &bull; {t.category}
                                        </p>
                                        <p className="font-semibold text-sm">{t.subject}</p>
                                        <p className="text-xs text-[var(--oltag-muted)]">
                                            Updated: {formatIstDate(t.last_reply_at, true)}
                                        </p>
                                    </div>
                                    <StatusBadge status={t.status} />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </CustomerLayout>
    );
}
