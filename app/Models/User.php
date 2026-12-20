<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    use HasFactory;

    public const DEFAULT_CATEGORIES = [
        'Programming', 'Language Learning', 'Reading',
        'Educational Videos', 'Practice & Exercises', 'New Skills',
    ];

    protected $fillable = ['name', 'email', 'password', 'timezone'];

    protected $hidden = ['password', 'remember_token'];

    private ?UserSetting $prefsCache = null;

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }

    protected static function booted(): void
    {
        static::created(function (User $user) {
            $user->settings()->create([]);
            foreach (self::DEFAULT_CATEGORIES as $name) {
                $user->categories()->create(['name' => $name]);
            }
        });
    }

    /** Pengaturan pengguna (dibuat otomatis jika belum ada). */
    public function prefs(): UserSetting
    {
        return $this->prefsCache ??= ($this->settings()->first() ?? $this->settings()->create([])->refresh());
    }

    public function forgetPrefsCache(): void
    {
        $this->prefsCache = null;
    }

    public function tz(): string
    {
        return $this->timezone ?: 'UTC';
    }

    public function now(): CarbonImmutable
    {
        return CarbonImmutable::now($this->tz());
    }

    /** Hari ini menurut zona waktu pengguna (batas pergantian hari = 00:00 lokal). */
    public function today(): CarbonImmutable
    {
        return $this->now()->startOfDay();
    }

    public function settings(): HasOne { return $this->hasOne(UserSetting::class); }
    public function categories(): HasMany { return $this->hasMany(LearningCategory::class); }
    public function activities(): HasMany { return $this->hasMany(LearningActivity::class); }
    public function habits(): HasMany { return $this->hasMany(Habit::class); }
    public function goals(): HasMany { return $this->hasMany(Goal::class); }
    public function schedules(): HasMany { return $this->hasMany(StudySchedule::class); }
    public function focusSessions(): HasMany { return $this->hasMany(FocusSession::class); }
    public function notes(): HasMany { return $this->hasMany(LearningNote::class); }
    public function xpTransactions(): HasMany { return $this->hasMany(XpTransaction::class); }
    public function appNotifications(): HasMany { return $this->hasMany(UserNotification::class); }
}
