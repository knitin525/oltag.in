import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr } from '@/lib/format';

interface CouponRow {
    id: number;
    code: string;
    discount_type: string;
    discount_value: number;
    min_order_paise: number;
    uses_count: number;
    is_active: boolean;
}

export default function AdminCoupons({ coupons }: { coupons: CouponRow[] }) {
    const { data, setData, post, processing, reset } = useForm({
        code: '',
        discount_type: 'percent',
        discount_value: 10,
        min_order_rupees: '200',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/coupons', { onSuccess: () => reset('code') });
    };

    return (
        <AdminLayout title="Coupons & Promotions">
            <Head title="Admin Coupons" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={submit}
                    className="lg:col-span-4 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-3 h-fit"
                >
                    <h2 className="text-base font-bold">Create Coupon</h2>
                    <input
                        type="text"
                        placeholder="CODE (e.g. OLTAG20)"
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value.toUpperCase())}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm uppercase"
                    />
                    <select
                        value={data.discount_type}
                        onChange={(e) => setData('discount_type', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="percent">Percent (%)</option>
                        <option value="fixed_paise">Fixed (Paise)</option>
                    </select>
                    <input
                        type="number"
                        min={1}
                        value={data.discount_value}
                        onChange={(e) => setData('discount_value', Number(e.target.value))}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        min={0}
                        placeholder="Min Order (INR)"
                        value={data.min_order_rupees}
                        onChange={(e) => setData('min_order_rupees', e.target.value)}
                        required
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white"
                    >
                        Create Coupon
                    </button>
                </form>

                <div className="lg:col-span-8 rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                            <tr>
                                <th className="px-5 py-3">Code</th>
                                <th className="px-5 py-3">Discount</th>
                                <th className="px-5 py-3">Min Order</th>
                                <th className="px-5 py-3">Uses</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Toggle</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--oltag-border)]">
                            {coupons.map((c) => (
                                <tr key={c.id}>
                                    <td className="px-5 py-3 font-mono font-bold">{c.code}</td>
                                    <td className="px-5 py-3">
                                        {c.discount_type === 'percent'
                                            ? `${c.discount_value}%`
                                            : formatInr(c.discount_value)}
                                    </td>
                                    <td className="px-5 py-3">{formatInr(c.min_order_paise)}</td>
                                    <td className="px-5 py-3">{c.uses_count}</td>
                                    <td className="px-5 py-3">
                                        <StatusBadge status={c.is_active ? 'active' : 'cancelled'} label={c.is_active ? 'active' : 'disabled'} />
                                    </td>
                                    <td className="px-5 py-3">
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/admin/coupons/${c.id}/toggle`)}
                                            className="rounded-lg border border-[var(--oltag-border)] px-3 py-1 text-xs font-semibold hover:bg-slate-50"
                                        >
                                            {c.is_active ? 'Disable' : 'Enable'}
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
