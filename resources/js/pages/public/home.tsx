import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Search,
    ArrowRight,
    CheckCircle2,
    ShieldCheck,
    CreditCard,
    Layers,
    ChevronDown,
    Clock,
    Lock,
    Headphones,
    MapPin,
    Mail,
    Phone,
    LayoutGrid,
    Type,
    Monitor,
    Calendar,
    RefreshCw,
    BarChart2,
    Folder,
    ExternalLink,
    Zap,
    Plus,
    Minus,
} from 'lucide-react';
import PublicLayout from '@/layouts/public-layout';
import HeroGalaxyBackground from '@/components/hero-galaxy-background';
import { formatInr } from '@/lib/format';

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string;
}

interface ToolItem {
    id: number;
    name: string;
    slug: string;
    short_description?: string;
    image_path?: string | null;
    access_method?: string;
    availability_status: string;
    usage_limit_label: string | null;
    category?: { name: string; slug: string };
}

interface PlanItem {
    id: number;
    name: string;
    slug: string;
    type: string;
    description: string;
    billing_duration_days: number;
    price_paise: number;
    is_featured: boolean;
    fulfillment_ready: boolean;
    tools: { id: number; name: string; slug: string; usage_allowance_label: string | null }[];
}

interface AssetItem {
    id: number;
    title: string;
    slug: string;
    category: string;
    description: string;
    license_type: string;
    preview_image_path: string | null;
    price_paise: number;
}

interface FaqItem {
    id: number;
    question: string;
    answer: string;
}

interface HomeProps {
    categories: Category[];
    allTools: ToolItem[];
    plans: PlanItem[];
    assets: AssetItem[];
    faqs: FaqItem[];
}

export default function Home({ plans, faqs }: HomeProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [toolkitCategory, setToolkitCategory] = useState<'All' | 'SEO' | 'Design' | 'AI Writing'>('All');
    const [planFilter, setPlanFilter] = useState<'all' | 'tools' | 'website'>('all');
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [expandedPlanId, setExpandedPlanId] = useState<number | null>(null);
    const [openFaq, setOpenFaq] = useState<number | null>(faqs[0]?.id ?? null);

    const heroRef = useRef<HTMLElement | null>(null);
    const heroBgRef = useRef<HTMLDivElement | null>(null);
    const heroContentRef = useRef<HTMLDivElement | null>(null);
    const heroScrimRef = useRef<HTMLDivElement | null>(null);
    const curtainRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const hero = heroRef.current;
        const curtain = curtainRef.current;
        if (!hero || !curtain) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let rafId = 0;

        const updateStickyOffset = () => {
            const headerEl = document.querySelector('header');
            const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 96;
            const heroHeight = hero.getBoundingClientRect().height;
            const stickyTop = Math.min(headerHeight, window.innerHeight - heroHeight);
            hero.style.setProperty('--hero-sticky-top', `${Math.round(stickyTop)}px`);
        };

        const updateParallax = () => {
            rafId = 0;
            if (reducedMotion) return;

            const heroRect = hero.getBoundingClientRect();
            const curtainRect = curtain.getBoundingClientRect();
            const overlap = Math.max(0, heroRect.bottom - curtainRect.top);
            const progress = Math.min(1, overlap / Math.max(heroRect.height, 1));

            if (heroContentRef.current) {
                const translateY = (progress * 38).toFixed(2);
                const scale = (1 - progress * 0.032).toFixed(4);
                const opacity = (1 - progress * 0.42).toFixed(3);
                heroContentRef.current.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
                heroContentRef.current.style.opacity = opacity;
            }

            if (heroBgRef.current) {
                const bgY = (progress * 18).toFixed(2);
                const bgScale = (1 + progress * 0.04).toFixed(4);
                heroBgRef.current.style.transform = `translate3d(0, ${bgY}px, 0) scale(${bgScale})`;
            }

            if (heroScrimRef.current) {
                heroScrimRef.current.style.opacity = (progress * 0.5).toFixed(3);
            }
        };

        const onScroll = () => {
            if (!rafId) {
                rafId = window.requestAnimationFrame(updateParallax);
            }
        };

        const onResize = () => {
            updateStickyOffset();
            onScroll();
        };

        updateStickyOffset();
        updateParallax();

        const resizeObserver = new ResizeObserver(() => {
            updateStickyOffset();
            onScroll();
        });
        resizeObserver.observe(hero);

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    const contactForm = useForm({
        subject: '',
        category: 'general',
        message: '',
    });

    const exploreCategories = [
        { name: 'All Categories', slug: 'all', url: 'https://oltagdigital.com/explore' },
        { name: 'Vector Graphics', slug: 'vector-graphics', url: 'https://oltagdigital.com/explore?category=vector-graphics' },
        { name: 'Design & PSD Templates', slug: 'design-templates', url: 'https://oltagdigital.com/explore?category=design-templates' },
        { name: 'Audio Packs', slug: 'audio-packs', url: 'https://oltagdigital.com/explore?category=audio-packs' },
        { name: 'E-Books & Guides', slug: 'ebooks-guides', url: 'https://oltagdigital.com/explore?category=ebooks-guides' },
        { name: 'Video & Presets', slug: 'video-presets', url: 'https://oltagdigital.com/explore?category=video-presets' },
        { name: 'Website Templates & Themes', slug: 'website-templates-themes', url: 'https://oltagdigital.com/explore?category=website-templates-themes' },
    ];

    const exploreProducts = [
        {
            id: 1,
            title: 'Oltag Geometric Brand Vector Pack',
            category: 'Vector Graphics',
            categorySlug: 'vector-graphics',
            description: 'Scalable geometric icons, badges, and brand vector elements for modern designers.',
            image: '/images/explore/vector-pack.jpg',
            url: 'https://oltagdigital.com/products/oltag-geometric-brand-vector-pack',
        },
        {
            id: 2,
            title: 'Instagram Carousel PSD & Figma Kit',
            category: 'Design & PSD Templates',
            categorySlug: 'design-templates',
            description: 'Editable Instagram carousel and social media post templates in PSD & Figma.',
            image: '/images/explore/instagram-carousel-kit.jpg',
            url: 'https://oltagdigital.com/products/instagram-carousel-psd-figma-kit',
        },
        {
            id: 3,
            title: 'YouTube Thumbnail & Story Templates',
            category: 'Design & PSD Templates',
            categorySlug: 'design-templates',
            description: 'High-CTR YouTube thumbnail and story layouts ready for creators.',
            image: '/images/explore/youtube-thumbs.jpg',
            url: 'https://oltagdigital.com/products/youtube-thumbnail-story-templates',
        },
        {
            id: 4,
            title: 'The Indian Creator’s Digital Product Playbook',
            category: 'E-Books & Guides',
            categorySlug: 'ebooks-guides',
            description: 'Step-by-step guide to launching and scaling digital products in India.',
            image: '/images/explore/creator-playbook.jpg',
            url: 'https://oltagdigital.com/products/indian-creator-digital-product-playbook',
        },
        {
            id: 5,
            title: 'Lo-Fi & Cinematic Creator Audio Pack',
            category: 'Audio Packs',
            categorySlug: 'audio-packs',
            description: 'Royalty-free lo-fi beats and cinematic background tracks for videos and reels.',
            image: '/images/music-cinematic-pack.jpg',
            url: 'https://oltagdigital.com/products/lofi-cinematic-creator-audio-pack',
        },
        {
            id: 6,
            title: 'Minimalist UI Badge Starter (Free Sample)',
            category: 'Vector Graphics',
            categorySlug: 'vector-graphics',
            description: 'Clean minimalist UI badges and starter vector components.',
            image: '/images/explore/ui-badges.jpg',
            url: 'https://oltagdigital.com/products/minimalist-ui-badge-starter-free-sample',
        },
        {
            id: 7,
            title: 'Video Transitions & LUTs Presets',
            category: 'Video & Presets',
            categorySlug: 'video-presets',
            description: 'Smooth Premiere Pro & After Effects transitions, LUTs, and motion presets.',
            image: '/images/After Effects modern.jpg',
            url: 'https://oltagdigital.com/explore?category=video-presets',
        },
        {
            id: 8,
            title: 'Modern SaaS & Portfolio Web Templates',
            category: 'Website Templates & Themes',
            categorySlug: 'website-templates-themes',
            description: 'Responsive HTML, React, and Tailwind landing page templates & themes.',
            image: '/images/explore/web-templates.jpg',
            url: 'https://oltagdigital.com/explore?category=website-templates-themes',
        },
    ];

    const filteredExploreProducts = useMemo(() => {
        return exploreProducts.filter((item) => {
            const matchesCat = selectedCategory === 'all' || item.categorySlug === selectedCategory;
            const q = searchQuery.trim().toLowerCase();
            const matchesQ =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q);
            return matchesCat && matchesQ;
        });
    }, [selectedCategory, searchQuery]);

    const toolPlanCatalogMeta: Record<
        string,
        {
            subtitle: string;
            toolBadge: string;
            secondaryBadge?: string;
            bestFor: string;
            allTools: string[];
        }
    > = {
        'starter-design-monthly': {
            subtitle: 'Perfect for beginners',
            toolBadge: '5 tools included',
            bestFor: 'Students, first-time bloggers & anyone testing group buy tools',
            allTools: ['Canva Pro', 'Grammarly', 'QuillBot', 'UberSuggest', 'Skillshare'],
        },
        'seo-pro-monthly': {
            subtitle: 'Complete suite — SEMrush + 17 more tools',
            toolBadge: '18 tools included',
            secondaryBadge: 'Priority access',
            bestFor: 'Freelancers, agencies & bloggers who want SEO, writing, design and video tools in one dashboard',
            allTools: [
                'SEMrush',
                'Ahrefs',
                'Keywordtool.io',
                'ChatGPT',
                'Canva Pro',
                'Moz Pro',
                'Grammarly',
                'QuillBot',
                'Envato Elements',
                'Helium 10',
                'Majestic',
                'SE Ranking',
                'Jasper AI',
                'HeyGen',
                'Storyblocks',
                'Skillshare',
                'Claude Pro',
                'UberSuggest',
            ],
        },
        'ai-writing-monthly': {
            subtitle: 'SEO, writing & design essentials',
            toolBadge: '10 tools included',
            bestFor: 'Professionals who need SEMrush plus the core writing, design and learning tools',
            allTools: [
                'SEMrush',
                'Grammarly',
                'QuillBot',
                'Canva Pro',
                'UberSuggest',
                'ChatGPT',
                'Moz Pro',
                'Keywordtool.io',
                'Skillshare',
                'SE Ranking',
            ],
        },
    };

    const websiteSetupPackages = [
        {
            name: 'Business Launch Website',
            badge: '5–7 Days Delivery',
            price: '₹4,999',
            billingNote: 'One-time setup • Domain & hosting ready',
            description: 'Ideal for freelancers, startups & local businesses going online fast.',
            isFeatured: false,
            features: [
                'Custom responsive 5-page business / portfolio website',
                'Modern hero animations, mobile menu & WhatsApp lead capture',
                'Contact & inquiry form with email notifications',
                'Domain, SSL setup, hosting deployment & basic SEO',
                '15 days free post-launch technical support',
            ],
            ctaLabel: 'Book Starter Setup',
            inquirySubject: 'Website Setup Inquiry: Business Launch Website (₹4,999)',
            inquiryMessage:
                'Hi Oltag team, I am interested in the Business Launch Website setup package (₹4,999). Please share the next steps and timeline.',
        },
        {
            name: 'Oltag-Style SaaS & Store Setup',
            badge: 'Best Seller',
            price: '₹14,999',
            billingNote: 'One-time setup • 10–14 Days Delivery',
            description: 'Complete digital platform like Oltag Digital with user & admin dashboards.',
            isFeatured: true,
            features: [
                'Customer dashboard, Admin console & role-based staff access',
                'Tool subscriptions, digital asset downloads & support tickets',
                'Razorpay / UPI payment integration & automated INR invoicing',
                'Custom galaxy/parallax hero UI, SEO sitemap & analytics',
                '30 days priority support + 1-on-1 handover training',
            ],
            ctaLabel: 'Launch My Platform',
            inquirySubject: 'Website Setup Inquiry: Oltag-Style SaaS & Store Setup (₹14,999)',
            inquiryMessage:
                'Hi Oltag team, I want to build a complete website setup like Oltag Digital (₹14,999 package). Please connect with me to discuss my branding and requirements.',
        },
        {
            name: 'Enterprise Custom Platform',
            badge: 'Custom Build',
            price: '₹29,999',
            billingNote: 'One-time setup • Dedicated Engineer',
            description: 'Tailored multi-vendor automation, APIs & scale-ready architecture.',
            isFeatured: false,
            features: [
                'Everything in Oltag-Style Setup + custom API / SSO integrations',
                'Automated seat provisioning, webhooks & 2FA account security',
                'Custom brand UI/UX system, blog CMS & conversion optimization',
                'Performance tuning, automated backups & security hardening',
                '60 days priority maintenance & feature enhancements',
            ],
            ctaLabel: 'Request Custom Quote',
            inquirySubject: 'Website Setup Inquiry: Enterprise Custom Platform (₹29,999)',
            inquiryMessage:
                'Hi Oltag team, I am looking for a custom enterprise platform setup (₹29,999 package) with custom integrations. Let us schedule a call.',
        },
    ];

    const selectPackageForInquiry = (subject: string, message: string, category = 'general') => {
        contactForm.setData((prev) => ({
            ...prev,
            category,
            subject,
            message,
        }));
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        document.getElementById('digital-assets')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <PublicLayout>
            <Head title="Premium Digital Tools. One Simple Dashboard">
                <meta
                    name="description"
                    content="Explore tools for SEO, design, content, and productivity on Oltag Digital. Choose a fixed-duration INR plan that fits your work."
                />
            </Head>

            {/* 1. Preserved Oltag Hero Banner (Frozen Sticky Layer with Parallax Depth) */}
            <div id="top" className="scroll-mt-24" />
            <section
                ref={heroRef}
                aria-label="Oltag Digital Hero Banner"
                style={{ top: 'var(--hero-sticky-top, 96px)' }}
                className="sticky z-0 overflow-hidden bg-[#02040b] text-white pt-16 pb-20 lg:pt-24 lg:pb-28"
            >
                <div
                    ref={heroBgRef}
                    className="pointer-events-none absolute inset-0 will-change-transform"
                >
                    <HeroGalaxyBackground />
                </div>

                <div
                    ref={heroScrimRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-[#02040b] opacity-0 transition-opacity duration-75 will-change-[opacity]"
                />

                <div
                    ref={heroContentRef}
                    className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 will-change-[transform,opacity]"
                >
                    <div className="flex flex-col items-center gap-12 lg:flex-row lg:gap-16">
                        <div className="lg:w-1/2 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-4 py-2 text-sm font-bold uppercase tracking-wider text-white shadow-lg">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#3bc1c6]" />
                                Oltag Digital &bull; INR Billing &amp; Tool Access
                            </div>

                            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[52px]">
                                <span className="block">Group Buy Tools</span>
                                <span className="mt-1 block whitespace-nowrap text-2xl sm:text-3xl lg:text-[32px] xl:text-[36px] bg-gradient-to-r from-[#39a949] via-[#3bc1c6] to-[#86efac] bg-clip-text text-transparent">
                                    100+ Premium Tools at 85% Off
                                </span>
                            </h1>

                            <p className="mt-5 max-w-2xl mx-auto lg:mx-0 text-lg leading-relaxed text-slate-200 sm:text-xl">
                                Explore tools for SEO, design, content, and productivity. Choose a plan that fits your work — billed in INR with one simple dashboard.
                            </p>

                            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                                <form onSubmit={handleSearch} className="relative w-full sm:flex-1">
                                    <input
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Filter tools, SEO, design..."
                                        aria-label="Search tools"
                                        className="w-full rounded-full border border-slate-700 bg-slate-900/70 py-4 pr-14 pl-6 text-base text-white placeholder:text-slate-400 focus:border-[#3bc1c6] focus:outline-none"
                                    />
                                    <button
                                        type="submit"
                                        aria-label="Search"
                                        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full bg-[var(--oltag-primary)] p-3 text-white hover:bg-[var(--oltag-primary-hover)] transition-colors"
                                    >
                                        <Search className="h-4 w-4" />
                                    </button>
                                </form>

                                <div className="flex flex-wrap justify-center gap-3">
                                    <a
                                        href="#toolkit"
                                        className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-6 py-4 text-base font-bold text-white shadow-lg hover:opacity-95 transition"
                                    >
                                        Browse Tools
                                        <ArrowRight className="h-4 w-4" />
                                    </a>
                                    <a
                                        href="#pricing-plans"
                                        className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-4 text-base font-bold text-white hover:bg-white/10 transition"
                                    >
                                        View Plans
                                    </a>
                                </div>
                            </div>

                            <div className="mt-8 grid grid-cols-2 gap-3 text-sm font-medium text-slate-200 sm:grid-cols-4">
                                <div className="flex items-center justify-center lg:justify-start gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-3">
                                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#3bc1c6]" />
                                    <span>INR Verified</span>
                                </div>
                                <div className="flex items-center justify-center lg:justify-start gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-3">
                                    <Clock className="h-4 w-4 shrink-0 text-[#39a949]" />
                                    <span>IST Tracking</span>
                                </div>
                                <div className="flex items-center justify-center lg:justify-start gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-3">
                                    <Lock className="h-4 w-4 shrink-0 text-[#3bc1c6]" />
                                    <span>SSL Secure</span>
                                </div>
                                <div className="flex items-center justify-center lg:justify-start gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-3">
                                    <Layers className="h-4 w-4 shrink-0 text-[#39a949]" />
                                    <span>One Dashboard</span>
                                </div>
                            </div>
                        </div>

                        <div className="lg:w-1/2 relative flex justify-center">
                            <div className="relative w-full max-w-lg lg:max-w-[540px]">
                                <div className="oltag-hero-aura pointer-events-none absolute inset-6 -z-10 rounded-full bg-gradient-to-tr from-[#39a949]/20 via-[#3bc1c6]/20 to-indigo-500/20 blur-3xl" />
                                <div className="oltag-hero-float">
                                    <img
                                        src="/images/cheerful-indian-oltag.webp"
                                        alt="Oltag Digital Creators"
                                        className="w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(59,193,198,0.2)]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Parallax Curtain Wrapper: Slides smoothly upward over the frozen Hero Banner */}
            <div
                ref={curtainRef}
                className="relative z-10 border-t border-[#3bc1c6]/25 bg-white shadow-[0_-24px_64px_rgba(2,4,11,0.58)]"
            >
            {/* 1.5 Marquee Strip Below Hero Banner */}
            <div id="oltag-marq" aria-label="Oltag Digital Highlights">
                <div className="oltag-marq-track">
                    {[
                        ...[
                            'SEMrush',
                            'Ahrefs',
                            'Moz Pro',
                            'ChatGPT',
                            'Canva Pro',
                            'Grammarly',
                            'Keywordtool.io',
                            'QuillBot',
                            'Envato Elements',
                            'Helium 10',
                            'Majestic',
                            'SE Ranking',
                            'Jasper AI',
                            'HeyGen',
                            'Storyblocks',
                            'Skillshare',
                            'Claude Pro',
                            'UberSuggest',
                        ],
                        ...[
                            'SEMrush',
                            'Ahrefs',
                            'Moz Pro',
                            'ChatGPT',
                            'Canva Pro',
                            'Grammarly',
                            'Keywordtool.io',
                            'QuillBot',
                            'Envato Elements',
                            'Helium 10',
                            'Majestic',
                            'SE Ranking',
                            'Jasper AI',
                            'HeyGen',
                            'Storyblocks',
                            'Skillshare',
                            'Claude Pro',
                            'UberSuggest',
                        ],
                    ].map((label, idx) => (
                        <span key={idx} className="oltag-chip">
                            <i />
                            {label}
                        </span>
                    ))}
                </div>
            </div>

            {/* 2. Free PDF Converter & Online Utility Tools (pdf.oltagdigital.com & tools.oltagdigital.in) */}
            <section
                id="free-utilities"
                className="relative overflow-hidden border-b border-[var(--oltag-border)] bg-gradient-to-b from-[#f8fafc] via-white to-[#f0fdfa]/60 py-20 scroll-mt-28"
            >
                <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[46rem] -translate-x-1/2 rounded-full bg-[#3bc1c6]/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#3bc1c6]/30 bg-[#f0fdfa] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--oltag-primary)] shadow-xs">
                            <span className="h-2 w-2 rounded-full bg-[var(--oltag-logo-green)]" />
                            100% Free For Everyone
                        </div>
                        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--oltag-text)] sm:text-4xl lg:text-[40px]">
                            Free PDF Converter &amp;{' '}
                            <span className="bg-gradient-to-r from-[#0d9488] to-[#39a949] bg-clip-text text-transparent">
                                Online Utility Tools
                            </span>
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-[var(--oltag-muted)] sm:text-lg">
                            Fast, browser-based PDF workflows and everyday digital calculators — ready to use with zero subscription.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 sm:text-sm">
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-[var(--oltag-logo-green)]" />
                                No Sign-Up Required
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck className="h-4 w-4 text-[var(--oltag-primary)]" />
                                Browser-Based &amp; Private
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-[var(--oltag-primary)]" />
                                Unlimited Daily Access
                            </span>
                        </div>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
                        {/* Free PDF Tools Card */}
                        <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#3bc1c6]/60 hover:shadow-xl">
                            <div className="h-1.5 w-full bg-gradient-to-r from-[#0d9488] via-[#3bc1c6] to-[#39a949]" />

                            <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                                <div>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-3.5">
                                            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-red-100 bg-red-50/40 p-2 shadow-xs">
                                                <img
                                                    src="/images/pdf-suite-icon.png"
                                                    alt="PDF Converter Suite"
                                                    className="h-full w-full object-contain"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-extrabold tracking-tight text-[var(--oltag-text)]">
                                                    Free PDF Converter Suite
                                                </h3>
                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--oltag-muted)]">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                                                        pdf.oltagdigital.com
                                                    </span>
                                                    <span>&bull; 35+ PDF Tools</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                            100% Free
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm leading-relaxed text-[var(--oltag-muted)]">
                                        Merge, split, compress, convert Word/Excel/JPG to PDF, unlock, protect, OCR, and sign documents directly in your browser.
                                    </p>

                                    <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                        {[
                                            { label: 'Merge PDF', path: '/merge-pdf' },
                                            { label: 'Split PDF', path: '/split-pdf' },
                                            { label: 'Compress PDF', path: '/compress-pdf' },
                                            { label: 'PDF to Word', path: '/pdf-to-word' },
                                            { label: 'Word to PDF', path: '/word-to-pdf' },
                                            { label: 'JPG to PDF', path: '/jpg-to-pdf' },
                                            { label: 'PDF to JPG', path: '/pdf-to-jpg' },
                                            { label: 'Excel to PDF', path: '/excel-to-pdf' },
                                            { label: 'Protect PDF', path: '/protect-pdf' },
                                            { label: 'Unlock PDF', path: '/unlock-pdf' },
                                            { label: 'OCR PDF', path: '/ocr-pdf' },
                                            { label: 'Sign PDF', path: '/sign-pdf' },
                                        ].map((pdf) => (
                                            <a
                                                key={pdf.path}
                                                href={`https://pdf.oltagdigital.com${pdf.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group/item flex items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:border-[#0d9488]/50 hover:bg-[#f0fdfa] hover:text-[var(--oltag-primary)] hover:shadow-xs"
                                            >
                                                <span className="flex items-center gap-1.5 truncate">
                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3bc1c6] transition-transform group-hover/item:scale-125" />
                                                    <span className="truncate">{pdf.label}</span>
                                                </span>
                                                <ArrowRight className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[var(--oltag-primary)] group-hover/item:opacity-100" />
                                            </a>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                                    <span className="text-xs font-medium text-slate-500">
                                        Instant processing &bull; No watermarks
                                    </span>
                                    <a
                                        href="https://pdf.oltagdigital.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:shadow-md hover:opacity-95"
                                    >
                                        <span>Open Free PDF Tools</span>
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Free Online Utilities Card */}
                        <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0b1f3a]/30 hover:shadow-xl">
                            <div className="h-1.5 w-full bg-gradient-to-r from-[#0b1f3a] via-[#0d9488] to-[#3bc1c6]" />

                            <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                                <div>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-3.5">
                                            <div className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-teal-100 bg-white p-0.5 shadow-xs">
                                                <img
                                                    src="/images/utility-tools-icon.jpg"
                                                    alt="Online Utility Tools"
                                                    className="h-full w-full scale-125 object-contain"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-extrabold tracking-tight text-[var(--oltag-text)]">
                                                    Free Online Utility Tools
                                                </h3>
                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--oltag-muted)]">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                                                        tools.oltagdigital.in
                                                    </span>
                                                    <span>&bull; Text, Security &amp; Math</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-teal-200 bg-[#f0fdfa] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                                            100% Free
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm leading-relaxed text-[var(--oltag-muted)]">
                                        Smart text utilities, image-to-text OCR, password strength &amp; hash generators, finance calculators, and unit converters.
                                    </p>

                                    <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                        {[
                                            { label: 'Rewrite Article', url: 'https://tools.oltagdigital.in/rewrite-article' },
                                            { label: 'Case Converter', url: 'https://tools.oltagdigital.in/case-converter' },
                                            { label: 'Image to Text', url: 'https://tools.oltagdigital.in/image-to-text-converter' },
                                            { label: 'JPG to Word', url: 'https://tools.oltagdigital.in/jpg-to-word' },
                                            { label: 'Password Generator', url: 'https://tools.oltagdigital.in/password-generator' },
                                            { label: 'Password Strength', url: 'https://tools.oltagdigital.in/password-strength-checker' },
                                            { label: 'MD5 Generator', url: 'https://tools.oltagdigital.in/md5-generator' },
                                            { label: 'Percentage Calc', url: 'https://tools.oltagdigital.in/percentage-calculator' },
                                            { label: 'Age Calculator', url: 'https://tools.oltagdigital.in/age-calculator' },
                                            { label: 'Discount Calc', url: 'https://tools.oltagdigital.in/discount-calculator' },
                                            { label: 'Byte Converter', url: 'https://tools.oltagdigital.in/byte-converter' },
                                            { label: 'Length Converter', url: 'https://tools.oltagdigital.in/length-converter' },
                                        ].map((tool) => (
                                            <a
                                                key={tool.url}
                                                href={tool.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group/item flex items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:border-[#0d9488]/50 hover:bg-[#f0fdfa] hover:text-[var(--oltag-primary)] hover:shadow-xs"
                                            >
                                                <span className="flex items-center gap-1.5 truncate">
                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--oltag-logo-green)] transition-transform group-hover/item:scale-125" />
                                                    <span className="truncate">{tool.label}</span>
                                                </span>
                                                <ArrowRight className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[var(--oltag-primary)] group-hover/item:opacity-100" />
                                            </a>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                                    <span className="text-xs font-medium text-slate-500">
                                        Works on desktop &amp; mobile
                                    </span>
                                    <a
                                        href="https://tools.oltagdigital.in/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full bg-[var(--oltag-navy)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0d9488] hover:shadow-md"
                                    >
                                        <span>Open Free Utility Tools</span>
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Choose Your Toolkit Section (Above Pricing) */}
            <section id="toolkit" className="bg-[var(--oltag-bg)] py-20 border-t border-[var(--oltag-border)] scroll-mt-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-extrabold text-[var(--oltag-text)] sm:text-5xl">
                            Choose Your Toolkit
                        </h2>
                        <p className="mt-3 text-base text-[var(--oltag-muted)] sm:text-lg">
                            Select the best tools to skyrocket your productivity.
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
                            {(['All', 'SEO', 'Design', 'AI Writing'] as const).map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setToolkitCategory(cat)}
                                    className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                                        toolkitCategory === cat
                                            ? 'bg-[var(--oltag-primary)] text-white shadow-sm'
                                            : 'border border-[var(--oltag-border)] bg-white text-[var(--oltag-text)] hover:border-[var(--oltag-primary)] hover:text-[var(--oltag-primary)]'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                title: 'SEMrush',
                                category: 'SEO',
                                description: 'All-in-one SEO suite for keyword research, site audits, and competitor tracking.',
                                price: '₹299',
                                image: '/images/tools/semrush.png',
                            },
                            {
                                title: 'Ahrefs',
                                category: 'SEO',
                                description: 'Backlink checker, keyword explorer, and organic traffic analysis.',
                                price: '₹399',
                                image: '/images/tools/ahrefs.png',
                            },
                            {
                                title: 'Moz Pro',
                                category: 'SEO',
                                description: 'Domain authority metrics, rank tracking, and on-page optimization.',
                                price: '₹199',
                                image: '/images/tools/moz.png',
                            },
                            {
                                title: 'ChatGPT',
                                category: 'AI Writing',
                                description: 'AI assistant for drafting content, research, coding, and workflows.',
                                price: '₹249',
                                image: '/images/tools/chatgpt.png',
                            },
                            {
                                title: 'Canva Pro',
                                category: 'Design',
                                description: 'Drag-and-drop templates, brand kits, and social media graphics.',
                                price: '₹149',
                                image: '/images/tools/canva.png',
                            },
                            {
                                title: 'Grammarly',
                                category: 'AI Writing',
                                description: 'Real-time grammar, tone, clarity, and plagiarism checking.',
                                price: '₹149',
                                image: '/images/tools/grammarly.png',
                            },
                            {
                                title: 'Keywordtool.io',
                                category: 'SEO',
                                description: 'Long-tail keyword ideas for Google, YouTube, Bing, and Amazon.',
                                price: '₹199',
                                image: '/images/tools/keywordtool.png',
                            },
                            {
                                title: 'QuillBot',
                                category: 'AI Writing',
                                description: 'Smart paraphrasing, summarizing, and citation generation tool.',
                                price: '₹149',
                                image: '/images/tools/quillbot.png',
                            },
                            {
                                title: 'Envato Elements',
                                category: 'Design',
                                description: 'Unlimited templates, stock photos, fonts, graphics, and video assets.',
                                price: '₹249',
                                image: '/images/tools/envato.png',
                            },
                            {
                                title: 'Helium 10',
                                category: 'SEO',
                                description: 'Amazon product research, keyword tracking, and listing optimization.',
                                price: '₹349',
                                image: '/images/tools/helium10.png',
                            },
                            {
                                title: 'Majestic',
                                category: 'SEO',
                                description: 'Link intelligence database with Trust Flow and Citation Flow.',
                                price: '₹249',
                                image: '/images/tools/majestic.png',
                            },
                            {
                                title: 'SE Ranking',
                                category: 'SEO',
                                description: 'Accurate rank tracking, website audit, and backlink monitoring.',
                                price: '₹199',
                                image: '/images/tools/seranking.png',
                            },
                            {
                                title: 'Jasper AI',
                                category: 'AI Writing',
                                description: 'AI copywriting for blogs, ad campaigns, and high-converting copy.',
                                price: '₹299',
                                image: '/images/tools/jasper.png',
                            },
                            {
                                title: 'HeyGen',
                                category: 'Design',
                                description: 'AI video creation with realistic avatars and voiceovers.',
                                price: '₹349',
                                image: '/images/tools/heygen.png',
                            },
                            {
                                title: 'Storyblocks',
                                category: 'Design',
                                description: 'Royalty-free HD stock video, audio tracks, and motion backgrounds.',
                                price: '₹249',
                                image: '/images/tools/storyblocks.png',
                            },
                            {
                                title: 'Skillshare',
                                category: 'Design',
                                description: 'Creative online classes for design, video, marketing, and freelancing.',
                                price: '₹149',
                                image: '/images/tools/skillshare.png',
                            },
                            {
                                title: 'Claude Pro',
                                category: 'AI Writing',
                                description: 'Advanced AI reasoning for long-form writing, analysis, and code.',
                                price: '₹299',
                                image: '/images/tools/claude.png',
                            },
                            {
                                title: 'UberSuggest',
                                category: 'SEO',
                                description: 'Keyword suggestions, content ideas, and SEO domain overview.',
                                price: '₹149',
                                image: '/images/tools/ubersuggest.png',
                            },
                        ]
                            .filter((item) => toolkitCategory === 'All' || item.category === toolkitCategory)
                            .map((item) => (
                                <div
                                    key={item.title}
                                    className="flex flex-col items-center justify-between rounded-2xl border border-[var(--oltag-border)] bg-white p-7 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--oltag-logo-teal)] hover:shadow-md"
                                >
                                    <div className="flex flex-col items-center">
                                        <div className="flex h-16 w-28 items-center justify-center rounded-xl border border-[#3bc1c6]/25 bg-[#f8fafc] p-2.5">
                                            <img
                                                src={item.image}
                                                alt={`${item.title} logo`}
                                                className="max-h-11 max-w-full object-contain"
                                                loading="lazy"
                                            />
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold text-[var(--oltag-text)]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[var(--oltag-muted)]">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="mt-6 w-full">
                                        <div className="flex items-baseline justify-center gap-1.5">
                                            <span className="text-2xl font-extrabold text-[var(--oltag-primary)]">
                                                {item.price}
                                            </span>
                                            <span className="text-xs font-medium text-[var(--oltag-muted)]">
                                                / month
                                            </span>
                                        </div>
                                        <Link
                                            href="/signup"
                                            className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[var(--oltag-primary)] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[var(--oltag-primary-hover)]"
                                        >
                                            Buy Now
                                        </Link>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </section>

            {/* 5. Dark Navy Pricing & Website Setup Packages Section */}
            <section id="pricing-plans" className="bg-[#070916] py-20 text-white scroll-mt-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#3bc1c6]/30 bg-[#3bc1c6]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#3bc1c6]">
                        Flexible INR Plans &amp; Custom Builds
                    </span>
                    <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">
                        Simple, Transparent{' '}
                        <span className="text-[var(--oltag-logo-teal)] underline decoration-[var(--oltag-logo-teal)] underline-offset-8">
                            Pricing
                        </span>
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-300">
                        Subscribe to premium monthly tools or let us build and deploy your own Oltag-style website &amp; digital storefront.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <a
                            href="#digital-assets"
                            className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-7 py-3.5 text-white shadow-lg hover:opacity-95 transition"
                        >
                            <span className="text-sm font-semibold">Bundle Offer:</span>
                            <span className="text-base sm:text-lg font-bold">All-in-One Digital Asset Bundle</span>
                            <span className="rounded-full bg-black/25 px-3.5 py-1 text-sm font-bold">
                                Only &#8377;9,999
                            </span>
                        </a>
                    </div>

                    {/* Interactive Package Filter Switcher */}
                    <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur-xs">
                        {[
                            { key: 'all', label: 'All Packages' },
                            { key: 'tools', label: 'Tool Subscriptions (₹249+)' },
                            { key: 'website', label: 'Website Setup & Launch (₹4,999+)' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setPlanFilter(tab.key as 'all' | 'tools' | 'website')}
                                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                                    planFilter === tab.key
                                        ? 'bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] text-white shadow-sm'
                                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {(planFilter === 'all' || planFilter === 'tools') && (
                        <>
                            {/* Monthly / Yearly (4% Discount) Billing Toggle */}
                            <div className="mt-8 flex flex-col items-center justify-center gap-2.5">
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#3bc1c6]/30 bg-white/[0.06] p-1.5 shadow-inner">
                                    <button
                                        type="button"
                                        onClick={() => setBillingCycle('monthly')}
                                        className={`rounded-full px-5 py-2 text-sm font-bold transition-all ${
                                            billingCycle === 'monthly'
                                                ? 'bg-white text-[var(--oltag-navy)] shadow-sm'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Monthly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setBillingCycle('yearly')}
                                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-all ${
                                            billingCycle === 'yearly'
                                                ? 'bg-white text-[var(--oltag-navy)] shadow-sm'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        <span>Yearly</span>
                                        <span className="rounded-full bg-gradient-to-r from-[#39a949] to-[#0d9488] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                                            Save 4%
                                        </span>
                                    </button>
                                </div>
                                <p className="text-xs font-medium text-slate-400">
                                    {billingCycle === 'yearly'
                                        ? 'Yearly billing active — 4% instant discount applied (no free PDF clutter, PDF suite is already free above)'
                                        : 'Switch to Yearly to save 4% on Lite, Advance & Pro tool packs'}
                                </p>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 text-left items-stretch">
                                {plans
                                    .filter((p) => p.type === 'individual')
                                    .slice(0, 3)
                                    .map((plan) => {
                                        const meta = toolPlanCatalogMeta[plan.slug];
                                        const nonPdfDbTools = plan.tools
                                            .filter(
                                                (t) =>
                                                    !t.slug.toLowerCase().includes('pdf') &&
                                                    !t.name.toLowerCase().includes('pdf'),
                                            )
                                            .map((t) => t.name.replace(/\s*\(Demo\)$/i, ''));

                                        const curatedTools = (
                                            meta?.allTools ?? nonPdfDbTools
                                        ).filter((name) => !name.toLowerCase().includes('pdf'));

                                        const previewTools = curatedTools.slice(0, 5);
                                        const hasMoreTools = curatedTools.length > 5;
                                        const isExpanded = expandedPlanId === plan.id;

                                        const monthlyInr = Math.round(plan.price_paise / 100);
                                        const yearlyFullInr = monthlyInr * 12;
                                        const yearlyDiscountedInr = Math.round(yearlyFullInr * 0.96);
                                        const yearlySavingsInr = yearlyFullInr - yearlyDiscountedInr;
                                        const effectiveMonthlyInr = Math.round(yearlyDiscountedInr / 12);

                                        const activePriceText =
                                            billingCycle === 'yearly'
                                                ? formatInr(yearlyDiscountedInr * 100)
                                                : formatInr(plan.price_paise);

                                        return (
                                            <div
                                                key={plan.id}
                                                className={`relative flex flex-col rounded-3xl bg-white p-7 sm:p-8 text-[var(--oltag-text)] shadow-xl transition-transform duration-300 hover:-translate-y-1 ${
                                                    plan.is_featured
                                                        ? 'border-2 border-[var(--oltag-logo-teal)] ring-4 ring-[var(--oltag-logo-teal)]/20'
                                                        : 'border border-slate-200'
                                                }`}
                                            >
                                                {plan.is_featured && (
                                                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-md">
                                                        Most Popular
                                                    </span>
                                                )}

                                                <div>
                                                    <h3 className="text-2xl font-extrabold text-[var(--oltag-primary)]">
                                                        {plan.name}
                                                    </h3>
                                                    <p className="mt-1 text-sm font-medium text-[var(--oltag-muted)]">
                                                        {meta?.subtitle ?? plan.description}
                                                    </p>

                                                    <div className="mt-5 flex flex-wrap items-baseline gap-2">
                                                        <span className="text-4xl font-extrabold tracking-tight text-[var(--oltag-text)]">
                                                            {activePriceText}
                                                        </span>
                                                        <span className="text-sm font-semibold text-slate-500">
                                                            {billingCycle === 'yearly' ? '/yr' : '/mo'}
                                                        </span>
                                                        {billingCycle === 'yearly' && (
                                                            <span className="text-sm font-semibold text-slate-400 line-through">
                                                                {formatInr(yearlyFullInr * 100)}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                        {billingCycle === 'yearly' ? (
                                                            <>
                                                                <span>
                                                                    Effective {formatInr(effectiveMonthlyInr * 100)}/mo &bull; 365 days
                                                                </span>
                                                                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-bold text-emerald-700">
                                                                    4% off &bull; Save {formatInr(yearlySavingsInr * 100)}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <span>Billed monthly &bull; Manual renewal</span>
                                                        )}
                                                    </div>

                                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                                            {meta?.toolBadge ?? `${curatedTools.length} tools included`}
                                                        </span>
                                                        {meta?.secondaryBadge && (
                                                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                                                                + {meta.secondaryBadge}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {meta?.bestFor && (
                                                        <div className="mt-4 rounded-xl border border-teal-100 bg-[#f0fdfa]/80 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
                                                            <span className="font-bold text-[var(--oltag-navy)]">Best for: </span>
                                                            {meta.bestFor}
                                                        </div>
                                                    )}
                                                </div>

                                                <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                                                    {(isExpanded ? curatedTools : previewTools).map((toolName) => (
                                                        <li key={toolName} className="flex items-center gap-2.5">
                                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--oltag-logo-green)]" />
                                                            <span className="font-medium">{toolName}</span>
                                                        </li>
                                                    ))}
                                                </ul>

                                                {hasMoreTools && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedPlanId(isExpanded ? null : plan.id)
                                                        }
                                                        className="mt-4 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#3bc1c6] hover:bg-[#f0fdfa] hover:text-[var(--oltag-primary)] transition-colors"
                                                    >
                                                        <span>
                                                            {isExpanded
                                                                ? 'Show fewer tools'
                                                                : `See all ${curatedTools.length} tools`}
                                                        </span>
                                                        {isExpanded ? (
                                                            <Minus className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <Plus className="h-3.5 w-3.5" />
                                                        )}
                                                    </button>
                                                )}

                                                <div className="mt-6">
                                                    {plan.fulfillment_ready ? (
                                                        <Link
                                                            href={`/checkout/plan/${plan.slug}${
                                                                billingCycle === 'yearly' ? '?billing=yearly' : ''
                                                            }`}
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-5 py-3.5 text-center text-base font-bold text-white shadow-md hover:opacity-95 transition-opacity"
                                                        >
                                                            <span>
                                                                {billingCycle === 'yearly'
                                                                    ? `Get Yearly (${activePriceText})`
                                                                    : 'Get Started'}
                                                            </span>
                                                            <ArrowRight className="h-4 w-4" />
                                                        </Link>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                selectPackageForInquiry(
                                                                    `${plan.name} (${
                                                                        billingCycle === 'yearly'
                                                                            ? `Yearly — ${activePriceText}/yr with 4% off`
                                                                            : `Monthly — ${activePriceText}/mo`
                                                                    })`,
                                                                    `Hi Oltag team, I want to subscribe to the ${plan.name} on the ${
                                                                        billingCycle === 'yearly'
                                                                            ? `Yearly plan (${activePriceText}/yr after 4% discount, saving ${formatInr(yearlySavingsInr * 100)})`
                                                                            : `Monthly plan (${activePriceText}/mo)`
                                                                    }. Please share the activation details.`,
                                                                    'billing',
                                                                )
                                                            }
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] px-5 py-3.5 text-center text-base font-bold text-white shadow-md hover:opacity-95 transition-opacity"
                                                        >
                                                            <span>
                                                                {billingCycle === 'yearly'
                                                                    ? `Get Yearly (${activePriceText})`
                                                                    : 'Get Started'}
                                                            </span>
                                                            <ArrowRight className="h-4 w-4" />
                                                        </button>
                                                    )}

                                                    <div className="mt-3 flex items-center justify-center gap-4 text-xs font-medium text-slate-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Zap className="h-3.5 w-3.5 text-[var(--oltag-logo-green)]" />
                                                            Instant access
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <ShieldCheck className="h-3.5 w-3.5 text-[var(--oltag-primary)]" />
                                                            48-hr refund
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </>
                    )}

                    {(planFilter === 'all' || planFilter === 'website') && (
                        <div id="website-setup-packages" className={planFilter === 'all' ? 'mt-20 pt-16 border-t border-white/10' : 'mt-12'}>
                            <div className="max-w-3xl mx-auto text-center">
                                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                                    <span className="h-2 w-2 rounded-full bg-[#39a949]" />
                                    Turnkey Website &amp; SaaS Development
                                </span>
                                <h3 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
                                    Want Your Own{' '}
                                    <span className="bg-gradient-to-r from-[#39a949] via-[#3bc1c6] to-[#86efac] bg-clip-text text-transparent">
                                        Website Setup Like This?
                                    </span>
                                </h3>
                                <p className="mt-3 text-base text-slate-300 sm:text-lg">
                                    We design, build, integrate payments &amp; deploy complete websites and digital product platforms for your business.
                                </p>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 text-left">
                                {websiteSetupPackages.map((pkg) => (
                                    <div
                                        key={pkg.name}
                                        className={`relative flex flex-col rounded-2xl p-8 shadow-xl transition-transform duration-300 hover:-translate-y-1 ${
                                            pkg.isFeatured
                                                ? 'border-2 border-[#3bc1c6] bg-gradient-to-b from-[#0d1d35] to-[#081020] text-white ring-4 ring-[#3bc1c6]/20'
                                                : 'border border-white/15 bg-white/[0.04] text-white backdrop-blur-xs hover:border-[#3bc1c6]/45'
                                        }`}
                                    >
                                        <span
                                            className={`inline-flex self-start rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wide ${
                                                pkg.isFeatured
                                                    ? 'bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] text-white'
                                                    : 'border border-white/15 bg-white/10 text-[#3bc1c6]'
                                            }`}
                                        >
                                            {pkg.badge}
                                        </span>

                                        <h4 className="mt-4 text-2xl font-bold text-white">{pkg.name}</h4>
                                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                                            {pkg.description}
                                        </p>

                                        <div className="mt-6 flex items-baseline gap-2">
                                            <span className="text-4xl font-extrabold text-white">{pkg.price}</span>
                                            <span className="text-xs font-semibold uppercase tracking-wider text-[#3bc1c6]">
                                                One-Time
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-400">{pkg.billingNote}</p>

                                        <ul className="mt-7 flex-1 space-y-3 text-sm text-slate-200">
                                            {pkg.features.map((feat) => (
                                                <li key={feat} className="flex items-start gap-2.5">
                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3bc1c6]" />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="mt-8">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    selectPackageForInquiry(pkg.inquirySubject, pkg.inquiryMessage, 'general')
                                                }
                                                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-bold transition-all ${
                                                    pkg.isFeatured
                                                        ? 'bg-gradient-to-r from-[#0d9488] to-[#3bc1c6] text-white shadow-lg shadow-[#3bc1c6]/20 hover:opacity-95'
                                                        : 'border border-[#3bc1c6]/50 bg-white/10 text-white hover:bg-[#0d9488] hover:border-transparent'
                                                }`}
                                            >
                                                <span>{pkg.ctaLabel}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* 6. Explore Oltag Digital Marketplace Products (After Pricing) */}
            <section id="digital-assets" className="border-t border-[var(--oltag-border)] bg-white py-20 scroll-mt-28">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <span className="text-sm font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                            OltagDigital.com Marketplace
                        </span>
                        <h2 className="mt-1 text-3xl font-bold sm:text-4xl">Explore Digital Products &amp; Templates</h2>
                        <p className="mt-2 text-sm text-[var(--oltag-muted)]">
                            Click any category or product below to open it directly on OltagDigital.com
                        </p>
                    </div>

                    {/* Centered Category Filter Pills */}
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                        {exploreCategories.map((cat) => (
                            <button
                                key={cat.slug}
                                type="button"
                                onClick={() => setSelectedCategory(cat.slug)}
                                className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors ${
                                    selectedCategory === cat.slug
                                        ? 'bg-[var(--oltag-primary)] text-white border-[var(--oltag-primary)]'
                                        : 'bg-[var(--oltag-bg)] text-slate-700 border-[var(--oltag-border)] hover:border-[var(--oltag-logo-teal)]'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    {filteredExploreProducts.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-[var(--oltag-border)] p-10 text-center">
                            <p className="text-lg font-semibold">No products matched your filter.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setSelectedCategory('all');
                                }}
                                className="mt-4 rounded-xl bg-[var(--oltag-primary)] px-5 py-2.5 text-base font-semibold text-white"
                            >
                                Show All Categories
                            </button>
                        </div>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {filteredExploreProducts.map((item) => (
                                <a
                                    key={item.id}
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--oltag-border)] bg-white shadow-xs hover:-translate-y-1 hover:border-[var(--oltag-logo-teal)] hover:shadow-lg transition-all duration-300"
                                >
                                    <div className="aspect-video w-full bg-slate-900 overflow-hidden">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col p-5 bg-white">
                                        <span className="text-xs font-bold uppercase tracking-wide text-[var(--oltag-primary)]">
                                            {item.category}
                                        </span>
                                        <h3 className="mt-2 text-lg font-bold text-[var(--oltag-text)] group-hover:text-[var(--oltag-primary)]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 flex-1 text-sm text-[var(--oltag-muted)] line-clamp-2">
                                            {item.description}
                                        </p>
                                        <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--oltag-primary)]">
                                            <span>Explore on OltagDigital.com</span>
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <a
                            href={
                                exploreCategories.find((c) => c.slug === selectedCategory)?.url ||
                                'https://oltagdigital.com/explore'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-[var(--oltag-primary)] px-6 py-2.5 text-sm font-bold text-[var(--oltag-primary)] hover:bg-[var(--oltag-primary)] hover:text-white transition-colors"
                        >
                            <span>Browse All Products on OltagDigital.com</span>
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    </div>
                </div>
            </section>

            {/* 6.5 How It Works & Why Oltag (Above FAQ) */}
            <section id="how-it-works" className="border-t border-[var(--oltag-border)] bg-[var(--oltag-bg)] py-16 scroll-mt-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 items-center lg:grid-cols-12">
                        <div className="lg:col-span-5 space-y-4">
                            <span className="text-sm font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                                How It Works
                            </span>
                            <h2 className="text-3xl font-extrabold sm:text-4xl leading-tight">
                                Transparent Pricing &amp; Clear Tool Access
                            </h2>
                            <p className="text-lg leading-relaxed text-[var(--oltag-muted)]">
                                Every plan explicitly lists included tools, billing duration, daily allowance, and refund terms before you pay—with no surprise auto-renewals.
                            </p>
                            <div className="pt-2 space-y-3 text-base font-medium text-slate-700">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--oltag-primary)] text-xs font-bold text-white">1</span>
                                    <span>Choose an individual plan, bundle, or digital asset</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--oltag-primary)] text-xs font-bold text-white">2</span>
                                    <span>Complete server-verified payment in INR</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--oltag-primary)] text-xs font-bold text-white">3</span>
                                    <span>Launch tools or download assets from your dashboard</span>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            {[
                                { icon: CreditCard, title: 'INR Billing & Invoices', desc: 'Minor-unit server pricing with downloadable invoices.' },
                                { icon: Clock, title: 'Fixed-Duration Plans', desc: 'Manual renewal by default with exact expiry timestamps in IST.' },
                                { icon: Lock, title: 'Server-Verified Access', desc: 'Entitlements activate only after cryptographic payment verification.' },
                                { icon: Headphones, title: 'Tracked Support Tickets', desc: 'Open tickets directly from your dashboard for billing or setup help.' },
                            ].map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className="rounded-2xl border border-[var(--oltag-border)] bg-white p-6 shadow-xs hover:border-[var(--oltag-logo-teal)] transition-colors"
                                    >
                                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--oltag-navy)] text-[var(--oltag-logo-teal)]">
                                            <Icon className="h-6 w-6" />
                                        </div>
                                        <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                                        <p className="mt-1.5 text-base leading-relaxed text-[var(--oltag-muted)]">{item.desc}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* 7. Professional 2-Column FAQ & Contact Section */}
            <section id="faq" className="border-t border-[var(--oltag-border)] bg-white py-20 scroll-mt-32">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
                        <div className="lg:col-span-4 rounded-2xl bg-[var(--oltag-navy)] p-8 text-white shadow-md">
                            <span className="text-sm font-bold uppercase tracking-wider text-[var(--oltag-logo-teal)]">
                                Help Center
                            </span>
                            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                                Frequently Asked Questions
                            </h2>
                            <p className="mt-4 text-lg leading-relaxed text-slate-300">
                                Clear answers about INR billing, manual renewals, tool provisioning, and refunds on Oltag Digital.
                            </p>
                            <a
                                href="#contact"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--oltag-primary)] px-6 py-3.5 text-base font-semibold text-white hover:bg-[var(--oltag-primary-hover)] transition-colors"
                            >
                                Still have questions?
                                <ArrowRight className="h-4 w-4" />
                            </a>
                        </div>

                        <div className="lg:col-span-8 space-y-4">
                            {faqs.map((faq, idx) => {
                                const open = openFaq === faq.id;
                                return (
                                    <div
                                        key={faq.id}
                                        className={`rounded-2xl border transition-all ${
                                            open
                                                ? 'border-[var(--oltag-logo-teal)] bg-[var(--oltag-bg)] shadow-sm'
                                                : 'border-[var(--oltag-border)] bg-white hover:border-slate-300'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(open ? null : faq.id)}
                                            aria-expanded={open}
                                            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                                        >
                                            <div className="flex items-center gap-4">
                                                <span
                                                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                                                        open
                                                            ? 'bg-[var(--oltag-primary)] text-white'
                                                            : 'bg-teal-50 text-[var(--oltag-primary)]'
                                                    }`}
                                                >
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <span className="text-lg font-bold text-[var(--oltag-text)]">
                                                    {faq.question}
                                                </span>
                                            </div>
                                            <ChevronDown
                                                className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
                                                    open ? 'rotate-180 text-[var(--oltag-primary)]' : ''
                                                }`}
                                            />
                                        </button>
                                        {open && (
                                            <div className="border-t border-[var(--oltag-border)] px-6 py-5 pl-[4.75rem] text-lg leading-relaxed text-[var(--oltag-muted)]">
                                                {faq.answer}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 scroll-mt-32">
                <div className="text-center max-w-2xl mx-auto mb-10">
                    <span className="text-sm font-bold uppercase tracking-wider text-[var(--oltag-primary)]">
                        Get in Touch
                    </span>
                    <h2 className="mt-1.5 text-3xl font-bold sm:text-4xl">Contact &amp; Support</h2>
                    <p className="mt-2 text-base text-[var(--oltag-muted)]">
                        Reach our Bengaluru, India team or submit a tracked support ticket.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-6 flex flex-col gap-5">
                        <div className="rounded-2xl border border-[var(--oltag-border)] bg-white p-6 sm:p-7 space-y-4 shadow-sm">
                            <h3 className="text-xl font-bold">Oltag Digital — India</h3>
                            <div className="space-y-3 text-base text-[var(--oltag-muted)]">
                                <p className="flex items-center gap-3">
                                    <MapPin className="h-5 w-5 shrink-0 text-[var(--oltag-primary)]" />
                                    <span>Bengaluru, Karnataka, India</span>
                                </p>
                                <p className="flex items-center gap-3">
                                    <Mail className="h-5 w-5 shrink-0 text-[var(--oltag-primary)]" />
                                    <a
                                        href="mailto:Olltagdigital@gmail.com"
                                        className="font-semibold text-[var(--oltag-text)] hover:text-[var(--oltag-primary)]"
                                    >
                                        Olltagdigital@gmail.com
                                    </a>
                                </p>
                                <p className="flex items-center gap-3">
                                    <Phone className="h-5 w-5 shrink-0 text-[var(--oltag-primary)]" />
                                    <a
                                        href="tel:+918433163311"
                                        className="font-semibold text-[var(--oltag-text)] hover:text-[var(--oltag-primary)]"
                                    >
                                        +91 8433163311
                                    </a>
                                </p>
                                <p className="flex items-center gap-3">
                                    <Clock className="h-5 w-5 shrink-0 text-[var(--oltag-primary)]" />
                                    <span>Timezone: Asia/Kolkata (IST)</span>
                                </p>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-[var(--oltag-border)] bg-white shadow-sm">
                            <iframe
                                title="Oltag Digital Bengaluru Location Map"
                                src="https://maps.google.com/maps?q=Bengaluru,%20Karnataka,%20India&t=&z=12&ie=UTF8&iwloc=&output=embed"
                                className="h-64 w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            contactForm.post('/contact');
                        }}
                        className="lg:col-span-6 rounded-2xl border border-[var(--oltag-border)] bg-white p-6 sm:p-8 space-y-5 shadow-sm flex flex-col justify-between"
                    >
                        <div className="space-y-4">
                            <h3 className="text-2xl font-bold">Send a Support Message</h3>
                            <p className="text-base text-[var(--oltag-muted)]">
                                Have a question about INR plans, tool access, or digital assets? Write to us below.
                            </p>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
                                <select
                                    value={contactForm.data.category}
                                    onChange={(e) => contactForm.setData('category', e.target.value)}
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-base"
                                >
                                    <option value="general">General Inquiry</option>
                                    <option value="billing">Billing &amp; INR Payments</option>
                                    <option value="technical">Tool Access &amp; Provisioning</option>
                                    <option value="refund">Refund Request</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subject</label>
                                <input
                                    type="text"
                                    placeholder="How can we help?"
                                    value={contactForm.data.subject}
                                    onChange={(e) => contactForm.setData('subject', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-base"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message</label>
                                <textarea
                                    rows={5}
                                    placeholder="Describe your request in detail..."
                                    value={contactForm.data.message}
                                    onChange={(e) => contactForm.setData('message', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[var(--oltag-border)] px-4 py-3 text-base"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={contactForm.processing}
                            className="w-full rounded-xl bg-[var(--oltag-primary)] px-6 py-3.5 text-base font-semibold text-white hover:bg-[var(--oltag-primary-hover)] transition-colors disabled:opacity-50"
                        >
                            {contactForm.processing ? 'Sending...' : 'Submit Ticket'}
                        </button>
                    </form>
                </div>
            </section>
            </div>
        </PublicLayout>
    );
}
