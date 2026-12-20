<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
class Habit extends Model
{
    use SoftDeletes;

    protected $fillable = ['user_id', 'name', 'description', 'category', 'frequency', 'weekly_target', 'days', 'target_value', 'target_unit', 'reminder_time', 'start_date'];

    protected function casts(): array
    {
        return ['days' => 'array', 'target_value' => 'integer', 'weekly_target' => 'integer'];
    }


    public function logs(): HasMany { return $this->hasMany(HabitLog::class); }
}
