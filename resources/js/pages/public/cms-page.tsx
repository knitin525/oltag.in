import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

export default function CmsPage({
    page,
}: {
    page: { title: string; meta_description: string | null; body: string };
}) {
    return (
        <PublicLayout>
            <Head title={page.title}>
                {page.meta_description && <meta name="description" content={page.meta_description} />}
            </Head>

            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">{page.title}</h1>
                </div>
            </section>

            <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 sm:p-8 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {page.body}
                </div>
            </section>
        </PublicLayout>
    );
}
