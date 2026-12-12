import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface Message {
    id: number;
    is_staff_reply: boolean;
    body: string;
    created_at: string;
    user: { name: string; role: string };
}

interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    messages: Message[];
}

export default function DashboardTicketShow({ ticket }: { ticket: Ticket }) {
    const { data, setData, post, processing, reset } = useForm({ body: '' });

    const reply = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/dashboard/tickets/${ticket.id}/reply`, { onSuccess: () => reset() });
    };

    return (
        <CustomerLayout title={`Ticket ${ticket.ticket_number}`}>
            <Head title={`Ticket ${ticket.ticket_number}`} />

            <div className="mb-4">
                <Link href="/dashboard/tickets" className="text-xs font-semibold text-[var(--oltag-primary)]">
                    &larr; Back to Tickets
                </Link>
            </div>

            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-6">
                <div className="flex items-center justify-between gap-4 border-b border-[var(--oltag-border)] pb-4">
                    <div>
                        <p className="text-xs font-semibold text-[var(--oltag-primary)]">{ticket.ticket_number}</p>
                        <h2 className="text-xl font-bold">{ticket.subject}</h2>
                    </div>
                    <StatusBadge status={ticket.status} />
                </div>

                <div className="space-y-4">
                    {ticket.messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`rounded-xl p-4 text-sm ${
                                msg.is_staff_reply
                                    ? 'border border-emerald-200 bg-emerald-50/70'
                                    : 'border border-[var(--oltag-border)] bg-[var(--oltag-bg)]'
                            }`}
                        >
                            <div className="flex justify-between text-xs text-[var(--oltag-muted)] mb-1.5">
                                <span className="font-semibold text-slate-800">
                                    {msg.user.name} {msg.is_staff_reply ? '(Oltag Support)' : '(You)'}
                                </span>
                                <span>{formatIstDate(msg.created_at, true)}</span>
                            </div>
                            <p className="whitespace-pre-line">{msg.body}</p>
                        </div>
                    ))}
                </div>

                {ticket.status !== 'closed' && (
                    <form onSubmit={reply} className="space-y-3 border-t border-[var(--oltag-border)] pt-4">
                        <textarea
                            rows={3}
                            value={data.body}
                            onChange={(e) => setData('body', e.target.value)}
                            placeholder="Write a reply..."
                            required
                            className="w-full rounded-xl border border-[var(--oltag-border)] p-3 text-sm"
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                        >
                            Send Reply
                        </button>
                    </form>
                )}
            </div>
        </CustomerLayout>
    );
}
