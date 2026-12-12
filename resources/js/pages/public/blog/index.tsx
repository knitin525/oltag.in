import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { formatIstDate } from '@/lib/format';

interface Post {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    image_path: string | null;
    author_name: string;
    published_at: string;
}

export default function BlogIndex({ posts }: { posts: { data: Post[] } }) {
    return (
        <PublicLayout>
            <Head title="Blog & Resources" />
            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Oltag Digital Blog &amp; Resources</h1>
                    <p className="mt-2 text-sm text-slate-300">
                        Guides on SEO workflows, creator productivity, and transparent subscription management.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {posts.data.map((post) => (
                        <Link
                            key={post.id}
                            href={`/blog/${post.slug}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] shadow-sm hover:shadow-md transition-all"
                        >
                            {post.image_path && (
                                <img
                                    src={post.image_path}
                                    alt={post.title}
                                    className="aspect-[16/9] w-full object-cover"
                                />
                            )}
                            <div className="flex flex-1 flex-col p-5">
                                <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                    {post.category}
                                </span>
                                <h2 className="mt-2 text-lg font-bold group-hover:text-[var(--oltag-primary)]">
                                    {post.title}
                                </h2>
                                <p className="mt-2 flex-1 text-sm text-[var(--oltag-muted)]">{post.excerpt}</p>
                                <p className="mt-4 text-xs text-slate-500">
                                    {post.author_name} &bull; {formatIstDate(post.published_at)}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
