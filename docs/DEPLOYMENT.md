# Oltag Digital — Architecture, Migration & Deployment Guide

## 1. Architecture & Database Relationships
- **Catalog**: `categories` (1:N) `tools`; `plans` (M:N via `plan_tool`) `tools`; `digital_assets` (standalone one-time purchasable files in private storage).
- **Commerce**: `coupons` -> `orders` (1:N `order_items` with immutable price/duration/terms snapshots, `payment_transactions`, `payment_webhook_events` with `unique(gateway, event_id)`).
- **Access**: `orders` -> `subscriptions` (`starts_at`, `expires_at` in UTC) -> `entitlements` (`tool` or `digital_asset`, `provisioning_status`, `usage_count_today`) -> `access_events` (audit log without credentials).
- **Operations**: `support_tickets` (1:N `ticket_messages`), `announcements`, `cms_pages`, `faqs`, `blog_posts`, `settings` (encrypted `is_secret=true` values isolated from frontend props), `audit_logs`.

## 2. Legacy Migration & Redirect Map
The previous static/legacy baseline in the parent directory (`index.html`, `product.html`, `blog.html`, `post.html`, `app/`, `portal/`, `tools/`, `pdftools/`, `store/`) is preserved untouched.
- `/index.html` -> `301 /`
- `/product.html` -> `301 /assets`
- `/blog.html` & `/post.html` -> `301 /blog`
- `app.oltagdigital.in`: Do not replace live `app.oltagdigital.in` until customer/order migration dry-run is reconciled and DNS cutover is authorized.

## 3. Production Deployment Checklist
1. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://oltagdigital.in`.
2. Configure MySQL (`DB_CONNECTION=mysql`, `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).
3. Configure mail (`MAIL_MAILER=smtp`) for email verification and password resets.
4. Configure Razorpay credentials in `.env` or Admin Settings (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) and enable Razorpay (`razorpay_enabled=1`). Local Test Gateway is automatically disabled in `production`.
5. Run `php artisan migrate --force`, `php artisan config:cache`, `php artisan route:cache`, `npm run build:ssr`.
6. Run Inertia SSR daemon via Supervisor/PM2: `php artisan inertia:start-ssr`.
7. Run queue worker (`php artisan queue:work --tries=3`) and cron scheduler (`php artisan schedule:run`).
8. Back up MySQL daily and `storage/app/private/` (protected digital assets).
