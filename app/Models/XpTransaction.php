<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class XpTransaction extends Model
{

    protected $fillable = ['user_id', 'amount', 'reason', 'source_type', 'source_id', 'description', 'level_before', 'level_after', 'occurred_at'];

    protected function casts(): array
    {
        return ['occurred_at' => 'datetime'];
    }


}
