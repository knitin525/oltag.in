import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';

interface TicketRow {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    user: { email: string };
    messages: { id: number; body: string; is_staff_reply: boolean; user: { name: string } }[];
}

export default function AdminTickets({ tickets }: { tickets: { data: TicketRow[] } }) {
    const [replyBody, setReplyBody] = useState<Record<number, string>>({});
    const [replyStatus, setReplyStatus] = useState<Record<number, string>>({});

    const annForm = useForm({ title: '', body: '', type: 'info' });

    const submitReply = (ticketId: number) => {
        router.post(`/admin/tickets/${ticketId}/reply`, {
            body: replyBody[ticketId] || '',
            status: replyStatus[ticketId] || 'waiting_customer',
        });
    };

    const submitAnn = (e: React.FormEvent) => {
        e.preventDefault();
        annForm.post('/admin/announcements', { onSuccess: () => annForm.reset('title', 'body') });
    };

    return (
        <AdminLayout title="Support Tickets & Announcements">
            <Head title="Admin Support" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={submitAnn}
                    className="lg:col-span-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3 h-fit"
                >
                    <h2 className="text-base font-bold">Publish Announcement</h2>
                    <input
                        type="text"
                        placeholder="Title"
                        value={annForm.data.title}
                        onChange={(e) => annForm.setData('title', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <select
                        value={annForm.data.type}
                        onChange={(e) => annForm.setData('type', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="maintenance">Maintenance</option>
                    </select>
                    <textarea
                        rows={3}
                        placeholder="Announcement message"
                        value={annForm.data.body}
                        onChange={(e) => annForm.setData('body', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={annForm.processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white"
                    >
                        Publish
                    </button>
                </form>

                <div className="lg:col-span-8 space-y-4">
                    {tickets.data.map((t) => (
                        <div key={t.id} className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <span className="text-xs font-semibold text-[var(--oltag-primary)]">
                                        {t.ticket_number} &bull; {t.user?.email}
                                    </span>
                                    <h3 className="font-bold text-sm">{t.subject}</h3>
                                </div>
                                <StatusBadge status={t.status} />
                            </div>
                            <div className="space-y-2 text-xs">
                                {t.messages.map((m) => (
                                    <div key={m.id} className="rounded-lg bg-[var(--oltag-bg)] p-2.5">
                                        <strong>{m.user?.name}:</strong> {m.body}
                                    </div>
                                ))}
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2 pt-2">
                                <input
                                    type="text"
                                    placeholder="Write staff reply..."
                                    value={replyBody[t.id] || ''}
                                    onChange={(e) => setReplyBody({ ...replyBody, [t.id]: e.target.value })}
                                    className="flex-1 rounded-lg border border-[var(--oltag-border)] px-3 py-1.5 text-sm"
                                />
                                <select
                                    value={replyStatus[t.id] || 'waiting_customer'}
                                    onChange={(e) => setReplyStatus({ ...replyStatus, [t.id]: e.target.value })}
                                    className="rounded-lg border border-[var(--oltag-border)] px-2 py-1.5 text-xs"
                                >
                                    <option value="in_progress">In Progress</option>
                                    <option value="waiting_customer">Waiting Customer</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() => submitReply(t.id)}
                                    className="rounded-lg bg-[var(--oltag-primary)] px-4 py-1.5 text-xs font-semibold text-white"
                                >
                                    Send
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
