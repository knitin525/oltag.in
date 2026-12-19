<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    public const ROLE_CUSTOMER = 'customer';
    public const ROLE_SUPPORT = 'support';
    public const ROLE_ADMIN = 'admin';

    public const STATUS_ACTIVE = 'active';
    public const STATUS_SUSPENDED = 'suspended';

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'status',
        'phone',
        'two_factor_secret',
        'two_factor_confirmed_at',
        'two_factor_recovery_codes',
        'notification_preferences',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
            'notification_preferences' => 'array',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isSupport(): bool
    {
        return $this->role === self::ROLE_SUPPORT;
    }

    public function isStaff(): bool
    {
        return in_array($this->role, [self::ROLE_ADMIN, self::ROLE_SUPPORT], true);
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function hasTwoFactorEnabled(): bool
    {
        return $this->two_factor_secret !== null && $this->two_factor_confirmed_at !== null;
    }

    /**
     * Validate a session url.intended target against this user's role so logins
     * never redirect customers or support staff into a 403 Forbidden page.
     */
    public function safeIntendedUrl(?string $url, ?string $currentHost = null, bool $ignoreDefaultDashboard = false): ?string
    {
        if (! is_string($url) || trim($url) === '') {
            return null;
        }

        $url = trim($url);
        $host = parse_url($url, PHP_URL_HOST);
        if (is_string($host) && $currentHost !== null && strcasecmp($host, $currentHost) !== 0) {
            return null;
        }

        $path = '/' . ltrim((string) parse_url($url, PHP_URL_PATH), '/');
        $normalized = rtrim($path, '/') ?: '/';

        $authPaths = ['/login', '/register', '/logout', '/two-factor-challenge', '/verify-email', '/confirm-password'];
        if (in_array($normalized, $authPaths, true)) {
            return null;
        }

        if ($ignoreDefaultDashboard && $normalized === '/dashboard') {
            return null;
        }

        if ($normalized === '/admin' || str_starts_with($normalized, '/admin/')) {
            if (! $this->isStaff()) {
                return null;
            }

            if ($this->isSupport()) {
                $adminOnlyPrefixes = [
                    '/admin/users',
                    '/admin/tools',
                    '/admin/categories',
                    '/admin/plans',
                    '/admin/assets',
                    '/admin/razorpay',
                    '/admin/coupons',
                    '/admin/content',
                    '/admin/cms',
                    '/admin/faqs',
                    '/admin/posts',
                    '/admin/settings',
                    '/admin/audit-logs',
                ];

                foreach ($adminOnlyPrefixes as $prefix) {
                    if ($normalized === $prefix || str_starts_with($normalized, $prefix . '/')) {
                        return null;
                    }
                }
            }
        }

        return $url;
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function entitlements(): HasMany
    {
        return $this->hasMany(Entitlement::class);
    }

    public function supportTickets(): HasMany
    {
        return $this->hasMany(SupportTicket::class);
    }

    public function accessEvents(): HasMany
    {
        return $this->hasMany(AccessEvent::class);
    }
}
