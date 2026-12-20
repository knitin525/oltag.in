import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';

export default function AdminSettings({
    publicSettings,
    secretStatus,
}: {
    publicSettings: Record<string, string>;
    secretStatus: {
        razorpay_key_secret_configured: boolean;
        razorpay_webhook_secret_configured: boolean;
        app_oltag_api_key_configured?: boolean;
        app_oltag_sso_secret_configured?: boolean;
    };
}) {
    const { data, setData, post, processing } = useForm({
        business_name: publicSettings.business_name || 'Oltag Digital',
        support_email: publicSettings.support_email || 'Olltagdigital@gmail.com',
        support_phone: publicSettings.support_phone || '8433163311',
        razorpay_enabled: publicSettings.razorpay_enabled || '0',
        razorpay_key_id: publicSettings.razorpay_key_id || '',
        razorpay_key_secret: '',
        razorpay_webhook_secret: '',
        app_oltag_url: publicSettings.app_oltag_url || 'https://app.oltagdigital.in',
        app_oltag_default_product_id: publicSettings.app_oltag_default_product_id || '',
        app_oltag_redirect_on_login: publicSettings.app_oltag_redirect_on_login ?? '1',
        app_oltag_api_key: '',
        app_oltag_sso_secret: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/settings');
    };

    return (
        <AdminLayout title="Settings & Encrypted Secrets">
            <Head title="Admin Settings" />
            <form
                onSubmit={submit}
                className="max-w-2xl rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-6 space-y-5"
            >
                <h2 className="text-lg font-bold">Business &amp; Payment Configuration</h2>
                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Business Name</label>
                    <input
                        type="text"
                        value={data.business_name}
                        onChange={(e) => setData('business_name', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Support Email</label>
                        <input
                            type="email"
                            value={data.support_email}
                            onChange={(e) => setData('support_email', e.target.value)}
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Support Phone</label>
                        <input
                            type="text"
                            value={data.support_phone}
                            onChange={(e) => setData('support_phone', e.target.value)}
                            className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="border-t border-[var(--oltag-border)] pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold">Razorpay Gateway (Secrets Encrypted at Rest)</h3>
                        <div className="flex items-center gap-3 text-xs font-semibold">
                            <Link href="/admin/razorpay" className="text-[var(--oltag-primary)] hover:underline">
                                View Console
                            </Link>
                            <a
                                href="https://dashboard.razorpay.com/app/dashboard"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-sky-700 hover:underline"
                            >
                                Razorpay Dashboard
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </div>
                    </div>
                    <select
                        value={data.razorpay_enabled}
                        onChange={(e) => setData('razorpay_enabled', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="0">Disabled (Use Local Test Adapter in Dev)</option>
                        <option value="1">Enabled (Razorpay Live/Test Keys)</option>
                    </select>
                    <input
                        type="text"
                        placeholder="Razorpay Key ID (rzp_test_...)"
                        value={data.razorpay_key_id}
                        onChange={(e) => setData('razorpay_key_id', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="password"
                        placeholder={
                            secretStatus.razorpay_key_secret_configured
                                ? 'Razorpay Key Secret (Configured — leave blank to keep)'
                                : 'Razorpay Key Secret'
                        }
                        value={data.razorpay_key_secret}
                        onChange={(e) => setData('razorpay_key_secret', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="password"
                        placeholder={
                            secretStatus.razorpay_webhook_secret_configured
                                ? 'Razorpay Webhook Secret (Configured — leave blank to keep)'
                                : 'Razorpay Webhook Secret'
                        }
                        value={data.razorpay_webhook_secret}
                        onChange={(e) => setData('razorpay_webhook_secret', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                </div>

                <div className="border-t border-[var(--oltag-border)] pt-4 space-y-3">
                    <h3 className="text-sm font-bold">App Portal Integration (app.oltagdigital.in/member)</h3>
                    <select
                        value={data.app_oltag_redirect_on_login}
                        onChange={(e) => setData('app_oltag_redirect_on_login', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    >
                        <option value="1">Use app.oltagdigital.in/member as main customer dashboard (redirect /login &amp; /dashboard)</option>
                        <option value="0">Stay on local /dashboard after customer login</option>
                    </select>
                    <input
                        type="url"
                        placeholder="https://app.oltagdigital.in"
                        value={data.app_oltag_url}
                        onChange={(e) => setData('app_oltag_url', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        min={1}
                        placeholder="Default aMember Product ID (e.g. 1)"
                        value={data.app_oltag_default_product_id}
                        onChange={(e) => setData('app_oltag_default_product_id', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="password"
                        placeholder={
                            secretStatus.app_oltag_api_key_configured
                                ? 'aMember REST API Key (Configured — leave blank to keep)'
                                : 'aMember REST API Key (from app.oltagdigital.in/admin-api)'
                        }
                        value={data.app_oltag_api_key}
                        onChange={(e) => setData('app_oltag_api_key', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <input
                        type="password"
                        placeholder={
                            secretStatus.app_oltag_sso_secret_configured
                                ? 'Shared SSO Secret (Configured — leave blank to keep)'
                                : 'Shared SSO Secret (must match app.oltagdigital.in application/configs/sso.php)'
                        }
                        value={data.app_oltag_sso_secret}
                        onChange={(e) => setData('app_oltag_sso_secret', e.target.value)}
                        className="w-full rounded-lg border border-[var(--oltag-border)] px-3 py-2 text-sm"
                    />
                    <p className="text-xs text-[var(--oltag-muted)]">
                        Requires <code className="rounded bg-slate-100 px-1 py-0.5">oltag-sso.php</code> and{' '}
                        <code className="rounded bg-slate-100 px-1 py-0.5">application/configs/sso.php</code> deployed on{' '}
                        <code className="rounded bg-slate-100 px-1 py-0.5">app.oltagdigital.in</code>.
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                >
                    Save Settings
                </button>
            </form>
        </AdminLayout>
    );
}
