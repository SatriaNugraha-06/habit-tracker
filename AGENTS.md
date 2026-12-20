# AGENTS.md — Buat website Personal Learning & Habit Tracker, sebuah aplik

> Project Idea: Buat website Personal Learning & Habit Tracker, sebuah aplikasi personal berbasis web responsif menggunakan react, tailwind, shadcn/ui dengan framework laravel + mysql untuk membantu pengguna konsisten belajar, membangun kebiasaan positif, mengelola target dan jadwal, mencatat aktivitas belajar, memantau perkembangan diri melalui dashboard analytics, serta meningkatkan motivasi dengan sistem gamification berupa XP, level, dan streak, dengan desain modern, interaktif, dan mendukung Light Mode serta Dark Mode.
> Tech Stack: React 19 + Vite + Tailwind CSS + shadcn/ui, Laravel 11 (REST API), MySQL 8, Railway
> Note: `CLAUDE.md` imports this file (`@AGENTS.md`) as the single source of truth.

## 1. Build, Test & Run Commands
- **Frontend / Node Install**: `npm install` (atau `pnpm install` jika memakai `pnpm-lock.yaml`).
- **Dev Server**: `npm run dev`
- **Build & Typecheck**: `npx tsc --noEmit && npm run build`
- **Test & Lint**: `npm test && npm run lint`
- **Laravel Install & Migrate**: `composer install && php artisan migrate`
- **Laravel Run & Test**: `php artisan serve` dan `php artisan test`

## 2. Code Conventions & Architecture
- Pisahkan tanggung jawab antar layer (handler/route, business logic/service, dan data access/repository) agar mudah diuji.
- Validasi semua input pengguna di API boundary (server-side) dan kembalikan pesan error yang jelas tanpa membocorkan stack trace internal.
- Gunakan penamaan file, tipe, dan variabel yang konsisten dengan struktur folder yang sudah ada di repository.
- Tulis kode ringkas, modular, dan hindari duplikasi logika (ekstrak helper jika pola berulang).

## 3. Aturan "Jangan Lakukan X" (Guardrails)
- **Jangan kerjakan fitur di luar scope**: Selalu cek bagian *Batasan Scope* dan *Non-Goals* di `docs/PRD.md` sebelum menambah modul baru.
- **Jangan ubah tech stack atau arsitektur** yang sudah dikunci di `docs/architecture.md` tanpa persetujuan eksplisit.
- **Jangan hardcode secret, API key, atau credential** di source code; selalu gunakan environment variable.
- **Jangan berhenti menunggu persetujuan per fitur**: kerjakan semua fitur di `docs/PRD.md` berurutan sampai aplikasi jalan. Tanya user hanya kalau ada keputusan yang tidak tertulis di dokumen.
- **Jangan lanjut ke fitur berikutnya sebelum build/test lulus** untuk fitur yang baru selesai.
- **Jangan lewati validasi atau hapus test** hanya agar build terlihat hijau.
- **Jangan baca semua dokumen sekaligus**: Muat file di `docs/` dan `SKILL.md` secara *on-demand* hanya saat dibutuhkan task aktif.

## 4. Project Knowledge Index (LOAD ON-DEMAND)
Do NOT read all files at once. Read specific documents only when needed for the active task:
- **Product Requirements, Scope & Non-Goals**: Read `docs/PRD.md` when planning features, checking user flows, or verifying what is in-scope vs non-goals.
- **User Flow**: Read `docs/feature-map.md` when building screens, navigation, and user-facing logic.
- **Architecture Guidelines**: Read `docs/architecture.md` before writing code to follow stack decisions and specifications.
- **Design System**: Read `docs/design.md` before building or styling any UI: colors, fonts, spacing, and component rules come only from its tokens.

## 5. Active Agent Skills
Skills provide specialized procedures. Load the corresponding `SKILL.md` only when working on a matching task:
- **Frontend Tailwind v4** (`frontend-tailwind`): Modern UI layout, theme switching, and responsive styling guidelines with Tailwind CSS v4.
  Reference: `.claude/skills/frontend-tailwind/SKILL.md`
- **Skill Responsive Desain** (`responsive-design`): Tampilan otomatis rapi di HP, tablet, dan laptop tanpa overflow atau tombol kekecilan.
  Reference: `.claude/skills/responsive-design/SKILL.md`
- **Clean Code Skill** (`clean-code`): Kode terstruktur rapi agar AI tidak bingung dan tidak merusak fitur lama saat fitur bertambah.
  Reference: `.claude/skills/clean-code/SKILL.md`
- **Laravel Go Standards** (`laravel-go`): Konvensi resmi Laravel Go (laravel new --go): struktur folder, routing, ORM & migrasi typed, Inertia, dan Laravel CLI.
  Reference: `.claude/skills/laravel-go/SKILL.md`
- **Testing Skills** (`playwright-e2e`): Menyiapkan, menulis, menjalankan, dan melaporkan test end-to-end Playwright untuk aplikasi web apa pun. Pakai saat diminta menguji alur aplikasi lewat browser, menyiapkan Playwright di project baru, memilih data uji, atau membaca hasil test. Kalau project punya skill khusus aplikasinya, pakai bersama skill ini.
  Reference: `.claude/skills/playwright-e2e/SKILL.md`
