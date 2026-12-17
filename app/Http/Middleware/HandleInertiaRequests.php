<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $siteSettings = [];
        try {
            if (Schema::hasTable('settings')) {
                $siteSettings = Setting::publicMap();
            }
        } catch (\Throwable) {
            $siteSettings = [];
        }

        return [
            ...parent::share($request),
            'name' => config('app.name', 'Oltag Digital'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $user->status,
                    'phone' => $user->phone,
                    'email_verified_at' => $user->email_verified_at,
                    'two_factor_enabled' => $user->hasTwoFactorEnabled(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'launch_url' => fn () => $request->session()->get('launch_url'),
            ],
            'siteSettings' => $siteSettings,
            'ziggy' => fn () => [
                ...(new Ziggy())->toArray(),
                'location' => $request->url(),
            ],
        ];
    }
}
