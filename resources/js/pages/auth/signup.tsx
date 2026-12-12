import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { OltagLogo } from '@/components/oltag-logo';
import { formatInr } from '@/lib/format';

interface PlanOption {
    id: number;
    name: string;
    slug: string;
    type: string;
    billing_duration_days: number;
    price_paise: number;
}

export default function Signup({
    plans,
    preselectedPlan,
}: {
    plans: PlanOption[];
    preselectedPlan?: string | null;
}) {
    const initialPlan =
        plans.find((p) => p.slug === preselectedPlan)?.id ?? plans[0]?.id ?? '';

    const paymentOptions = [
        {
            id: 'upi',
            title: 'Razorpay / UPI Instant Activation',
            subtitle: 'Use UPI, PhonePe, Google Pay, Paytm, Cards or NetBanking (INR)',
        },
        {
            id: 'stripe',
            title: 'Stripe for International Debit and Credit Cards',
            subtitle: 'All International Debit and Credit Cards Accepted Here (USD / INR)',
        },
        {
            id: 'paypal',
            title: 'PayPal Express Checkout',
            subtitle: 'Pay securely with PayPal balance or linked card (USD)',
        },
        {
            id: 'offline',
            title: 'Net Banking / USDT / Crypto / All Other Payments',
            subtitle: 'Offline Payments',
        },
    ] as const;

    const formatPlanPrice = (pricePaise: number, currency: 'INR' | 'USD') => {
        if (currency === 'INR') {
            return formatInr(pricePaise);
        }
        const usd = Math.max(1, pricePaise / 100 / 85);
        return `$${usd.toFixed(2)}`;
    };

    const { data, setData, post, processing, errors } = useForm<{
        plan_id: string;
        currency: 'INR' | 'USD';
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        password: string;
        password_confirmation: string;
        human_verified: boolean;
        payment_method: string;
    }>({
        plan_id: initialPlan ? String(initialPlan) : '',
        currency: 'INR',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        human_verified: false,
        payment_method: 'upi',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/signup');
    };

    return (
        <div className="min-h-screen bg-[#f4f7f9] py-10 px-4 sm:px-6">
            <Head title="Create Your Account — Oltag Digital" />

            {/* Top Centered Oltag Logo */}
            <div className="flex justify-center mb-6">
                <Link href="/" aria-label="Oltag Digital Home">
                    <OltagLogo variant="light" className="h-14 w-auto" />
                </Link>
            </div>

            {/* Centered Signup Card */}
            <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--oltag-border)] bg-white p-6 sm:p-10 shadow-sm">
                <div className="text-center">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[var(--oltag-text)]">
                        Create Your Account
                    </h1>
                    <p className="mt-1.5 text-sm sm:text-base text-[var(--oltag-muted)]">
                        Choose a plan and get access to Oltag Digital tools
                    </p>
                </div>

                {/* Existing Account Info Bar */}
                <div className="mt-6 rounded-xl border border-[#3bc1c6]/30 bg-[#f0fdfa] px-4 py-3 text-center text-sm text-slate-700">
                    If you already have an account on our website, please{' '}
                    <Link
                        href="/login"
                        className="font-semibold text-[var(--oltag-primary)] hover:underline"
                    >
                        log in
                    </Link>{' '}
                    to continue
                </div>

                {/* Helper Links */}
                <div className="mt-5 text-center space-y-1.5 text-sm">
                    <p className="font-medium text-[var(--oltag-primary)]">
                        For Individual Tools, Please Visit:{' '}
                        <Link href="/#tools-catalog" className="underline font-semibold text-[#0b1f3a]">
                            Here
                        </Link>
                    </p>
                    <p>
                        <Link href="/#contact" className="text-[var(--oltag-primary)] hover:underline">
                            Contact us to know about limits
                        </Link>
                    </p>
                </div>

                {/* Currency Switcher (INR & USD) */}
                <div className="mt-5 flex flex-col items-center">
                    <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--oltag-border)] bg-[var(--oltag-bg)] p-1 shadow-xs">
                        <button
                            type="button"
                            onClick={() => setData('currency', 'INR')}
                            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-bold transition-colors ${
                                data.currency === 'INR'
                                    ? 'bg-[var(--oltag-primary)] text-white shadow-xs'
                                    : 'text-slate-700 hover:bg-white'
                            }`}
                        >
                            IN &bull; INR (&#8377;)
                        </button>
                        <button
                            type="button"
                            onClick={() => setData('currency', 'USD')}
                            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-bold transition-colors ${
                                data.currency === 'USD'
                                    ? 'bg-[var(--oltag-primary)] text-white shadow-xs'
                                    : 'text-slate-700 hover:bg-white'
                            }`}
                        >
                            US &bull; USD ($)
                        </button>
                    </div>
                    <p className="mt-2 text-xs text-[var(--oltag-muted)]">
                        UPI (INR) &bull; PayPal/Stripe (USD)
                    </p>
                </div>

                <form onSubmit={submit} className="mt-8 space-y-6">
                    {/* Membership Type Grid */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                            * Membership Type
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {plans.map((plan) => {
                                const selected = data.plan_id === String(plan.id);
                                return (
                                    <button
                                        key={plan.id}
                                        type="button"
                                        onClick={() => setData('plan_id', String(plan.id))}
                                        className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                                            selected
                                                ? 'border-[var(--oltag-primary)] bg-[#f0fdfa] ring-2 ring-[var(--oltag-logo-teal)]/30'
                                                : 'border-[var(--oltag-border)] bg-white hover:border-[#3bc1c6]'
                                        }`}
                                    >
                                        <div>
                                            <p className="text-sm font-bold text-[var(--oltag-text)]">
                                                {plan.name}{' '}
                                                <span className="font-semibold text-[var(--oltag-primary)]">
                                                    {formatPlanPrice(plan.price_paise, data.currency)}
                                                </span>
                                            </p>
                                            <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                                for {plan.billing_duration_days} days ({plan.type})
                                            </p>
                                        </div>
                                        <span
                                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                                selected
                                                    ? 'border-[var(--oltag-primary)] bg-[var(--oltag-primary)] text-white'
                                                    : 'border-slate-300 bg-white'
                                            }`}
                                        >
                                            {selected && (
                                                <svg viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                                                    <path d="M10.28 2.28L4.5 8.06 1.72 5.28l-.94.94 3.72 3.72 6.72-6.72z" />
                                                </svg>
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.plan_id && <p className="mt-1 text-xs text-red-600">{errors.plan_id}</p>}
                    </div>

                    {/* First & Last Name */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            * First &amp; Last Name
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <input
                                    type="text"
                                    placeholder="First Name"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                                />
                                {errors.first_name && <p className="mt-1 text-xs text-red-600">{errors.first_name}</p>}
                            </div>
                            <div>
                                <input
                                    type="text"
                                    placeholder="Last Name"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                                />
                                {errors.last_name && <p className="mt-1 text-xs text-red-600">{errors.last_name}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Email & WhatsApp / SMS Phone */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                * Your E-Mail Address
                            </label>
                            <input
                                type="email"
                                placeholder="E-Mail Address"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                WhatsApp / SMS Number (24h Expiry Reminder)
                            </label>
                            <input
                                type="tel"
                                placeholder="+91 98765 43210"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                            />
                            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                        </div>
                    </div>

                    {/* Password */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                * Password
                            </label>
                            <input
                                type="password"
                                placeholder="Create Password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                            />
                            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                * Confirm Password
                            </label>
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-sm focus:border-[var(--oltag-primary)] focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Anti Spam */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Anti Spam
                        </label>
                        <button
                            type="button"
                            role="checkbox"
                            aria-checked={data.human_verified}
                            onClick={() => setData('human_verified', !data.human_verified)}
                            className="flex w-full sm:w-[304px] items-center justify-between rounded-md border border-slate-300 bg-[#f9f9f9] px-3.5 py-3 text-left shadow-xs transition-colors hover:border-slate-400"
                        >
                            <span className="flex items-center gap-3">
                                <span
                                    className={`flex h-6 w-6 items-center justify-center rounded-xs border-2 transition-colors ${
                                        data.human_verified
                                            ? 'border-[var(--oltag-primary)] bg-[var(--oltag-primary)] text-white'
                                            : 'border-slate-300 bg-white'
                                    }`}
                                >
                                    {data.human_verified && (
                                        <svg viewBox="0 0 12 12" className="h-4 w-4 fill-current">
                                            <path d="M10.28 2.28L4.5 8.06 1.72 5.28l-.94.94 3.72 3.72 6.72-6.72z" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-sm font-medium text-slate-700">
                                    I&apos;m not a robot
                                </span>
                            </span>
                            <span className="flex flex-col items-center text-[10px] text-slate-500 leading-tight">
                                <svg viewBox="0 0 24 24" className="h-7 w-7 text-[var(--oltag-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.5l1.75 1.75L15 10.5" />
                                </svg>
                                <span className="mt-0.5 font-semibold tracking-tight">Oltag Verify</span>
                            </span>
                        </button>
                        {errors.human_verified && (
                            <p className="mt-1 text-xs text-red-600">{errors.human_verified}</p>
                        )}
                    </div>

                    {/* Payment System */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                            * Payment System
                        </label>
                        <div className="space-y-2.5">
                            {paymentOptions.map((option) => {
                                const selected = data.payment_method === option.id;
                                return (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => setData('payment_method', option.id)}
                                        className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all ${
                                            selected
                                                ? 'border-[var(--oltag-primary)] bg-[#f0fdfa] ring-1 ring-[var(--oltag-primary)]/30'
                                                : 'border-[var(--oltag-border)] bg-white hover:border-[#3bc1c6]'
                                        }`}
                                    >
                                        <span
                                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                                selected
                                                    ? 'border-[var(--oltag-primary)] bg-[var(--oltag-primary)]'
                                                    : 'border-slate-400 bg-white'
                                            }`}
                                        >
                                            {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                                        </span>
                                        <div className="flex flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                            <span className="text-sm font-bold text-[var(--oltag-text)]">
                                                {option.title}
                                            </span>
                                            <span className="text-xs italic text-[var(--oltag-muted)]">
                                                {option.subtitle}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.payment_method && (
                            <p className="mt-1 text-xs text-red-600">{errors.payment_method}</p>
                        )}
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto sm:min-w-[210px] rounded-xl bg-[var(--oltag-primary)] px-10 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[var(--oltag-primary-hover)] transition-colors disabled:opacity-50"
                        >
                            {processing ? 'Processing...' : 'Next'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
