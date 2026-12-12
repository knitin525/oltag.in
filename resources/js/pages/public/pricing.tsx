import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { formatInr } from '@/lib/format';

interface Plan {
    id: number;
    name: string;
    slug: string;
    type: string;
    description: string;
    billing_duration_days: number;
    price_paise: number;
    tax_inclusive: boolean;
    auto_renew_supported: boolean;
    refund_rule: string | null;
    is_featured: boolean;
    fulfillment_ready: boolean;
    tools: { id: number; name: string; slug: string; usage_allowance_label: string | null }[];
}

export default function Pricing({ plans }: { plans: Plan[] }) {
    return (
        <PublicLayout>
            <Head title="Pricing & Plans" />

            <section className="bg-[var(--oltag-navy)] py-14 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-3xl font-bold sm:text-4xl">Simple, Fixed-Duration Plans in INR</h1>
                    <p className="mt-3 max-w-2xl mx-auto text-sm text-slate-300">
                        Compare individual tool subscriptions and multi-tool bundles. Manual renewal is enabled by default.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`flex flex-col rounded-2xl border bg-[var(--oltag-surface)] p-6 ${
                                plan.is_featured
                                    ? 'border-[var(--oltag-primary)] ring-2 ring-[var(--oltag-primary)]/15 shadow-md'
                                    : 'border-[var(--oltag-border)] shadow-sm'
                            }`}
                        >
                            <span className="inline-block w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                                {plan.type}
                            </span>
                            <h2 className="mt-3 text-xl font-bold">{plan.name}</h2>
                            <p className="mt-1.5 text-xs text-[var(--oltag-muted)]">{plan.description}</p>

                            <div className="mt-5 flex items-baseline gap-1">
                                <span className="text-3xl font-extrabold">{formatInr(plan.price_paise)}</span>
                                <span className="text-xs text-[var(--oltag-muted)]">/ {plan.billing_duration_days} days</span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">
                                {plan.tax_inclusive ? 'Inclusive of applicable taxes' : 'Taxes calculated at checkout'}
                            </p>

                            <ul className="mt-5 flex-1 space-y-2 border-t border-[var(--oltag-border)] pt-4 text-xs">
                                {plan.tools.map((t) => (
                                    <li key={t.id} className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--oltag-primary)]" />
                                        <span>
                                            <Link href={`/tools/${t.slug}`} className="font-medium hover:underline">
                                                {t.name}
                                            </Link>
                                            {t.usage_allowance_label ? ` — ${t.usage_allowance_label}` : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-6">
                                {plan.fulfillment_ready ? (
                                    <Link
                                        href={`/checkout/plan/${plan.slug}`}
                                        className="block w-full rounded-xl bg-[var(--oltag-primary)] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                                    >
                                        Continue to Checkout
                                    </Link>
                                ) : (
                                    <span className="block w-full rounded-xl bg-slate-100 px-4 py-2.5 text-center text-xs font-semibold text-slate-500">
                                        Requires Setup
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
