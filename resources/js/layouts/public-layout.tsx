import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X, ChevronRight } from 'lucide-react';
import { OltagLogo } from '@/components/oltag-logo';

interface PublicLayoutProps {
    children: React.ReactNode;
}

interface SharedProps {
    auth?: {
        user?: {
            id: number;
            name: string;
            email: string;
            role: string;
        } | null;
    };
    flash?: {
        success?: string;
        error?: string;
        warning?: string;
    };
    siteSettings?: {
        support_email?: string;
        support_phone?: string;
        business_name?: string;
    };
}

export default function PublicLayout({ children }: PublicLayoutProps) {
    const { auth, flash, siteSettings } = usePage().props as SharedProps;
    const [mobileOpen, setMobileOpen] = useState(false);

    const navLinks = [
        { label: 'Tools', href: '/#toolkit' },
        { label: 'Pricing', href: '/#pricing-plans' },
        { label: 'Assets', href: '/#digital-assets' },
        { label: 'How It Works', href: '/#how-it-works' },
        { label: 'FAQ', href: '/#faq' },
        { label: 'Contact', href: '/#contact' },
    ];

    const handleNavClick = (e: React.MouseEvent<Element>, href: string) => {
        if (window.location.pathname === '/' && href.startsWith('/#')) {
            const targetId = href.slice(2);
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                e.preventDefault();
                setMobileOpen(false);
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                window.history.replaceState(window.history.state, '', href);
            }
        } else {
            setMobileOpen(false);
        }
    };

    const handleLogoClick = (e: React.MouseEvent<Element>) => {
        if (window.location.pathname === '/') {
            e.preventDefault();
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            window.history.replaceState(window.history.state, '', '/');
        } else {
            setMobileOpen(false);
        }
    };

    const isStaff = auth?.user && ['admin', 'support'].includes(auth.user.role);

    return (
        <div className="min-h-screen flex flex-col bg-[var(--oltag-bg)] text-[var(--oltag-text)]">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[var(--oltag-primary)] focus:px-4 focus:py-2 focus:text-white"
            >
                Skip to content
            </a>

            {/* Clean White Header (matching reference layout) with Oltag Light Logo & Logo-Teal CTA */}
            <header className="sticky top-0 z-40 border-b border-[var(--oltag-border)] bg-white/95 backdrop-blur-md text-[var(--oltag-text)]">
                <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" onClick={handleLogoClick} className="flex items-center shrink-0" aria-label="Oltag Digital Home">
                        <OltagLogo variant="light" className="h-[70px] w-auto" />
                    </Link>

                    <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleNavClick(e, item.href)}
                                className="text-base font-normal text-slate-700 transition-colors hover:text-[var(--oltag-primary)] whitespace-nowrap"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden lg:flex items-center gap-3">
                        {auth?.user ? (
                            <>
                                {isStaff && (
                                    <Link
                                        href="/admin"
                                        className="rounded-xl border border-[var(--oltag-border)] px-4 py-2 text-base font-normal text-slate-700 hover:bg-slate-50 transition-colors"
                                    >
                                        Admin
                                    </Link>
                                )}
                                {isStaff ? (
                                    <Link
                                        href="/dashboard"
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-base font-medium text-white shadow-sm hover:bg-[var(--oltag-primary-hover)] transition-colors"
                                    >
                                        Dashboard
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <a
                                        href="/dashboard"
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-base font-medium text-white shadow-sm hover:bg-[var(--oltag-primary-hover)] transition-colors"
                                    >
                                        Dashboard
                                        <ChevronRight className="h-4 w-4" />
                                    </a>
                                )}
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-xl px-4 py-2 text-base font-normal text-slate-700 hover:text-[var(--oltag-primary)] transition-colors"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/signup"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-base font-medium text-white shadow-sm hover:bg-[var(--oltag-primary-hover)] transition-colors"
                                >
                                    Get Started
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
                        aria-expanded={mobileOpen}
                        aria-label="Toggle navigation menu"
                    >
                        {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="lg:hidden border-t border-[var(--oltag-border)] bg-white px-4 py-4 space-y-2">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleNavClick(e, item.href)}
                                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[var(--oltag-primary)]"
                            >
                                {item.label}
                            </Link>
                        ))}
                        <div className="pt-3 border-t border-[var(--oltag-border)] flex flex-col gap-2">
                            {auth?.user ? (
                                <>
                                    {isStaff ? (
                                        <Link
                                            href="/dashboard"
                                            className="block rounded-lg bg-[var(--oltag-primary)] px-4 py-2.5 text-center text-sm font-semibold text-white"
                                        >
                                            Dashboard
                                        </Link>
                                    ) : (
                                        <a
                                            href="/dashboard"
                                            className="block rounded-lg bg-[var(--oltag-primary)] px-4 py-2.5 text-center text-sm font-semibold text-white"
                                        >
                                            Dashboard
                                        </a>
                                    )}
                                    {isStaff && (
                                        <Link
                                            href="/admin"
                                            className="block rounded-lg border border-[var(--oltag-border)] px-4 py-2.5 text-center text-sm font-medium text-slate-700"
                                        >
                                            Admin Panel
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="block rounded-lg border border-[var(--oltag-border)] px-4 py-2.5 text-center text-sm font-medium text-slate-700"
                                    >
                                        Sign in
                                    </Link>
                                    <Link
                                        href="/signup"
                                        className="block rounded-lg bg-[var(--oltag-primary)] px-4 py-2.5 text-center text-sm font-semibold text-white"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Flash Notifications */}
            {(flash?.success || flash?.error || flash?.warning) && (
                <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
                    {flash.success && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            {flash.success}
                        </div>
                    )}
                    {flash.warning && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            {flash.warning}
                        </div>
                    )}
                    {flash.error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                            {flash.error}
                        </div>
                    )}
                </div>
            )}

            <main id="main-content" className="flex-1">
                {children}
            </main>

            {/* Redesigned Dark Navy Footer (Large Readable Typography) */}
            <footer className="relative z-10 border-t border-white/10 bg-[var(--oltag-navy-deep)] text-slate-200">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <OltagLogo variant="dark" className="h-[68px] w-auto" />
                            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
                                {siteSettings?.business_name || 'Oltag Digital'} — Premium digital tools, curated bundles, and verified creative assets in one simple dashboard.
                            </p>
                            <div className="mt-6 space-y-2.5 text-base text-slate-300">
                                <p>
                                    Email:{' '}
                                    <a
                                        href={`mailto:${siteSettings?.support_email || 'Olltagdigital@gmail.com'}`}
                                        className="font-semibold text-white hover:text-[var(--oltag-logo-teal)] transition-colors"
                                    >
                                        {siteSettings?.support_email || 'Olltagdigital@gmail.com'}
                                    </a>
                                </p>
                                <p>
                                    Support Phone:{' '}
                                    <a
                                        href={`tel:+91${siteSettings?.support_phone || '8433163311'}`}
                                        className="font-semibold text-white hover:text-[var(--oltag-logo-teal)] transition-colors"
                                    >
                                        +91 {siteSettings?.support_phone || '8433163311'}
                                    </a>
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <h3 className="text-base font-bold uppercase tracking-wider text-[var(--oltag-logo-teal)]">Platform</h3>
                            <ul className="mt-4 space-y-3 text-base">
                                <li><a href="/#toolkit" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Tool Catalog</a></li>
                                <li><a href="/#pricing-plans" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Pricing &amp; Plans</a></li>
                                <li><a href="/#digital-assets" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Digital Assets</a></li>
                                <li><Link href="/free-tools" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Free Utilities</Link></li>
                                <li><Link href="/status" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Tool Availability</Link></li>
                            </ul>
                        </div>

                        <div className="lg:col-span-2">
                            <h3 className="text-base font-bold uppercase tracking-wider text-[var(--oltag-logo-teal)]">Company</h3>
                            <ul className="mt-4 space-y-3 text-base">
                                <li><Link href="/about" className="hover:text-[var(--oltag-logo-teal)] transition-colors">About Oltag</Link></li>
                                <li><a href="/#how-it-works" className="hover:text-[var(--oltag-logo-teal)] transition-colors">How It Works</a></li>
                                <li><Link href="/blog" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Blog</Link></li>
                                <li><a href="/#faq" className="hover:text-[var(--oltag-logo-teal)] transition-colors">FAQ</a></li>
                                <li><a href="/#contact" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Contact</a></li>
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <h3 className="text-base font-bold uppercase tracking-wider text-[var(--oltag-logo-teal)]">Policies</h3>
                            <ul className="mt-4 space-y-3 text-base">
                                <li><Link href="/policies/terms" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Terms of Service</Link></li>
                                <li><Link href="/policies/privacy" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Privacy Policy</Link></li>
                                <li><Link href="/policies/refund" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Refund Policy</Link></li>
                                <li><Link href="/policies/acceptable-use" className="hover:text-[var(--oltag-logo-teal)] transition-colors">Acceptable Use</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-slate-400 sm:flex-row">
                        <p>&copy; {new Date().getFullYear()} Oltag Digital. All rights reserved.</p>
                        <p>Prices in INR (&#8377;). Display timezone: Asia/Kolkata (IST).</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
