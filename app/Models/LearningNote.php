<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
class LearningNote extends Model
{
    use SoftDeletes;

    protected $fillable = ['user_id', 'focus_session_id', 'type', 'title', 'body', 'category', 'note_date'];


    public function session(): BelongsTo { return $this->belongsTo(FocusSession::class, 'focus_session_id'); }
}
