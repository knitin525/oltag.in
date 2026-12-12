import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { formatInr } from '@/lib/format';

interface PlanRow {
    id: number;
    name: string;
    type: string;
    billing_duration_days: number;
    price_paise: number;
    is_active: boolean;
    tools: { id: number; name: string }[];
}

export default function AdminPlans({
    plans,
    tools,
}: {
    plans: PlanRow[];
    tools: { id: number; name: string }[];
}) {
    const { data, setData, post, processing, reset } = useForm({
        name: '',
        type: 'individual',
        description: '',
        billing_duration_days: 30,
        price_rupees: '499',
        tool_ids: tools[0] ? [tools[0].id] : ([] as number[]),
    });

    const toggleTool = (id: number) => {
        setData(
            'tool_ids',
            data.tool_ids.includes(id) ? data.tool_ids.filter((t) => t !== id) : [...data.tool_ids, id]
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/plans', { onSuccess: () => reset('name', 'description') });
    };

    return (
        <AdminLayout title="Plans & Bundles">
            <Head title="Admin Plans" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={submit}
                    className="lg:col-span-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3 h-fit"
                >
                    <h2 className="text-base font-bold">Create Plan / Bundle</h2>
                    <input
                        type="text"
                        placeholder="Plan Name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            className="rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        >
                            <option value="individual">Individual</option>
                            <option value="bundle">Bundle</option>
                        </select>
                        <input
                            type="number"
                            min={1}
                            placeholder="Days"
                            value={data.billing_duration_days}
                            onChange={(e) => setData('billing_duration_days', Number(e.target.value))}
                            className="rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        />
                    </div>
                    <input
                        type="number"
                        min={1}
                        step="0.01"
                        placeholder="Price (INR)"
                        value={data.price_rupees}
                        onChange={(e) => setData('price_rupees', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <div className="space-y-1 max-h-40 overflow-y-auto border border-[var(--oltag-border)] rounded-lg p-2.5 text-xs">
                        {tools.map((t) => (
                            <label key={t.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={data.tool_ids.includes(t.id)}
                                    onChange={() => toggleTool(t.id)}
                                />
                                {t.name}
                            </label>
                        ))}
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white"
                    >
                        Create Plan
                    </button>
                </form>

                <div className="lg:col-span-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                            <tr>
                                <th className="px-5 py-3">Plan</th>
                                <th className="px-5 py-3">Type</th>
                                <th className="px-5 py-3">Price</th>
                                <th className="px-5 py-3">Tools</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--oltag-border)]">
                            {plans.map((p) => (
                                <tr key={p.id}>
                                    <td className="px-5 py-3 font-semibold">{p.name}</td>
                                    <td className="px-5 py-3 uppercase text-xs">{p.type}</td>
                                    <td className="px-5 py-3 font-semibold">
                                        {formatInr(p.price_paise)} / {p.billing_duration_days}d
                                    </td>
                                    <td className="px-5 py-3 text-xs text-[var(--oltag-muted)]">
                                        {p.tools.map((t) => t.name).join(', ')}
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
