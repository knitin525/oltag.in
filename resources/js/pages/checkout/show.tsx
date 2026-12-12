import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { formatInr } from '@/lib/format';

interface CheckoutProps {
    itemType: 'plan' | 'digital_asset';
    item: {
        id: number;
        slug: string;
        title: string;
        description: string | null;
        billing_duration_days: number | null;
        unit_price_paise: number;
        tax_inclusive: boolean;
        refund_rule: string | null;
        tools: string[];
    };
    pricing: {
        subtotal_paise: number;
        discount_paise: number;
        tax_paise: number;
        total_paise: number;
    };
    gatewayAvailable: boolean;
    gatewayKey: string | null;
}

export default function CheckoutShow({
    itemType,
    item,
    pricing: initialPricing,
    gatewayAvailable,
    gatewayKey,
}: CheckoutProps) {
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
    const [pricing, setPricing] = useState(initialPricing);
    const [couponError, setCouponError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const applyCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        setCouponError(null);
        try {
            const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch('/checkout/preview', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-XSRF-TOKEN': decodeURIComponent(
                        document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] || ''
                    ),
                },
                body: JSON.stringify({
                    item_type: itemType,
                    item_id: item.id,
                    coupon_code: couponCode,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setCouponError(data.errors?.coupon_code?.[0] || data.message || 'Invalid coupon.');
                return;
            }
            setPricing(data);
            setAppliedCoupon(data.coupon_code || couponCode.toUpperCase());
        } catch {
            setCouponError('Unable to validate coupon right now.');
        }
    };

    const handlePlaceOrder = () => {
        setLoading(true);
        router.post(
            '/checkout/orders',
            {
                item_type: itemType,
                item_id: item.id,
                coupon_code: appliedCoupon,
            },
            {
                onFinish: () => setLoading(false),
            }
        );
    };

    return (
        <PublicLayout>
            <Head title={`Checkout — ${item.title}`} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold sm:text-3xl">Order Summary &amp; Checkout</h1>
                <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                    All prices are in INR. Your order snapshots exact pricing and terms at checkout.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
                    <div className="md:col-span-7 space-y-6">
                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6">
                            <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                {itemType === 'plan' ? 'Subscription Plan' : 'Digital Asset'}
                            </span>
                            <h2 className="mt-1 text-xl font-bold">{item.title}</h2>
                            {item.description && (
                                <p className="mt-2 text-sm text-[var(--oltag-muted)]">{item.description}</p>
                            )}
                            {item.billing_duration_days && (
                                <p className="mt-3 text-xs font-medium text-slate-600">
                                    Duration: {item.billing_duration_days} days (Manual renewal default)
                                </p>
                            )}
                            {item.tools.length > 0 && (
                                <div className="mt-4 border-t border-[var(--oltag-border)] pt-3">
                                    <p className="text-xs font-semibold text-slate-600">Included tools:</p>
                                    <p className="mt-1 text-xs text-slate-700">{item.tools.join(', ')}</p>
                                </div>
                            )}
                            {item.refund_rule && (
                                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                                    Refund Terms: {item.refund_rule}
                                </p>
                            )}
                        </div>

                        <form
                            onSubmit={applyCoupon}
                            className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6"
                        >
                            <label className="block text-sm font-semibold mb-2">Have a Coupon Code?</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                    placeholder="e.g. OLTAG10"
                                    className="flex-1 rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm uppercase"
                                />
                                <button
                                    type="submit"
                                    className="rounded-lg border border-[var(--oltag-border)] bg-slate-50 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
                                >
                                    Apply
                                </button>
                            </div>
                            {couponError && <p className="mt-2 text-xs text-red-600">{couponError}</p>}
                            {appliedCoupon && !couponError && (
                                <p className="mt-2 text-xs text-emerald-700 font-medium">
                                    Coupon {appliedCoupon} applied!
                                </p>
                            )}
                        </form>
                    </div>

                    <div className="md:col-span-5">
                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-4">
                            <h2 className="text-lg font-bold">Payment Breakdown</h2>
                            <dl className="space-y-2.5 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-[var(--oltag-muted)]">Subtotal</dt>
                                    <dd>{formatInr(pricing.subtotal_paise)}</dd>
                                </div>
                                {pricing.discount_paise > 0 && (
                                    <div className="flex justify-between text-emerald-700">
                                        <dt>Discount</dt>
                                        <dd>-{formatInr(pricing.discount_paise)}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <dt className="text-[var(--oltag-muted)]">Tax</dt>
                                    <dd>{pricing.tax_paise > 0 ? formatInr(pricing.tax_paise) : 'Included / ₹0'}</dd>
                                </div>
                                <div className="flex justify-between border-t border-[var(--oltag-border)] pt-3 text-base font-bold">
                                    <dt>Total (INR)</dt>
                                    <dd>{formatInr(pricing.total_paise)}</dd>
                                </div>
                            </dl>

                            {!gatewayAvailable ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                                    Checkout is currently disabled until a payment gateway is configured by the administrator.
                                </div>
                            ) : (
                                <>
                                    <p className="text-xs text-[var(--oltag-muted)]">
                                        Gateway:{' '}
                                        <strong className="text-slate-700">
                                            {gatewayKey === 'local_test'
                                                ? 'Local Test Payment Adapter (Dev)'
                                                : 'Razorpay (INR)'}
                                        </strong>
                                    </p>
                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={handlePlaceOrder}
                                        className="w-full rounded-xl bg-[var(--oltag-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)] disabled:opacity-50"
                                    >
                                        {loading ? 'Creating Order...' : `Proceed to Pay ${formatInr(pricing.total_paise)}`}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
