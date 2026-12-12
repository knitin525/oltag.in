import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';

interface Category {
    id: number;
    name: string;
}

interface ToolRow {
    id: number;
    name: string;
    slug: string;
    availability_status: string;
    availability_note: string | null;
    provider_key: string;
    is_active: boolean;
    category?: { name: string };
}

export default function AdminTools({ categories, tools }: { categories: Category[]; tools: ToolRow[] }) {
    const toolForm = useForm({
        category_id: String(categories[0]?.id ?? ''),
        name: '',
        short_description: '',
        availability_status: 'available',
        availability_note: '',
        provider_key: 'local_demo',
        access_method: 'api_seat',
        usage_limit_label: '50 actions / day',
        usage_limit_daily: '50',
        is_featured: false,
    });

    const createTool = (e: React.FormEvent) => {
        e.preventDefault();
        toolForm.post('/admin/tools', { onSuccess: () => toolForm.reset('name', 'short_description', 'availability_note') });
    };

    const setStatus = (tool: ToolRow, availability_status: string) => {
        router.patch(`/admin/tools/${tool.id}`, {
            availability_status,
            availability_note: tool.availability_note,
            provider_key: tool.provider_key,
            is_active: tool.is_active,
        });
    };

    const removeTool = (tool: ToolRow) => {
        if (!window.confirm(`Remove "${tool.name}" from the catalog?`)) {
            return;
        }
        router.delete(`/admin/tools/${tool.id}`);
    };

    return (
        <AdminLayout title="Tools & Categories">
            <Head title="Admin Tools" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={createTool}
                    className="lg:col-span-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3 h-fit"
                >
                    <h2 className="text-base font-bold">Add Tool</h2>
                    <select
                        value={toolForm.data.category_id}
                        onChange={(e) => toolForm.setData('category_id', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Tool Name"
                        value={toolForm.data.name}
                        onChange={(e) => toolForm.setData('name', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <textarea
                        rows={2}
                        placeholder="Short description"
                        value={toolForm.data.short_description}
                        onChange={(e) => toolForm.setData('short_description', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <select
                        value={toolForm.data.provider_key}
                        onChange={(e) => toolForm.setData('provider_key', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="local_demo">local_demo</option>
                        <option value="unconfigured">unconfigured</option>
                    </select>
                    <select
                        value={toolForm.data.availability_status}
                        onChange={(e) => toolForm.setData('availability_status', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="available">Available</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="requires_setup">Requires Setup</option>
                        <option value="unavailable">Unavailable</option>
                    </select>
                    <button
                        type="submit"
                        disabled={toolForm.processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white"
                    >
                        Create Tool
                    </button>
                </form>

                <div className="lg:col-span-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                            <tr>
                                <th className="px-5 py-3">Tool</th>
                                <th className="px-5 py-3">Provider</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Update</th>
                                <th className="px-5 py-3 text-right">Remove</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--oltag-border)]">
                            {tools.map((t) => (
                                <tr key={t.id}>
                                    <td className="px-5 py-3">
                                        <p className="font-semibold">{t.name}</p>
                                        <p className="text-xs text-[var(--oltag-muted)]">{t.category?.name}</p>
                                    </td>
                                    <td className="px-5 py-3 text-xs font-mono">{t.provider_key}</td>
                                    <td className="px-5 py-3"><StatusBadge status={t.availability_status} /></td>
                                    <td className="px-5 py-3">
                                        <select
                                            aria-label={`Availability for ${t.name}`}
                                            value={t.availability_status}
                                            onChange={(e) => setStatus(t, e.target.value)}
                                            className="rounded-lg border border-[var(--oltag-border)] px-2 py-1 text-xs"
                                        >
                                            <option value="available">available</option>
                                            <option value="maintenance">maintenance</option>
                                            <option value="requires_setup">requires_setup</option>
                                            <option value="unavailable">unavailable</option>
                                        </select>
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => removeTool(t)}
                                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
