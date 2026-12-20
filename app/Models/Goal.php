<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
class Goal extends Model
{
    use SoftDeletes;

    protected $fillable = ['user_id', 'type', 'name', 'description', 'category', 'target_value', 'current_value', 'unit', 'auto_source', 'start_date', 'deadline', 'status', 'completed_at'];

    protected function casts(): array
    {
        return ['completed_at' => 'datetime', 'target_value' => 'integer', 'current_value' => 'integer'];
    }


    public function milestones(): HasMany { return $this->hasMany(GoalMilestone::class)->orderBy('id'); }
    public function logs(): HasMany { return $this->hasMany(GoalLog::class); }
    public function activities(): HasMany { return $this->hasMany(LearningActivity::class); }
}
