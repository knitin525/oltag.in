import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { formatInr } from '@/lib/format';

interface Asset {
    id: number;
    title: string;
    slug: string;
    category: string;
    description: string;
    license_type: string;
    preview_image_path: string | null;
    price_paise: number;
}

export default function AssetsIndex({
    assets,
    categories,
    selectedCategory,
}: {
    assets: { data: Asset[] };
    categories: string[];
    selectedCategory: string;
}) {
    return (
        <PublicLayout>
            <Head title="Digital Assets" />
            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Digital Assets &amp; Creative Packs</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        One-time INR purchases with explicit commercial licensing and protected downloads in your dashboard.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex flex-wrap gap-2 mb-8">
                    <button
                        type="button"
                        onClick={() => router.get('/assets')}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold border ${
                            !selectedCategory
                                ? 'bg-[var(--oltag-primary)] text-white border-[var(--oltag-primary)]'
                                : 'bg-white text-slate-700 border-[var(--oltag-border)]'
                        }`}
                    >
                        All
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => router.get('/assets', { category: cat })}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold border ${
                                selectedCategory === cat
                                    ? 'bg-[var(--oltag-primary)] text-white border-[var(--oltag-primary)]'
                                    : 'bg-white text-slate-700 border-[var(--oltag-border)]'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {assets.data.map((asset) => (
                        <Link
                            key={asset.id}
                            href={`/assets/${asset.slug}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                                {asset.preview_image_path && (
                                    <img
                                        src={asset.preview_image_path}
                                        alt={asset.title}
                                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                    />
                                )}
                            </div>
                            <div className="flex flex-1 flex-col p-5">
                                <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                    {asset.category}
                                </span>
                                <h2 className="mt-1.5 text-lg font-bold">{asset.title}</h2>
                                <p className="mt-1.5 flex-1 text-sm text-[var(--oltag-muted)] line-clamp-2">
                                    {asset.description}
                                </p>
                                <div className="mt-4 flex items-center justify-between border-t border-[var(--oltag-border)] pt-3">
                                    <span className="text-xs text-slate-500">{asset.license_type}</span>
                                    <span className="text-base font-bold text-[var(--oltag-text)]">
                                        {formatInr(asset.price_paise)}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
