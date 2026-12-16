// ============================================================================
// MATERI EDUKASI ANEMIA & DATA INTERAKTIF - KEMENKES RI (2021, 2023) & WHO (2025)
// ============================================================================

export const HB_THRESHOLDS = [
  {
    id: "remaja_putri",
    label: "Remaja Putri (≥ 12 thn)",
    normalMin: 12.0,
    mildMin: 11.0,
    moderateMin: 8.0,
    normalText: "≥ 12,0 g/dL",
    anemiaText: "< 12,0 g/dL",
    clinicalNote:
      "Remaja putri rentan mengalami defisiensi besi akibat pertumbuhan pesat dan kehilangan darah menstruasi setiap bulan. Dianjurkan minum 1 Tablet Tambah Darah (TTD) per minggu."
  },
  {
    id: "wus",
    label: "Wanita Usia Subur (WUS)",
    normalMin: 12.0,
    mildMin: 11.0,
    moderateMin: 8.0,
    normalText: "≥ 12,0 g/dL",
    anemiaText: "< 12,0 g/dL",
    clinicalNote:
      "Menjaga kadar Hb optimal sebelum kehamilan sangat penting untuk mencegah komplikasi persalinan dan berat badan lahir rendah (BBLR)."
  },
  {
    id: "bumil_t1_t3",
    label: "Ibu Hamil (Trimester I & III)",
    normalMin: 11.0,
    mildMin: 10.0,
    moderateMin: 7.0,
    normalText: "≥ 11,0 g/dL",
    anemiaText: "< 11,0 g/dL",
    clinicalNote:
      "Kebutuhan zat besi meningkat drastis untuk perkembangan janin dan plasenta. Pemeriksaan Hb rutin melalui layanan ANC terpadu di Puskesmas/Bidan wajib dilakukan."
  },
  {
    id: "bumil_t2",
    label: "Ibu Hamil (Trimester II)",
    normalMin: 10.5,
    mildMin: 9.5,
    moderateMin: 7.0,
    normalText: "≥ 10,5 g/dL",
    anemiaText: "< 10,5 g/dL",
    clinicalNote:
      "Pada trimester II terjadi hemodilusi (pengenceran darah fisiologis), sehingga ambang batas normal Hb sedikit lebih rendah dibandingkan trimester I dan III."
  },
  {
    id: "pria",
    label: "Laki-laki Dewasa (≥ 15 thn)",
    normalMin: 13.0,
    mildMin: 11.0,
    moderateMin: 8.0,
    normalText: "≥ 13,0 g/dL",
    anemiaText: "< 13,0 g/dL",
    clinicalNote:
      "Meski tidak mengalami menstruasi, laki-laki tetap berisiko anemia bila asupan zat besi rendah, mengalami gangguan penyerapan, atau kehilangan darah kronis."
  }
];

export const FIVE_L_SYMPTOMS = [
  {
    id: "lemah",
    code: "L1",
    title: "Lemah",
    subtitle: "Penurunan kekuatan fisik",
    detail:
      "Otot tidak mendapat pasokan oksigen yang cukup dari hemoglobin, sehingga tubuh terasa lemah bahkan saat melakukan pekerjaan ringan."
  },
  {
    id: "letih",
    code: "L2",
    title: "Letih",
    subtitle: "Kelelahan berkepanjangan",
    detail:
      "Rasa capek tidak hilang meski sudah beristirahat cukup. Aktivitas sekolah, kuliah, atau kerja terasa jauh lebih berat dari biasanya."
  },
  {
    id: "lesu",
    code: "L3",
    title: "Lesu",
    subtitle: "Kurang bersemangat",
    detail:
      "Penurunan metabolisme energi membuat seseorang tampak tidak bugar, kurang bergairah beraktivitas, dan enggan bergerak aktif."
  },
  {
    id: "lelah",
    code: "L4",
    title: "Lelah",
    subtitle: "Napas pendek & cepat lelah",
    detail:
      "Jantung harus memompa lebih cepat untuk mengompensasi rendahnya oksigen darah, memicu detak jantung cepat dan mudah terengah-engah."
  },
  {
    id: "lalai",
    code: "L5",
    title: "Lalai",
    subtitle: "Sulit fokus & mengantuk",
    detail:
      "Otak sangat sensitif terhadap kekurangan oksigen, menimbulkan gejala sulit berkonsentrasi, mudah lupa, dan sering mengantuk di siang hari."
  },
  {
    id: "pucat",
    code: "Fisik",
    title: "Tanda Pucat",
    subtitle: "Konjungtiva, bibir & kuku",
    detail:
      "Berkurangnya pigmen merah hemoglobin terlihat jelas pada bagian kelopak mata bawah (konjungtiva), bibir, lidah, dan bantalan kuku tangan."
  }
];

export const MYTH_VS_FACT = [
  {
    myth: "Anemia sama dengan tekanan darah rendah (hipotensi).",
    fact: "Berbeda. Anemia adalah kurangnya kadar hemoglobin atau sel darah merah (diukur dalam g/dL), sedangkan tekanan darah rendah adalah rendahnya tekanan pompa darah (diukur dalam mmHg). Orang dengan tekanan darah normal atau tinggi tetap bisa mengalami anemia."
  },
  {
    myth: "Minum teh manis setelah makan membantu menambah tenaga dan darah.",
    fact: "Keliru. Teh mengandung tanin dan kopi mengandung kafein yang dapat menghambat penyerapan zat besi hingga 50–60% bila diminum bersamaan atau kurang dari 1–2 jam setelah makan."
  },
  {
    myth: "Tablet Tambah Darah (TTD) hanya diperlukan oleh ibu hamil.",
    fact: "Tidak tepat. Kemenkes RI menganjurkan Remaja Putri dan Wanita Usia Subur mengonsumsi 1 tablet TTD setiap minggu sepanjang tahun untuk mengganti kehilangan zat besi saat menstruasi dan mencegah stunting sejak hulu."
  },
  {
    myth: "Jika tidak merasa pusing, berarti pasti bebas dari anemia.",
    fact: "Anemia ringan sering kali tidak menimbulkan keluhan berat yang disadari. Pemeriksaan kadar Hemoglobin (Hb) di Puskesmas atau fasilitas kesehatan tetap menjadi satu-satunya cara pasti mengetahui status anemia."
  }
];

export const NUTRITION_PAIRINGS = {
  optimal: {
    title: "Kombinasi Penyerapan Optimal (+Vitamin C)",
    badge: "Penyerapan Meningkat",
    status: "good",
    examples: [
      "Hati ayam / daging merah + tumis bayam + perasan jeruk nipis atau buah jambu biji",
      "Ikan kembung / telur + sayur daun kelor + potongan pepaya atau tomat segar",
      "Konsumsi Tablet Tambah Darah (TTD) dengan air putih atau jus buah kaya Vitamin C"
    ],
    explanation:
      "Vitamin C (asam askorbat) mengubah zat besi non-heme menjadi bentuk yang jauh lebih mudah diserap oleh usus halus, sekaligus melawan zat penghambat."
  },
  inhibited: {
    title: "Kombinasi Penghambat Penyerapan (Hindari Bersamaan)",
    badge: "Penyerapan Turun 50–60%",
    status: "warn",
    examples: [
      "Makan lauk daging/sayur hijau lalu langsung minum es teh manis atau kopi",
      "Mengonsumsi Tablet Tambah Darah (TTD) bersamaan dengan susu, teh, atau kopi",
      "Mengonsumsi makanan tinggi kalsium atau suplemen antasida tepat bersamaan dengan TTD"
    ],
    explanation:
      "Senyawa tanin (teh), polifenol/kafein (kopi), serta kalsium berlebih mengikat zat besi di saluran cerna sehingga terbuang sebelum sempat diserap tubuh. Beri jeda minimal 2 jam."
  }
};

export const EDUCATION_MODULES = [
  {
    id: "pengertian",
    badge: "Dasar Medis",
    title: "Apa Itu Anemia & Kadar Hb Normal?",
    summary:
      "Anemia adalah kondisi ketika kadar hemoglobin (Hb) dalam sel darah merah berada di bawah batas normal, sehingga kemampuan darah mengangkut oksigen ke seluruh jaringan tubuh menurun.",
    points: [
      "Hemoglobin (Hb) berfungsi mengikat oksigen dari paru-paru untuk diedarkan ke otak, otot, dan organ vital lainnya.",
      "Kekurangan oksigen jaringan menyebabkan tubuh cepat merasa lelah, pusing, dan sulit berkonsentrasi.",
      "Anemia paling sering disebabkan oleh defisiensi (kekurangan) zat besi, asam folat, vitamin B12, atau kehilangan darah berlebih."
    ],
    tableTitle: "Ambang Batas Kadar Hemoglobin Normal (WHO & Kemenkes RI)",
    tableHeaders: ["Kelompok Sasaran", "Kadar Hb Normal", "Kategori Anemia"],
    tableRows: [
      ["Remaja Putri (≥ 12 tahun)", "≥ 12,0 g/dL", "< 12,0 g/dL"],
      ["Wanita Usia Subur (Tidak Hamil)", "≥ 12,0 g/dL", "< 12,0 g/dL"],
      ["Ibu Hamil (Trimester I & III)", "≥ 11,0 g/dL", "< 11,0 g/dL"],
      ["Ibu Hamil (Trimester II)", "≥ 10,5 g/dL", "< 10,5 g/dL"],
      ["Laki-laki Dewasa (≥ 15 tahun)", "≥ 13,0 g/dL", "< 13,0 g/dL"]
    ]
  },
  {
    id: "gejala",
    badge: "Deteksi Dini",
    title: "Mengenali Gejala 5L & Tanda Fisik",
    summary:
      "Banyak remaja putri dan wanita usia subur menganggap gejala anemia sebagai kelelahan biasa. Kenali tanda khas 5L serta pemeriksaan fisik sederhana sejak dini.",
    points: [
      "5L (Lemah, Letih, Lesu, Lelah, Lalai): Tubuh terasa tidak bertenaga, mengantuk di kelas atau tempat kerja, dan penurunan fokus.",
      "Pusing & Berkunang-kunang: Terutama saat berubah posisi dari duduk atau jongkok ke berdiri.",
      "Tanda Pucat Fisik: Kelopak mata bagian bawah (konjungtiva), bibir, lidah, bantalan kuku, dan telapak tangan tampak pucat.",
      "Keluhan Penyerta: Jantung berdebar lebih cepat saat beraktivitas ringan, napas pendek, serta tangan dan kaki terasa dingin."
    ],
    highlightBox: {
      title: "Batasan Pemeriksaan Klinis",
      text: "Gejala fisik saja tidak cukup untuk menegakkan diagnosis medis. Kepastian anemia hanya dapat ditentukan melalui pemeriksaan kadar Hemoglobin (Hb) di Puskesmas, Klinik, Praktik Bidan, atau Laboratorium Kesehatan."
    }
  },
  {
    id: "penyebab",
    badge: "Faktor Risiko",
    title: "Penyebab & Dampak pada Remaja & Ibu Hamil",
    summary:
      "Remaja putri dan ibu hamil merupakan kelompok paling rentan mengalami anemia defisiensi besi karena kebutuhan fisiologis yang meningkat.",
    points: [
      "Kehilangan Darah Menstruasi: Remaja putri kehilangan zat besi setiap bulan saat haid, terutama bila durasi haid panjang (> 7 hari) atau volume darah banyak.",
      "Asupan Zat Besi Kurang: Pola diet ketat, jarang mengonsumsi lauk hewani (daging, hati, ikan, telur), atau sering melewatkan sarapan.",
      "Kebiasaan Penghambat Penyerapan: Minum teh atau kopi bersamaan/dekatan dengan waktu makan (tanin dan kafein menghambat penyerapan zat besi hingga 50–60%).",
      "Dampak Jangka Panjang: Menurunkan prestasi belajar dan imunitas pada remaja; meningkatkan risiko perdarahan, kelahiran prematur, dan BBLR pada ibu hamil."
    ]
  },
  {
    id: "pencegahan",
    badge: "Panduan Gizi & TTD",
    title: "Pencegahan: Gizi Zat Besi & Tablet Tambah Darah",
    summary:
      "Anemia dapat dicegah secara efektif melalui kombinasi gizi seimbang kaya zat besi, konsumsi Vitamin C, serta kepatuhan minum Tablet Tambah Darah (TTD).",
    points: [
      "Sumber Zat Besi Heme (Mudah Diserap Tubuh): Hati ayam/sapi, daging merah tanpa lemak, ikan kembung/tongkol, ayam, dan kuning telur.",
      "Sumber Zat Besi Non-Heme: Bayam, daun kelor, brokoli, tempe, tahu, dan kacang hijau.",
      "Optimalkan dengan Vitamin C: Konsumsi jeruk, jambu biji, pepaya, atau tomat setelah makan untuk melipatgandakan penyerapan zat besi.",
      "Aturan Tablet Tambah Darah (TTD): Remaja putri dan WUS dianjurkan minum 1 tablet TTD setiap minggu sepanjang tahun; Ibu hamil minimal 90 tablet selama kehamilan. Hindari minum TTD dengan teh, kopi, atau susu."
    ]
  }
];
