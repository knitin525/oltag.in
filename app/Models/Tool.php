<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tool extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'short_description',
        'intended_use',
        'capabilities',
        'limitations',
        'image_path',
        'access_method',
        'provider_key',
        'availability_status',
        'availability_note',
        'usage_limit_label',
        'usage_limit_daily',
        'is_featured',
        'is_active',
        'archived_at',
    ];

    protected function casts(): array
    {
        return [
            'capabilities' => 'array',
            'limitations' => 'array',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'archived_at' => 'datetime',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_active', true)->whereNull('archived_at');
    }

    public function isPurchasable(): bool
    {
        return $this->is_active
            && $this->archived_at === null
            && $this->availability_status === 'available'
            && $this->provider_key !== 'unconfigured'
            && $this->access_method !== 'requires_setup';
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function plans(): BelongsToMany
    {
        return $this->belongsToMany(Plan::class, 'plan_tool')
            ->withPivot(['usage_allowance_label', 'daily_limit'])
            ->withTimestamps();
    }

    public function entitlements(): HasMany
    {
        return $this->hasMany(Entitlement::class);
    }
}
