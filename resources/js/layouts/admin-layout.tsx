import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Users,
    Wrench,
    Layers,
    ShoppingBag,
    CreditCard,
    Tag,
    LifeBuoy,
    FileText,
    Settings,
    ShieldAlert,
    Menu,
    X,
    LogOut,
    ArrowLeft,
    Plug,
    FolderDown,
    Landmark,
} from 'lucide-react';
import { OltagLogo } from '@/components/oltag-logo';

interface AdminLayoutProps {
    title?: string;
    children: React.ReactNode;
}

export default function AdminLayout({ title, children }: AdminLayoutProps) {
    const { auth, flash } = usePage().props as {
        auth?: { user?: { name: string; email: string; role: string } };
        flash?: { success?: string; error?: string; warning?: string };
    };
    const currentUrl = usePage().url;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isAdmin = auth?.user?.role === 'admin';

    const navItems = [
        { label: 'Overview & Reports', href: '/admin', icon: BarChart3, show: true },
        { label: 'Users & Roles', href: '/admin/users', icon: Users, show: isAdmin },
        { label: 'Tools & Categories', href: '/admin/tools', icon: Wrench, show: isAdmin },
        { label: 'Plans & Bundles', href: '/admin/plans', icon: Layers, show: isAdmin },
        { label: 'Digital Assets', href: '/admin/assets', icon: FolderDown, show: isAdmin },
        { label: 'Orders & Refunds', href: '/admin/orders', icon: ShoppingBag, show: true },
        { label: 'Razorpay Dashboard', href: '/admin/razorpay', icon: Landmark, show: isAdmin },
        { label: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard, show: true },
        { label: 'Coupons', href: '/admin/coupons', icon: Tag, show: isAdmin },
        { label: 'Providers & Provisioning', href: '/admin/providers', icon: Plug, show: true },
        { label: 'Support & Announcements', href: '/admin/tickets', icon: LifeBuoy, show: true },
        { label: 'CMS, Blog & FAQs', href: '/admin/content', icon: FileText, show: isAdmin },
        { label: 'Settings & Secrets', href: '/admin/settings', icon: Settings, show: isAdmin },
        { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldAlert, show: isAdmin },
    ].filter((i) => i.show);

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen flex bg-[var(--oltag-bg)] text-[var(--oltag-text)]">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-[var(--oltag-navy-deep)] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-4">
                    <Link href="/admin" className="flex items-center gap-2">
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

                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs">
                    <span className="uppercase tracking-wider text-slate-400">Console</span>
                    <span className="rounded bg-[var(--oltag-logo-teal)]/20 px-2 py-0.5 font-semibold text-[var(--oltag-logo-teal)] uppercase">
                        {auth?.user?.role}
                    </span>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto" aria-label="Admin Navigation">
                    {navItems.map((item) => {
                        const active =
                            item.href === '/admin'
                                ? currentUrl === '/admin'
                                : currentUrl.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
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
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Customer View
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
                            {title || 'Admin Panel'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="hidden sm:inline text-[var(--oltag-muted)]">
                            {auth?.user?.email}
                        </span>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {flash?.success && (
                        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            {flash.success}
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
