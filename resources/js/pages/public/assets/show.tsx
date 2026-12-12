import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { formatInr } from '@/lib/format';

interface AssetDetail {
    id: number;
    title: string;
    slug: string;
    category: string;
    description: string;
    license_type: string;
    preview_image_path: string | null;
    file_name: string;
    file_size_bytes: number;
    price_paise: number;
}

export default function AssetShow({ asset }: { asset: AssetDetail }) {
    return (
        <PublicLayout>
            <Head title={asset.title} />
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    href="/assets"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--oltag-muted)] hover:text-[var(--oltag-primary)]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Digital Assets
                </Link>

                <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
                    <div className="md:col-span-7">
                        {asset.preview_image_path && (
                            <img
                                src={asset.preview_image_path}
                                alt={asset.title}
                                className="w-full rounded-2xl border border-[var(--oltag-border)] object-cover aspect-[16/10]"
                            />
                        )}
                    </div>
                    <div className="md:col-span-5 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 flex flex-col">
                        <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                            {asset.category}
                        </span>
                        <h1 className="mt-2 text-2xl font-bold">{asset.title}</h1>
                        <p className="mt-3 text-sm text-[var(--oltag-muted)] flex-1">{asset.description}</p>

                        <div className="mt-6 space-y-2 border-t border-[var(--oltag-border)] pt-4 text-xs text-slate-600">
                            <p className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-[var(--oltag-primary)]" />
                                License: <strong className="text-slate-800">{asset.license_type}</strong>
                            </p>
                            <p>Delivery: Protected download link in Customer Dashboard</p>
                        </div>

                        <div className="mt-6 flex items-center justify-between">
                            <div>
                                <span className="text-xs text-[var(--oltag-muted)]">One-time price</span>
                                <p className="text-2xl font-extrabold">{formatInr(asset.price_paise)}</p>
                            </div>
                            <Link
                                href={`/checkout/asset/${asset.slug}`}
                                className="rounded-xl bg-[var(--oltag-primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                            >
                                Buy Asset
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
