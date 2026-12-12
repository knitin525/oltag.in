<?php

use App\Models\Entitlement;
use App\Services\EntitlementService;
use App\Services\ExpiryReminderService;
use App\Services\Payment\PaymentService;
use App\Services\SubscriptionService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('oltag:expire-subscriptions', function (SubscriptionService $subscriptions) {
    $count = $subscriptions->expireDueSubscriptions();
    $this->info("Expired {$count} due subscriptions.");
})->purpose('Mark due subscriptions and entitlements as expired.');

Artisan::command('oltag:reconcile-payments', function (PaymentService $payments) {
    $count = $payments->reconcilePendingOrders();
    $this->info("Reconciled {$count} pending orders.");
})->purpose('Reconcile unresolved pending payments with gateway.');

Artisan::command('oltag:retry-provisioning', function (EntitlementService $entitlements) {
    $failed = Entitlement::query()
        ->where('type', 'tool')
        ->where('status', 'active')
        ->whereIn('provisioning_status', ['pending', 'failed'])
        ->get();

    foreach ($failed as $entitlement) {
        $entitlements->provisionToolEntitlement($entitlement);
    }

    $this->info("Retried provisioning for {$failed->count()} entitlements.");
})->purpose('Retry pending or failed tool provisioning.');

Artisan::command('oltag:send-expiry-reminders', function (ExpiryReminderService $reminders) {
    $count = $reminders->sendDue24HourReminders();
    $this->info("Sent 24h expiry reminders for {$count} subscriptions.");
})->purpose('Send SMS and WhatsApp reminders for subscriptions expiring within 24 hours.');

Schedule::command('oltag:expire-subscriptions')->everyFifteenMinutes();
Schedule::command('oltag:send-expiry-reminders')->hourly();
Schedule::command('oltag:reconcile-payments')->everyTenMinutes();
Schedule::command('oltag:retry-provisioning')->everyTenMinutes();
