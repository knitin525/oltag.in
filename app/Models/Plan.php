<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'type',
        'description',
        'billing_duration_days',
        'price_paise',
        'currency',
        'tax_inclusive',
        'auto_renew_supported',
        'refund_rule',
        'is_featured',
        'is_active',
        'archived_at',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'tax_inclusive' => 'boolean',
            'auto_renew_supported' => 'boolean',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'archived_at' => 'datetime',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_active', true)->whereNull('archived_at');
    }

    public function tools(): BelongsToMany
    {
        return $this->belongsToMany(Tool::class, 'plan_tool')
            ->withPivot(['usage_allowance_label', 'daily_limit'])
            ->withTimestamps();
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function isFulfillmentReady(): bool
    {
        $tools = $this->relationLoaded('tools') ? $this->tools : $this->tools()->get();
        if ($tools->isEmpty()) {
            return false;
        }
        return $tools->every(fn (Tool $tool) => $tool->isPurchasable());
    }
}
