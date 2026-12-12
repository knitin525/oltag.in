<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\BlogPost;
use App\Models\Category;
use App\Models\CmsPage;
use App\Models\DigitalAsset;
use App\Models\Faq;
use App\Models\Plan;
use App\Models\SupportTicket;
use App\Models\TicketMessage;
use App\Models\Tool;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(): Response
    {
        return Inertia::render('public/home', [
            'categories' => Category::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'featuredTools' => Tool::published()
                ->with('category:id,name,slug')
                ->where('is_featured', true)
                ->limit(6)
                ->get(),
            'allTools' => Tool::published()
                ->with('category:id,name,slug')
                ->orderBy('name')
                ->limit(12)
                ->get(['id', 'category_id', 'name', 'slug', 'short_description', 'image_path', 'access_method', 'availability_status', 'usage_limit_label']),
            'assets' => DigitalAsset::published()->orderBy('price_paise')->get(),
            'plans' => Plan::published()
                ->with('tools:id,name,slug,availability_status,provider_key,access_method')
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Plan $p) => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'slug' => $p->slug,
                    'type' => $p->type,
                    'description' => $p->description,
                    'billing_duration_days' => $p->billing_duration_days,
                    'price_paise' => $p->price_paise,
                    'currency' => $p->currency,
                    'is_featured' => $p->is_featured,
                    'fulfillment_ready' => $p->isFulfillmentReady(),
                    'tools' => $p->tools->map(fn ($t) => [
                        'id' => $t->id,
                        'name' => $t->name,
                        'slug' => $t->slug,
                        'usage_allowance_label' => $t->pivot->usage_allowance_label,
                    ]),
                ]),
            'faqs' => Faq::query()->where('is_published', true)->orderBy('sort_order')->limit(4)->get(),
        ]);
    }

    public function tools(Request $request): Response
    {
        $query = Tool::published()->with('category:id,name,slug');

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        if ($categorySlug = $request->query('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        $sort = $request->query('sort', 'featured');
        match ($sort) {
            'name_asc' => $query->orderBy('name'),
            'newest' => $query->orderByDesc('created_at'),
            default => $query->orderByDesc('is_featured')->orderBy('name'),
        };

        return Inertia::render('public/tools/index', [
            'tools' => $query->paginate(9)->withQueryString(),
            'categories' => Category::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'filters' => [
                'q' => $request->query('q', ''),
                'category' => $request->query('category', ''),
                'sort' => $sort,
            ],
        ]);
    }

    public function toolShow(string $slug): Response
    {
        $tool = Tool::published()
            ->with(['category:id,name,slug', 'plans' => fn ($q) => $q->published()->orderBy('price_paise')])
            ->where('slug', $slug)
            ->firstOrFail();

        return Inertia::render('public/tools/show', [
            'tool' => [
                ...$tool->toArray(),
                'purchasable' => $tool->isPurchasable(),
            ],
        ]);
    }

    public function pricing(): Response
    {
        $plans = Plan::published()
            ->with('tools:id,name,slug,availability_status,provider_key,access_method')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Plan $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'type' => $p->type,
                'description' => $p->description,
                'billing_duration_days' => $p->billing_duration_days,
                'price_paise' => $p->price_paise,
                'currency' => $p->currency,
                'tax_inclusive' => $p->tax_inclusive,
                'auto_renew_supported' => $p->auto_renew_supported,
                'refund_rule' => $p->refund_rule,
                'is_featured' => $p->is_featured,
                'fulfillment_ready' => $p->isFulfillmentReady(),
                'tools' => $p->tools->map(fn ($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'slug' => $t->slug,
                    'usage_allowance_label' => $t->pivot->usage_allowance_label,
                ]),
            ]);

        return Inertia::render('public/pricing', [
            'plans' => $plans,
        ]);
    }

    public function assets(Request $request): Response
    {
        $query = DigitalAsset::published();
        if ($cat = $request->query('category')) {
            $query->where('category', $cat);
        }

        return Inertia::render('public/assets/index', [
            'assets' => $query->orderBy('price_paise')->paginate(9)->withQueryString(),
            'categories' => DigitalAsset::published()->distinct()->pluck('category'),
            'selectedCategory' => $request->query('category', ''),
        ]);
    }

    public function assetShow(string $slug): Response
    {
        $asset = DigitalAsset::published()->where('slug', $slug)->firstOrFail();

        return Inertia::render('public/assets/show', [
            'asset' => $asset,
        ]);
    }

    public function freeTools(): Response
    {
        return Inertia::render('public/free-tools');
    }

    public function cmsPage(string $slug): Response
    {
        $page = CmsPage::query()->where('slug', $slug)->where('is_published', true)->firstOrFail();

        return Inertia::render('public/cms-page', [
            'page' => $page,
        ]);
    }

    public function faq(): Response
    {
        return Inertia::render('public/faq', [
            'faqs' => Faq::query()->where('is_published', true)->orderBy('sort_order')->get(),
        ]);
    }

    public function status(): Response
    {
        return Inertia::render('public/status', [
            'tools' => Tool::published()
                ->with('category:id,name')
                ->orderBy('name')
                ->get(['id', 'category_id', 'name', 'slug', 'availability_status', 'availability_note', 'updated_at']),
            'announcements' => Announcement::query()
                ->where('is_published', true)
                ->orderByDesc('published_at')
                ->limit(5)
                ->get(),
        ]);
    }

    public function blog(): Response
    {
        return Inertia::render('public/blog/index', [
            'posts' => BlogPost::query()
                ->where('is_published', true)
                ->orderByDesc('published_at')
                ->paginate(9),
        ]);
    }

    public function blogShow(string $slug): Response
    {
        $post = BlogPost::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return Inertia::render('public/blog/show', [
            'post' => $post,
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('public/contact');
    }

    public function contactSubmit(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'subject' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'in:general,billing,technical,refund'],
            'message' => ['required', 'string', 'min:10', 'max:4000'],
        ]);

        $user = $request->user();
        if (! $user) {
            return redirect()->route('login')->with('warning', 'Please sign in to submit a tracked support ticket, or email Olltagdigital@gmail.com.');
        }

        $ticket = SupportTicket::query()->create([
            'ticket_number' => 'OLT-' . Str::upper(Str::random(6)),
            'user_id' => $user->id,
            'subject' => $data['subject'],
            'category' => $data['category'],
            'status' => 'open',
            'priority' => 'normal',
            'last_reply_at' => now(),
        ]);

        TicketMessage::query()->create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'is_staff_reply' => false,
            'body' => $data['message'],
        ]);

        return redirect()->route('dashboard.tickets.show', $ticket)->with('success', "Support ticket {$ticket->ticket_number} created.");
    }
}
