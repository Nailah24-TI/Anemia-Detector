-- ============================================================================
-- SKEMA DATABASE SUPABASE & 2 CONTOH AKUN ADMIN
-- Proyek: Website Anemia Detector Kota Pekanbaru (Kelompok 2)
-- Institusi: Institut Kesehatan Payung Negeri Pekanbaru
-- ============================================================================
-- Cara menjalankan:
-- 1. Masuk ke Dashboard Supabase (https://supabase.com/dashboard)
-- 2. Pilih proyek Anda -> buka menu "SQL Editor" -> klik "New Query"
-- 3. Salin seluruh isi file ini dan klik "Run"
-- ============================================================================

-- Aktifkan ekstensi enkripsi password untuk membuat akun admin contoh
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. TABEL PROFILES (MENYIMPAN ROLE ADMIN)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  jabatan TEXT DEFAULT 'Tim Kelompok 2',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: User yang login dapat membaca profilnya sendiri & daftar admin
DROP POLICY IF EXISTS "Admin dapat membaca profiles" ON public.profiles;
CREATE POLICY "Admin dapat membaca profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================================
-- 2. TABEL SCREENING_RESPONSES (MENYIMPAN DATA RESPONDEN SKRINING)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.screening_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  nama_responden TEXT NOT NULL,
  usia INTEGER NOT NULL CHECK (usia >= 5 AND usia <= 120),
  kategori_pengguna TEXT NOT NULL,
  instansi_sekolah TEXT NOT NULL,
  kecamatan TEXT NOT NULL,
  jawaban_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  skor_total INTEGER NOT NULL,
  skor_maksimal INTEGER NOT NULL DEFAULT 24,
  persentase_risiko NUMERIC(5,2) NOT NULL DEFAULT 0,
  kategori_risiko TEXT NOT NULL,
  rekomendasi_utama TEXT,
  persetujuan_privasi BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE public.screening_responses ENABLE ROW LEVEL SECURITY;

-- Policy A: Publik / Pengunjung dapat mengirim (INSERT) hasil skrining tanpa wajib login
DROP POLICY IF EXISTS "Publik dapat mengirim skrining" ON public.screening_responses;
CREATE POLICY "Publik dapat mengirim skrining"
  ON public.screening_responses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (persetujuan_privasi = TRUE);

-- Policy B: Hanya akun dengan role 'admin' yang dapat melihat (SELECT) rekap responden
DROP POLICY IF EXISTS "Hanya admin dapat melihat rekap responden" ON public.screening_responses;
CREATE POLICY "Hanya admin dapat melihat rekap responden"
  ON public.screening_responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- Policy C: Hanya akun dengan role 'admin' yang dapat menghapus (DELETE) data responden
DROP POLICY IF EXISTS "Hanya admin dapat menghapus data responden" ON public.screening_responses;
CREATE POLICY "Hanya admin dapat menghapus data responden"
  ON public.screening_responses
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================================
-- 3. TABEL USER_EVALUATIONS (EVALUASI UJI COBA WEBSITE BAB 3.5 PROPOSAL)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  screening_id UUID REFERENCES public.screening_responses(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fungsi_website INTEGER NOT NULL CHECK (fungsi_website BETWEEN 1 AND 5),
  kemudahan_penggunaan INTEGER NOT NULL CHECK (kemudahan_penggunaan BETWEEN 1 AND 5),
  kejelasan_informasi INTEGER NOT NULL CHECK (kejelasan_informasi BETWEEN 1 AND 5),
  pemahaman_hasil INTEGER NOT NULL CHECK (pemahaman_hasil BETWEEN 1 AND 5),
  tampilan_website INTEGER NOT NULL CHECK (tampilan_website BETWEEN 1 AND 5),
  saran_masukan TEXT
);

ALTER TABLE public.user_evaluations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Publik dapat mengirim evaluasi" ON public.user_evaluations;
CREATE POLICY "Publik dapat mengirim evaluasi"
  ON public.user_evaluations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Hanya admin dapat membaca evaluasi" ON public.user_evaluations;
CREATE POLICY "Hanya admin dapat membaca evaluasi"
  ON public.user_evaluations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================================
-- 4. OTOMATIS MEMBUAT 2 CONTOH AKUN ADMIN (SUPABASE AUTH + PROFILES)
-- Akun 1: azzwan.admin@anemiadetector.id  | Pass: AdminPekanbaru2026!
-- Akun 2: violita.admin@anemiadetector.id | Pass: BidanViolita2026!
-- ============================================================================
DO $$
DECLARE
  admin1_id UUID := '11111111-1111-4111-8111-111111111101';
  admin2_id UUID := '22222222-2222-4222-8222-222222222202';
BEGIN
  -- Admin 1: Mhd. Azzwan (Ketua Kelompok 2)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'azzwan.admin@anemiadetector.id') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      admin1_id,
      'authenticated',
      'authenticated',
      'azzwan.admin@anemiadetector.id',
      extensions.crypt('AdminPekanbaru2026!', extensions.gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Mhd. Azzwan (NIM 24401060)"}'::jsonb,
      NOW(), NOW(), '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      admin1_id,
      jsonb_build_object('sub', admin1_id::text, 'email', 'azzwan.admin@anemiadetector.id'),
      'email',
      admin1_id::text,
      NOW(), NOW(), NOW()
    );
  ELSE
    SELECT id INTO admin1_id FROM auth.users WHERE email = 'azzwan.admin@anemiadetector.id';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, jabatan, role)
  VALUES (
    admin1_id,
    'azzwan.admin@anemiadetector.id',
    'Mhd. Azzwan (NIM 24401060)',
    'Ketua Pelaksana Kelompok 2 - S1 Keperawatan',
    'admin'
  )
  ON CONFLICT (id) DO UPDATE SET role = 'admin';

  -- Admin 2: Bdn. Violita Dianatha Puteri, S.Tr.Keb., M.Keb (Dosen Pembimbing)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'violita.admin@anemiadetector.id') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      admin2_id,
      'authenticated',
      'authenticated',
      'violita.admin@anemiadetector.id',
      extensions.crypt('BidanViolita2026!', extensions.gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Bdn. Violita Dianatha Puteri, S.Tr.Keb., M.Keb"}'::jsonb,
      NOW(), NOW(), '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      admin2_id,
      jsonb_build_object('sub', admin2_id::text, 'email', 'violita.admin@anemiadetector.id'),
      'email',
      admin2_id::text,
      NOW(), NOW(), NOW()
    );
  ELSE
    SELECT id INTO admin2_id FROM auth.users WHERE email = 'violita.admin@anemiadetector.id';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, jabatan, role)
  VALUES (
    admin2_id,
    'violita.admin@anemiadetector.id',
    'Bdn. Violita Dianatha Puteri, S.Tr.Keb., M.Keb',
    'Dosen Pembimbing Lapangan',
    'admin'
  )
  ON CONFLICT (id) DO UPDATE SET role = 'admin';
END $$;
