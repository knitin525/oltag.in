<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;

class Setting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'is_secret',
        'group',
    ];

    protected function casts(): array
    {
        return [
            'is_secret' => 'boolean',
        ];
    }

    public static function getValue(string $key, ?string $default = null): ?string
    {
        $setting = static::query()->where('key', $key)->first();
        if (! $setting || $setting->value === null) {
            return $default;
        }

        if ($setting->is_secret) {
            try {
                return Crypt::decryptString($setting->value);
            } catch (\Throwable) {
                return $default;
            }
        }

        return $setting->value;
    }

    public static function setValue(string $key, ?string $value, bool $isSecret = false, string $group = 'general'): self
    {
        $stored = $value;
        if ($isSecret && $value !== null && $value !== '') {
            $stored = Crypt::encryptString($value);
        }

        return static::query()->updateOrCreate(
            ['key' => $key],
            [
                'value' => $stored,
                'is_secret' => $isSecret,
                'group' => $group,
            ]
        );
    }

    public static function publicMap(): array
    {
        return static::query()
            ->where('is_secret', false)
            ->pluck('value', 'key')
            ->toArray();
    }
}
