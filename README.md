# Personal Learning & Habit Tracker

Aplikasi pribadi (satu pengguna) untuk belajar konsisten: learning tracker, habit fleksibel, goal terukur, study planner,
focus timer berbasis server, catatan, kalender, analytics, notifikasi internal, serta XP / level / streak.
Stack: Laravel + Inertia.js + React 19 + Vite + Tailwind v4 + Radix/shadcn-style UI + Motion, MySQL 8, deploy Railway.

## Menjalankan lokal
Prasyarat: PHP >= 8.2 (PRD menargetkan 8.5+), Composer, Node 20+, MySQL 8.

```bash
cp .env.example .env            # isi DB_*, dan SETUP_NAME / SETUP_EMAIL / SETUP_PASSWORD
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed             # membuat akun pertama dari SETUP_* (tidak ada registrasi publik)
npm install
npm run dev                     # terminal 1
php artisan serve               # terminal 2 -> http://localhost:8000
```

## Test & kualitas
```bash
php artisan test                # PHPUnit (SQLite in-memory): auth, isolasi data, XP idempoten, timer, habit, planner, analytics
npm test                        # Vitest: logika timer sisi klien
npm run typecheck && npm run build
```

## Deploy ke Railway
1. Buat service dari repo + plugin MySQL. Set variabel: `APP_KEY` (`php artisan key:generate --show`), `APP_ENV=production`, `APP_DEBUG=false`,
   `APP_URL`, `DB_*` (dari plugin MySQL), `SESSION_SECURE_COOKIE=true`, `SETUP_*` (untuk seeding pertama).
2. Build: `composer install --no-dev --optimize-autoloader && npm ci && npm run build`
3. Start: `php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=$PORT`
4. Sekali saja: jalankan `php artisan db:seed` lewat Railway shell, lalu kosongkan `SETUP_PASSWORD`.

## Aturan domain penting
- **XP**: 2 XP per menit penuh sesi fokus tervalidasi + 20 XP saat aktivitas diselesaikan (dapat diubah di Settings). Idempoten lewat unique key `(user, source_type, source_id, reason)`.
- **Level**: XP kumulatif untuk level L = 50 x L x (L-1) (L2=100, L3=300, L4=600, ...).
- **Streak belajar**: hari berurutan (zona waktu pengguna) dengan aktivitas selesai / berdurasi > 0. Hari ini yang masih kosong tidak memutus streak. Streak habit mengikuti jadwal habit.
- **Timer**: durasi = waktu server (accumulated + sekarang - last_resumed_at), dibatasi durasi rencana, minimal 1 menit untuk diselesaikan. Batal = tanpa XP.
- **Goal**: progres dihitung dari data (aktivitas selesai / total menit / log manual), bukan dari angka frontend.
- **Waktu**: timestamp disimpan UTC, "hari" mengikuti zona waktu pengguna (default Asia/Jakarta).

## Batasan yang diketahui
- Notifikasi bersifat internal (di dalam aplikasi), disinkronkan saat aplikasi dibuka; belum ada push/email/browser notification.
- Menghapus lalu membuat ulang aktivitas dapat mengulang bonus aktivitas (tidak ada anti-farming).
- Istirahat setelah sesi fokus dihitung di klien (tidak disimpan).
- Select memakai elemen native (bukan Radix Select) demi aksesibilitas mobile.
