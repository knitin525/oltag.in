<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\SignupController;
use App\Http\Controllers\TwoFactorController;
use App\Http\Controllers\WebhookController;
use Illuminate\Support\Facades\Route;

// SEO
Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('seo.sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])->name('seo.robots');

// Public Website
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/tools', [PublicController::class, 'tools'])->name('tools.index');
Route::get('/tools/{slug}', [PublicController::class, 'toolShow'])->name('tools.show');
Route::get('/pricing', [PublicController::class, 'pricing'])->name('pricing');
Route::get('/assets', [PublicController::class, 'assets'])->name('assets.index');
Route::get('/assets/{slug}', [PublicController::class, 'assetShow'])->name('assets.show');
Route::get('/free-tools', [PublicController::class, 'freeTools'])->name('free-tools');
Route::get('/how-it-works', fn () => app(PublicController::class)->cmsPage('how-it-works'))->name('how-it-works');
Route::get('/about', fn () => app(PublicController::class)->cmsPage('about'))->name('about');
Route::get('/policies/{slug}', [PublicController::class, 'cmsPage'])
    ->whereIn('slug', ['terms', 'privacy', 'refund', 'acceptable-use'])
    ->name('policies.show');
Route::get('/faq', [PublicController::class, 'faq'])->name('faq');
Route::get('/status', [PublicController::class, 'status'])->name('status');
Route::get('/blog', [PublicController::class, 'blog'])->name('blog.index');
Route::get('/blog/{slug}', [PublicController::class, 'blogShow'])->name('blog.show');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');
Route::post('/contact', [PublicController::class, 'contactSubmit'])->name('contact.submit');
Route::get('/signup', [SignupController::class, 'show'])->name('signup');
Route::post('/signup', [SignupController::class, 'store'])->name('signup.store');

// Legacy Migration Redirects
Route::redirect('/index.html', '/', 301);
Route::redirect('/product.html', '/assets', 301);
Route::redirect('/blog.html', '/blog', 301);
Route::redirect('/post.html', '/blog', 301);

// Payment Webhooks (CSRF exempted in bootstrap/app.php)
Route::post('/webhooks/razorpay', [WebhookController::class, 'razorpay'])->name('webhooks.razorpay');

// Two-Factor Challenge
Route::middleware('auth')->group(function () {
    Route::get('/two-factor-challenge', [TwoFactorController::class, 'challenge'])->name('two-factor.challenge');
    Route::post('/two-factor-challenge', [TwoFactorController::class, 'verifyChallenge'])->name('two-factor.verify');
    Route::post('/settings/two-factor/setup', [TwoFactorController::class, 'setup'])->name('two-factor.setup');
    Route::post('/settings/two-factor/confirm', [TwoFactorController::class, 'confirm'])->name('two-factor.confirm');
    Route::delete('/settings/two-factor', [TwoFactorController::class, 'disable'])->name('two-factor.disable');
});

// Checkout & Customer Dashboard
Route::middleware(['auth', 'two_factor'])->group(function () {
    Route::get('/checkout/plan/{slug}', [CheckoutController::class, 'showPlan'])->name('checkout.plan');
    Route::get('/checkout/asset/{slug}', [CheckoutController::class, 'showAsset'])->name('checkout.asset');
    Route::post('/checkout/preview', [CheckoutController::class, 'previewPrice'])->name('checkout.preview');
    Route::post('/checkout/orders', [CheckoutController::class, 'placeOrder'])->name('checkout.orders.store');
    Route::get('/checkout/orders/{order}/payment', [CheckoutController::class, 'paymentPage'])->name('checkout.payment');
    Route::post('/checkout/orders/{order}/verify', [CheckoutController::class, 'verifyPayment'])->name('checkout.verify');
    Route::post('/checkout/orders/{order}/cancel', [CheckoutController::class, 'cancelOrder'])->name('checkout.cancel');

    Route::prefix('dashboard')->group(function () {
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/tools', [DashboardController::class, 'tools'])->name('dashboard.tools');
        Route::post('/tools/{tool}/launch', [DashboardController::class, 'launchTool'])
            ->middleware('throttle:30,1')
            ->name('dashboard.tools.launch');
        Route::get('/subscriptions', [DashboardController::class, 'subscriptions'])->name('dashboard.subscriptions');
        Route::post('/subscriptions/{subscription}/cancel', [DashboardController::class, 'cancelSubscription'])->name('dashboard.subscriptions.cancel');
        Route::get('/portal/open', [DashboardController::class, 'openPortal'])->name('dashboard.portal.open');
        Route::post('/portal/sync', [DashboardController::class, 'syncPortalSubscription'])->name('dashboard.portal.sync');
        Route::get('/orders', [DashboardController::class, 'orders'])->name('dashboard.orders');
        Route::get('/orders/{order}', [DashboardController::class, 'orderShow'])->name('dashboard.orders.show');
        Route::get('/orders/{order}/invoice', [DashboardController::class, 'invoice'])->name('dashboard.orders.invoice');
        Route::get('/assets', [DashboardController::class, 'assets'])->name('dashboard.assets');
        Route::get('/assets/{asset}/download', [DashboardController::class, 'downloadAsset'])
            ->middleware(['signed', 'throttle:20,1'])
            ->name('dashboard.assets.download');
        Route::get('/tickets', [DashboardController::class, 'tickets'])->name('dashboard.tickets');
        Route::post('/tickets', [DashboardController::class, 'storeTicket'])->name('dashboard.tickets.store');
        Route::get('/tickets/{ticket}', [DashboardController::class, 'ticketShow'])->name('dashboard.tickets.show');
        Route::post('/tickets/{ticket}/reply', [DashboardController::class, 'ticketReply'])->name('dashboard.tickets.reply');
        Route::get('/notifications', [DashboardController::class, 'notifications'])->name('dashboard.notifications');
        Route::post('/notifications', [DashboardController::class, 'updateNotifications'])->name('dashboard.notifications.update');
    });
});

// Admin & Support Console
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'two_factor', 'staff:admin,support'])
    ->group(function () {
        Route::get('/', [AdminController::class, 'index'])->name('index');
        Route::get('/orders', [AdminController::class, 'orders'])->name('orders');
        Route::get('/subscriptions', [AdminController::class, 'subscriptions'])->name('subscriptions');
        Route::get('/providers', [AdminController::class, 'providers'])->name('providers');
        Route::post('/entitlements/{entitlement}/retry', [AdminController::class, 'retryProvisioning'])->name('entitlements.retry');
        Route::get('/tickets', [AdminController::class, 'tickets'])->name('tickets');
        Route::post('/tickets/{ticket}/reply', [AdminController::class, 'replyTicket'])->name('tickets.reply');
        Route::post('/announcements', [AdminController::class, 'storeAnnouncement'])->name('announcements.store');

        // Admin-only routes
        Route::middleware('staff:admin')->group(function () {
            Route::get('/users', [AdminController::class, 'users'])->name('users');
            Route::patch('/users/{user}', [AdminController::class, 'updateUser'])->name('users.update');
            Route::get('/tools', [AdminController::class, 'tools'])->name('tools');
            Route::post('/categories', [AdminController::class, 'storeCategory'])->name('categories.store');
            Route::post('/tools', [AdminController::class, 'storeTool'])->name('tools.store');
            Route::patch('/tools/{tool}', [AdminController::class, 'updateTool'])->name('tools.update');
            Route::delete('/tools/{tool}', [AdminController::class, 'destroyTool'])->name('tools.destroy');
            Route::get('/plans', [AdminController::class, 'plans'])->name('plans');
            Route::post('/plans', [AdminController::class, 'storePlan'])->name('plans.store');
            Route::patch('/plans/{plan}', [AdminController::class, 'updatePlan'])->name('plans.update');
            Route::get('/assets', [AdminController::class, 'assets'])->name('assets');
            Route::post('/assets', [AdminController::class, 'storeAsset'])->name('assets.store');
            Route::post('/orders/{order}/refund', [AdminController::class, 'refundOrder'])->name('orders.refund');
            Route::get('/razorpay', [AdminController::class, 'razorpay'])->name('razorpay');
            Route::post('/razorpay/refresh', [AdminController::class, 'refreshRazorpay'])->name('razorpay.refresh');
            Route::get('/coupons', [AdminController::class, 'coupons'])->name('coupons');
            Route::post('/coupons', [AdminController::class, 'storeCoupon'])->name('coupons.store');
            Route::post('/coupons/{coupon}/toggle', [AdminController::class, 'toggleCoupon'])->name('coupons.toggle');
            Route::get('/content', [AdminController::class, 'content'])->name('content');
            Route::patch('/cms/{page}', [AdminController::class, 'updatePage'])->name('cms.update');
            Route::post('/faqs', [AdminController::class, 'storeFaq'])->name('faqs.store');
            Route::post('/posts', [AdminController::class, 'storePost'])->name('posts.store');
            Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
            Route::post('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
            Route::get('/audit-logs', [AdminController::class, 'auditLogs'])->name('audit-logs');
        });
    });

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
