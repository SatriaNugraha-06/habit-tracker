<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Membuat akun pertama dari SETUP_* di .env (tidak ada kredensial bawaan di kode). */
    public function run(): void
    {
        $email = env('SETUP_EMAIL');
        $password = env('SETUP_PASSWORD');

        if (! $email || ! $password || strlen($password) < 8) {
            $this->command?->error('Isi SETUP_EMAIL dan SETUP_PASSWORD (min. 8 karakter) di .env lalu jalankan ulang `php artisan db:seed`.');

            return;
        }

        $user = User::firstOrCreate(['email' => $email], [
            'name' => env('SETUP_NAME') ?: 'Pengguna',
            'password' => $password,
            'timezone' => env('SETUP_TIMEZONE') ?: 'Asia/Jakarta',
        ]);

        $this->command?->info($user->wasRecentlyCreated ? "Akun dibuat: {$email}" : "Akun sudah ada: {$email}");
    }
}
