<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\BlogPost;
use App\Models\Category;
use App\Models\CmsPage;
use App\Models\Coupon;
use App\Models\DigitalAsset;
use App\Models\Faq;
use App\Models\Plan;
use App\Models\Setting;
use App\Models\Tool;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class OltagCatalogSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }

        // 1. Verified Business & Platform Settings
        $settings = [
            ['business_name', 'Oltag Digital', false, 'brand'],
            ['support_email', 'Olltagdigital@gmail.com', false, 'contact'],
            ['support_phone', '8433163311', false, 'contact'],
            ['canonical_url', 'https://oltagdigital.in', false, 'seo'],
            ['default_timezone', 'Asia/Kolkata', false, 'general'],
            ['currency', 'INR', false, 'commerce'],
            ['tax_rate_percent', '0', false, 'commerce'],
            ['razorpay_enabled', '0', false, 'payments'],
            ['local_test_gateway_enabled', '1', false, 'payments'],
        ];
        foreach ($settings as [$key, $val, $secret, $group]) {
            Setting::setValue($key, $val, $secret, $group);
        }

        // 2. Development Users (Admin, Support, Customer)
        User::query()->updateOrCreate(
            ['email' => 'admin@oltagdigital.in'],
            [
                'name' => 'Oltag Admin',
                'password' => Hash::make('OltagAdmin#2026'),
                'role' => User::ROLE_ADMIN,
                'status' => User::STATUS_ACTIVE,
                'phone' => '8433163311',
                'email_verified_at' => now(),
                'notification_preferences' => ['expiry_reminders' => true, 'announcements' => true],
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'support@oltagdigital.in'],
            [
                'name' => 'Oltag Support',
                'password' => Hash::make('OltagSupport#2026'),
                'role' => User::ROLE_SUPPORT,
                'status' => User::STATUS_ACTIVE,
                'email_verified_at' => now(),
                'notification_preferences' => ['expiry_reminders' => true, 'announcements' => true],
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'customer@oltagdigital.in'],
            [
                'name' => 'Aarav Sharma',
                'password' => Hash::make('OltagUser#2026'),
                'role' => User::ROLE_CUSTOMER,
                'status' => User::STATUS_ACTIVE,
                'phone' => '9876543210',
                'email_verified_at' => now(),
                'notification_preferences' => ['expiry_reminders' => true, 'announcements' => true],
            ]
        );

        // 3. Categories
        $categories = [
            ['SEO', 'seo', 'Search engine optimization, keyword research, and site audit tools.', 'Search', 1],
            ['AI & Writing', 'ai-writing', 'AI-assisted drafting, editing, and grammar checking utilities.', 'Sparkles', 2],
            ['Design', 'design', 'UI kits, vector graphics, and visual design subscriptions.', 'Palette', 3],
            ['Video', 'video', 'Motion graphics, stock footage, and video editing resources.', 'Video', 4],
            ['Marketing', 'marketing', 'Campaign analytics, social scheduling, and conversion tools.', 'TrendingUp', 5],
            ['Productivity', 'productivity', 'Document workflows, PDF utilities, and team collaboration.', 'Layers', 6],
            ['Learning', 'learning', 'Curated courses and skill-building digital libraries.', 'BookOpen', 7],
        ];

        $catModels = [];
        foreach ($categories as [$name, $slug, $desc, $icon, $order]) {
            $catModels[$slug] = Category::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'description' => $desc,
                    'icon' => $icon,
                    'sort_order' => $order,
                    'is_active' => true,
                ]
            );
        }

        // 4. Tools (clearly labeled development demo tools + 1 requires_setup tool)
        $toolsData = [
            [
                'category' => 'seo',
                'name' => 'RankPulse SEO Suite (Demo)',
                'slug' => 'rankpulse-seo-suite',
                'short_description' => 'Keyword research, backlink inspection, and on-page audit workspace.',
                'intended_use' => 'Built for SEO specialists, agencies, and bloggers tracking Indian & global search rankings.',
                'capabilities' => ['Keyword difficulty & volume lookup', 'Site crawl & technical SEO audit', 'Competitor SERP comparison'],
                'limitations' => ['Daily query cap applies per plan', 'Single-seat session at a time'],
                'image_path' => '/images/Asset%20preview%20021.jpg',
                'access_method' => 'api_seat',
                'provider_key' => 'local_demo',
                'availability_status' => 'available',
                'availability_note' => 'Demo adapter active in local environment',
                'usage_limit_label' => '50 lookups / day',
                'usage_limit_daily' => 50,
                'is_featured' => true,
            ],
            [
                'category' => 'ai-writing',
                'name' => 'ClarityWrite AI Assistant (Demo)',
                'slug' => 'claritywrite-ai',
                'short_description' => 'Grammar refinement, tone adjustment, and long-form content drafting.',
                'intended_use' => 'Ideal for copywriters, students, and marketers preparing clean English drafts.',
                'capabilities' => ['Clarity & tone suggestions', 'Plagiarism & readability checks', 'Blog outline generation'],
                'limitations' => ['Subject to daily word allowance', 'English language primary'],
                'image_path' => '/images/UI-UX%20refrrel%20image%20home%20page.png',
                'access_method' => 'license_key',
                'provider_key' => 'local_demo',
                'availability_status' => 'available',
                'availability_note' => 'Demo adapter active in local environment',
                'usage_limit_label' => '25,000 words / day',
                'usage_limit_daily' => 40,
                'is_featured' => true,
            ],
            [
                'category' => 'design',
                'name' => 'PixelForge Design Studio (Demo)',
                'slug' => 'pixelforge-design',
                'short_description' => 'Templates, brand kits, social graphics, and exportable vector layouts.',
                'intended_use' => 'Designed for creators and small businesses producing social and marketing visuals.',
                'capabilities' => ['Social & presentation templates', 'Brand kit presets', 'High-res PNG & PDF export'],
                'limitations' => ['Commercial team seats sold separately'],
                'image_path' => '/images/vector-ui-kit.jpg',
                'access_method' => 'api_seat',
                'provider_key' => 'local_demo',
                'availability_status' => 'available',
                'availability_note' => 'Demo adapter active in local environment',
                'usage_limit_label' => 'Unlimited exports (fair use)',
                'usage_limit_daily' => null,
                'is_featured' => true,
            ],
            [
                'category' => 'video',
                'name' => 'MotionCraft Studio Access (Demo)',
                'slug' => 'motioncraft-studio',
                'short_description' => 'After Effects templates, transitions, and stock audio/video elements.',
                'intended_use' => 'For video editors and YouTube creators needing ready-to-render motion assets.',
                'capabilities' => ['4K motion graphics templates', 'Royalty-free SFX & music beds', 'Premiere & AE presets'],
                'limitations' => ['Daily download cap applies'],
                'image_path' => '/images/After%20Effects%20modern.jpg',
                'access_method' => 'sso_redirect',
                'provider_key' => 'local_demo',
                'availability_status' => 'available',
                'availability_note' => 'Demo adapter active in local environment',
                'usage_limit_label' => '20 downloads / day',
                'usage_limit_daily' => 20,
                'is_featured' => true,
            ],
            [
                'category' => 'productivity',
                'name' => 'Oltag PDF Pro Workspace',
                'slug' => 'oltag-pdf-pro',
                'short_description' => 'Merge, split, compress, OCR, and password-protect PDF documents.',
                'intended_use' => 'For professionals and teams handling contracts, invoices, and reports.',
                'capabilities' => ['Merge, split, rotate, and compress PDFs', 'Client-side OCR text extraction', 'Password encryption'],
                'limitations' => ['Max 200 MB per file'],
                'image_path' => '/images/psd-minimal-portfolio.jpg',
                'access_method' => 'sso_redirect',
                'provider_key' => 'local_demo',
                'availability_status' => 'available',
                'availability_note' => 'Integrated local utility',
                'usage_limit_label' => '100 documents / day',
                'usage_limit_daily' => 100,
                'is_featured' => false,
            ],
            [
                'category' => 'marketing',
                'name' => 'AdSpy & Funnel Tracker',
                'slug' => 'adspy-funnel-tracker',
                'short_description' => 'Competitor ad intelligence and landing-page funnel monitoring.',
                'intended_use' => 'For performance marketers researching active ad creatives.',
                'capabilities' => ['Ad creative archive', 'Landing page snapshots'],
                'limitations' => ['Requires external vendor API credentials before purchase'],
                'image_path' => '/images/music-ambient-studio.jpg',
                'access_method' => 'requires_setup',
                'provider_key' => 'unconfigured',
                'availability_status' => 'requires_setup',
                'availability_note' => 'Vendor integration pending configuration; purchases disabled.',
                'usage_limit_label' => 'Not configured',
                'usage_limit_daily' => null,
                'is_featured' => false,
            ],
        ];

        $toolModels = [];
        foreach ($toolsData as $t) {
            $cat = $catModels[$t['category']];
            unset($t['category']);
            $t['category_id'] = $cat->id;
            $t['is_active'] = true;
            $toolModels[$t['slug']] = Tool::query()->updateOrCreate(['slug' => $t['slug']], $t);
        }

        // 5. Plans & Bundles (preserving Lite ₹249, Pro ₹449, Advance ₹549 from index.html + Bundle)
        $plansData = [
            [
                'name' => 'Lite Plan',
                'slug' => 'starter-design-monthly',
                'type' => 'individual',
                'description' => 'Perfect for beginners',
                'billing_duration_days' => 30,
                'price_paise' => 24900, // ₹249
                'is_featured' => false,
                'sort_order' => 1,
                'tools' => ['pixelforge-design' => ['Unlimited exports (fair use)', null]],
            ],
            [
                'name' => 'Advance Plan',
                'slug' => 'seo-pro-monthly',
                'type' => 'individual',
                'description' => 'Complete premium suite',
                'billing_duration_days' => 30,
                'price_paise' => 54900, // ₹549
                'is_featured' => true,
                'sort_order' => 2,
                'tools' => [
                    'rankpulse-seo-suite' => ['50 lookups / day', 50],
                    'claritywrite-ai' => ['25,000 words / day', 40],
                    'pixelforge-design' => ['Unlimited exports (fair use)', null],
                    'motioncraft-studio' => ['20 downloads / day', 20],
                ],
            ],
            [
                'name' => 'Pro Plan',
                'slug' => 'ai-writing-monthly',
                'type' => 'individual',
                'description' => 'For professional users',
                'billing_duration_days' => 30,
                'price_paise' => 44900, // ₹449
                'is_featured' => false,
                'sort_order' => 3,
                'tools' => [
                    'claritywrite-ai' => ['25,000 words / day', 40],
                    'oltag-pdf-pro' => ['100 documents / day', 100],
                ],
            ],
            [
                'name' => 'Creator & SEO All-Access Bundle',
                'slug' => 'creator-seo-bundle-monthly',
                'type' => 'bundle',
                'description' => 'Combined 30-day bundle across SEO, AI Writing, Design, Video, and PDF Pro.',
                'billing_duration_days' => 30,
                'price_paise' => 99900, // ₹999
                'is_featured' => true,
                'sort_order' => 4,
                'tools' => [
                    'rankpulse-seo-suite' => ['50 lookups / day', 50],
                    'claritywrite-ai' => ['25,000 words / day', 40],
                    'pixelforge-design' => ['Unlimited exports (fair use)', null],
                    'motioncraft-studio' => ['20 downloads / day', 20],
                    'oltag-pdf-pro' => ['100 documents / day', 100],
                ],
            ],
        ];

        foreach ($plansData as $p) {
            $attached = $p['tools'];
            unset($p['tools']);
            $p['currency'] = 'INR';
            $p['tax_inclusive'] = true;
            $p['auto_renew_supported'] = false;
            $p['refund_rule'] = 'Refund eligible within 48 hours if tool provisioning failed and remains unresolved.';
            $p['is_active'] = true;

            $plan = Plan::query()->updateOrCreate(['slug' => $p['slug']], $p);
            $syncData = [];
            foreach ($attached as $toolSlug => [$label, $limit]) {
                if (isset($toolModels[$toolSlug])) {
                    $syncData[$toolModels[$toolSlug]->id] = [
                        'usage_allowance_label' => $label,
                        'daily_limit' => $limit,
                    ];
                }
            }
            $plan->tools()->sync($syncData);
        }

        // 6. Digital Assets (using real Images/ from existing site)
        $assets = [
            [
                'title' => 'After Effects Modern Transitions Pack',
                'slug' => 'after-effects-modern-pack',
                'category' => 'Video Templates',
                'description' => 'Curated set of modern transitions and title animations for After Effects & Premiere.',
                'license_type' => 'Standard Commercial License',
                'preview_image_path' => '/images/After%20Effects%20modern.jpg',
                'file_name' => 'oltag-ae-modern-pack-readme.txt',
                'price_paise' => 44900,
            ],
            [
                'title' => 'Ambient Studio Music Pack',
                'slug' => 'ambient-studio-music-pack',
                'category' => 'Audio',
                'description' => 'Royalty-free ambient background tracks for YouTube, podcasts, and product demos.',
                'license_type' => 'Commercial Broadcast License',
                'preview_image_path' => '/images/music-ambient-studio.jpg',
                'file_name' => 'oltag-ambient-music-license.txt',
                'price_paise' => 24900,
            ],
            [
                'title' => 'Vector UI Kit & Design System',
                'slug' => 'vector-ui-kit',
                'category' => 'Vector UI',
                'description' => 'Clean SaaS dashboard components, icons, and responsive grid templates.',
                'license_type' => 'Single & Client Project License',
                'preview_image_path' => '/images/vector-ui-kit.jpg',
                'file_name' => 'oltag-vector-ui-kit-readme.txt',
                'price_paise' => 54900,
            ],
            [
                'title' => 'All-in-One Digital Asset Bundle',
                'slug' => 'all-in-one-asset-bundle',
                'category' => 'Bundles',
                'description' => 'Complete archive of Oltag video templates, audio packs, PSDs, and vector UI kits.',
                'license_type' => 'Extended Commercial License',
                'preview_image_path' => '/images/bundle-all-in-one.jpg',
                'file_name' => 'oltag-all-in-one-bundle-readme.txt',
                'price_paise' => 999900, // ₹9,999
            ],
        ];

        foreach ($assets as $asset) {
            $storagePath = 'private/assets/' . $asset['file_name'];
            $content = "Oltag Digital Verified Asset Package\nTitle: {$asset['title']}\nLicense: {$asset['license_type']}\nGenerated for local development verification.\n";
            Storage::disk('local')->put($storagePath, $content);

            DigitalAsset::query()->updateOrCreate(
                ['slug' => $asset['slug']],
                [
                    'title' => $asset['title'],
                    'category' => $asset['category'],
                    'description' => $asset['description'],
                    'license_type' => $asset['license_type'],
                    'preview_image_path' => $asset['preview_image_path'],
                    'storage_path' => $storagePath,
                    'file_name' => $asset['file_name'],
                    'file_size_bytes' => strlen($content),
                    'price_paise' => $asset['price_paise'],
                    'currency' => 'INR',
                    'is_active' => true,
                ]
            );
        }

        // 7. Coupons
        Coupon::query()->updateOrCreate(
            ['code' => 'OLTAG10'],
            [
                'discount_type' => 'percent',
                'discount_value' => 10,
                'min_order_paise' => 20000,
                'max_discount_paise' => 50000,
                'max_uses' => 500,
                'per_user_limit' => 2,
                'is_active' => true,
            ]
        );

        Coupon::query()->updateOrCreate(
            ['code' => 'WELCOME50'],
            [
                'discount_type' => 'fixed_paise',
                'discount_value' => 5000,
                'min_order_paise' => 24900,
                'max_uses' => 200,
                'per_user_limit' => 1,
                'is_active' => true,
            ]
        );

        // 8. CMS Policy & Info Pages
        $pages = [
            ['terms', 'Terms of Service', 'Terms governing subscriptions, tool access, and digital asset licenses on Oltag Digital.', "1. Service Scope\nOltag Digital provides fixed-duration tool subscriptions, multi-tool bundles, and downloadable digital assets billed in INR.\n\n2. Account Responsibility\nEach account is for authorized individual use unless explicitly stated in your plan. Sharing credentials or attempting to bypass usage limits is prohibited.\n\n3. Duration & Renewal\nSubscriptions run for the exact purchased duration in UTC and require manual renewal unless an explicit recurring mandate is enabled."],
            ['privacy', 'Privacy Policy', 'How Oltag Digital collects, stores, and protects customer account and payment records.', "1. Data We Collect\nWe store your name, email, optional phone number, order history, and access audit events.\n\n2. Payment Security\nPayment credentials and gateway secrets remain on the server. Card or UPI details are handled by our payment processor.\n\n3. Contact\nFor privacy inquiries, email Olltagdigital@gmail.com."],
            ['refund', 'Refund Policy', 'Clear refund eligibility rules for tool subscriptions and digital assets.', "1. Subscription Refunds\nIf a tool fails to provision and our support team cannot resolve access within 48 hours, you are eligible for a full refund.\n\n2. Digital Assets\nDownloadable digital assets are non-refundable once downloaded, except in cases of corrupted files."],
            ['acceptable-use', 'Acceptable Use Policy', 'Rules for fair, compliant use of Oltag Digital tools and downloads.', "Users must respect configured daily limits, avoid automated scraping or credential extraction, and adhere to each tool's license terms."],
            ['about', 'About Oltag Digital', 'Learn about Oltag Digital, our mission in India, and our unified tool platform.', "Oltag Digital helps creators, marketers, freelancers, and growing teams in India access essential digital tools and creative assets from one clear, reliable dashboard billed in INR."],
            ['how-it-works', 'How It Works', 'Choose a plan, pay securely in INR, and launch your tools from one dashboard.', "Step 1: Browse individual tool subscriptions or curated bundles.\nStep 2: Complete checkout securely in INR.\nStep 3: Open My Tools in your dashboard to launch provisioned tools or download purchased assets."],
        ];
        foreach ($pages as [$slug, $title, $meta, $body]) {
            CmsPage::query()->updateOrCreate(
                ['slug' => $slug],
                ['title' => $title, 'meta_description' => $meta, 'body' => $body, 'is_published' => true]
            );
        }

        // 9. FAQs
        $faqs = [
            ['Billing', 'What currency are prices listed in?', 'All subscriptions, bundles, and digital assets on Oltag Digital are billed in Indian Rupees (INR).', 1],
            ['Billing', 'Do subscriptions auto-renew automatically?', 'By default, plans use fixed-duration billing with manual renewal so you are never surprised by unexpected charges.', 2],
            ['Access', 'How do I access tools after payment?', 'Once payment is verified, your entitlements are created automatically and appear under My Tools in your Customer Dashboard.', 3],
            ['Access', 'What happens if a tool shows Requires Setup?', 'Tools marked Requires Setup are not yet connected to a live provider adapter and cannot be purchased until fulfillment is ready.', 4],
            ['Refunds', 'When can I request a refund?', 'If a provisioned tool fails to work and support cannot restore access within 48 hours, you can request a refund via a support ticket.', 5],
        ];
        foreach ($faqs as [$cat, $q, $a, $order]) {
            Faq::query()->updateOrCreate(
                ['question' => $q],
                ['category' => $cat, 'answer' => $a, 'sort_order' => $order, 'is_published' => true]
            );
        }

        // 10. Blog Posts
        $posts = [
            [
                'slug' => 'choosing-the-right-seo-and-content-stack-in-india',
                'title' => 'Choosing the Right SEO and Content Stack for Indian Agencies',
                'excerpt' => 'How to balance keyword research, AI drafting, and design tools without overpaying for unused seats.',
                'body' => "Freelancers and boutique agencies often juggle separate invoices for SEO audits, writing assistants, and design templates.\n\nWith Oltag Digital, you can start with a single-tool plan in INR or upgrade to a curated bundle when your workload expands—while keeping every invoice and renewal date in one dashboard.",
                'category' => 'Guides',
                'image_path' => '/images/cheerful-indian-oltag.webp',
            ],
            [
                'slug' => 'how-oltag-digital-protects-entitlements-and-billing',
                'title' => 'Transparent Billing & Entitlements: How Oltag Digital Works',
                'excerpt' => 'Why server-verified payments, clear usage allowances, and manual renewals matter for creators.',
                'body' => "Every order on Oltag Digital snapshots the exact price, duration, and terms at checkout.\n\nAccess is activated only after server-side payment verification, and your dashboard always displays exact expiry dates in Asia/Kolkata time.",
                'category' => 'Platform',
                'image_path' => '/images/Asset%20preview%20021.jpg',
            ],
        ];
        foreach ($posts as $post) {
            BlogPost::query()->updateOrCreate(
                ['slug' => $post['slug']],
                array_merge($post, [
                    'author_name' => 'Oltag Digital Team',
                    'is_published' => true,
                    'published_at' => now()->subDays(3),
                ])
            );
        }

        // 11. Announcement
        Announcement::query()->updateOrCreate(
            ['title' => 'Welcome to the New Oltag Digital Platform'],
            [
                'body' => 'Manage your tool subscriptions, INR invoices, digital asset downloads, and support tickets in one unified dashboard.',
                'type' => 'info',
                'is_published' => true,
                'published_at' => now()->subDay(),
            ]
        );
    }
}
