import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatIstDate } from '@/lib/format';

interface ToolStatus {
    id: number;
    name: string;
    slug: string;
    availability_status: string;
    availability_note: string | null;
    updated_at: string;
    category?: { name: string };
}

interface AnnouncementItem {
    id: number;
    title: string;
    body: string;
    type: string;
    published_at: string;
}

export default function StatusPage({
    tools,
    announcements,
}: {
    tools: ToolStatus[];
    announcements: AnnouncementItem[];
}) {
    return (
        <PublicLayout>
            <Head title="Tool Availability & Status" />
            <section className="bg-[var(--oltag-navy)] py-12 text-white">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">Tool Availability &amp; Service Status</h1>
                    <p className="mt-2 text-sm text-slate-300">
                        Admin-maintained operational availability for configured tools (updated in Asia/Kolkata time).
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
                {announcements.length > 0 && (
                    <div className="space-y-3">
                        <h2 className="text-lg font-bold">Service Announcements</h2>
                        {announcements.map((a) => (
                            <div
                                key={a.id}
                                className="rounded-xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-4"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-semibold text-sm">{a.title}</h3>
                                    <span className="text-xs text-[var(--oltag-muted)]">
                                        {formatIstDate(a.published_at, true)}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-[var(--oltag-muted)]">{a.body}</p>
                            </div>
                        ))}
                    </div>
                )}

                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-hidden">
                    <div className="border-b border-[var(--oltag-border)] px-6 py-4">
                        <h2 className="text-lg font-bold">Configured Tools</h2>
                    </div>
                    <div className="divide-y divide-[var(--oltag-border)]">
                        {tools.map((tool) => (
                            <div key={tool.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <Link href={`/tools/${tool.slug}`} className="font-semibold text-sm hover:text-[var(--oltag-primary)]">
                                        {tool.name}
                                    </Link>
                                    <p className="text-xs text-[var(--oltag-muted)]">
                                        {tool.category?.name} &bull; {tool.availability_note || 'Status maintained by Oltag team'}
                                    </p>
                                </div>
                                <StatusBadge status={tool.availability_status} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
