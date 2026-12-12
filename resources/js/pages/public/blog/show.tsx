import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import { formatIstDate } from '@/lib/format';

export default function BlogShow({
    post,
}: {
    post: {
        title: string;
        excerpt: string | null;
        body: string;
        category: string;
        image_path: string | null;
        author_name: string;
        published_at: string;
    };
}) {
    return (
        <PublicLayout>
            <Head title={post.title}>
                {post.excerpt && <meta name="description" content={post.excerpt} />}
            </Head>

            <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    href="/blog"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--oltag-muted)] hover:text-[var(--oltag-primary)]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Blog
                </Link>

                <span className="mt-6 block text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                    {post.category}
                </span>
                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{post.title}</h1>
                <p className="mt-2 text-xs text-[var(--oltag-muted)]">
                    By {post.author_name} &bull; {formatIstDate(post.published_at)}
                </p>

                {post.image_path && (
                    <img
                        src={post.image_path}
                        alt={post.title}
                        className="mt-6 w-full rounded-2xl object-cover aspect-[16/9]"
                    />
                )}

                <div className="mt-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 sm:p-8 whitespace-pre-line text-base leading-relaxed text-slate-700">
                    {post.body}
                </div>
            </article>
        </PublicLayout>
    );
}
