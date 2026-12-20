# Panduan Arsitektur & Aturan Teknis: Buat website Personal Learning & Habit Tracker, sebuah aplik

## Pilihan Teknologi (Tech Stack)
- **Frontend**: React 19 + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Laravel 11 (REST API)
- **Database**: MySQL 8
- **Deploy**: Railway
- **Pola Arsitektur**: separated

## Keputusan Spesifikasi & Pertanyaan Terjawab
- **Siapa saja yang pakai aplikasinya?**: Hanya saya sendiri
- **Apa hal utama yang harus bisa dilakukan dulu?**: Atur target & jadwal
- **Perlu fitur sosial dan papan peringkat?**: Hanya untuk diri sendiri

## Konvensi Rekayasa Perangkat Lunak
1. **Keterbacaan**: Utamakan kode yang jelas dan memiliki kepemilikan layer yang tegas.
2. **Keamanan Boundary**: Validasi semua input pengguna di API boundary (server-side).
3. **Konsistensi Gaya**: Ikuti pola penamaan file dan struktur folder yang sudah ada di codebase.
