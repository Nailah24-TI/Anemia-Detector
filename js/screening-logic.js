// ============================================================================
// INSTRUMEN SKRINING AWAL RISIKO ANEMIA & SISTEM SKORING KLINIS
// Disusun berdasarkan Pedoman Pencegahan & Penanggulangan Anemia Kemenkes RI
// ============================================================================

export const PEKANBARU_DISTRICTS = [
  "Binawidya",
  "Bukit Raya",
  "Kulim",
  "Lima Puluh",
  "Marpoyan Damai",
  "Payung Sekaki",
  "Pekanbaru Kota",
  "Rumbai",
  "Rumbai Barat",
  "Rumbai Timur",
  "Sail",
  "Senapelan",
  "Sukajadi",
  "Tenayan Raya",
  "Tuah Madani",
  "Luar Kota Pekanbaru"
];

export const TARGET_CATEGORIES = [
  "Remaja Putri",
  "Wanita Usia Subur (WUS)",
  "Ibu Hamil",
  "Masyarakat Umum"
];

export const SCREENING_QUESTIONS = [
  {
    id: "q1_5l_lelah",
    domain: "Gejala Klinis",
    category: "Gejala Klinis (5L)",
    question: "Apakah Anda sering merasa mudah lelah, lemah, atau tidak bertenaga meskipun hanya melakukan aktivitas ringan sehari-hari?",
    options: [
      { label: "Tidak pernah", score: 0 },
      { label: "Kadang-kadang (1–2 kali seminggu)", score: 1 },
      { label: "Sering / Hampir setiap hari", score: 2 }
    ]
  },
  {
    id: "q2_pusing",
    domain: "Gejala Klinis",
    category: "Gejala Klinis",
    question: "Apakah Anda sering mengalami pusing, sakit kepala ringan, atau pandangan berkunang-kunang (terutama saat berdiri dari posisi duduk/jongkok)?",
    options: [
      { label: "Tidak pernah", score: 0 },
      { label: "Kadang-kadang", score: 1 },
      { label: "Sering mengalami", score: 2 }
    ]
  },
  {
    id: "q3_konsentrasi",
    domain: "Gejala Klinis",
    category: "Gejala Klinis (5L)",
    question: "Apakah Anda merasa sulit berkonsentrasi, mudah mengantuk, atau daya ingat menurun saat belajar maupun bekerja?",
    options: [
      { label: "Tidak, konsentrasi baik", score: 0 },
      { label: "Kadang-kadang sulit fokus", score: 1 },
      { label: "Sering mengantuk & sulit fokus", score: 2 }
    ]
  },
  {
    id: "q4_pucat",
    domain: "Gejala Klinis",
    category: "Tanda Fisik",
    question: "Apakah kelopak mata bagian bawah (konjungtiva), bibir, wajah, atau telapak tangan/kuku Anda tampak lebih pucat dari biasanya?",
    options: [
      { label: "Tidak pucat (kemerahan normal)", score: 0 },
      { label: "Sedikit pucat / ragu-ragu", score: 1 },
      { label: "Ya, tampak jelas pucat", score: 2 }
    ]
  },
  {
    id: "q5_berdebar",
    domain: "Gejala Klinis",
    category: "Gejala Kardiorespirasi",
    question: "Apakah jantung Anda terasa berdebar-debar lebih cepat atau napas terasa pendek saat berjalan cepat atau menaiki tangga?",
    options: [
      { label: "Tidak pernah", score: 0 },
      { label: "Kadang-kadang saat aktivitas berat", score: 1 },
      { label: "Sering walau aktivitas ringan", score: 2 }
    ]
  },
  {
    id: "q6_zat_besi_hewani",
    domain: "Asupan Gizi & Penyerapan",
    category: "Pola Asupan Gizi",
    question: "Seberapa sering Anda mengonsumsi makanan sumber zat besi hewani (daging merah, hati ayam/sapi, ikan, atau telur) dalam seminggu?",
    options: [
      { label: "Sering (≥ 4 kali seminggu)", score: 0 },
      { label: "Jarang (1–3 kali seminggu)", score: 1 },
      { label: "Sangat jarang / Tidak pernah", score: 2 }
    ]
  },
  {
    id: "q7_sayur_vitc",
    domain: "Asupan Gizi & Penyerapan",
    category: "Pola Asupan Gizi",
    question: "Apakah Anda rutin mengonsumsi sayuran hijau (bayam, daun kelor, brokoli) disertai buah sumber Vitamin C (jeruk, jambu, pepaya)?",
    options: [
      { label: "Ya, rutin hampir setiap hari", score: 0 },
      { label: "Kadang-kadang saja", score: 1 },
      { label: "Jarang sekali", score: 2 }
    ]
  },
  {
    id: "q8_teh_kopi",
    domain: "Asupan Gizi & Penyerapan",
    category: "Kebiasaan Penghambat",
    question: "Apakah Anda memiliki kebiasaan minum teh, kopi, atau minuman berkafein bersamaan atau kurang dari 1 jam setelah makan utama?",
    options: [
      { label: "Tidak pernah / Selalu beri jeda > 2 jam", score: 0 },
      { label: "Kadang-kadang (1–3 kali seminggu)", score: 1 },
      { label: "Sering / Hampir setiap habis makan", score: 2 }
    ]
  },
  {
    id: "q9_menstruasi_hamil",
    domain: "Faktor Fisiologis & Riwayat",
    category: "Faktor Fisiologis",
    question: "Khusus Remaja Putri/WUS/Ibu Hamil: Apakah Anda mengalami menstruasi > 7 hari / darah sangat banyak, atau sedang hamil tanpa pemantauan Hb rutin?",
    options: [
      { label: "Tidak / Siklus normal / Tidak berlaku", score: 0 },
      { label: "Sedikit lebih banyak / kadang tidak teratur", score: 1 },
      { label: "Ya, haid deras > 7 hari atau hamil belum cek Hb", score: 2 }
    ]
  },
  {
    id: "q10_ttd",
    domain: "Suplementasi & Pola Hidup",
    category: "Suplementasi Zat Besi",
    question: "Apakah Anda rutin mengonsumsi Tablet Tambah Darah (TTD) sesuai anjuran tenaga kesehatan (1 tablet/minggu untuk remaja putri/WUS, atau harian untuk ibu hamil)?",
    options: [
      { label: "Ya, rutin sesuai anjuran / tidak diwajibkan", score: 0 },
      { label: "Minum tetapi sering lupa / tidak teratur", score: 1 },
      { label: "Tidak pernah mengonsumsi TTD", score: 2 }
    ]
  },
  {
    id: "q11_riwayat_anemia",
    domain: "Faktor Fisiologis & Riwayat",
    category: "Riwayat Kesehatan",
    question: "Apakah Anda pernah dinyatakan memiliki kadar Hemoglobin (Hb) rendah atau riwayat anemia dalam 6 bulan terakhir?",
    options: [
      { label: "Tidak pernah / Hasil cek Hb normal", score: 0 },
      { label: "Belum pernah periksa kadar Hb", score: 1 },
      { label: "Ya, pernah dinyatakan Hb rendah", score: 2 }
    ]
  },
  {
    id: "q12_pola_makan",
    domain: "Suplementasi & Pola Hidup",
    category: "Pola Hidup",
    question: "Apakah Anda sering melewatkan sarapan, menjalani diet ketat tanpa pengawasan gizi, atau mengalami penurunan nafsu makan?",
    options: [
      { label: "Tidak, pola makan teratur 3x sehari", score: 0 },
      { label: "Kadang-kadang melewatkan makan", score: 1 },
      { label: "Sering melewatkan makan / diet ketat", score: 2 }
    ]
  }
];

export function evaluateScreening(answersMap, respondentMeta) {
  let totalScore = 0;
  const maxScore = SCREENING_QUESTIONS.length * 2; // 24
  const detailedAnswers = [];
  const domainMap = {};

  SCREENING_QUESTIONS.forEach((q) => {
    const selectedScore = Number(answersMap[q.id] ?? 0);
    const matchedOpt = q.options.find((o) => o.score === selectedScore) || q.options[0];
    totalScore += selectedScore;
    detailedAnswers.push({
      id: q.id,
      category: q.category,
      domain: q.domain,
      question: q.question,
      answerLabel: matchedOpt.label,
      score: selectedScore
    });

    if (!domainMap[q.domain]) {
      domainMap[q.domain] = { name: q.domain, score: 0, max: 0 };
    }
    domainMap[q.domain].score += selectedScore;
    domainMap[q.domain].max += 2;
  });

  const domainBreakdown = Object.values(domainMap).map((d) => ({
    ...d,
    percentage: d.max ? Math.round((d.score / d.max) * 100) : 0
  }));

  const percentage = Math.round((totalScore / maxScore) * 100);

  let riskCategory = "Risiko Rendah";
  let riskLevelCode = "low";
  let summaryHeadline = "Indikasi Risiko Anemia Rendah";
  let description =
    "Berdasarkan jawaban Anda, keluhan dan faktor risiko anemia saat ini tergolong minimal. Pertahankan gaya hidup sehat dan asupan gizi seimbang.";
  let recommendations = [
    "Pertahankan pola makan gizi seimbang dengan protein hewani (ikan, telur, ayam, daging) dan sayuran hijau setiap hari.",
    "Bagi Remaja Putri & WUS, tetap konsumsi 1 Tablet Tambah Darah (TTD) setiap minggu secara rutin.",
    "Beri jeda minimal 2 jam jika ingin mengonsumsi teh atau kopi setelah makan agar penyerapan zat besi tetap optimal.",
    "Lakukan pemeriksaan kesehatan berkala minimal setiap 6 bulan sekali."
  ];

  if (totalScore >= 8 && totalScore <= 15) {
    riskCategory = "Risiko Sedang";
    riskLevelCode = "medium";
    summaryHeadline = "Terdeteksi Indikasi Risiko Anemia Sedang";
    description =
      "Anda memiliki beberapa gejala awal atau faktor risiko yang berkaitan dengan penurunan kadar hemoglobin. Diperlukan perbaikan pola gizi dan pemeriksaan kadar Hb untuk memastikan kondisi darah Anda.";
    recommendations = [
      "Segera periksakan kadar Hemoglobin (Hb) Anda di Puskesmas, Klinik, Praktik Bidan, atau Laboratorium Kesehatan terdekat di Kota Pekanbaru.",
      "Tingkatkan asupan makanan kaya zat besi (hati ayam, daging merah, bayam, daun kelor, kacang-kacangan) disertai buah tinggi Vitamin C (jeruk, jambu biji).",
      "Hentikan kebiasaan minum teh atau kopi bersamaan dengan waktu makan utama.",
      "Konsultasikan kepatuhan konsumsi Tablet Tambah Darah (TTD) dengan bidan atau petugas gizi Puskesmas."
    ];
  } else if (totalScore >= 16) {
    riskCategory = "Risiko Tinggi";
    riskLevelCode = "high";
    summaryHeadline = "Indikasi Risiko Anemia Tinggi — Perlu Pemeriksaan Hb Segera";
    description =
      "Jawaban Anda menunjukkan akumulasi gejala klinis (seperti 5L, pusing, pucat) dan/atau faktor risiko yang tinggi terhadap anemia. Sangat disarankan segera berkonsultasi dengan tenaga kesehatan.";
    recommendations = [
      "SEGERA kunjungi Puskesmas, Praktik Bidan, Klinik, atau Dokter terdekat untuk melakukan tes darah kadar Hemoglobin (Hb) secara akurat.",
      "Jangan memulai atau menghentikan obat/suplemen dosis tinggi secara mandiri tanpa arahan tenaga kesehatan.",
      "Perbaiki pola makan harian dengan menu tinggi zat besi heme (hati, daging merah, ikan, telur) dan sumber Vitamin C.",
      "Jika Anda sedang hamil atau mengalami perdarahan menstruasi sangat banyak, sampaikan keluhan ini secara lengkap kepada bidan atau dokter pemeriksa."
    ];
  }

  if (respondentMeta?.kategori_pengguna === "Ibu Hamil" && riskLevelCode !== "low") {
    recommendations.unshift(
      "Perhatian Khusus Ibu Hamil: Anemia pada kehamilan memerlukan pemantauan intensif oleh Bidan atau Dokter Kandungan (Sp.OG) melalui pemeriksaan ANC terpadu."
    );
  }

  return {
    totalScore,
    maxScore,
    percentage,
    riskCategory,
    riskLevelCode,
    summaryHeadline,
    description,
    recommendations,
    detailedAnswers,
    domainBreakdown
  };
}
