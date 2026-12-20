<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudySchedule extends Model
{

    protected $fillable = ['user_id', 'goal_id', 'title', 'topic', 'schedule_date', 'start_time', 'end_time', 'status'];


    public function goal(): BelongsTo { return $this->belongsTo(Goal::class); }
}
