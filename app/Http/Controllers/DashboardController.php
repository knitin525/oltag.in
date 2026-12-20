<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\DigitalAsset;
use App\Models\Entitlement;
use App\Models\Order;
use App\Models\Subscription;
use App\Models\SupportTicket;
use App\Models\TicketMessage;
use App\Models\Tool;
use App\Services\EntitlementService;
use App\Services\Portal\AppOltagPortalService;
use App\Services\SubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DashboardController extends Controller
{
    public function __construct(
        private readonly EntitlementService $entitlements,
        private readonly SubscriptionService $subscriptions,
        private readonly AppOltagPortalService $portal
    ) {
    }

    public function index(Request $request): SymfonyResponse
    {
        $user = $request->user();

        if (
            $user
            && ! $user->isStaff()
            && $this->portal->redirectOnLogin()
            && ! $request->boolean('local')
        ) {
            return Inertia::location($this->portal->loginDestinationUrl($user));
        }

        $activeSubs = Subscription::query()
            ->with('plan:id,name,slug,type,billing_duration_days')
            ->where('user_id', $user->id)
            ->whereIn('status', ['active', 'cancelled'])
            ->where('expires_at', '>', now())
            ->orderBy('expires_at')
            ->get();

        $toolEntitlements = Entitlement::query()
            ->with('tool:id,name,slug,availability_status,usage_limit_label')
            ->where('user_id', $user->id)
            ->where('type', 'tool')
            ->where('status', 'active')
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()))
            ->limit(6)
            ->get();

        $announcements = Announcement::query()
            ->where('is_published', true)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        $portalIntegration = $this->portal->checkAccessByEmail(
            $user->email,
            $request->boolean('refresh_portal')
        );

        return Inertia::render('dashboard/index', [
            'activeSubscriptions' => $activeSubs,
            'toolEntitlements' => $toolEntitlements,
            'announcements' => $announcements,
            'portalIntegration' => $portalIntegration,
            'stats' => [
                'active_subscriptions' => $activeSubs->count(),
                'active_tools' => $toolEntitlements->count(),
                'open_tickets' => SupportTicket::query()->where('user_id', $user->id)->whereIn('status', ['open', 'in_progress', 'waiting_customer'])->count(),
            ],
        ]);
    }

    public function tools(Request $request): Response
    {
        $entitlements = Entitlement::query()
            ->with(['tool.category:id,name', 'subscription.plan:id,name'])
            ->where('user_id', $request->user()->id)
            ->where('type', 'tool')
            ->orderByDesc('expires_at')
            ->get();

        return Inertia::render('dashboard/tools', [
            'entitlements' => $entitlements,
        ]);
    }

    public function launchTool(Request $request, Tool $tool): RedirectResponse
    {
        $result = $this->entitlements->launchTool(
            $request->user(),
            $tool,
            $request->ip(),
            $request->userAgent()
        );

        if (! $result['ok']) {
            return back()->with('error', $result['message']);
        }

        return back()
            ->with('success', $result['message'])
            ->with('launch_url', $result['launch_url'] ?? null);
    }

    public function openPortal(Request $request): SymfonyResponse
    {
        return Inertia::location($this->portal->loginDestinationUrl($request->user()));
    }

    public function syncPortalSubscription(Request $request): RedirectResponse
    {
        $user = $request->user();

        if (! $this->portal->isConfigured()) {
            return back()->with('error', 'Portal integration (app.oltagdigital.in) is not configured yet.');
        }

        $activeSub = Subscription::query()
            ->with('plan.tools')
            ->where('user_id', $user->id)
            ->whereIn('status', ['active', 'cancelled'])
            ->where('expires_at', '>', now())
            ->orderByDesc('expires_at')
            ->first();

        $portalAccess = $this->portal->checkAccessByEmail($user->email, true);

        if ($activeSub && ! $portalAccess['has_active_subscription']) {
            $productId = $this->portal->defaultProductId();
            if (! $productId && $activeSub->plan) {
                foreach ($activeSub->plan->tools as $tool) {
                    $candidate = (int) ($tool->provider_config['product_id'] ?? 0);
                    if ($candidate > 0) {
                        $productId = $candidate;
                        break;
                    }
                }
            }

            if ($productId) {
                $activation = $this->portal->activateSubscription(
                    $user,
                    $productId,
                    $activeSub->starts_at,
                    $activeSub->expires_at
                );

                if ($activation['ok']) {
                    return back()->with('success', $activation['message']);
                }

                return back()->with('error', $activation['message']);
            }
        }

        if ($portalAccess['has_active_subscription']) {
            return back()->with('success', 'Active subscription synced from app.oltagdigital.in.');
        }

        return back()->with('error', $portalAccess['error'] ?: 'No active subscription found on app.oltagdigital.in.');
    }

    public function subscriptions(Request $request): Response
    {
        $user = $request->user();
        $subs = Subscription::query()
            ->with('plan:id,name,slug,type,billing_duration_days,price_paise')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->paginate(10);

        $portalIntegration = $this->portal->checkAccessByEmail(
            $user->email,
            $request->boolean('refresh_portal')
        );

        return Inertia::render('dashboard/subscriptions', [
            'subscriptions' => $subs,
            'portalIntegration' => $portalIntegration,
        ]);
    }

    public function cancelSubscription(Request $request, Subscription $subscription): RedirectResponse
    {
        $this->authorize('cancel', $subscription);
        $this->subscriptions->cancelAtPeriodEnd($subscription);

        return back()->with('success', 'Subscription will remain active until the end of the current paid period.');
    }

    public function orders(Request $request): Response
    {
        $orders = Order::query()
            ->with('items')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(10);

        return Inertia::render('dashboard/orders', [
            'orders' => $orders,
        ]);
    }

    public function orderShow(Request $request, Order $order): Response
    {
        $this->authorize('view', $order);
        $order->load(['items', 'transactions']);

        return Inertia::render('dashboard/order-show', [
            'order' => $order,
        ]);
    }

    public function invoice(Request $request, Order $order): \Illuminate\Http\Response
    {
        $this->authorize('view', $order);
        $order->load(['items', 'user']);

        return response()->view('invoices.show', [
            'order' => $order,
        ]);
    }

    public function assets(Request $request): Response
    {
        $user = $request->user();
        $entitlements = Entitlement::query()
            ->with('digitalAsset')
            ->where('user_id', $user->id)
            ->where('type', 'digital_asset')
            ->where('status', 'active')
            ->orderByDesc('created_at')
            ->get()
            ->map(function (Entitlement $e) use ($user) {
                $asset = $e->digitalAsset;
                return [
                    'id' => $e->id,
                    'status' => $e->status,
                    'created_at' => $e->created_at,
                    'asset' => $asset,
                    'download_url' => $asset ? $this->entitlements->generateSignedAssetUrl($user, $asset) : null,
                ];
            });

        return Inertia::render('dashboard/assets', [
            'assetEntitlements' => $entitlements,
        ]);
    }

    public function downloadAsset(Request $request, DigitalAsset $asset): StreamedResponse
    {
        $user = $request->user();
        $entitlement = $this->entitlements->findActiveAssetEntitlement($user, $asset);

        if (! $entitlement || ! $user->isActive()) {
            abort(403, 'You do not have an active entitlement to download this asset.');
        }

        if (! Storage::disk('local')->exists($asset->storage_path)) {
            abort(404, 'Asset file not found.');
        }

        $this->entitlements->logEvent($user, $entitlement, null, $asset, 'download', 'granted', $request->ip(), $request->userAgent(), 'Signed download');

        return Storage::disk('local')->download($asset->storage_path, $asset->file_name);
    }

    public function tickets(Request $request): Response
    {
        $tickets = SupportTicket::query()
            ->where('user_id', $request->user()->id)
            ->orderByDesc('last_reply_at')
            ->paginate(10);

        return Inertia::render('dashboard/tickets', [
            'tickets' => $tickets,
        ]);
    }

    public function storeTicket(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'subject' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'in:general,billing,technical,refund'],
            'message' => ['required', 'string', 'min:5', 'max:4000'],
        ]);

        $ticket = SupportTicket::query()->create([
            'ticket_number' => 'OLT-' . Str::upper(Str::random(6)),
            'user_id' => $request->user()->id,
            'subject' => $data['subject'],
            'category' => $data['category'],
            'status' => 'open',
            'priority' => 'normal',
            'last_reply_at' => now(),
        ]);

        TicketMessage::query()->create([
            'ticket_id' => $ticket->id,
            'user_id' => $request->user()->id,
            'is_staff_reply' => false,
            'body' => $data['message'],
        ]);

        return redirect()->route('dashboard.tickets.show', $ticket)->with('success', 'Support ticket created.');
    }

    public function ticketShow(Request $request, SupportTicket $ticket): Response
    {
        $this->authorize('view', $ticket);
        $ticket->load(['messages.user:id,name,role']);

        return Inertia::render('dashboard/ticket-show', [
            'ticket' => $ticket,
        ]);
    }

    public function ticketReply(Request $request, SupportTicket $ticket): RedirectResponse
    {
        $this->authorize('reply', $ticket);
        $data = $request->validate([
            'body' => ['required', 'string', 'min:2', 'max:4000'],
        ]);

        TicketMessage::query()->create([
            'ticket_id' => $ticket->id,
            'user_id' => $request->user()->id,
            'is_staff_reply' => false,
            'body' => $data['body'],
        ]);

        $ticket->update([
            'status' => 'open',
            'last_reply_at' => now(),
        ]);

        return back()->with('success', 'Reply sent.');
    }

    public function notifications(Request $request): Response
    {
        $prefs = $request->user()->notification_preferences ?? [];

        return Inertia::render('dashboard/notifications', [
            'announcements' => Announcement::query()->where('is_published', true)->orderByDesc('published_at')->limit(10)->get(),
            'phone' => $request->user()->phone ?? '',
            'preferences' => [
                'expiry_reminders' => (bool) ($prefs['expiry_reminders'] ?? true),
                'sms_reminders' => (bool) ($prefs['sms_reminders'] ?? true),
                'whatsapp_reminders' => (bool) ($prefs['whatsapp_reminders'] ?? true),
                'announcements' => (bool) ($prefs['announcements'] ?? true),
            ],
        ]);
    }

    public function updateNotifications(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'phone' => ['nullable', 'string', 'max:25'],
            'expiry_reminders' => ['required', 'boolean'],
            'sms_reminders' => ['required', 'boolean'],
            'whatsapp_reminders' => ['required', 'boolean'],
            'announcements' => ['required', 'boolean'],
        ]);

        $request->user()->update([
            'phone' => ! empty($data['phone']) ? trim($data['phone']) : null,
            'notification_preferences' => [
                'expiry_reminders' => $data['expiry_reminders'],
                'sms_reminders' => $data['sms_reminders'],
                'whatsapp_reminders' => $data['whatsapp_reminders'],
                'announcements' => $data['announcements'],
            ],
        ]);

        return back()->with('success', 'Notification preferences updated.');
    }
}
