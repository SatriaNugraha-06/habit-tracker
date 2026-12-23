# Design System — Buat website Personal Learning & Habit Tracker, sebuah aplik

> Baca file ini sebelum membuat atau mengubah UI apa pun. Semua warna, font, radius, dan spacing WAJIB lewat token di bawah. Jangan menulis hex atau ukuran acak di komponen.

## 1. Gaya: Corporate

Rapi, padat informasi, terpercaya. Cocok untuk dashboard dan tool bisnis.

- Mode tema: **Light**
- Font heading: **IBM Plex Sans**, font body: **IBM Plex Sans** (Google Fonts)
- Radius dasar: **6px**

## 2. Warna

| Token | Hex | Dipakai untuk |
|---|---|---|
| `primary` | `#0284C7` | CTA utama, state aktif, fokus, link penting |
| `secondary` | `#0F766E` | Aksen pendukung, badge, highlight sekunder |
| `neutral` | `#64748B` | Teks, border, background permukaan, ikon |
| `background` (light) | `#F8FAFC` | Latar halaman |
| `success` | `#16A34A` | Berhasil, status aktif |
| `warning` | `#D97706` | Peringatan |
| `danger` | `#DC2626` | Error, aksi hapus |

### Arah khusus halaman Goals

Halaman Goals memakai komposisi hijau gelap, panel krem, dan aksen lime dari referensi visual. Hero dan canvas konten menjadi hijau gelap pada tema gelap; kartu tujuan tetap mudah dibaca pada tema terang dan memakai panel hijau pada tema gelap. Aksen lime menandai tindakan utama, progres, dan milestone yang dicentang. Headline dan aksi di kiri memandu pembuatan tujuan, ringkasan aktual di kanan menjawab status, lalu grid dua kolom di desktop dan satu kolom di mobile memudahkan membandingkan tujuan dengan aman. Kartu dibuat seragam karena tiap tujuan punya informasi yang sama; shadow hanya dipakai pada dialog untuk memisahkannya dari overlay.

| Token | Hex | Dipakai untuk |
|---|---|---|
| `goals-forest` | `#1B2A25` | Latar hero dan dialog halaman Goals |
| `goals-panel` | `#263730` | Panel ringkasan dan kartu pada tema gelap |
| `goals-line` | `#45554C` | Garis pemisah pada panel gelap |
| `goals-cream` | `#F0EEE5` | Permukaan kartu pada tema terang dan teks di atas panel gelap |
| `goals-muted` | `#B8BDB3` | Teks sekunder pada permukaan gelap |
| `goals-lime` | `#D6E66F` | Aksi utama dan indikator progres |
| `goals-ink` | `#18221D` | Teks pada permukaan lime |

Radius panel Goals: `20px`; radius kartu: `12px`. Radius kontrol tetap mengikuti radius dasar `6px`.

### Skala shade (50 paling terang, 950 paling gelap; 500 = warna dasar)

| Token | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `primary` | `#F4F9FD` | `#EAF3FA` | `#CAE0F3` | `#AACEEB` | `#68A9DA` | `#0284C7` | `#0169A0` | `#014F7A` | `#003757` | `#002036` | `#000C18` |
| `secondary` | `#F4F8F7` | `#E9F1F0` | `#C8DCD9` | `#A7C7C2` | `#659E97` | `#0F766E` | `#0A5E57` | `#054741` | `#03312D` | `#011C19` | `#000908` |
| `neutral` | `#F7F8F9` | `#EEF0F3` | `#D6DBE1` | `#BEC5CF` | `#909CAD` | `#64748B` | `#4F5C6F` | `#3B4554` | `#28303A` | `#161B23` | `#07090D` |

### Kontras (WCAG)

- Teks di atas `primary`: pakai `#0A0A0A` (rasio 4.8:1).
- Teks utama mode light: `neutral-900` `#161B23` di atas `#F8FAFC` (rasio 16.5:1).
- Minimal 4.5:1 untuk teks biasa, 3:1 untuk teks besar dan ikon. Cek ulang kalau mengganti warna.

## 3. Tipografi

| Peran | Font | Ukuran / line-height | Weight |
|---|---|---|---|
| Display | IBM Plex Sans | 48px / 56px | 700 |
| H1 | IBM Plex Sans | 36px / 44px | 700 |
| H2 | IBM Plex Sans | 28px / 36px | 600 |
| H3 | IBM Plex Sans | 22px / 30px | 600 |
| Body | IBM Plex Sans | 16px / 24px | 400 |
| Small | IBM Plex Sans | 14px / 20px | 400 |
| Label | IBM Plex Sans | 14px / 20px | 500 |

Di mobile, turunkan Display ke 36px dan H1 ke 30px.

## 4. Spacing, radius, elevasi

- Spacing kelipatan 4px: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: `6px` untuk tombol, input, kartu; `9999px` untuk badge/avatar.
- Elevasi: maksimal 2 level shadow (kartu, lalu modal/dropdown). Utamakan border `neutral-200` daripada shadow.
- Lebar konten maksimal 1200px; area baca teks panjang maksimal 70 karakter per baris.

## 5. Komponen

- **Button primary**: bg `primary-500`, teks `#0A0A0A`, hover `primary-600`, tinggi 40px (mobile 44px), padding x 16px.
- **Button secondary**: bg `neutral-100`, teks `neutral-900`, hover `neutral-200`.
- **Button outline**: border 1px `primary-500`, teks `primary-600`, bg transparan.
- **Button destructive**: bg `danger`, teks putih. Wajib ada konfirmasi untuk aksi hapus.
- **Input**: tinggi 40px, border `neutral-300`, fokus ring 2px `primary-500`, label di atas field, pesan error `danger` di bawah field.
- **Card**: bg putih (light) / `neutral-900` (dark), border `neutral-200` / `neutral-800`, padding 16–24px.
- **Navigasi**: item aktif pakai `primary-500` (ikon/teks atau pill bg `primary-50`), item lain `neutral-500`.
- **State wajib**: setiap komponen interaktif punya hover, focus-visible, disabled, dan loading. Setiap list punya empty state.

## 6. Do & Don't

- Tabel dan form adalah komponen utama: rapikan kolom, rata kanan untuk angka, header tabel sticky.
- Density sedang: padding sel 8–12px, jangan terlalu longgar seperti landing page.
- Pakai satu set ikon saja (mis. Lucide), ukuran 16/20/24px. Jangan pakai emoji sebagai ikon.
- Jangan pakai gradient ungu-biru generik atau glassmorphism kecuali diminta.
- Jangan menambah warna baru di luar token. Butuh variasi? Ambil dari skala shade.
- Semua elemen interaktif bisa diakses keyboard dan punya focus ring yang terlihat.

## 7. Token siap pakai

Tailwind CSS v4: taruh di CSS utama, lalu kelas seperti `bg-primary-500`, `text-neutral-900`, `font-heading`, `rounded-base` langsung tersedia. Tanpa Tailwind: ganti `@theme` menjadi `:root` dan pakai `var(--color-primary-500)`.

```css
@theme {
  --color-primary-50: #F4F9FD;
  --color-primary-100: #EAF3FA;
  --color-primary-200: #CAE0F3;
  --color-primary-300: #AACEEB;
  --color-primary-400: #68A9DA;
  --color-primary-500: #0284C7;
  --color-primary-600: #0169A0;
  --color-primary-700: #014F7A;
  --color-primary-800: #003757;
  --color-primary-900: #002036;
  --color-primary-950: #000C18;
  --color-secondary-50: #F4F8F7;
  --color-secondary-100: #E9F1F0;
  --color-secondary-200: #C8DCD9;
  --color-secondary-300: #A7C7C2;
  --color-secondary-400: #659E97;
  --color-secondary-500: #0F766E;
  --color-secondary-600: #0A5E57;
  --color-secondary-700: #054741;
  --color-secondary-800: #03312D;
  --color-secondary-900: #011C19;
  --color-secondary-950: #000908;
  --color-neutral-50: #F7F8F9;
  --color-neutral-100: #EEF0F3;
  --color-neutral-200: #D6DBE1;
  --color-neutral-300: #BEC5CF;
  --color-neutral-400: #909CAD;
  --color-neutral-500: #64748B;
  --color-neutral-600: #4F5C6F;
  --color-neutral-700: #3B4554;
  --color-neutral-800: #28303A;
  --color-neutral-900: #161B23;
  --color-neutral-950: #07090D;
  --color-background: #F8FAFC;
  --color-on-primary: #0A0A0A;
  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-danger: #DC2626;
  --radius-base: 6px;
  --font-heading: "IBM Plex Sans", sans-serif;
  --font-sans: "IBM Plex Sans", sans-serif;
}
```

Tailwind v3 atau framework lain: petakan nama token yang sama di config tema.
