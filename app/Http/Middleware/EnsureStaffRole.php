<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaffRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        if (! $user || ! $user->isActive()) {
            abort(403, 'Access denied.');
        }

        $allowed = empty($roles) ? ['admin', 'support'] : $roles;
        if (! in_array($user->role, $allowed, true)) {
            abort(403, 'Insufficient permissions.');
        }

        return $next($request);
    }
}
