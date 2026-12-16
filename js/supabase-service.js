// ============================================================================
// LAYER LAYANAN DATABASE & AUTENTIKASI SUPABASE
// Mendukung koneksi penuh ke Supabase PostgreSQL + Supabase Auth,
// serta fallback LocalStorage bila offline / kunci API belum diisi.
// ============================================================================

import { SUPABASE_CONFIG, isSupabaseConfigured } from "./supabase-config.js";

const LOCAL_KEYS = {
  RESPONSES: "ad_pku_screening_responses_v1",
  EVALUATIONS: "ad_pku_user_evaluations_v1",
  ADMIN_SESSION: "ad_pku_admin_session_v1",
  CUSTOM_ADMINS: "ad_pku_custom_admins_v1"
};

// Fallback lokal terenkripsi (SHA-256) bila mode offline tanpa Supabase
const LOCAL_ADMIN_DIRECTORY = [
  {
    name: "Mhd. Azzwan (NIM 24401060)",
    email: "azzwan.admin@anemiadetector.id",
    pwHash: "d0b54e22fe9018bc91476c6303b772487525cde35de3d2ecd796ecf052525efc",
    role: "admin",
    jabatan: "Ketua Kelompok 2 - S1 Keperawatan"
  },
  {
    name: "Bdn. Violita Dianatha Puteri, S.Tr.Keb., M.Keb",
    email: "violita.admin@anemiadetector.id",
    pwHash: "d9e8b6513e869deab4b14bb6f1676c745cde156194dcde3ce4c0ddd75059f93c",
    role: "admin",
    jabatan: "Dosen Pembimbing Lapangan"
  }
];

let supabaseClient = null;

function getClient() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient && window.supabase) {
    supabaseClient = window.supabase.createClient(
      SUPABASE_CONFIG.SUPABASE_URL,
      SUPABASE_CONFIG.SUPABASE_ANON_KEY
    );
  }
  return supabaseClient;
}

export function getConnectionMode() {
  return isSupabaseConfigured() && window.supabase ? "supabase" : "local";
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ============================================================================
// SEED DATA AWAL (HANYA UNTUK MODE SIMULASI LOKAL)
// ============================================================================
function ensureLocalSeedData() {
  const existing = localStorage.getItem(LOCAL_KEYS.RESPONSES);
  if (!existing) {
    const seed = [
      {
        id: "demo-1001",
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        nama_responden: "Nabila Putri R.",
        usia: 17,
        kategori_pengguna: "Remaja Putri",
        instansi_sekolah: "SMAN 8 Pekanbaru",
        kecamatan: "Sail",
        skor_total: 17,
        skor_maksimal: 24,
        persentase_risiko: 71,
        kategori_risiko: "Risiko Tinggi",
        rekomendasi_utama: "Segera cek kadar Hb di Puskesmas/Klinik terdekat",
        persetujuan_privasi: true,
        jawaban_json: [
          { question: "Keluhan mudah lelah dan lemah (5L)", answerLabel: "Sering / Hampir setiap hari", score: 2 },
          { question: "Pusing / pandangan berkunang-kunang", answerLabel: "Sering mengalami", score: 2 },
          { question: "Kelopak mata bawah / telapak tangan pucat", answerLabel: "Ya, tampak jelas pucat", score: 2 },
          { question: "Kepatuhan Tablet Tambah Darah (TTD)", answerLabel: "Tidak pernah mengonsumsi TTD", score: 2 }
        ]
      },
      {
        id: "demo-1002",
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        nama_responden: "Aulia Rahmawati",
        usia: 20,
        kategori_pengguna: "Wanita Usia Subur (WUS)",
        instansi_sekolah: "Institut Kesehatan Payung Negeri Pekanbaru",
        kecamatan: "Tuah Madani",
        skor_total: 11,
        skor_maksimal: 24,
        persentase_risiko: 46,
        kategori_risiko: "Risiko Sedang",
        rekomendasi_utama: "Perbaiki asupan zat besi & jadwalkan cek Hb",
        persetujuan_privasi: true,
        jawaban_json: [
          { question: "Keluhan mudah lelah dan lemah (5L)", answerLabel: "Kadang-kadang (1–2 kali seminggu)", score: 1 },
          { question: "Kebiasaan minum teh/kopi setelah makan", answerLabel: "Sering / Hampir setiap habis makan", score: 2 }
        ]
      },
      {
        id: "demo-1003",
        created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
        nama_responden: "Siti Aminah",
        usia: 27,
        kategori_pengguna: "Ibu Hamil",
        instansi_sekolah: "Puskesmas Simpang Tiga",
        kecamatan: "Bukit Raya",
        skor_total: 6,
        skor_maksimal: 24,
        persentase_risiko: 25,
        kategori_risiko: "Risiko Rendah",
        rekomendasi_utama: "Pertahankan pola gizi seimbang & TTD rutin",
        persetujuan_privasi: true,
        jawaban_json: [
          { question: "Kepatuhan Tablet Tambah Darah (TTD)", answerLabel: "Ya, rutin sesuai anjuran", score: 0 }
        ]
      },
      {
        id: "demo-1004",
        created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        nama_responden: "Zahra Maharani",
        usia: 16,
        kategori_pengguna: "Remaja Putri",
        instansi_sekolah: "MAN 2 Model Pekanbaru",
        kecamatan: "Sukajadi",
        skor_total: 13,
        skor_maksimal: 24,
        persentase_risiko: 54,
        kategori_risiko: "Risiko Sedang",
        rekomendasi_utama: "Perbaiki asupan zat besi & jadwalkan cek Hb",
        persetujuan_privasi: true,
        jawaban_json: []
      }
    ];
    localStorage.setItem(LOCAL_KEYS.RESPONSES, JSON.stringify(seed));
  }
}

// ============================================================================
// 1. SIMPAN HASIL SKRINING RESPONDEN
// ============================================================================
export async function saveScreeningResponse(payload) {
  const client = getClient();

  if (client) {
    const { data, error } = await client
      .from("screening_responses")
      .insert([payload])
      .select()
      .single();

    if (error) throw new Error("Gagal menyimpan ke Supabase: " + error.message);
    return data;
  }

  ensureLocalSeedData();
  const list = JSON.parse(localStorage.getItem(LOCAL_KEYS.RESPONSES) || "[]");
  const newItem = {
    id: "loc-" + Date.now(),
    created_at: new Date().toISOString(),
    ...payload
  };
  list.unshift(newItem);
  localStorage.setItem(LOCAL_KEYS.RESPONSES, JSON.stringify(list));
  return newItem;
}

// ============================================================================
// 2. SIMPAN EVALUASI PENGGUNA
// ============================================================================
export async function saveUserEvaluation(evalPayload) {
  const client = getClient();

  if (client) {
    const { data, error } = await client
      .from("user_evaluations")
      .insert([evalPayload])
      .select()
      .single();

    if (error) throw new Error("Gagal menyimpan evaluasi ke Supabase: " + error.message);
    return data;
  }

  const list = JSON.parse(localStorage.getItem(LOCAL_KEYS.EVALUATIONS) || "[]");
  const newItem = {
    id: "eval-" + Date.now(),
    created_at: new Date().toISOString(),
    ...evalPayload
  };
  list.unshift(newItem);
  localStorage.setItem(LOCAL_KEYS.EVALUATIONS, JSON.stringify(list));
  return newItem;
}

// ============================================================================
// 3. AUTENTIKASI ADMIN (SUPABASE AUTH + VERIFIKASI ROLE ADMIN)
// ============================================================================
export async function loginAdmin(email, password) {
  const client = getClient();

  if (client) {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password: password
    });

    if (error) {
      throw new Error("Email atau kata sandi administrator tidak sesuai.");
    }

    const { data: profile, error: profError } = await client
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (profError || !profile || profile.role !== "admin") {
      await client.auth.signOut();
      throw new Error("Akses ditolak: Akun Anda tidak memiliki hak akses admin.");
    }

    return {
      user: data.user,
      profile
    };
  }

  const inputHash = await sha256Hex(password);
  const matched = LOCAL_ADMIN_DIRECTORY.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.pwHash === inputHash
  );

  if (!matched) {
    throw new Error("Email atau kata sandi administrator tidak sesuai.");
  }

  const sessionObj = {
    user: { id: "local-admin-" + matched.email, email: matched.email },
    profile: {
      email: matched.email,
      full_name: matched.name,
      jabatan: matched.jabatan || "Administrator",
      role: "admin"
    }
  };
  localStorage.setItem(LOCAL_KEYS.ADMIN_SESSION, JSON.stringify(sessionObj));
  return sessionObj;
}

export async function getCurrentAdminSession() {
  const client = getClient();

  if (client) {
    const { data } = await client.auth.getSession();
    if (!data?.session?.user) return null;

    const { data: profile } = await client
      .from("profiles")
      .select("*")
      .eq("id", data.session.user.id)
      .single();

    if (profile && profile.role === "admin") {
      return { user: data.session.user, profile };
    }
    return null;
  }

  const raw = localStorage.getItem(LOCAL_KEYS.ADMIN_SESSION);
  return raw ? JSON.parse(raw) : null;
}

export async function logoutAdmin() {
  const client = getClient();
  if (client) {
    await client.auth.signOut();
  }
  localStorage.removeItem(LOCAL_KEYS.ADMIN_SESSION);
}

// ============================================================================
// 4. REKAPITULASI DATA RESPONDEN & EVALUASI (KHUSUS ADMIN)
// ============================================================================
export async function fetchAllScreeningResponses() {
  const client = getClient();

  if (client) {
    const { data, error } = await client
      .from("screening_responses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Gagal memuat rekap responden: " + error.message);
    return data || [];
  }

  ensureLocalSeedData();
  return JSON.parse(localStorage.getItem(LOCAL_KEYS.RESPONSES) || "[]");
}

export async function deleteScreeningResponse(id) {
  const client = getClient();

  if (client) {
    const { error } = await client
      .from("screening_responses")
      .delete()
      .eq("id", id);

    if (error) throw new Error("Gagal menghapus data: " + error.message);
    return true;
  }

  const list = JSON.parse(localStorage.getItem(LOCAL_KEYS.RESPONSES) || "[]");
  const filtered = list.filter((item) => item.id !== id);
  localStorage.setItem(LOCAL_KEYS.RESPONSES, JSON.stringify(filtered));
  return true;
}

export async function fetchAllEvaluations() {
  const client = getClient();

  if (client) {
    const { data, error } = await client
      .from("user_evaluations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Gagal memuat data evaluasi: " + error.message);
    return data || [];
  }

  return JSON.parse(localStorage.getItem(LOCAL_KEYS.EVALUATIONS) || "[]");
}

export async function fetchAdminList() {
  const client = getClient();

  if (client) {
    const { data, error } = await client
      .from("profiles")
      .select("*")
      .eq("role", "admin")
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) return data;
  }

  return LOCAL_ADMIN_DIRECTORY.map((a) => ({
    email: a.email,
    full_name: a.name,
    jabatan: a.jabatan || "Admin Kelompok 2",
    role: "admin"
  }));
}
