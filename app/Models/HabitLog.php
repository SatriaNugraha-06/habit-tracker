<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HabitLog extends Model
{

    protected $fillable = ['habit_id', 'user_id', 'log_date', 'value'];


    public function habit(): BelongsTo { return $this->belongsTo(Habit::class); }
}
