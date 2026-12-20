<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GoalMilestone extends Model
{

    protected $fillable = ['goal_id', 'title', 'is_done', 'done_at'];

    protected function casts(): array
    {
        return ['is_done' => 'boolean', 'done_at' => 'datetime'];
    }


    public function goal(): BelongsTo { return $this->belongsTo(Goal::class); }
}
