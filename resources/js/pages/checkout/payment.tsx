import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { StatusBadge } from '@/components/status-badge';
import { formatInr } from '@/lib/format';

interface Order {
    id: number;
    order_number: string;
    total_paise: number;
    currency: string;
    status: string;
    payment_gateway: string;
    gateway_order_id: string | null;
    billing_snapshot?: {
        selected_currency?: string;
        selected_payment_channel?: string;
    } | null;
    items: { id: number; title_snapshot: string; total_paise: number }[];
}

const channelLabel = (channel?: string) => {
    switch (channel) {
        case 'upi':
            return 'Razorpay / UPI Instant Activation';
        case 'stripe':
            return 'Stripe (International Debit / Credit Card)';
        case 'paypal':
            return 'PayPal Express Checkout';
        case 'offline':
            return 'Offline / Net Banking / Crypto';
        default:
            return 'Configured Payment Gateway';
    }
};

export default function CheckoutPayment({
    order,
    checkoutPayload,
}: {
    order: Order;
    checkoutPayload: Record<string, string | number> | null;
}) {
    const [busy, setBusy] = useState(false);

    const selectedChannel = order.billing_snapshot?.selected_payment_channel;
    const selectedCurrency = order.billing_snapshot?.selected_currency || order.currency;

    const launchRazorpay = () => {
        if (!checkoutPayload) return;
        const win = window as unknown as {
            Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
        };

        const openModal = () => {
            if (!win.Razorpay) return;
            const rzp = new win.Razorpay({
                key: checkoutPayload.key,
                amount: checkoutPayload.amount,
                currency: checkoutPayload.currency,
                name: 'Oltag Digital',
                description: checkoutPayload.description || order.order_number,
                order_id: checkoutPayload.order_id,
                prefill: {
                    name: checkoutPayload.prefill_name || '',
                    email: checkoutPayload.prefill_email || '',
                },
                handler: (response: {
                    razorpay_order_id: string;
                    razorpay_payment_id: string;
                    razorpay_signature: string;
                }) => {
                    setBusy(true);
                    router.post(
                        `/checkout/orders/${order.id}/verify`,
                        {
                            gateway_order_id: response.razorpay_order_id,
                            gateway_payment_id: response.razorpay_payment_id,
                            signature: response.razorpay_signature,
                            amount_paise: order.total_paise,
                            currency: order.currency,
                        },
                        { onFinish: () => setBusy(false) }
                    );
                },
            });
            rzp.open();
        };

        if (win.Razorpay) {
            openModal();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = openModal;
        document.body.appendChild(script);
    };

    const simulateLocalSuccess = () => {
        if (!checkoutPayload) return;
        setBusy(true);
        router.post(
            `/checkout/orders/${order.id}/verify`,
            {
                gateway_order_id: checkoutPayload.order_id,
                gateway_payment_id: checkoutPayload.test_payment_id,
                signature: checkoutPayload.test_signature,
                amount_paise: order.total_paise,
                currency: order.currency,
            },
            { onFinish: () => setBusy(false) }
        );
    };

    const simulateLocalFailure = () => {
        setBusy(true);
        router.post(
            `/checkout/orders/${order.id}/verify`,
            {
                gateway_order_id: checkoutPayload?.order_id || order.gateway_order_id || 'invalid',
                gateway_payment_id: 'pay_fail_test',
                signature: 'invalid_signature',
                amount_paise: order.total_paise,
                currency: order.currency,
            },
            { onFinish: () => setBusy(false) }
        );
    };

    const cancelPending = () => {
        setBusy(true);
        router.post(`/checkout/orders/${order.id}/cancel`, {}, { onFinish: () => setBusy(false) });
    };

    return (
        <PublicLayout>
            <Head title={`Payment — ${order.order_number}`} />

            <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase text-[var(--oltag-muted)]">Order Reference</p>
                            <h1 className="text-2xl font-bold">{order.order_number}</h1>
                        </div>
                        <StatusBadge status={order.status} />
                    </div>

                    <div className="rounded-xl bg-[var(--oltag-bg)] p-4 text-sm space-y-2">
                        {selectedChannel && (
                            <div className="flex justify-between text-xs text-[var(--oltag-muted)] pb-1">
                                <span>Selected Payment Method</span>
                                <span className="font-semibold text-[var(--oltag-text)]">
                                    {channelLabel(selectedChannel)} ({selectedCurrency})
                                </span>
                            </div>
                        )}
                        {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between">
                                <span>{item.title_snapshot}</span>
                                <span className="font-semibold">{formatInr(item.total_paise)}</span>
                            </div>
                        ))}
                        <div className="flex justify-between border-t border-[var(--oltag-border)] pt-2 font-bold">
                            <span>Total</span>
                            <span>{formatInr(order.total_paise)}</span>
                        </div>
                    </div>

                    {order.status === 'paid' && (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                                Payment verified. Your subscriptions and entitlements are active.
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <a
                                    href="/dashboard/portal/open"
                                    className="flex-1 rounded-xl bg-[var(--oltag-primary)] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                                >
                                    Open Member Dashboard
                                </a>
                                <Link
                                    href={`/dashboard/orders/${order.id}`}
                                    className="rounded-xl border border-[var(--oltag-border)] bg-white px-5 py-3 text-center text-sm font-semibold text-[var(--oltag-text)] hover:bg-slate-50"
                                >
                                    View Order &amp; Invoice
                                </Link>
                            </div>
                        </div>
                    )}

                    {order.status === 'pending' && order.payment_gateway === 'razorpay' && checkoutPayload && (
                        <div className="space-y-4 rounded-xl border border-[#3bc1c6]/40 bg-[#f0fdfa] p-5">
                            <p className="text-xs font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                                Razorpay Secure Checkout
                            </p>
                            <p className="text-sm text-slate-700">
                                Complete your payment via Razorpay ({channelLabel(selectedChannel)}). Your subscription and tool access will activate immediately after server verification.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={launchRazorpay}
                                    className="rounded-xl bg-[var(--oltag-primary)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--oltag-primary-hover)] disabled:opacity-50"
                                >
                                    Pay {formatInr(order.total_paise)} Now
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={cancelPending}
                                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel Order
                                </button>
                            </div>
                        </div>
                    )}

                    {order.status === 'pending' && order.payment_gateway === 'local_test' && checkoutPayload && (
                        <div className="space-y-4 rounded-xl border border-[#3bc1c6]/40 bg-[#f0fdfa] p-5">
                            <p className="text-xs font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                                {channelLabel(selectedChannel)} — Test Gateway Verification
                            </p>
                            <p className="text-xs text-slate-700">
                                Live gateway keys (Razorpay / Stripe / PayPal) are not configured in <code className="font-mono">.env</code> yet. Use the verified test payment button below to complete server-side signature verification, activate your subscription, and enable dashboard login.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={simulateLocalSuccess}
                                    className="rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--oltag-primary-hover)] disabled:opacity-50"
                                >
                                    Verify &amp; Complete Payment
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={simulateLocalFailure}
                                    className="rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                >
                                    Simulate Invalid Signature
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={cancelPending}
                                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel Order
                                </button>
                            </div>
                        </div>
                    )}

                    {(order.status === 'failed' || order.status === 'cancelled') && (
                        <div className="space-y-3">
                            <p className="text-sm text-[var(--oltag-muted)]">
                                This order was not completed. No subscriptions or entitlements were activated.
                            </p>
                            <Link
                                href="/pricing"
                                className="inline-block rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                            >
                                Return to Plans
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
