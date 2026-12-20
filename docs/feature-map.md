# Flow Aplikasi: Buat website Personal Learning & Habit Tracker, sebuah aplik

## Diagram Alur Pengguna (Mermaid)

```mermaid
flowchart TD
  %% Nodes
  s(["Buka aplikasi"]):::terminal
  t["Atur target & jadwal"]
  a["Catat aktivitas belajar"]
  d{"Aktivitas sesuai target?"}:::decision
  x["Dapat XP & streak"]
  b{"Target tercapai?"}:::decision
  e(["Lihat dashboard progres"]):::terminal

  %% Edges / Relations
  s --> t
  t --> a
  a --> d
  d -->|Ya| x
  d -->|Tidak| a
  x --> b
  b -->|Ya| e
  b -->|Tidak| t

  %% Visual Styling
  classDef terminal fill:#2a706b,stroke:#1f5550,color:#ffffff,stroke-width:2px;
  classDef decision fill:#fdecea,stroke:#e0605c,color:#1f2421,stroke-width:2px;
```

## Langkah Alur
1. Buka aplikasi (Mulai)
2. Atur target & jadwal (Langkah)
3. Catat aktivitas belajar (Langkah)
4. Aktivitas sesuai target? (Keputusan)
5. Dapat XP & streak (Langkah)
6. Target tercapai? (Keputusan)
7. Lihat dashboard progres (Selesai)
