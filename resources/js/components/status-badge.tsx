import React from 'react';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONE_MAP: Record<string, Tone> = {
    active: 'success',
    available: 'success',
    captured: 'success',
    paid: 'success',
    provisioned: 'success',
    operational: 'success',
    resolved: 'success',
    closed: 'neutral',
    pending: 'warning',
    degraded: 'warning',
    open: 'warning',
    waiting_customer: 'info',
    in_progress: 'info',
    cancelled: 'neutral',
    expired: 'neutral',
    failed: 'error',
    refunded: 'error',
    outage: 'error',
    maintenance: 'warning',
    requires_setup: 'warning',
    suspended: 'error',
};

const CLASSES: Record<Tone, string> = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
    const key = status.toLowerCase();
    const tone = TONE_MAP[key] ?? 'neutral';
    const text = label ?? status.replace(/_/g, ' ');

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${CLASSES[tone]}`}
        >
            {text}
        </span>
    );
}
