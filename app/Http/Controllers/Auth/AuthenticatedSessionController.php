<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\Portal\AppOltagPortalService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class AuthenticatedSessionController extends Controller
{
    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request, AppOltagPortalService $portal): SymfonyResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = $request->user();
        if ($user && ! $user->isActive()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'email' => 'Your account has been suspended. Please contact support.',
            ]);
        }

        if ($user && ! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        if ($user && $user->isStaff()) {
            return redirect()->intended(route('admin.index', absolute: false));
        }

        $intended = $request->session()->pull('url.intended');
        if ($intended && ! $this->isDefaultDashboardUrl($intended)) {
            return redirect()->to($intended);
        }

        if ($user && $portal->redirectOnLogin()) {
            return Inertia::location($portal->loginDestinationUrl($user));
        }

        return redirect()->to(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function isDefaultDashboardUrl(string $url): bool
    {
        $path = '/' . ltrim((string) parse_url($url, PHP_URL_PATH), '/');

        return $path === '/dashboard' || $path === '/dashboard/';
    }
}
