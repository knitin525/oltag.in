import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { formatInr } from '@/lib/format';

export default function AdminAssets({
    assets,
}: {
    assets: { id: number; title: string; category: string; license_type: string; price_paise: number }[];
}) {
    const { data, setData, post, processing, reset } = useForm({
        title: '',
        category: 'Vector UI',
        description: '',
        license_type: 'Standard Commercial License',
        price_rupees: '499',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/assets', { onSuccess: () => reset('title', 'description') });
    };

    return (
        <AdminLayout title="Digital Assets">
            <Head title="Admin Digital Assets" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={submit}
                    className="lg:col-span-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3 h-fit"
                >
                    <h2 className="text-base font-bold">Add Digital Asset</h2>
                    <input
                        type="text"
                        placeholder="Title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        placeholder="Category"
                        value={data.category}
                        onChange={(e) => setData('category', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="text"
                        placeholder="License Type"
                        value={data.license_type}
                        onChange={(e) => setData('license_type', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        min={1}
                        placeholder="Price (INR)"
                        value={data.price_rupees}
                        onChange={(e) => setData('price_rupees', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white"
                    >
                        Save Asset
                    </button>
                </form>

                <div className="lg:col-span-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                            <tr>
                                <th className="px-5 py-3">Title</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3">License</th>
                                <th className="px-5 py-3">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--oltag-border)]">
                            {assets.map((a) => (
                                <tr key={a.id}>
                                    <td className="px-5 py-3 font-semibold">{a.title}</td>
                                    <td className="px-5 py-3 text-xs">{a.category}</td>
                                    <td className="px-5 py-3 text-xs">{a.license_type}</td>
                                    <td className="px-5 py-3 font-semibold">{formatInr(a.price_paise)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
