<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Setting;
use App\Models\Subscription;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ExpiryReminderService
{
    /**
     * Send SMS and WhatsApp reminders for subscriptions expiring within the next 24 hours.
     */
    public function sendDue24HourReminders(): int
    {
        $now = now();
        $windowEnd = $now->copy()->addHours(24);

        $subscriptions = Subscription::query()
            ->with(['user', 'plan'])
            ->whereIn('status', ['active', 'cancelled'])
            ->whereNull('expiry_reminded_at')
            ->where('expires_at', '>', $now)
            ->where('expires_at', '<=', $windowEnd)
            ->get();

        $sentCount = 0;

        foreach ($subscriptions as $subscription) {
            $user = $subscription->user;
            if (! $user || blank($user->phone)) {
                continue;
            }

            $prefs = $user->notification_preferences ?? [];
            if (! ($prefs['expiry_reminders'] ?? true)) {
                continue;
            }

            $sendSms = (bool) ($prefs['sms_reminders'] ?? true);
            $sendWhatsapp = (bool) ($prefs['whatsapp_reminders'] ?? true);

            if (! $sendSms && ! $sendWhatsapp) {
                continue;
            }

            $planName = $subscription->plan?->name ?? 'Oltag Plan';
            $istExpiry = $subscription->expires_at->copy()->timezone('Asia/Kolkata')->format('d M Y, h:i A') . ' IST';
            $reactivateUrl = $subscription->plan
                ? route('checkout.plan', $subscription->plan->slug)
                : url('/pricing');

            $message = "Hi {$user->name}, your Oltag Digital {$planName} plan expires on {$istExpiry} (within 24 hours). Reactivate now to continue uninterrupted access: {$reactivateUrl}";

            $channels = [];
            if ($sendSms) {
                $channels['sms'] = $this->dispatchChannel('sms', $user->phone, $message);
            }
            if ($sendWhatsapp) {
                $channels['whatsapp'] = $this->dispatchChannel('whatsapp', $user->phone, $message);
            }

            $subscription->update(['expiry_reminded_at' => now()]);

            AuditLog::record($user->id, 'subscription.expiry_reminder_sent', $subscription, [
                'phone' => $user->phone,
                'expires_at_utc' => $subscription->expires_at->toIso8601String(),
                'reactivate_url' => $reactivateUrl,
                'channels' => $channels,
            ]);

            $sentCount++;
        }

        return $sentCount;
    }

    private function dispatchChannel(string $channel, string $phone, string $message): string
    {
        $webhookUrl = Setting::getValue("{$channel}_webhook_url");
        $apiToken = Setting::getValue('messaging_api_token');

        if (is_string($webhookUrl) && $webhookUrl !== '') {
            try {
                $request = Http::timeout(10);
                if (is_string($apiToken) && $apiToken !== '') {
                    $request = $request->withToken($apiToken);
                }

                $response = $request->post($webhookUrl, [
                    'channel' => $channel,
                    'to' => $phone,
                    'message' => $message,
                ]);

                if ($response->successful()) {
                    return 'sent';
                }

                Log::warning("Oltag {$channel} reminder webhook failed", [
                    'phone' => $phone,
                    'status' => $response->status(),
                ]);

                return 'webhook_failed';
            } catch (\Throwable $e) {
                Log::warning("Oltag {$channel} reminder exception", [
                    'phone' => $phone,
                    'error' => $e->getMessage(),
                ]);

                return 'webhook_error';
            }
        }

        Log::info("Oltag 24h {$channel} expiry reminder (log fallback)", [
            'to' => $phone,
            'message' => $message,
        ]);

        return 'logged_local';
    }
}
