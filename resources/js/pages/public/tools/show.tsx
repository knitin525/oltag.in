import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr } from '@/lib/format';

interface ToolDetailProps {
    tool: {
        id: number;
        name: string;
        slug: string;
        short_description: string;
        intended_use: string | null;
        capabilities: string[] | null;
        limitations: string[] | null;
        image_path: string | null;
        access_method: string;
        availability_status: string;
        availability_note: string | null;
        usage_limit_label: string | null;
        purchasable: boolean;
        category?: { name: string; slug: string };
        plans: {
            id: number;
            name: string;
            slug: string;
            type: string;
            billing_duration_days: number;
            price_paise: number;
        }[];
    };
}

export default function ToolShow({ tool }: ToolDetailProps) {
    return (
        <PublicLayout>
            <Head title={tool.name}>
                <meta name="description" content={tool.short_description} />
            </Head>

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    href="/tools"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--oltag-muted)] hover:text-[var(--oltag-primary)]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Tool Catalog
                </Link>

                <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-7 space-y-6">
                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                    {tool.category?.name}
                                </span>
                                <StatusBadge status={tool.availability_status} />
                            </div>
                            <h1 className="mt-2 text-3xl font-bold text-[var(--oltag-text)]">{tool.name}</h1>
                            <p className="mt-3 text-base text-[var(--oltag-muted)]">{tool.short_description}</p>

                            {tool.image_path && (
                                <img
                                    src={tool.image_path}
                                    alt={tool.name}
                                    className="mt-6 w-full rounded-xl object-cover aspect-[16/9]"
                                />
                            )}

                            {tool.intended_use && (
                                <div className="mt-6">
                                    <h2 className="text-lg font-bold">Intended Use</h2>
                                    <p className="mt-1.5 text-sm text-[var(--oltag-muted)]">{tool.intended_use}</p>
                                </div>
                            )}

                            {tool.capabilities && tool.capabilities.length > 0 && (
                                <div className="mt-6">
                                    <h2 className="text-lg font-bold">Included Capabilities</h2>
                                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                                        {tool.capabilities.map((cap, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--oltag-primary)] mt-0.5" />
                                                <span>{cap}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {tool.limitations && tool.limitations.length > 0 && (
                                <div className="mt-6">
                                    <h2 className="text-lg font-bold">Limitations</h2>
                                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                                        {tool.limitations.map((lim, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                                                <span>{lim}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5 space-y-6">
                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                            <h2 className="text-lg font-bold">Access &amp; Availability</h2>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div className="flex justify-between gap-4 border-b border-[var(--oltag-border)] pb-2">
                                    <dt className="text-[var(--oltag-muted)]">Availability</dt>
                                    <dd><StatusBadge status={tool.availability_status} /></dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-[var(--oltag-border)] pb-2">
                                    <dt className="text-[var(--oltag-muted)]">Access Method</dt>
                                    <dd className="font-medium capitalize">{tool.access_method.replace(/_/g, ' ')}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-[var(--oltag-muted)]">Usage Allowance</dt>
                                    <dd className="font-medium">{tool.usage_limit_label || 'Configured per plan'}</dd>
                                </div>
                            </dl>
                            {tool.availability_note && (
                                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                                    {tool.availability_note}
                                </p>
                            )}
                        </div>

                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                            <h2 className="text-lg font-bold">Eligible Plans</h2>
                            {!tool.purchasable ? (
                                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                                    This tool requires provider setup before new purchases can be accepted.
                                </div>
                            ) : tool.plans.length === 0 ? (
                                <p className="mt-3 text-sm text-[var(--oltag-muted)]">
                                    No active plans are currently configured for this tool.
                                </p>
                            ) : (
                                <div className="mt-4 space-y-3">
                                    {tool.plans.map((plan) => (
                                        <div
                                            key={plan.id}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--oltag-border)] p-4"
                                        >
                                            <div>
                                                <p className="font-semibold text-sm">{plan.name}</p>
                                                <p className="text-xs text-[var(--oltag-muted)]">
                                                    {plan.type} &bull; {plan.billing_duration_days} days
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-base">{formatInr(plan.price_paise)}</p>
                                                <Link
                                                    href={`/checkout/plan/${plan.slug}`}
                                                    className="mt-1 inline-block rounded-lg bg-[var(--oltag-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                                                >
                                                    Select
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
