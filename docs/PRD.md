# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# Personal Learning & Habit Tracker

**Version:** 1.0  
**Status:** Product Specification  
**Product Type:** Personal Productivity & Self-Development Web Application  
**Target Users:** Personal / Single User  
**Platform:** Responsive Web Application  
**Architecture:** Laravel + Inertia.js + React  
**Frontend:** React, Tailwind CSS, shadcn/ui, Motion  
**Backend:** Laravel (PHP 8.5+)  
**Database:** MySQL  

---

## 1. Product Overview

### 1.1. Product Description

Personal Learning & Habit Tracker adalah aplikasi web untuk membantu pengguna mengelola aktivitas belajar, membangun kebiasaan positif, merencanakan kegiatan, memantau pencapaian tujuan, dan mengevaluasi perkembangan diri.

Aplikasi menggabungkan learning tracker, habit tracker, goal management, study planner, focus timer, learning notes, gamifikasi, dan analitik produktivitas dalam satu tempat.

Aplikasi ditujukan untuk penggunaan personal dan tidak menyediakan registrasi publik secara default.

### 1.2. Problem Statement

Pengguna sering mengalami beberapa kendala dalam menjaga konsistensi pengembangan diri, antara lain:

1. Kesulitan menjaga rutinitas belajar secara konsisten.
2. Tidak memiliki tempat terpusat untuk mencatat aktivitas belajar.
3. Sulit memantau kebiasaan dan jadwal yang memiliki frekuensi berbeda.
4. Kesulitan mengukur kemajuan tujuan jangka pendek maupun jangka panjang.
5. Sering menunda pekerjaan karena kurangnya perencanaan dan pemantauan.
6. Tidak memiliki gambaran yang jelas mengenai waktu belajar dan produktivitas.

Aplikasi ini menyediakan sistem terintegrasi untuk mencatat aktivitas, merencanakan pekerjaan, memantau progres, dan mengevaluasi hasil berdasarkan data aktual.

### 1.3. Product Goals

1. Membantu pengguna konsisten belajar setiap hari.
2. Membantu pengguna membangun kebiasaan positif.
3. Memantau perkembangan kemampuan dan pengetahuan.
4. Mengurangi kebiasaan menunda pekerjaan.
5. Mengelola waktu dan produktivitas.
6. Memberikan motivasi melalui sistem gamifikasi yang terukur.
7. Menyediakan informasi perkembangan diri berdasarkan data aktual.

### 1.4. Product Principles

- **Easy to Use:** alur penggunaan harus sederhana dan mudah dipahami.
- **Consistency Over Perfection:** aplikasi mendorong konsistensi, bukan kesempurnaan.
- **Progress Tracking:** aktivitas dan perkembangan harus dapat dilacak.
- **Gamified Learning Experience:** gamifikasi digunakan untuk memberikan motivasi, bukan mendorong manipulasi aktivitas.
- **Data-Driven Self Improvement:** insight hanya boleh dibuat berdasarkan data yang tersedia.
- **Sustainable Habit Building:** sistem kebiasaan harus fleksibel dan realistis.

---

## 2. Target Users and Usage Model

### 2.1. Target User

Pengguna utama adalah individu yang ingin mengelola pembelajaran dan pengembangan diri secara mandiri.

Kebutuhan pengguna meliputi:

- Mencatat aktivitas belajar.
- Membuat kebiasaan dengan jadwal yang fleksibel.
- Menentukan tujuan yang terukur.
- Merencanakan jadwal belajar.
- Menggunakan timer untuk sesi fokus.
- Menyimpan catatan belajar.
- Melihat statistik dan riwayat aktivitas.

### 2.2. Usage Model

Aplikasi menggunakan model **personal / single user**. Registrasi publik tidak diaktifkan secara default. Akun pertama dibuat melalui seeder atau proses setup awal yang aman.

Walaupun penggunaan awal bersifat personal, struktur data dan otorisasi tetap harus menjaga kepemilikan data berdasarkan pengguna yang terautentikasi.

---

## 3. Technology Stack and Architecture

### 3.1. Backend

- PHP 8.5+.
- Laravel.
- MySQL.
- Laravel Eloquent ORM.
- Laravel Authentication.
- Laravel Migrations dan Seeders.
- Laravel Form Requests untuk validasi.
- Laravel Policies dan Middleware untuk otorisasi.

### 3.2. Frontend and UI

- React.
- Inertia.js.
- TypeScript atau JavaScript dengan penggunaan tipe yang konsisten; TypeScript direkomendasikan.
- Tailwind CSS.
- shadcn/ui.
- Lucide React untuk ikon.
- Vite sebagai build tool.

### 3.3. Animation

Gunakan **Motion (Framer Motion)** untuk animasi antarmuka secara proporsional, misalnya:

- Transisi halaman atau konten.
- Modal dan dialog.
- Interaksi tombol.
- Hover card.
- Animasi progress.
- Notifikasi kenaikan level.
- Toast transition.

Animasi tidak boleh mengganggu aksesibilitas, performa, atau penyelesaian tugas pengguna. Hormati preferensi reduced motion.

### 3.4. Application Architecture

Gunakan arsitektur **Laravel + Inertia.js + React**.

- Laravel menangani routing server, autentikasi, validasi, business logic, otorisasi, dan akses database.
- Inertia.js menghubungkan Laravel dengan halaman React tanpa mengharuskan pembuatan REST API terpisah untuk seluruh navigasi halaman.
- React menangani komponen antarmuka dan interaksi pengguna.
- Tailwind CSS dan shadcn/ui digunakan untuk membangun sistem UI yang konsisten.
- Motion digunakan untuk animasi antarmuka.
- MySQL menjadi sumber data utama.

Alur komunikasi utama:

```text
User
  -> React Components
  -> Inertia.js
  -> Laravel Routes
  -> Controllers
  -> Services / Business Logic
  -> Eloquent ORM
  -> MySQL Database
```

**Jangan menggunakan Next.js dalam arsitektur ini.** Next.js merupakan alternatif arsitektur frontend yang berbeda dan tidak diperlukan ketika React diintegrasikan melalui Inertia.js.

### 3.5. Development Environment

- Composer.
- PHP 8.5+.
- Node.js dan npm.
- MySQL.
- Laravel Artisan.
- Vite.
- Git.

Jangan menambahkan dependency yang tidak diperlukan.

---

## 4. UI/UX Requirements

### 4.1. Design Direction

Gunakan desain modern dan minimalis dengan pendekatan productivity dashboard, habit tracking, gamified learning, dan pengorganisasian informasi yang terinspirasi dari aplikasi produktivitas modern.

### 4.2. Design Requirements

1. Modern dan minimalis.
2. Responsif untuk desktop, tablet, dan smartphone.
3. Mendukung Light Mode dan Dark Mode.
4. Sidebar navigation pada desktop.
5. Navigasi yang ramah perangkat mobile.
6. Dashboard berbasis widget dan card.
7. Grafik dan visualisasi progres.
8. Micro-interactions dan animasi ringan.
9. Konsistensi warna, spacing, typography, dan komponen.
10. Empty state, loading state, dan error state.
11. Hierarki visual yang jelas.
12. Aksesibilitas yang baik.

Hindari desain terlalu ramai dan animasi berlebihan.

### 4.3. UI Component System

Gunakan shadcn/ui sebagai dasar komponen antarmuka dan sesuaikan dengan design system aplikasi.

Komponen yang dapat digunakan antara lain:

- Button.
- Input.
- Select.
- Dialog.
- Dropdown Menu.
- Tabs.
- Card.
- Progress.
- Tooltip.
- Calendar.
- Toast.
- Form controls.

Gunakan Tailwind CSS secara konsisten. Jangan membuat beberapa implementasi komponen yang memiliki fungsi dan tampilan sama tanpa kebutuhan yang jelas.

---

## 5. Core Features and Functional Requirements

### 5.1. Dashboard

Dashboard merupakan pusat informasi aktivitas pengguna.

Informasi yang ditampilkan:

- Greeting dan tanggal.
- User profile.
- Current Level.
- Total XP.
- XP Progress.
- Total Study Time.
- Study Streak.
- Daily Goal Progress.
- Habit Completion.
- Goal Progress.
- Today's Schedule.
- Recent Learning Activities.
- Weekly Activity Chart.
- Weekly Insights.
- Quick Actions.

Persyaratan:

- Informasi dashboard harus berasal dari data aktual database.
- Jangan menggunakan angka dummy pada dashboard produksi.
- Statistik dihitung menggunakan aturan yang terdokumentasi.
- Dashboard diperbarui ketika aktivitas pengguna berubah.
- Data kosong ditampilkan melalui empty state, bukan angka rekaan.

### 5.2. Learning Tracker

Fitur untuk mencatat aktivitas belajar.

Kategori aktivitas awal:

1. Programming.
2. Language Learning.
3. Reading.
4. Educational Videos.
5. Practice & Exercises.
6. New Skills.

Fitur:

- Tambah aktivitas belajar.
- Edit aktivitas.
- Hapus aktivitas.
- Kategori belajar.
- Judul aktivitas.
- Deskripsi.
- Materi atau topik.
- Durasi belajar.
- Tanggal belajar.
- Status aktivitas.
- Riwayat aktivitas.

Setiap aktivitas harus mempunyai validasi input dan kepemilikan pengguna.

### 5.3. Habit Tracker

Gunakan sistem **Flexible Habit**.

Fitur:

- Membuat habit.
- Mengedit habit.
- Menghapus habit.
- Nama habit.
- Deskripsi.
- Kategori.
- Frekuensi harian.
- Frekuensi mingguan.
- Jadwal hari tertentu.
- Target aktivitas.
- Habit completion.
- Habit history.
- Habit streak.
- Habit completion rate.

Pengguna dapat menentukan jadwal berbeda untuk setiap habit.

Contoh:

- Membaca: setiap hari.
- Olahraga: Senin, Rabu, Jumat.
- Belajar programming: lima kali seminggu.
- Membaca buku: target 20 halaman per hari.

Habit streak dihitung berdasarkan jadwal habit yang telah ditentukan, bukan dengan menganggap seluruh habit harus dilakukan setiap hari.

### 5.4. Goal Management

Dukung dua jenis tujuan:

1. Learning Goals.
2. Personal Goals.

Fitur:

- Membuat goal.
- Edit dan hapus goal.
- Nama goal.
- Deskripsi.
- Kategori.
- Target terukur.
- Tanggal mulai.
- Deadline.
- Progress tracking.
- Status: Not Started, In Progress, Completed.
- Milestone.
- Riwayat perkembangan.

Setiap goal harus memiliki indikator keberhasilan yang dapat diukur.

Contoh:

- Goal: Menguasai dasar JavaScript.
- Target: Menyelesaikan 20 materi pembelajaran.
- Progress: 12 dari 20 materi.

Persentase progres dihitung berdasarkan pencapaian aktual.

### 5.5. Study Planner

Gunakan sistem **Flexible Planner**.

Fitur:

- Tambah jadwal.
- Edit jadwal.
- Hapus jadwal.
- Judul aktivitas.
- Materi atau topik.
- Tanggal.
- Waktu mulai.
- Waktu selesai.
- Menghubungkan jadwal dengan goal.
- Tampilan harian.
- Tampilan mingguan.
- Status Upcoming, Completed, Missed.
- Validasi konflik jadwal.

Jadwal harus fleksibel dan tidak mengasumsikan semua aktivitas berlangsung pada waktu yang sama setiap hari.

### 5.6. Focus Timer

Buat Focus Timer dengan durasi fleksibel.

Fitur:

- Pengaturan durasi belajar.
- Pengaturan durasi istirahat.
- Start.
- Pause.
- Resume.
- Reset.
- Countdown timer.
- Menghubungkan timer dengan aktivitas belajar.
- Menyimpan riwayat sesi.
- Menghitung durasi aktual.
- Catatan sesi belajar.

Ketentuan:

1. Perhitungan timer menggunakan waktu aktual, bukan hanya mengurangi angka setiap detik.
2. Timer tetap akurat ketika browser mengalami lag atau tab tidak aktif.
3. Status sesi tetap konsisten setelah halaman dimuat ulang.
4. Sediakan konfirmasi sebelum sesi diselesaikan.
5. XP hanya diberikan setelah sesi diselesaikan dan dikonfirmasi pengguna.
6. Sesi yang dibatalkan tidak memperoleh XP.
7. Cegah penyimpanan sesi dan pemberian XP ganda.
8. Durasi aktual harus divalidasi di backend dan tidak boleh hanya mempercayai nilai dari browser.

### 5.7. XP & Level System

Gunakan sistem XP berdasarkan kombinasi:

1. **Duration:** waktu belajar yang tervalidasi.
2. **Activity:** aktivitas belajar yang diselesaikan.

Contoh rumus awal:

- 1 menit belajar = 2 XP.
- Menyelesaikan aktivitas = bonus 20 XP.

Nilai tersebut harus dapat dikonfigurasi.

Fitur:

- Total XP.
- Current Level.
- XP Progress.
- Level Up Notification.
- XP History.
- XP Transaction History.

Ketentuan:

- Cegah pemberian XP ganda untuk aktivitas yang sama.
- Setiap transaksi XP memiliki identitas unik atau mekanisme idempotensi.
- Seluruh perubahan XP tercatat dalam riwayat transaksi.
- Gunakan service khusus untuk penghitungan XP.
- Gunakan database transaction untuk operasi yang membutuhkan konsistensi.
- Level menggunakan kurva progres bertahap yang terdokumentasi.
- XP tidak diberikan hanya karena timer berjalan.

### 5.8. Learning Notes

Dukung dua jenis catatan:

1. Personal Notes.
2. Session Notes.

Fitur:

- Membuat catatan.
- Mengedit catatan.
- Menghapus catatan.
- Judul.
- Isi catatan.
- Kategori.
- Tanggal.
- Pencarian.
- Menghubungkan catatan dengan sesi belajar.

### 5.9. Progress Analytics

Tampilkan statistik:

- Total Study Time.
- Daily Study Time.
- Weekly Study Time.
- Monthly Study Time.
- Study Streak.
- Habit Completion Rate.
- Goal Completion Rate.
- XP Progress.
- Learning Activity Distribution.
- Weekly Productivity.

Buat evaluasi otomatis berdasarkan aturan dan data aktual.

Contoh insight:

- Waktu belajar meningkat dibandingkan minggu sebelumnya.
- Habit membaca belum konsisten.
- Target mingguan belum tercapai.
- Aktivitas belajar paling sering dilakukan pada pagi hari.

Jangan menghasilkan klaim perkembangan yang tidak didukung data. Insight harus mempunyai rentang waktu, dasar perhitungan, dan kondisi minimum data yang jelas.

### 5.10. Reminder & Notification

Gunakan sistem **Flexible Reminder**.

Fitur:

- Pengingat jadwal belajar.
- Pengingat habit.
- Pengingat deadline goal.
- Pengingat daily goal.
- Pengaturan waktu pengingat.
- Pengingat berulang.
- Snooze.
- Notification history.

Gunakan notifikasi internal terlebih dahulu. Notifikasi browser menjadi fitur tambahan.

### 5.11. Calendar & Activity History

Fitur:

- Monthly Calendar.
- Daily Calendar.
- Weekly Calendar.
- Activity History.
- Learning History.
- Habit History.
- Goal History.
- Activity Heatmap.
- Filter aktivitas.
- Pencarian riwayat berdasarkan tanggal.

Calendar harus menggunakan tanggal dan zona waktu yang telah dikonfigurasi pengguna.

### 5.12. Daily Goals

Target harian harus fleksibel dan dapat diatur pengguna.

Dukung indikator:

- Target durasi belajar.
- Target jumlah sesi belajar.
- Target penyelesaian habit.
- Target aktivitas tertentu.

Pengguna dapat mengaktifkan beberapa indikator sekaligus. Progres target harian ditampilkan pada dashboard dan dihitung dari aktivitas aktual.

### 5.13. Settings & Profile

Fitur:

- Pengaturan profil.
- Penggantian password.
- Light Mode.
- Dark Mode.
- Pengaturan preferensi.
- Pengaturan target harian.
- Pengaturan XP.
- Pengaturan notifikasi.
- Pengaturan zona waktu.

---

## 6. Navigation Structure

Gunakan struktur navigasi berikut:

1. Dashboard.
2. Learning Tracker.
3. Habit Tracker.
4. Goal Management.
5. Study Planner.
6. Focus Timer.
7. Learning Notes.
8. Calendar.
9. Progress Analytics.
10. Notifications.
11. Settings.

Navigasi harus intuitif dan responsif. Gunakan sidebar pada desktop dan navigasi mobile yang sesuai pada smartphone. Menu aktif harus memiliki indikator visual yang jelas.

---

## 7. Database Requirements

Rancang database MySQL secara terstruktur dan normal. Pertimbangkan tabel berikut:

- `users`
- `learning_activities`
- `learning_categories`
- `habits`
- `habit_schedules`
- `habit_logs`
- `goals`
- `goal_milestones`
- `study_schedules`
- `focus_sessions`
- `learning_notes`
- `daily_goals`
- `xp_transactions`
- `user_levels` atau konfigurasi level
- `notifications`
- `user_settings`

Tabel dapat disesuaikan berdasarkan kebutuhan arsitektur.

### 7.1. Database Standards

- Gunakan foreign keys.
- Gunakan indexing yang tepat.
- Gunakan timestamps.
- Gunakan soft deletes jika relevan.
- Gunakan database transactions untuk operasi yang membutuhkan konsistensi.
- Cegah data duplikat.
- Terapkan validasi database dan backend.
- Pastikan relasi Eloquent benar.
- Gunakan unique constraints pada data yang tidak boleh duplikat.
- Perhatikan zona waktu dalam penyimpanan dan perhitungan tanggal.
- Pisahkan konfigurasi sistem dari transaksi pengguna.

### 7.2. Required Design Deliverables

Sebelum implementasi database:

1. Buat ERD.
2. Jelaskan atribut dan tipe data setiap tabel.
3. Jelaskan relasi one-to-one, one-to-many, dan many-to-many yang diperlukan.
4. Tentukan unique constraints dan index.
5. Jelaskan strategi soft delete.
6. Jelaskan strategi penyimpanan tanggal, waktu, dan zona waktu.

Implementasikan rancangan melalui Laravel Migrations, Models, Factories jika diperlukan, dan Seeders.

---

## 8. Security Requirements

Terapkan:

- Authentication.
- Password hashing.
- CSRF Protection.
- SQL Injection Prevention.
- XSS Prevention.
- Server-side Validation.
- Authorization.
- Secure Session Management.
- Rate Limiting untuk autentikasi.
- Environment Configuration.
- Secure Cookie Configuration.
- Mass Assignment Protection.

Karena aplikasi bersifat personal:

- Jangan menyediakan registrasi publik secara default.
- Sediakan pembuatan akun pertama melalui seeder atau proses setup awal yang aman.
- Pastikan hanya pengguna terautentikasi yang dapat mengakses dashboard dan data pribadinya.
- Gunakan Laravel Policies dan Middleware untuk membatasi akses.
- Jangan menganggap aplikasi single-user berarti keamanan tidak diperlukan.
- Jangan mengekspos kredensial database atau secret pada frontend.

---

## 9. Business Logic and Module Integration

Seluruh modul harus saling terintegrasi.

### 9.1. Focus Timer Completion Flow

Ketika pengguna menyelesaikan sesi Focus Timer:

1. Terima permintaan penyelesaian sesi.
2. Validasi kepemilikan dan status sesi.
3. Hitung atau validasi durasi aktual di backend.
4. Simpan data sesi.
5. Perbarui total waktu belajar.
6. Perbarui Daily Goal.
7. Perbarui Learning Analytics.
8. Tambahkan XP sesuai aturan.
9. Perbarui Level jika mencapai ambang.
10. Perbarui Streak jika memenuhi aturan.
11. Hubungkan aktivitas dengan Goal jika dipilih.
12. Tampilkan hasil sesi kepada pengguna.

Seluruh proses yang saling berkaitan harus menggunakan database transaction dan mekanisme idempotensi untuk mencegah perhitungan ganda.

### 9.2. Streak Calculation

Definisikan aturan streak dengan jelas, termasuk:

- Zona waktu pengguna.
- Batas pergantian hari.
- Aktivitas yang memenuhi syarat.
- Hari tanpa aktivitas.
- Perbedaan streak harian dan streak habit.
- Cara menangani habit dengan jadwal mingguan atau hari tertentu.

Habit streak harus dihitung berdasarkan jadwal habit yang berlaku.

### 9.3. XP Calculation

- Setiap aktivitas hanya memberikan XP satu kali sesuai aturan.
- Setiap transaksi XP dapat diaudit.
- Gunakan identitas sumber transaksi yang unik.
- XP hanya diberikan setelah kondisi penyelesaian tervalidasi.
- Aturan XP dan level harus terpusat, bukan tersebar di controller.

### 9.4. Goal and Activity Integration

Aktivitas belajar dapat dihubungkan dengan goal. Perubahan progres goal harus dilakukan berdasarkan pencapaian terukur dan aturan yang jelas, bukan berdasarkan asumsi atau perubahan tampilan frontend.

---

## 10. Project Structure

Gunakan struktur Laravel yang terorganisasi dan sesuai standar.

### 10.1. Backend Responsibilities

Pisahkan:

- Controllers.
- Models.
- Services.
- Requests.
- Middleware.
- Policies.
- Migrations.
- Seeders.
- Routes.
- Jobs jika diperlukan.
- Events dan Listeners jika diperlukan.

Gunakan service class untuk business logic kompleks seperti XP, level, streak, analytics, Focus Timer, habit scheduling, dan daily goal calculation.

Jangan menempatkan seluruh business logic dalam satu controller.

### 10.2. Frontend Structure

Gunakan struktur frontend berbasis fitur di dalam `resources/js`.

```text
resources/
└── js/
    ├── app.tsx
    ├── components/
    │   ├── ui/
    │   ├── layout/
    │   └── shared/
    ├── layouts/
    │   ├── AppLayout.tsx
    │   ├── AuthLayout.tsx
    │   └── GuestLayout.tsx
    ├── pages/
    │   ├── Dashboard/
    │   ├── Learning/
    │   ├── Habits/
    │   ├── Goals/
    │   ├── Planner/
    │   ├── Focus/
    │   ├── Notes/
    │   ├── Calendar/
    │   ├── Analytics/
    │   ├── Notifications/
    │   └── Settings/
    ├── hooks/
    ├── lib/
    ├── types/
    └── styles/
```

### 10.3. Backend Directory Reference

```text
app/
├── Http/
│   ├── Controllers/
│   ├── Requests/
│   └── Middleware/
├── Models/
├── Services/
├── Policies/
├── Events/
└── Listeners/

database/
├── migrations/
├── seeders/
└── factories/

routes/
├── web.php
└── console.php

resources/
├── js/
├── css/
└── views/
```

Sesuaikan struktur jika terdapat kebutuhan teknis yang jelas. Hindari abstraksi dan folder kosong yang belum memiliki fungsi.

### 10.4. Inertia Integration Rules

- Laravel Routes menangani navigasi server.
- Controller mengirim data melalui Inertia responses.
- React Pages menerima data melalui props.
- Gunakan shared props hanya untuk informasi global yang diperlukan.
- Gunakan Inertia form atau mekanisme form yang sesuai untuk pengiriman data.
- Validasi Laravel menjadi sumber validasi utama.
- Tampilkan error dan feedback server secara jelas.
- Jangan membuat duplikasi routing yang tidak diperlukan di sisi React.

---

## 11. Development Workflow

Pengembangan dilakukan bertahap. Setiap fase harus diuji dan diverifikasi sebelum melanjutkan.

### Phase 1 — Foundation

- Setup Laravel.
- Konfigurasi MySQL.
- Integrasi Inertia.js.
- Setup React.
- Konfigurasi Tailwind CSS.
- Inisialisasi shadcn/ui.
- Konfigurasi Motion.
- Authentication.
- Layout utama.
- Sidebar.
- Theme system.
- Dashboard awal.

**Expected output:** fondasi aplikasi, autentikasi, layout, dan koneksi database berjalan.

### Phase 2 — Learning & Habit

- Learning Tracker.
- Habit Tracker.
- Goal Management.
- Database integration.
- CRUD validation.
- Habit scheduling.
- Progress tracking.

**Expected output:** pengelolaan aktivitas belajar, kebiasaan, dan tujuan berfungsi.

### Phase 3 — Productivity

- Study Planner.
- Focus Timer.
- Learning Notes.
- Calendar.
- Daily Goals.

**Expected output:** perencanaan, sesi fokus, catatan, dan kalender terintegrasi.

### Phase 4 — Gamification

- XP System.
- Level System.
- Streak System.
- XP History.
- Level Up Notification.

**Expected output:** sistem gamifikasi berjalan dengan transaksi yang konsisten dan tidak memberikan XP ganda.

### Phase 5 — Analytics

- Dashboard dinamis.
- Grafik.
- Weekly Insights.
- Activity Heatmap.
- Study Time Analytics.
- Habit Completion Analytics.

**Expected output:** statistik dan insight dihitung dari data aktual.

### Phase 6 — Finalization

- Reminder.
- Notifications.
- Settings.
- Security review.
- Validation.
- Bug fixing.
- Responsive testing.
- Performance review.
- Documentation.

**Expected output:** aplikasi yang telah ditinjau, diuji, dan didokumentasikan.

---

## 12. Testing Requirements

Lakukan pengujian terhadap:

- Authentication.
- CRUD setiap modul.
- Validasi input.
- Database relationships.
- XP calculation.
- Duplicate XP prevention.
- Level progression.
- Streak calculation.
- Timer accuracy.
- Daily goal calculation.
- Habit scheduling.
- Calendar data.
- Analytics calculation.
- Authorization.
- Data isolation.
- Responsive UI.
- Security.
- Error handling.

Gunakan Laravel automated tests jika memungkinkan. Gunakan pengujian frontend untuk interaksi komponen dan alur Inertia.

Jangan mengklaim pengujian berhasil jika belum benar-benar dijalankan. Catat pengujian yang dijalankan, hasilnya, dan pengujian yang belum dilakukan.

---

## 13. Expected Deliverables

Hasil akhir yang diharapkan:

1. Source code lengkap.
2. Struktur project yang rapi.
3. Database migrations.
4. Database seeders.
5. Authentication.
6. Seluruh fitur sesuai ruang lingkup yang telah disepakati.
7. UI responsif.
8. Light Mode dan Dark Mode.
9. Integrasi React dan Inertia.js.
10. Integrasi Laravel dan MySQL.
11. Animasi komponen menggunakan Motion.
12. Dokumentasi instalasi.
13. File `README.md`.
14. Panduan menjalankan aplikasi.
15. Panduan konfigurasi database.
16. Daftar fitur yang telah selesai.
17. Daftar fitur yang belum selesai.
18. Hasil pengujian.

---

## 14. Important Implementation Rules

- Jangan hanya membuat mockup.
- Jangan menggunakan data dummy sebagai pengganti integrasi database produksi.
- Jangan membuat tombol yang tidak berfungsi.
- Jangan mengabaikan validasi backend.
- Jangan membuat business logic yang memberikan XP ganda.
- Jangan mengubah stack teknologi tanpa alasan teknis yang kuat.
- Jangan menggunakan Next.js dalam arsitektur Inertia.js yang telah ditetapkan.
- Jangan membuat seluruh fitur dalam satu file.
- Jangan menempatkan seluruh business logic dalam controller.
- Pertahankan konsistensi desain.
- Prioritaskan fungsionalitas dan kemudahan penggunaan.
- Pastikan setiap modul terintegrasi dengan benar.
- Gunakan Motion secara proporsional.
- Hindari dependency yang tidak diperlukan.
- Gunakan database sebagai sumber data utama.
- Pastikan operasi penting memiliki validasi server-side.
- Verifikasi hasil setiap tahap pengembangan.
- Jangan mengarang hasil testing atau status implementasi.

### Before Coding

Sebelum mulai implementasi:

1. Jelaskan arsitektur yang akan digunakan.
2. Buat rancangan struktur database.
3. Buat ERD dan relasi tabel.
4. Buat struktur folder.
5. Jelaskan alur hubungan antarfitur.
6. Identifikasi risiko teknis.
7. Jelaskan integrasi Laravel, Inertia.js, React, dan MySQL.
8. Susun urutan implementasi.
9. Tentukan strategi testing.
10. Identifikasi kebutuhan konfigurasi dan dependency.

Setelah fondasi disetujui, implementasikan proyek secara bertahap dan verifikasi setiap tahap sebelum melanjutkan.

---

## 15. Final Goal

Bangun aplikasi **Personal Learning & Habit Tracker** yang benar-benar dapat digunakan untuk mengelola pembelajaran, membangun kebiasaan positif, meningkatkan produktivitas, memantau perkembangan diri, dan mempertahankan konsistensi dalam jangka panjang.

Aplikasi harus memiliki:

- Arsitektur yang baik.
- Database terstruktur.
- Sistem gamifikasi yang konsisten.
- Antarmuka modern dan responsif.
- Integrasi backend dan frontend yang berfungsi.
- Keamanan dan validasi yang memadai.
- Dokumentasi dan hasil pengujian yang dapat diverifikasi.

**Final Technology Architecture:**

`Laravel + Inertia.js + React + Tailwind CSS + shadcn/ui + Motion + MySQL`

Prioritaskan kualitas implementasi, keamanan, maintainability, konsistensi business logic, dan pengalaman pengguna dibandingkan sekadar banyaknya fitur.
