# Website Anemia Detector — Kota Pekanbaru
**Proyek Independent Kelompok 2 — Institut Kesehatan Payung Negeri Pekanbaru (TA 2026/2027)**  
**Ketua Kelompok:** Mhd. Azzwan (NIM 24401060)  
**Dosen Pembimbing:** Bdn. Violita Dianatha Puteri, S.Tr.Keb., M.Keb  

---

## Catatan Kredensial Login Admin
Kredensial berikut hanya dicatat di `README.md` (tidak ditampilkan pada antarmuka halaman login website):

| Peran | Username / Email Login | Password |
| :--- | :--- | :--- |
| **Admin 1 — Ketua Pelaksana** | `azzwan.admin@anemiadetector.id` | `AdminPekanbaru2026!` |
| **Admin 2 — Dosen Pembimbing** | `violita.admin@anemiadetector.id` | `BidanViolita2026!` |

> **Catatan:** Untuk mengubah atau menambah akun admin pada mode database cloud, kelola pengguna melalui menu **Authentication → Users** di Dashboard Supabase dan pastikan kolom `role` pada tabel `public.profiles` bernilai `'admin'`.

---

## Struktur File Proyek
```text
anemia-detector-pekanbaru/
├── index.html              # Halaman utama (Beranda Interaktif, Edukasi, Skrining, Portal Admin)
├── css/
│   └── styles.css          # Desain antarmuka modern responsif & format cetak PDF
├── js/
│   ├── supabase-config.js  # Konfigurasi SUPABASE_URL & SUPABASE_ANON_KEY
│   ├── education-data.js   # Materi edukasi anemia, ambang batas Hb WHO, 5L, Mitos vs Fakta & Simulasi Gizi
│   ├── screening-logic.js  # 12 instrumen skrining, analisis per domain & kalkulasi skor risiko
│   ├── supabase-service.js # Integrasi Supabase Auth, PostgreSQL & RLS
│   └── app.js              # Kontroler UI interaktif, wizard skrining, grafik Chart.js & export CSV
├── supabase_schema.sql     # Skrip SQL pembuatan tabel, keamanan RLS & 2 akun admin awal
├── vercel.json             # Konfigurasi deploy otomatis ke Vercel
├── netlify.toml            # Konfigurasi deploy otomatis ke Netlify
└── README.md               # Dokumentasi proyek & catatan kredensial admin
```

---

## Setup Database Supabase
1. Buka [https://supabase.com](https://supabase.com) dan buat proyek baru (misalnya `anemia-detector-pekanbaru`, region **Singapore**).
2. Buka **SQL Editor** → **New query**, salin isi `supabase_schema.sql`, lalu klik **Run** untuk membuat tabel (`profiles`, `screening_responses`, `user_evaluations`), kebijakan RLS, serta 2 akun admin di atas.
3. Salin **Project URL** dan **anon public** key dari **Project Settings → API** ke `js/supabase-config.js`:
   ```js
   export const SUPABASE_CONFIG = {
     SUPABASE_URL: "https://kodeproyekanda.supabase.co",
     SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
   };
   ```

---

## Deploy Website
### Opsi A: Netlify Drop
1. Buka [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag & drop folder `anemia-detector-pekanbaru` ke halaman Netlify Drop.

### Opsi B: Vercel
1. Upload proyek ke GitHub atau jalankan `npx vercel --prod`.
2. Import repositori di [https://vercel.com](https://vercel.com) dan klik **Deploy**.
