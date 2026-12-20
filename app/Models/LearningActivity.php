<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
class LearningActivity extends Model
{
    use SoftDeletes;

    protected $fillable = ['user_id', 'category_id', 'goal_id', 'title', 'description', 'topic', 'duration_minutes', 'activity_date', 'status', 'completed_at'];

    protected function casts(): array
    {
        return ['completed_at' => 'datetime', 'duration_minutes' => 'integer'];
    }


    public function category(): BelongsTo { return $this->belongsTo(LearningCategory::class, 'category_id'); }
    public function goal(): BelongsTo { return $this->belongsTo(Goal::class); }
}
