import React, { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { Copy, Check } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';

export default function FreeTools() {
    // 1. Word Counter
    const [text, setText] = useState('');
    const wordStats = useMemo(() => {
        const trimmed = text.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const chars = text.length;
        const charsNoSpaces = text.replace(/\s+/g, '').length;
        const readingMinutes = Math.max(1, Math.ceil(words / 200));
        return { words, chars, charsNoSpaces, readingMinutes: words === 0 ? 0 : readingMinutes };
    }, [text]);

    // 2. Slug Generator
    const [slugInput, setSlugInput] = useState('Premium Digital Tools for Indian Creators 2026');
    const [copied, setCopied] = useState(false);
    const slugOutput = useMemo(() => {
        return slugInput
            .toLowerCase()
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }, [slugInput]);

    // 3. Meta Title & Description SERP Preview
    const [metaTitle, setMetaTitle] = useState('Oltag Digital — Premium Digital Tools in INR');
    const [metaDesc, setMetaDesc] = useState(
        'Explore SEO, AI writing, design, and productivity tools in one simple dashboard with transparent INR pricing.'
    );
    const [metaUrl, setMetaUrl] = useState('https://oltagdigital.in/tools');

    const copySlug = () => {
        if (!slugOutput) return;
        navigator.clipboard?.writeText(slugOutput);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <PublicLayout>
            <Head title="Free Browser Utilities" />

            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Free Browser Utilities</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        Fast, client-side SEO and content utilities that run directly in your browser without signup.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
                {/* Word Counter */}
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <h2 className="text-xl font-bold">1. Word &amp; Character Counter</h2>
                    <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                        Count words, characters, and estimated reading time in real time.
                    </p>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={5}
                        placeholder="Paste or type your content here..."
                        aria-label="Text for word counter"
                        className="mt-4 w-full rounded-xl border border-[var(--oltag-border)] p-3 text-sm"
                    />
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-xl bg-[var(--oltag-bg)] p-3 text-center">
                            <p className="text-2xl font-bold text-[var(--oltag-primary)]">{wordStats.words}</p>
                            <p className="text-xs text-[var(--oltag-muted)]">Words</p>
                        </div>
                        <div className="rounded-xl bg-[var(--oltag-bg)] p-3 text-center">
                            <p className="text-2xl font-bold">{wordStats.chars}</p>
                            <p className="text-xs text-[var(--oltag-muted)]">Characters</p>
                        </div>
                        <div className="rounded-xl bg-[var(--oltag-bg)] p-3 text-center">
                            <p className="text-2xl font-bold">{wordStats.charsNoSpaces}</p>
                            <p className="text-xs text-[var(--oltag-muted)]">No Spaces</p>
                        </div>
                        <div className="rounded-xl bg-[var(--oltag-bg)] p-3 text-center">
                            <p className="text-2xl font-bold">{wordStats.readingMinutes} min</p>
                            <p className="text-xs text-[var(--oltag-muted)]">Est. Read Time</p>
                        </div>
                    </div>
                </div>

                {/* Slug Generator */}
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <h2 className="text-xl font-bold">2. SEO URL Slug Generator</h2>
                    <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                        Convert article titles or product names into clean, URL-safe slugs.
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Input Title</label>
                            <input
                                type="text"
                                value={slugInput}
                                onChange={(e) => setSlugInput(e.target.value)}
                                className="w-full rounded-xl border border-[var(--oltag-border)] px-3 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Generated Slug</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={slugOutput}
                                    className="w-full rounded-xl border border-[var(--oltag-border)] bg-slate-50 px-3 py-2.5 text-sm font-mono"
                                />
                                <button
                                    type="button"
                                    onClick={copySlug}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                                >
                                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                    {copied ? 'Copied' : 'Copy'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Meta SERP Preview */}
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                    <h2 className="text-xl font-bold">3. Meta Title &amp; Description SERP Preview</h2>
                    <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                        Preview how your page title and meta description appear in search results.
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <label className="font-semibold text-slate-600">Meta Title</label>
                                    <span className={metaTitle.length > 60 ? 'text-amber-700 font-semibold' : 'text-slate-500'}>
                                        {metaTitle.length} / 60 chars
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    value={metaTitle}
                                    onChange={(e) => setMetaTitle(e.target.value)}
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Page URL</label>
                                <input
                                    type="url"
                                    value={metaUrl}
                                    onChange={(e) => setMetaUrl(e.target.value)}
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <label className="font-semibold text-slate-600">Meta Description</label>
                                    <span className={metaDesc.length > 160 ? 'text-amber-700 font-semibold' : 'text-slate-500'}>
                                        {metaDesc.length} / 160 chars
                                    </span>
                                </div>
                                <textarea
                                    rows={3}
                                    value={metaDesc}
                                    onChange={(e) => setMetaDesc(e.target.value)}
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="rounded-xl border border-[var(--oltag-border)] bg-white p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                                Search Snippet Preview
                            </p>
                            <p className="text-xs text-emerald-800 truncate">{metaUrl || 'https://oltagdigital.in'}</p>
                            <h3 className="mt-1 text-lg font-medium text-blue-800 line-clamp-1">
                                {metaTitle || 'Page Title'}
                            </h3>
                            <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                                {metaDesc || 'Meta description preview appears here.'}
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
