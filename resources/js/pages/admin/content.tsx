import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';

export default function AdminContent({
    pages,
    faqs,
    posts,
}: {
    pages: { id: number; slug: string; title: string }[];
    faqs: { id: number; category: string; question: string }[];
    posts: { id: number; title: string; category: string }[];
}) {
    const faqForm = useForm({ category: 'General', question: '', answer: '' });
    const postForm = useForm({ title: '', category: 'Guides', excerpt: '', body: '' });

    return (
        <AdminLayout title="CMS, Blog & FAQs">
            <Head title="Admin Content" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        faqForm.post('/admin/faqs', { onSuccess: () => faqForm.reset('question', 'answer') });
                    }}
                    className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3"
                >
                    <h2 className="text-base font-bold">Add FAQ ({faqs.length} published)</h2>
                    <input
                        type="text"
                        placeholder="Category"
                        value={faqForm.data.category}
                        onChange={(e) => faqForm.setData('category', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        placeholder="Question"
                        value={faqForm.data.question}
                        onChange={(e) => faqForm.setData('question', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <textarea
                        rows={3}
                        placeholder="Answer"
                        value={faqForm.data.answer}
                        onChange={(e) => faqForm.setData('answer', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <button type="submit" className="rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-sm font-semibold text-white">
                        Add FAQ
                    </button>
                </form>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        postForm.post('/admin/posts', { onSuccess: () => postForm.reset('title', 'excerpt', 'body') });
                    }}
                    className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3"
                >
                    <h2 className="text-base font-bold">Publish Blog Post ({posts.length} published)</h2>
                    <input
                        type="text"
                        placeholder="Title"
                        value={postForm.data.title}
                        onChange={(e) => postForm.setData('title', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        placeholder="Excerpt"
                        value={postForm.data.excerpt}
                        onChange={(e) => postForm.setData('excerpt', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <textarea
                        rows={3}
                        placeholder="Article body"
                        value={postForm.data.body}
                        onChange={(e) => postForm.setData('body', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <button type="submit" className="rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-sm font-semibold text-white">
                        Publish Post
                    </button>
                </form>
            </div>

            <div className="mt-6 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                <h2 className="text-base font-bold mb-3">CMS &amp; Policy Pages ({pages.length})</h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm">
                    {pages.map((p) => (
                        <div key={p.id} className="rounded-xl border border-[var(--oltag-border)] p-3">
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-xs text-[var(--oltag-muted)]">/{p.slug}</p>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
