import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

export default function Contact() {
    const { data, setData, post, processing, errors } = useForm({
        subject: '',
        category: 'general',
        message: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact');
    };

    return (
        <PublicLayout>
            <Head title="Contact & Support" />
            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Contact &amp; Support</h1>
                    <p className="mt-2 text-sm text-slate-300">
                        Open a tracked support ticket from your account or reach us directly via email or phone.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-5 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4">
                    <h2 className="text-lg font-bold">Oltag Digital Support</h2>
                    <div className="text-sm space-y-2 text-[var(--oltag-muted)]">
                        <p>
                            Email:{' '}
                            <a href="mailto:Olltagdigital@gmail.com" className="font-medium text-[var(--oltag-primary)]">
                                Olltagdigital@gmail.com
                            </a>
                        </p>
                        <p>
                            Phone / WhatsApp:{' '}
                            <a href="tel:+918433163311" className="font-medium text-[var(--oltag-primary)]">
                                +91 8433163311
                            </a>
                        </p>
                        <p>Timezone: Asia/Kolkata (IST)</p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="md:col-span-7 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4"
                >
                    <h2 className="text-lg font-bold">Submit a Support Request</h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                        <select
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        >
                            <option value="general">General Inquiry</option>
                            <option value="billing">Billing &amp; INR Payments</option>
                            <option value="technical">Tool Access &amp; Provisioning</option>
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
                        {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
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
                        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)] disabled:opacity-50"
                    >
                        {processing ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                </form>
            </section>
        </PublicLayout>
    );
}
