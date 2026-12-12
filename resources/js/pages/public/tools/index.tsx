import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { StatusBadge } from '@/components/status-badge';

interface Category {
    id: number;
    name: string;
    slug: string;
}

interface ToolItem {
    id: number;
    name: string;
    slug: string;
    short_description: string;
    image_path: string | null;
    availability_status: string;
    usage_limit_label: string | null;
    category?: { name: string; slug: string };
}

interface ToolsIndexProps {
    tools: {
        data: ToolItem[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    categories: Category[];
    filters: {
        q: string;
        category: string;
        sort: string;
    };
}

export default function ToolsIndex({ tools, categories, filters }: ToolsIndexProps) {
    const [q, setQ] = useState(filters.q || '');

    const applyFilter = (next: Partial<typeof filters>) => {
        router.get(
            '/tools',
            {
                q: next.q ?? q,
                category: next.category ?? filters.category,
                sort: next.sort ?? filters.sort,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter({ q });
    };

    return (
        <PublicLayout>
            <Head title="Tool Catalog" />

            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Digital Tool Catalog</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        Browse available tools, verify daily usage allowances, and see eligible subscription plans.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                {/* Filters */}
                <div className="flex flex-col gap-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search tools..."
                                aria-label="Search tools"
                                className="w-full rounded-lg border border-[var(--oltag-border)] py-2 pr-3 pl-9 text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            className="rounded-lg bg-[var(--oltag-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                        >
                            Search
                        </button>
                    </form>

                    <div className="flex flex-wrap gap-2">
                        <select
                            aria-label="Filter by category"
                            value={filters.category || ''}
                            onChange={(e) => applyFilter({ category: e.target.value })}
                            className="rounded-lg border border-[var(--oltag-border)] bg-white px-3 py-2 text-sm"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.slug}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Sort tools"
                            value={filters.sort || 'featured'}
                            onChange={(e) => applyFilter({ sort: e.target.value })}
                            className="rounded-lg border border-[var(--oltag-border)] bg-white px-3 py-2 text-sm"
                        >
                            <option value="featured">Featured</option>
                            <option value="name_asc">Name (A–Z)</option>
                            <option value="newest">Newest</option>
                        </select>
                    </div>
                </div>

                {/* Grid */}
                {tools.data.length === 0 ? (
                    <div className="mt-10 rounded-2xl border border-dashed border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-12 text-center">
                        <p className="text-base font-semibold">No tools matched your filters.</p>
                        <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                            Try clearing your search or selecting another category.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQ('');
                                router.get('/tools');
                            }}
                            className="mt-4 rounded-lg bg-[var(--oltag-primary)] px-4 py-2 text-sm font-semibold text-white"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {tools.data.map((tool) => (
                            <Link
                                key={tool.id}
                                href={`/tools/${tool.slug}`}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                                    {tool.image_path && (
                                        <img
                                            src={tool.image_path}
                                            alt={tool.name}
                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                        />
                                    )}
                                </div>
                                <div className="flex flex-1 flex-col p-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                            {tool.category?.name}
                                        </span>
                                        <StatusBadge status={tool.availability_status} />
                                    </div>
                                    <h2 className="mt-2 text-lg font-bold group-hover:text-[var(--oltag-primary)]">
                                        {tool.name}
                                    </h2>
                                    <p className="mt-1.5 flex-1 text-sm text-[var(--oltag-muted)]">
                                        {tool.short_description}
                                    </p>
                                    {tool.usage_limit_label && (
                                        <p className="mt-3 text-xs text-slate-500">
                                            Allowance: {tool.usage_limit_label}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {tools.links.length > 3 && (
                    <div className="mt-8 flex flex-wrap justify-center gap-2">
                        {tools.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`rounded-lg border px-3 py-1.5 text-sm ${
                                        link.active
                                            ? 'border-[var(--oltag-primary)] bg-[var(--oltag-primary)] text-white'
                                            : 'border-[var(--oltag-border)] bg-white text-slate-700 hover:bg-slate-50'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={idx}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-400"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            )
                        )}
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
