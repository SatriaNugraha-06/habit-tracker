<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FocusSession extends Model
{

    protected $fillable = ['user_id', 'activity_id', 'category_id', 'title', 'planned_seconds', 'break_seconds', 'status', 'started_at', 'last_resumed_at', 'accumulated_seconds', 'ended_at', 'actual_seconds', 'session_date', 'notes', 'xp_earned'];

    protected function casts(): array
    {
        return ['started_at' => 'datetime', 'last_resumed_at' => 'datetime', 'ended_at' => 'datetime'];
    }


    public function activity(): BelongsTo { return $this->belongsTo(LearningActivity::class, 'activity_id'); }
}
