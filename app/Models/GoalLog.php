<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GoalLog extends Model
{

    protected $fillable = ['goal_id', 'user_id', 'delta', 'value_after', 'source_type', 'note'];


    public function goal(): BelongsTo { return $this->belongsTo(Goal::class); }
}
