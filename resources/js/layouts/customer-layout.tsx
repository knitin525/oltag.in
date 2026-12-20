import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Wrench,
    CreditCard,
    Receipt,
    FolderDown,
    LifeBuoy,
    Bell,
    User,
    LogOut,
    Menu,
    X,
    ExternalLink,
    ShieldCheck,
} from 'lucide-react';
import { OltagLogo } from '@/components/oltag-logo';

interface CustomerLayoutProps {
    title?: string;
    children: React.ReactNode;
}

export default function CustomerLayout({ title, children }: CustomerLayoutProps) {
    const { auth, flash } = usePage().props as {
        auth?: { user?: { name: string; email: string; role: string } };
        flash?: { success?: string; error?: string; warning?: string; launch_url?: string };
    };
    const currentUrl = usePage().url;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { label: 'Overview', href: '/dashboard?local=1', match: '/dashboard', icon: LayoutDashboard },
        { label: 'My Tools', href: '/dashboard/tools', match: '/dashboard/tools', icon: Wrench },
        { label: 'Subscriptions', href: '/dashboard/subscriptions', match: '/dashboard/subscriptions', icon: CreditCard },
        { label: 'Orders & Invoices', href: '/dashboard/orders', match: '/dashboard/orders', icon: Receipt },
        { label: 'Digital Assets', href: '/dashboard/assets', match: '/dashboard/assets', icon: FolderDown },
        { label: 'Support Tickets', href: '/dashboard/tickets', match: '/dashboard/tickets', icon: LifeBuoy },
        { label: 'Notifications', href: '/dashboard/notifications', match: '/dashboard/notifications', icon: Bell },
        { label: 'Profile & Security', href: '/settings/profile', match: '/settings/profile', icon: User },
    ];

    const isStaff = auth?.user && ['admin', 'support'].includes(auth.user.role);

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen flex bg-[var(--oltag-bg)] text-[var(--oltag-text)]">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Dark Navy Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-[var(--oltag-navy)] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-4">
                    <Link href="/" aria-label="Oltag Digital Home">
                        <OltagLogo variant="dark" className="h-[45px] w-auto" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden rounded-md p-1.5 text-slate-300 hover:bg-white/10"
                        aria-label="Close sidebar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto" aria-label="Customer Navigation">
                    <a
                        href="/dashboard/portal/open"
                        className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[var(--oltag-primary)] px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--oltag-primary-hover)] transition-colors"
                    >
                        <span className="flex items-center gap-2.5">
                            <ExternalLink className="h-4 w-4 shrink-0" />
                            Member Dashboard
                        </span>
                    </a>
                    {navItems.map((item) => {
                        const active =
                            item.match === '/dashboard'
                                ? currentUrl === '/dashboard' || currentUrl.startsWith('/dashboard?local=1')
                                : currentUrl.startsWith(item.match);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    active
                                        ? 'bg-[var(--oltag-primary)] text-white shadow-sm'
                                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-white/10 p-3 space-y-1.5">
                    {isStaff && (
                        <Link
                            href="/admin"
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--oltag-logo-teal)] hover:bg-white/10"
                        >
                            <ShieldCheck className="h-4 w-4" />
                            Admin Panel
                        </Link>
                    )}
                    <Link
                        href="/tools"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Browse Catalog
                    </Link>
                    <form onSubmit={handleLogout}>
                        <button
                            type="submit"
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign out
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--oltag-border)] bg-[var(--oltag-surface)] px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                            aria-label="Open sidebar"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="text-lg font-semibold text-[var(--oltag-text)] truncate">
                            {title || 'Customer Dashboard'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="hidden sm:inline text-[var(--oltag-muted)]">
                            {auth?.user?.name}
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--oltag-navy)] text-xs font-semibold text-white">
                            {auth?.user?.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
                    {flash?.success && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            <span>{flash.success}</span>
                            {flash.launch_url && (
                                <a
                                    href={flash.launch_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                                >
                                    Open Portal
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            )}
                        </div>
                    )}
                    {flash?.warning && (
                        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            {flash.warning}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
