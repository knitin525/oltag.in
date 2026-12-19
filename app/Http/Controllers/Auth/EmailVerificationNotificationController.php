<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EmailVerificationNotificationController extends Controller
{
    /**
     * Send a new email verification notification.
     */
    public function store(Request $request): RedirectResponse
    {
        if ($request->user()->hasVerifiedEmail()) {
            $intended = $request->user()->safeIntendedUrl(
                $request->session()->pull('url.intended'),
                $request->getHost()
            );

            return redirect()->to($intended ?: route('dashboard', absolute: false));
        }

        try {
            $request->user()->sendEmailVerificationNotification();
        } catch (\Throwable $e) {
            return back()->with('error', 'Verification email could not be sent right now. You can continue using your account.');
        }

        return back()->with('status', 'verification-link-sent');
    }
}
