<?php

namespace App\Http\Controllers;

use App\Services\Portal\AppOltagPortalService;
use App\Services\TotpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class TwoFactorController extends Controller
{
    public function __construct(
        private readonly TotpService $totp,
        private readonly AppOltagPortalService $portal
    ) {
    }

    public function challenge(): Response
    {
        return Inertia::render('auth/two-factor-challenge');
    }

    public function verifyChallenge(Request $request): SymfonyResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string'],
        ]);

        $user = $request->user();
        if (! $user || ! $user->two_factor_secret) {
            return redirect()->route('login');
        }

        if (! $this->totp->verifyCode($user->two_factor_secret, $data['code'])) {
            return back()->withErrors(['code' => 'Invalid authentication code.']);
        }

        $request->session()->put('two_factor_passed', true);

        $intendedRaw = $request->session()->pull('url.intended');

        if ($user->isStaff()) {
            $safeIntended = $user->safeIntendedUrl($intendedRaw, $request->getHost());

            return redirect()->to($safeIntended ?: '/admin');
        }

        $safeIntended = $user->safeIntendedUrl($intendedRaw, $request->getHost(), true);
        if ($safeIntended) {
            return redirect()->to($safeIntended);
        }

        if ($this->portal->redirectOnLogin()) {
            return Inertia::location($this->portal->loginDestinationUrl($user));
        }

        return redirect()->to('/dashboard');
    }

    public function setup(Request $request): RedirectResponse
    {
        $user = $request->user();
        $secret = $this->totp->generateSecret();
        $user->update([
            'two_factor_secret' => $secret,
            'two_factor_confirmed_at' => null,
        ]);

        return back()->with('success', '2FA secret generated. Enter the 6-digit code from your authenticator app to confirm.');
    }

    public function confirm(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string'],
        ]);

        $user = $request->user();
        if (! $user->two_factor_secret || ! $this->totp->verifyCode($user->two_factor_secret, $data['code'])) {
            return back()->withErrors(['code' => 'Invalid 6-digit TOTP code.']);
        }

        $user->update(['two_factor_confirmed_at' => now()]);
        $request->session()->put('two_factor_passed', true);

        return back()->with('success', 'Two-factor authentication is now enabled.');
    }

    public function disable(Request $request): RedirectResponse
    {
        $request->user()->update([
            'two_factor_secret' => null,
            'two_factor_confirmed_at' => null,
            'two_factor_recovery_codes' => null,
        ]);
        $request->session()->forget('two_factor_passed');

        return back()->with('success', 'Two-factor authentication disabled.');
    }
}
