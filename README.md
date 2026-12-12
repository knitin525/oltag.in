# Oltag Digital — Full-Stack Web Platform

Database-driven Laravel 12 + React + TypeScript + Inertia + Tailwind CSS v4 platform for **Oltag Digital** (`oltagdigital.in`), billed in **INR** with **Asia/Kolkata (IST)** display formatting and **UTC** database storage.

## Stack & Requirements
- **PHP**: `8.2+` (verified on `PHP 8.5.5`) with extensions: `pdo_mysql` / `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `gd`, `curl`, `zip`
- **Node.js**: `20+` (verified on `v24.20.0`) & `npm` (`11.19.0`)
- **Database**: MySQL 8.0+ in production (SQLite supported for local development/tests)
- **Frontend**: React 19, TypeScript 5.7, Inertia.js v2, Vite 6, Tailwind CSS v4

## Local Setup
1. `cd platform`
2. `composer install`
3. `npm install`
4. `cp .env.example .env` and set database credentials + `php artisan key:generate`
5. `php artisan migrate`
6. Development-only demo seed: `php artisan db:seed` (seeds demo tools, plans, digital assets, coupons, CMS pages, and dev accounts)
7. Build client & SSR bundles: `npm run build:ssr`
8. Run local dev server: `php artisan serve` (and optionally `php artisan inertia:start-ssr` for SSR)

## Development Accounts (Local/Testing Only)
- **Admin**: `admin@oltagdigital.in` / `OltagAdmin#2026`
- **Support**: `support@oltagdigital.in` / `OltagSupport#2026`
- **Customer**: `customer@oltagdigital.in` / `OltagUser#2026`

## Queues & Scheduled Tasks
Add a single cron entry on the server:
```cron
* * * * * cd /path/to/platform && php artisan schedule:run >> /dev/null 2>&1
```
Scheduled commands in `routes/console.php`:
- `oltag:expire-subscriptions` (every 15 min)
- `oltag:reconcile-payments` (every 10 min)
- `oltag:retry-provisioning` (every 10 min)

## Verification Commands
- Backend tests: `php vendor/bin/phpunit`
- TypeScript check: `npx tsc --noEmit`
- Client + SSR build: `npm run build:ssr`
