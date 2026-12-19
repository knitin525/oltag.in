<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\AuditLog;
use App\Models\BlogPost;
use App\Models\Category;
use App\Models\CmsPage;
use App\Models\Coupon;
use App\Models\DigitalAsset;
use App\Models\Entitlement;
use App\Models\Faq;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Setting;
use App\Models\Subscription;
use App\Models\SupportTicket;
use App\Models\TicketMessage;
use App\Models\Tool;
use App\Models\User;
use App\Services\EntitlementService;
use App\Services\Payment\RazorpayGateway;
use App\Services\Providers\ProviderRegistry;
use App\Services\SubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(RazorpayGateway $razorpay): Response
    {
        $capturedRevenue = (int) Order::query()->where('status', 'paid')->sum('total_paise');
        $refundedTotal = (int) Order::query()->where('status', 'refunded')->sum('total_paise');

        return Inertia::render('admin/index', [
            'metrics' => [
                'captured_revenue_paise' => $capturedRevenue,
                'refunded_paise' => $refundedTotal,
                'paid_orders' => Order::query()->where('status', 'paid')->count(),
                'active_subscriptions' => Subscription::query()->where('status', 'active')->where('expires_at', '>', now())->count(),
                'provisioning_issues' => Entitlement::query()->whereIn('provisioning_status', ['failed', 'requires_setup'])->count(),
                'open_tickets' => SupportTicket::query()->whereIn('status', ['open', 'in_progress'])->count(),
                'total_users' => User::query()->count(),
            ],
            'recentOrders' => Order::query()->with(['user:id,name,email', 'items'])->orderByDesc('created_at')->limit(8)->get(),
            'razorpayStatus' => $razorpay->dashboardStatus(),
        ]);
    }

    public function razorpay(Request $request, RazorpayGateway $razorpay): Response
    {
        $fresh = $request->boolean('refresh');
        $localSummary = [
            'captured_revenue_paise' => (int) Order::query()->where('payment_gateway', 'razorpay')->where('status', 'paid')->sum('total_paise'),
            'paid_orders' => Order::query()->where('payment_gateway', 'razorpay')->where('status', 'paid')->count(),
            'pending_orders' => Order::query()->where('payment_gateway', 'razorpay')->where('status', 'pending')->count(),
            'refunded_orders' => Order::query()->where('payment_gateway', 'razorpay')->where('status', 'refunded')->count(),
        ];

        return Inertia::render('admin/razorpay', [
            'razorpayStatus' => $razorpay->dashboardStatus(),
            'paymentsFeed' => $razorpay->fetchRecentPayments(15, $fresh),
            'settlementsFeed' => $razorpay->fetchSettlementSummary($fresh),
            'localSummary' => $localSummary,
            'webhookUrl' => url('/webhooks/razorpay'),
        ]);
    }

    public function refreshRazorpay(Request $request, RazorpayGateway $razorpay): RedirectResponse
    {
        $razorpay->clearDashboardCache();
        $feed = $razorpay->fetchRecentPayments(15, true);
        AuditLog::record($request->user()->id, 'admin.razorpay.refreshed');

        if (! $razorpay->dashboardStatus()['keys_present']) {
            return back()->with('warning', 'Configure Razorpay Key ID and Key Secret in Settings to sync live payments.');
        }

        if (! $feed['connected']) {
            return back()->with('error', $feed['error'] ?: 'Unable to sync data from Razorpay API.');
        }

        return back()->with('success', 'Synced ' . count($feed['items']) . ' recent payment(s) from Razorpay.');
    }

    public function users(): Response
    {
        return Inertia::render('admin/users', [
            'users' => User::query()->orderByDesc('created_at')->paginate(15),
        ]);
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'role' => ['required', 'in:customer,support,admin'],
            'status' => ['required', 'in:active,suspended'],
        ]);

        $user->update($data);
        AuditLog::record($request->user()->id, 'admin.user.updated', $user, $data);

        return back()->with('success', "Updated {$user->email}.");
    }

    public function tools(): Response
    {
        return Inertia::render('admin/tools', [
            'categories' => Category::query()->orderBy('sort_order')->get(),
            'tools' => Tool::query()->with('category:id,name')->orderBy('name')->get(),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:400'],
        ]);

        $cat = Category::query()->create([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']),
            'description' => $data['description'] ?? null,
            'is_active' => true,
        ]);

        AuditLog::record($request->user()->id, 'admin.category.created', $cat);
        return back()->with('success', 'Category created.');
    }

    public function storeTool(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'short_description' => ['required', 'string', 'max:400'],
            'availability_status' => ['required', 'in:available,maintenance,requires_setup,unavailable'],
            'availability_note' => ['nullable', 'string', 'max:255'],
            'provider_key' => ['required', 'string', 'max:64'],
            'access_method' => ['required', 'string', 'max:40'],
            'usage_limit_label' => ['nullable', 'string', 'max:150'],
            'usage_limit_daily' => ['nullable', 'integer', 'min:1'],
            'is_featured' => ['boolean'],
        ]);

        $tool = Tool::query()->create([
            ...$data,
            'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
            'is_active' => true,
        ]);

        AuditLog::record($request->user()->id, 'admin.tool.created', $tool);
        return back()->with('success', "Tool {$tool->name} created.");
    }

    public function updateTool(Request $request, Tool $tool): RedirectResponse
    {
        $data = $request->validate([
            'availability_status' => ['required', 'in:available,maintenance,requires_setup,unavailable'],
            'availability_note' => ['nullable', 'string', 'max:255'],
            'provider_key' => ['required', 'string', 'max:64'],
            'is_active' => ['boolean'],
        ]);

        $tool->update($data);
        AuditLog::record($request->user()->id, 'admin.tool.updated', $tool, $data);

        return back()->with('success', "Updated {$tool->name}.");
    }

    public function destroyTool(Request $request, Tool $tool): RedirectResponse
    {
        $toolName = $tool->name;
        $tool->plans()->detach();

        if ($tool->entitlements()->exists()) {
            $tool->update([
                'is_active' => false,
                'availability_status' => 'unavailable',
            ]);
            AuditLog::record($request->user()->id, 'admin.tool.archived', $tool, ['name' => $toolName]);

            return back()->with('success', "Archived {$toolName} (preserved for existing customer entitlements).");
        }

        AuditLog::record($request->user()->id, 'admin.tool.deleted', $tool, ['name' => $toolName]);
        $tool->delete();

        return back()->with('success', "Removed {$toolName} from catalog.");
    }

    public function plans(): Response
    {
        return Inertia::render('admin/plans', [
            'plans' => Plan::query()->with('tools:id,name')->orderBy('sort_order')->get(),
            'tools' => Tool::query()->orderBy('name')->get(['id', 'name', 'availability_status']),
        ]);
    }

    public function storePlan(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', 'in:individual,bundle'],
            'description' => ['nullable', 'string'],
            'billing_duration_days' => ['required', 'integer', 'min:1', 'max:3650'],
            'price_rupees' => ['required', 'numeric', 'min:1'],
            'tool_ids' => ['required', 'array', 'min:1'],
            'tool_ids.*' => ['exists:tools,id'],
            'refund_rule' => ['nullable', 'string'],
        ]);

        $plan = Plan::query()->create([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
            'type' => $data['type'],
            'description' => $data['description'] ?? '',
            'billing_duration_days' => $data['billing_duration_days'],
            'price_paise' => (int) round($data['price_rupees'] * 100),
            'currency' => 'INR',
            'tax_inclusive' => true,
            'refund_rule' => $data['refund_rule'] ?? 'Refund eligible within 48 hours if provisioning fails.',
            'is_active' => true,
        ]);

        $plan->tools()->sync($data['tool_ids']);
        AuditLog::record($request->user()->id, 'admin.plan.created', $plan);

        return back()->with('success', "Plan {$plan->name} created.");
    }

    public function updatePlan(Request $request, Plan $plan): RedirectResponse
    {
        $data = $request->validate([
            'price_rupees' => ['required', 'numeric', 'min:1'],
            'billing_duration_days' => ['required', 'integer', 'min:1', 'max:3650'],
            'is_active' => ['boolean'],
        ]);

        $plan->update([
            'price_paise' => (int) round($data['price_rupees'] * 100),
            'billing_duration_days' => $data['billing_duration_days'],
            'is_active' => $data['is_active'] ?? $plan->is_active,
        ]);

        AuditLog::record($request->user()->id, 'admin.plan.updated', $plan, $data);
        return back()->with('success', "Updated {$plan->name}.");
    }

    public function assets(): Response
    {
        return Inertia::render('admin/assets', [
            'assets' => DigitalAsset::query()->orderByDesc('created_at')->get(),
        ]);
    }

    public function storeAsset(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
            'license_type' => ['required', 'string', 'max:120'],
            'price_rupees' => ['required', 'numeric', 'min:1'],
        ]);

        $slug = Str::slug($data['title']) . '-' . Str::lower(Str::random(4));
        $fileName = "{$slug}.txt";
        $storagePath = "private/assets/{$fileName}";
        $content = "Oltag Digital Asset: {$data['title']}\nLicense: {$data['license_type']}\n";
        Storage::disk('local')->put($storagePath, $content);

        $asset = DigitalAsset::query()->create([
            'title' => $data['title'],
            'slug' => $slug,
            'category' => $data['category'],
            'description' => $data['description'] ?? '',
            'license_type' => $data['license_type'],
            'preview_image_path' => '/images/bundle-all-in-one.jpg',
            'storage_path' => $storagePath,
            'file_name' => $fileName,
            'file_size_bytes' => strlen($content),
            'price_paise' => (int) round($data['price_rupees'] * 100),
            'currency' => 'INR',
            'is_active' => true,
        ]);

        AuditLog::record($request->user()->id, 'admin.asset.created', $asset);
        return back()->with('success', 'Digital asset created.');
    }

    public function orders(): Response
    {
        return Inertia::render('admin/orders', [
            'orders' => Order::query()->with(['user:id,name,email', 'items'])->orderByDesc('created_at')->paginate(15),
        ]);
    }

    public function refundOrder(Request $request, Order $order, SubscriptionService $subscriptions): RedirectResponse
    {
        $this->authorize('refund', $order);
        $data = $request->validate(['reason' => ['required', 'string', 'max:300']]);

        $subscriptions->refundOrder($order, $data['reason'], $request->user()->id);
        return back()->with('success', "Order {$order->order_number} refunded and tied entitlements revoked.");
    }

    public function subscriptions(): Response
    {
        return Inertia::render('admin/subscriptions', [
            'subscriptions' => Subscription::query()
                ->with(['user:id,name,email', 'plan:id,name'])
                ->orderByDesc('created_at')
                ->paginate(15),
        ]);
    }

    public function coupons(): Response
    {
        return Inertia::render('admin/coupons', [
            'coupons' => Coupon::query()->orderByDesc('created_at')->get(),
        ]);
    }

    public function storeCoupon(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:64', 'unique:coupons,code'],
            'discount_type' => ['required', 'in:percent,fixed_paise'],
            'discount_value' => ['required', 'integer', 'min:1'],
            'min_order_rupees' => ['required', 'numeric', 'min:0'],
        ]);

        $coupon = Coupon::query()->create([
            'code' => strtoupper(trim($data['code'])),
            'discount_type' => $data['discount_type'],
            'discount_value' => $data['discount_value'],
            'min_order_paise' => (int) round($data['min_order_rupees'] * 100),
            'is_active' => true,
        ]);

        AuditLog::record($request->user()->id, 'admin.coupon.created', $coupon);
        return back()->with('success', "Coupon {$coupon->code} created.");
    }

    public function toggleCoupon(Request $request, Coupon $coupon): RedirectResponse
    {
        $coupon->update(['is_active' => ! $coupon->is_active]);
        AuditLog::record($request->user()->id, 'admin.coupon.toggled', $coupon);
        return back()->with('success', 'Coupon status updated.');
    }

    public function providers(ProviderRegistry $registry): Response
    {
        return Inertia::render('admin/providers', [
            'providers' => $registry->listStatuses(),
            'failedEntitlements' => Entitlement::query()
                ->with(['user:id,name,email', 'tool:id,name'])
                ->whereIn('provisioning_status', ['failed', 'requires_setup', 'pending'])
                ->orderByDesc('updated_at')
                ->limit(30)
                ->get(),
        ]);
    }

    public function retryProvisioning(Request $request, Entitlement $entitlement, EntitlementService $service): RedirectResponse
    {
        $service->provisionToolEntitlement($entitlement);
        AuditLog::record($request->user()->id, 'admin.provisioning.retried', $entitlement);
        return back()->with('success', 'Provisioning retry executed.');
    }

    public function tickets(): Response
    {
        return Inertia::render('admin/tickets', [
            'tickets' => SupportTicket::query()
                ->with(['user:id,name,email', 'messages.user:id,name'])
                ->orderByDesc('last_reply_at')
                ->paginate(15),
            'announcements' => Announcement::query()->orderByDesc('created_at')->limit(10)->get(),
        ]);
    }

    public function replyTicket(Request $request, SupportTicket $ticket): RedirectResponse
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'min:2'],
            'status' => ['required', 'in:open,in_progress,waiting_customer,resolved,closed'],
        ]);

        TicketMessage::query()->create([
            'ticket_id' => $ticket->id,
            'user_id' => $request->user()->id,
            'is_staff_reply' => true,
            'body' => $data['body'],
        ]);

        $ticket->update([
            'status' => $data['status'],
            'last_reply_at' => now(),
        ]);

        return back()->with('success', "Replied to {$ticket->ticket_number}.");
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required', 'string'],
            'type' => ['required', 'in:info,warning,maintenance'],
        ]);

        $ann = Announcement::query()->create([
            ...$data,
            'is_published' => true,
            'published_at' => now(),
        ]);

        AuditLog::record($request->user()->id, 'admin.announcement.created', $ann);
        return back()->with('success', 'Announcement published.');
    }

    public function content(): Response
    {
        return Inertia::render('admin/content', [
            'pages' => CmsPage::query()->orderBy('slug')->get(),
            'faqs' => Faq::query()->orderBy('sort_order')->get(),
            'posts' => BlogPost::query()->orderByDesc('published_at')->get(),
        ]);
    }

    public function updatePage(Request $request, CmsPage $page): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required', 'string'],
        ]);

        $page->update($data);
        AuditLog::record($request->user()->id, 'admin.cms.updated', $page);
        return back()->with('success', "Updated page {$page->slug}.");
    }

    public function storeFaq(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category' => ['required', 'string', 'max:80'],
            'question' => ['required', 'string', 'max:255'],
            'answer' => ['required', 'string'],
        ]);

        Faq::query()->create([...$data, 'is_published' => true, 'sort_order' => 10]);
        return back()->with('success', 'FAQ added.');
    }

    public function storePost(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'excerpt' => ['required', 'string'],
            'body' => ['required', 'string'],
        ]);

        BlogPost::query()->create([
            ...$data,
            'slug' => Str::slug($data['title']) . '-' . Str::lower(Str::random(4)),
            'author_name' => $request->user()->name,
            'is_published' => true,
            'published_at' => now(),
        ]);

        return back()->with('success', 'Blog post published.');
    }

    public function settings(): Response
    {
        return Inertia::render('admin/settings', [
            'publicSettings' => Setting::publicMap(),
            'secretStatus' => [
                'razorpay_key_secret_configured' => ! empty(Setting::getValue('razorpay_key_secret')),
                'razorpay_webhook_secret_configured' => ! empty(Setting::getValue('razorpay_webhook_secret')),
                'app_oltag_api_key_configured' => ! empty(Setting::getValue('app_oltag_api_key')),
                'app_oltag_sso_secret_configured' => ! empty(Setting::getValue('app_oltag_sso_secret'))
                    || ! empty(config('services.app_oltagdigital.sso_secret')),
            ],
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'business_name' => ['required', 'string', 'max:120'],
            'support_email' => ['required', 'email', 'max:160'],
            'support_phone' => ['required', 'string', 'max:32'],
            'razorpay_enabled' => ['required', 'in:0,1'],
            'razorpay_key_id' => ['nullable', 'string', 'max:120'],
            'razorpay_key_secret' => ['nullable', 'string', 'max:200'],
            'razorpay_webhook_secret' => ['nullable', 'string', 'max:200'],
            'app_oltag_url' => ['nullable', 'url', 'max:200'],
            'app_oltag_api_key' => ['nullable', 'string', 'max:200'],
            'app_oltag_sso_secret' => ['nullable', 'string', 'max:200'],
            'app_oltag_default_product_id' => ['nullable', 'integer', 'min:1'],
            'app_oltag_redirect_on_login' => ['nullable', 'in:0,1'],
        ]);

        Setting::setValue('business_name', $data['business_name'], false, 'brand');
        Setting::setValue('support_email', $data['support_email'], false, 'contact');
        Setting::setValue('support_phone', $data['support_phone'], false, 'contact');
        Setting::setValue('razorpay_enabled', $data['razorpay_enabled'], false, 'payments');

        if (! empty($data['razorpay_key_id'])) {
            Setting::setValue('razorpay_key_id', $data['razorpay_key_id'], false, 'payments');
        }
        if (! empty($data['razorpay_key_secret'])) {
            Setting::setValue('razorpay_key_secret', $data['razorpay_key_secret'], true, 'secrets');
        }
        if (! empty($data['razorpay_webhook_secret'])) {
            Setting::setValue('razorpay_webhook_secret', $data['razorpay_webhook_secret'], true, 'secrets');
        }
        if (! empty($data['app_oltag_url'])) {
            $normalizedUrl = rtrim(trim($data['app_oltag_url']), '/');
            if (str_ends_with(strtolower($normalizedUrl), '/member')) {
                $normalizedUrl = substr($normalizedUrl, 0, -strlen('/member'));
            }
            Setting::setValue('app_oltag_url', rtrim($normalizedUrl, '/'), false, 'portal');
        }
        if (! empty($data['app_oltag_default_product_id'])) {
            Setting::setValue('app_oltag_default_product_id', (string) $data['app_oltag_default_product_id'], false, 'portal');
        }
        if (isset($data['app_oltag_redirect_on_login'])) {
            Setting::setValue('app_oltag_redirect_on_login', $data['app_oltag_redirect_on_login'], false, 'portal');
        }
        if (! empty($data['app_oltag_api_key'])) {
            Setting::setValue('app_oltag_api_key', $data['app_oltag_api_key'], true, 'secrets');
        }
        if (! empty($data['app_oltag_sso_secret'])) {
            Setting::setValue('app_oltag_sso_secret', $data['app_oltag_sso_secret'], true, 'secrets');
        }

        AuditLog::record($request->user()->id, 'admin.settings.updated');
        return back()->with('success', 'Settings saved. Encrypted secrets are stored server-side only.');
    }

    public function auditLogs(): Response
    {
        return Inertia::render('admin/audit-logs', [
            'logs' => AuditLog::query()->with('actor:id,name,email')->orderByDesc('created_at')->paginate(25),
        ]);
    }
}
