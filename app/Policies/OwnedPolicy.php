<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/** Semua data pribadi hanya boleh diakses pemiliknya (data isolation). */
class OwnedPolicy
{
    public function view(User $user, Model $model): bool { return $model->user_id === $user->id; }
    public function update(User $user, Model $model): bool { return $model->user_id === $user->id; }
    public function delete(User $user, Model $model): bool { return $model->user_id === $user->id; }
}
