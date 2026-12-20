<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserNotification extends Model
{
    protected $table = 'notifications';


    protected $fillable = ['user_id', 'type', 'title', 'body', 'link', 'dedupe_key', 'remind_at', 'read_at', 'snoozed_until'];

    protected function casts(): array
    {
        return ['remind_at' => 'datetime', 'read_at' => 'datetime', 'snoozed_until' => 'datetime'];
    }



}
