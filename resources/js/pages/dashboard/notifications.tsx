import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import CustomerLayout from '@/layouts/customer-layout';
import { formatIstDate } from '@/lib/format';

export default function DashboardNotifications({
    announcements,
    phone,
    preferences,
}: {
    announcements: { id: number; title: string; body: string; published_at: string }[];
    phone: string;
    preferences: {
        expiry_reminders: boolean;
        sms_reminders: boolean;
        whatsapp_reminders: boolean;
        announcements: boolean;
    };
}) {
    const { data, setData, post, processing } = useForm({
        phone: phone ?? '',
        expiry_reminders: preferences.expiry_reminders ?? true,
        sms_reminders: preferences.sms_reminders ?? true,
        whatsapp_reminders: preferences.whatsapp_reminders ?? true,
        announcements: preferences.announcements ?? true,
    });

    const save = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/notifications');
    };

    return (
        <CustomerLayout title="Announcements & Preferences">
            <Head title="Notifications" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={save}
                    className="lg:col-span-5 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4 h-fit"
                >
                    <h2 className="text-lg font-bold">24-Hour Expiry &amp; Alert Preferences</h2>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--oltag-muted)] mb-1.5">
                            WhatsApp / SMS Phone Number
                        </label>
                        <input
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className="w-full rounded-xl border border-[var(--oltag-border)] bg-white px-3.5 py-2.5 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                        />
                        <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                            Used to send automatic reactivation reminders 24 hours before plan expiry.
                        </p>
                    </div>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={data.expiry_reminders}
                            onChange={(e) => setData('expiry_reminders', e.target.checked)}
                            className="h-4 w-4 accent-[var(--oltag-primary)]"
                        />
                        24-hour subscription expiry reminders
                    </label>
                    <label className="flex items-center gap-3 text-sm pl-5">
                        <input
                            type="checkbox"
                            checked={data.sms_reminders}
                            onChange={(e) => setData('sms_reminders', e.target.checked)}
                            className="h-4 w-4 accent-[var(--oltag-primary)]"
                        />
                        Send reminder via SMS
                    </label>
                    <label className="flex items-center gap-3 text-sm pl-5">
                        <input
                            type="checkbox"
                            checked={data.whatsapp_reminders}
                            onChange={(e) => setData('whatsapp_reminders', e.target.checked)}
                            className="h-4 w-4 accent-[var(--oltag-primary)]"
                        />
                        Send reminder via WhatsApp
                    </label>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={data.announcements}
                            onChange={(e) => setData('announcements', e.target.checked)}
                            className="h-4 w-4 accent-[var(--oltag-primary)]"
                        />
                        Service status &amp; product announcements
                    </label>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-sm font-semibold text-white"
                    >
                        Save Preferences
                    </button>
                </form>

                <div className="lg:col-span-7 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4">
                    <h2 className="text-lg font-bold">Recent Service Announcements</h2>
                    {announcements.map((a) => (
                        <div key={a.id} className="rounded-xl bg-[var(--oltag-bg)] p-4">
                            <div className="flex justify-between gap-2">
                                <p className="font-semibold text-sm">{a.title}</p>
                                <span className="text-xs text-[var(--oltag-muted)]">
                                    {formatIstDate(a.published_at, true)}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-[var(--oltag-muted)]">{a.body}</p>
                        </div>
                    ))}
                </div>
            </div>
        </CustomerLayout>
    );
}
