<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Auth\Events\Verified;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\RedirectResponse;

class VerifyEmailController extends Controller
{
    /**
     * Mark the authenticated user's email address as verified.
     */
    public function __invoke(EmailVerificationRequest $request): RedirectResponse
    {
        if ($request->user()->hasVerifiedEmail()) {
            $target = $request->user()->safeIntendedUrl(
                $request->session()->pull('url.intended'),
                $request->getHost()
            ) ?: route('dashboard', absolute: false);

            return redirect()->to($target.(str_contains($target, '?') ? '&' : '?').'verified=1');
        }

        if ($request->user()->markEmailAsVerified()) {
            /** @var \Illuminate\Contracts\Auth\MustVerifyEmail $user */
            $user = $request->user();

            event(new Verified($user));
        }

        $target = $request->user()->safeIntendedUrl(
            $request->session()->pull('url.intended'),
            $request->getHost()
        ) ?: route('dashboard', absolute: false);

        return redirect()->to($target.(str_contains($target, '?') ? '&' : '?').'verified=1');
    }
}
