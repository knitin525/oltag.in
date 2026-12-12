import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { OltagLogo } from '@/components/oltag-logo';

export default function TwoFactorChallenge() {
    const { data, setData, post, processing, errors } = useForm({ code: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/two-factor-challenge');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--oltag-navy)] px-4">
            <Head title="Two-Factor Verification" />
            <div className="w-full max-w-md rounded-2xl bg-[var(--oltag-surface)] p-8 shadow-xl">
                <div className="flex justify-center mb-6">
                    <OltagLogo variant="light" className="h-9 w-auto" />
                </div>
                <h1 className="text-xl font-bold text-center">Two-Factor Authentication</h1>
                <p className="mt-2 text-center text-sm text-[var(--oltag-muted)]">
                    Enter the 6-digit verification code from your authenticator app.
                </p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Authentication Code</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                            placeholder="000000"
                            required
                            className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-2.5 text-center text-lg tracking-widest font-mono"
                        />
                        {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code}</p>}
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[var(--oltag-primary)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--oltag-primary-hover)]"
                    >
                        Verify Code
                    </button>
                </form>
            </div>
        </div>
    );
}
