import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Download } from 'lucide-react';
import CustomerLayout from '@/layouts/customer-layout';
import { formatIstDate } from '@/lib/format';

interface AssetEntitlement {
    id: number;
    created_at: string;
    download_url: string | null;
    asset: {
        id: number;
        title: string;
        category: string;
        license_type: string;
        file_name: string;
    };
}

export default function DashboardAssets({ assetEntitlements }: { assetEntitlements: AssetEntitlement[] }) {
    return (
        <CustomerLayout title="Digital Assets">
            <Head title="Digital Assets" />

            {assetEntitlements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-12 text-center">
                    <h2 className="text-lg font-bold">No purchased digital assets yet</h2>
                    <p className="mt-1 text-sm text-[var(--oltag-muted)]">
                        Purchased templates, audio packs, and UI kits appear here with signed download links.
                    </p>
                    <Link
                        href="/assets"
                        className="mt-4 inline-block rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        Browse Digital Assets
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {assetEntitlements.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] p-5 flex items-center justify-between gap-4"
                        >
                            <div>
                                <span className="text-xs font-semibold uppercase text-[var(--oltag-primary)]">
                                    {item.asset.category}
                                </span>
                                <h2 className="mt-1 text-base font-bold">{item.asset.title}</h2>
                                <p className="mt-1 text-xs text-[var(--oltag-muted)]">
                                    {item.asset.license_type} &bull; Unlocked {formatIstDate(item.created_at)}
                                </p>
                            </div>
                            {item.download_url && (
                                <a
                                    href={item.download_url}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--oltag-primary-hover)] shrink-0"
                                >
                                    <Download className="h-4 w-4" />
                                    Download
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </CustomerLayout>
    );
}
