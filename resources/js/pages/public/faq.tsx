import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';

interface FaqItem {
    id: number;
    category: string;
    question: string;
    answer: string;
}

export default function FaqPage({ faqs }: { faqs: FaqItem[] }) {
    const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

    return (
        <PublicLayout>
            <Head title="Frequently Asked Questions" />
            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Frequently Asked Questions</h1>
                    <p className="mt-2 text-sm text-slate-300">
                        Answers about INR billing, manual renewals, tool access, and refunds.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-3">
                {faqs.map((faq) => {
                    const isOpen = openId === faq.id;
                    return (
                        <div
                            key={faq.id}
                            className="rounded-xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)]"
                        >
                            <button
                                type="button"
                                onClick={() => setOpenId(isOpen ? null : faq.id)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between px-5 py-4 text-left"
                            >
                                <div>
                                    <span className="text-[11px] font-semibold uppercase text-[var(--oltag-primary)]">
                                        {faq.category}
                                    </span>
                                    <p className="text-sm font-semibold text-[var(--oltag-text)]">{faq.question}</p>
                                </div>
                                <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isOpen && (
                                <div className="border-t border-[var(--oltag-border)] px-5 py-4 text-sm text-[var(--oltag-muted)]">
                                    {faq.answer}
                                </div>
                            )}
                        </div>
                    );
                })}
            </section>
        </PublicLayout>
    );
}
