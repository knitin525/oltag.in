<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Subscription extends Model
{
    protected $fillable = [
        'user_id',
        'plan_id',
        'order_id',
        'status',
        'starts_at',
        'expires_at',
        'cancelled_at',
        'cancel_at_period_end',
        'auto_renew',
        'expiry_reminded_at',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'cancel_at_period_end' => 'boolean',
            'auto_renew' => 'boolean',
            'expiry_reminded_at' => 'datetime',
        ];
    }

    public function isCurrentlyValid(): bool
    {
        return in_array($this->status, ['active', 'cancelled'], true)
            && $this->expires_at->isFuture()
            && $this->status !== 'refunded'
            && $this->status !== 'expired';
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function entitlements(): HasMany
    {
        return $this->hasMany(Entitlement::class);
    }
}
