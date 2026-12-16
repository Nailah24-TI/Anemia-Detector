// ============================================================================
// MAIN APPLICATION CONTROLLER - ANEMIA DETECTOR PEKANBARU
// ============================================================================

import {
  EDUCATION_MODULES,
  HB_THRESHOLDS,
  FIVE_L_SYMPTOMS,
  MYTH_VS_FACT,
  NUTRITION_PAIRINGS
} from "./education-data.js";
import {
  PEKANBARU_DISTRICTS,
  TARGET_CATEGORIES,
  SCREENING_QUESTIONS,
  evaluateScreening
} from "./screening-logic.js";
import {
  getConnectionMode,
  saveScreeningResponse,
  saveUserEvaluation,
  loginAdmin,
  getCurrentAdminSession,
  logoutAdmin,
  fetchAllScreeningResponses,
  deleteScreeningResponse,
  fetchAllEvaluations,
  fetchAdminList
} from "./supabase-service.js";

// State Aplikasi
const state = {
  currentView: "home",
  activeHbGroupId: HB_THRESHOLDS[0].id,
  activeHbValue: 11.8,
  activeFiveLId: FIVE_L_SYMPTOMS[0].id,
  openMythIndex: 0,
  activeEduTab: EDUCATION_MODULES[0].id,
  activeNutritionMode: "optimal",
  screeningStep: 1,
  consentGiven: false,
  respondentMeta: {
    nama_responden: "",
    usia: "",
    kategori_pengguna: "Remaja Putri",
    instansi_sekolah: "",
    kecamatan: "Binawidya"
  },
  answers: {},
  lastResult: null,
  lastSavedId: null,
  evaluationSubmitted: false,
  evalRatings: {
    fungsi: 5,
    kemudahan: 5,
    kejelasan: 5,
    pemahaman: 5,
    tampilan: 5
  },
  adminSession: null,
  responsesCache: [],
  evaluationsCache: [],
  adminsCache: [],
  charts: {
    riskChart: null,
    categoryChart: null
  }
};

// ============================================================================
// INISIALISASI HALAMAN
// ============================================================================
document.addEventListener("DOMContentLoaded", async () => {
  updateConnectionBadge();
  setupNavigation();
  initHbChecker();
  initFiveLExplorer();
  initMythVsFact();
  initQuickScreenCategoryButtons();
  renderEducationSection();
  initNutritionSimulator();
  renderScreeningWizard();
  setupAdminLoginForm();

  const session = await getCurrentAdminSession();
  if (session) {
    state.adminSession = session;
    updateAdminNavState();
  }
});

function updateConnectionBadge() {
  const mode = getConnectionMode();
  const badge = document.getElementById("db-status-badge");
  if (!badge) return;

  if (mode === "supabase") {
    badge.className = "status-pill status-connected";
    badge.innerHTML = `<span class="dot"></span><span class="status-text">Cloud Terhubung</span>`;
  } else {
    badge.className = "status-pill status-local";
    badge.innerHTML = `<span class="dot"></span><span class="status-text">Mode Lokal</span>`;
  }
}

// ============================================================================
// NAVIGASI SPA & MOBILE MENU
// ============================================================================
function setupNavigation() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const target = btn.getAttribute("data-nav");
      navigateTo(target);
      document.getElementById("mobile-menu")?.classList.add("hidden");
    });
  });

  const mobileToggle = document.getElementById("mobile-menu-btn");
  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      document.getElementById("mobile-menu")?.classList.toggle("hidden");
    });
  }
}

window.navigateTo = async function (viewName) {
  state.currentView = viewName;

  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.add("hidden");
  });

  const targetSec = document.getElementById(`view-${viewName}`);
  if (targetSec) {
    targetSec.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.getAttribute("data-nav") === viewName) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  if (viewName === "admin") {
    if (state.adminSession) {
      showAdminDashboard();
      await loadAdminDashboardData();
    } else {
      showAdminLoginBox();
    }
  }
};

function initQuickScreenCategoryButtons() {
  document.querySelectorAll(".quick-screen-cat").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-category");
      if (cat && TARGET_CATEGORIES.includes(cat)) {
        state.respondentMeta.kategori_pengguna = cat;
        if (state.screeningStep === 2) {
          renderScreeningWizard();
        }
      }
      window.navigateTo("skrining");
    });
  });
}

// ============================================================================
// HOME INTERACTIVE WIDGET 1: SIMULASI AMBANG BATAS HB WHO
// ============================================================================
function initHbChecker() {
  const tabsEl = document.getElementById("hb-group-tabs");
  const sliderEl = document.getElementById("hb-slider");
  if (!tabsEl || !sliderEl) return;

  const renderTabs = () => {
    tabsEl.innerHTML = HB_THRESHOLDS.map(
      (g) => `
        <button
          type="button"
          class="hb-group-btn ${g.id === state.activeHbGroupId ? "active" : ""}"
          data-hb-group="${g.id}"
        >
          ${g.label.split(" (")[0]}
        </button>
      `
    ).join("");

    tabsEl.querySelectorAll(".hb-group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeHbGroupId = btn.getAttribute("data-hb-group");
        renderTabs();
        updateHbDisplay();
      });
    });
  };

  const updateHbDisplay = () => {
    const group =
      HB_THRESHOLDS.find((g) => g.id === state.activeHbGroupId) || HB_THRESHOLDS[0];
    const val = Number(state.activeHbValue);

    document.getElementById("hb-value-display").textContent = val.toFixed(1);
    document.getElementById("hb-cutoff-hint").textContent = `Batas normal: ${group.normalText}`;
    document.getElementById("hb-target-tag").textContent = group.label;
    document.getElementById("hb-clinical-note").textContent = group.clinicalNote;

    const readout = document.getElementById("hb-readout-badge");
    const pill = document.getElementById("hb-status-pill");

    let statusText = "Normal";
    let readoutCls = "state-normal";
    let pillCls = "badge-green";

    if (val < group.moderateMin) {
      statusText = "Anemia Berat (Perlu Penanganan Segera)";
      readoutCls = "state-severe";
      pillCls = "badge-red";
    } else if (val < group.mildMin) {
      statusText = "Anemia Sedang";
      readoutCls = "state-mod";
      pillCls = "badge-amber";
    } else if (val < group.normalMin) {
      statusText = "Anemia Ringan";
      readoutCls = "state-mild";
      pillCls = "badge-amber";
    }

    readout.className = `hb-readout ${readoutCls}`;
    pill.className = `hb-status-pill ${pillCls}`;
    pill.textContent = statusText;
  };

  sliderEl.addEventListener("input", (e) => {
    state.activeHbValue = Number(e.target.value);
    updateHbDisplay();
  });

  renderTabs();
  updateHbDisplay();
}

// ============================================================================
// HOME INTERACTIVE WIDGET 2: EKSPLORASI GEJALA 5L
// ============================================================================
function initFiveLExplorer() {
  const pillsEl = document.getElementById("five-l-pills");
  const detailEl = document.getElementById("five-l-detail");
  if (!pillsEl || !detailEl) return;

  const render = () => {
    pillsEl.innerHTML = FIVE_L_SYMPTOMS.map(
      (item) => `
        <button
          type="button"
          class="five-l-btn ${item.id === state.activeFiveLId ? "active" : ""}"
          data-fivel-id="${item.id}"
        >
          <span class="five-l-code">${item.code}</span>
          <strong>${item.title}</strong>
          <span>${item.subtitle}</span>
        </button>
      `
    ).join("");

    const active =
      FIVE_L_SYMPTOMS.find((s) => s.id === state.activeFiveLId) || FIVE_L_SYMPTOMS[0];

    detailEl.innerHTML = `
      <div>
        <div class="five-l-detail-head">
          <div class="five-l-detail-badge">${active.code}</div>
          <div>
            <span class="pill-crimson" style="margin-bottom:4px;">Manifestasi Klinis Anemia</span>
            <h3>${active.title} — ${active.subtitle}</h3>
          </div>
        </div>
        <p>${active.detail}</p>
      </div>
      <div class="five-l-cta-bar">
        <span>Mengalami gejala ini dalam 2–4 minggu terakhir?</span>
        <button type="button" class="btn btn-primary" onclick="navigateTo('skrining')">
          Cek Risiko Sekarang →
        </button>
      </div>
    `;

    pillsEl.querySelectorAll(".five-l-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeFiveLId = btn.getAttribute("data-fivel-id");
        render();
      });
    });
  };

  render();
}

// ============================================================================
// HOME INTERACTIVE WIDGET 3: MITOS VS FAKTA ACCORDION
// ============================================================================
function initMythVsFact() {
  const container = document.getElementById("myth-fact-list");
  if (!container) return;

  const render = () => {
    container.innerHTML = MYTH_VS_FACT.map((item, idx) => {
      const isOpen = state.openMythIndex === idx;
      return `
        <div class="myth-card ${isOpen ? "open" : ""}">
          <button type="button" class="myth-trigger" data-myth-idx="${idx}" aria-expanded="${isOpen}">
            <div>
              <span class="myth-tag">Mitos</span>
              <strong>"${item.myth}"</strong>
            </div>
            <span class="myth-chevron">⌄</span>
          </button>
          <div class="myth-answer ${isOpen ? "" : "hidden"}">
            <span class="fact-tag">Fakta Medis</span>
            <p>${item.fact}</p>
          </div>
        </div>
      `;
    }).join("");

    container.querySelectorAll(".myth-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-myth-idx"));
        state.openMythIndex = state.openMythIndex === idx ? -1 : idx;
        render();
      });
    });
  };

  render();
}

// ============================================================================
// MODUL EDUKASI ANEMIA & SIMULATOR GIZI
// ============================================================================
function renderEducationSection() {
  const tabContainer = document.getElementById("edu-tabs");
  const contentContainer = document.getElementById("edu-content");
  if (!tabContainer || !contentContainer) return;

  tabContainer.innerHTML = EDUCATION_MODULES.map(
    (mod) => `
      <button
        type="button"
        class="edu-tab-btn ${mod.id === state.activeEduTab ? "active" : ""}"
        data-edu-id="${mod.id}"
      >
        <span class="edu-tab-badge">${mod.badge}</span>
        <span class="edu-tab-title">${mod.title}</span>
      </button>
    `
  ).join("");

  tabContainer.querySelectorAll(".edu-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeEduTab = btn.getAttribute("data-edu-id");
      renderEducationSection();
    });
  });

  const activeMod =
    EDUCATION_MODULES.find((m) => m.id === state.activeEduTab) || EDUCATION_MODULES[0];

  let tableHtml = "";
  if (activeMod.tableRows) {
    tableHtml = `
      <div class="edu-table-wrapper">
        <h4>${activeMod.tableTitle}</h4>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                ${activeMod.tableHeaders.map((h) => `<th>${h}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${activeMod.tableRows
                .map(
                  (row) => `
                <tr>
                  <td><strong>${row[0]}</strong></td>
                  <td><span class="badge-green">${row[1]}</span></td>
                  <td><span class="badge-red">${row[2]}</span></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  let highlightHtml = "";
  if (activeMod.highlightBox) {
    highlightHtml = `
      <div class="info-callout">
        <strong>${activeMod.highlightBox.title}:</strong> ${activeMod.highlightBox.text}
      </div>
    `;
  }

  contentContainer.innerHTML = `
    <div class="edu-card-detail">
      <div class="edu-card-header">
        <span class="pill-crimson">${activeMod.badge}</span>
        <h3>${activeMod.title}</h3>
        <p class="edu-summary">${activeMod.summary}</p>
      </div>
      <ul class="edu-checklist">
        ${activeMod.points.map((pt) => `<li>${pt}</li>`).join("")}
      </ul>
      ${tableHtml}
      ${highlightHtml}
    </div>
  `;
}

function initNutritionSimulator() {
  const bodyEl = document.getElementById("nutrition-sim-body");
  const buttons = document.querySelectorAll(".sim-toggle-btn");
  if (!bodyEl || !buttons.length) return;

  const renderSim = () => {
    const data = NUTRITION_PAIRINGS[state.activeNutritionMode] || NUTRITION_PAIRINGS.optimal;
    bodyEl.innerHTML = `
      <div class="sim-panel ${data.status}">
        <div class="sim-panel-head">
          <strong>${data.title}</strong>
          <span class="${data.status === "good" ? "badge-green" : "badge-amber"}">${data.badge}</span>
        </div>
        <ul class="sim-panel-list">
          ${data.examples.map((ex) => `<li>${ex}</li>`).join("")}
        </ul>
        <p class="text-muted" style="color: var(--text-main); font-size:0.88rem;">${data.explanation}</p>
      </div>
    `;
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeNutritionMode = btn.getAttribute("data-sim");
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      renderSim();
    });
  });

  renderSim();
}

// ============================================================================
// WIZARD SKRINING AWAL RISIKO ANEMIA
// ============================================================================
function renderScreeningWizard() {
  const container = document.getElementById("screening-wizard-body");
  const stepper = document.getElementById("screening-stepper");
  if (!container || !stepper) return;

  const steps = [
    { num: 1, label: "Privasi & Persetujuan" },
    { num: 2, label: "Profil Responden" },
    { num: 3, label: "Kuesioner Gejala" },
    { num: 4, label: "Hasil & Rujukan" }
  ];

  stepper.innerHTML = steps
    .map(
      (s) => `
      <div class="step-item ${state.screeningStep === s.num ? "active" : ""} ${
        state.screeningStep > s.num ? "completed" : ""
      }">
        <div class="step-circle">${state.screeningStep > s.num ? "✓" : s.num}</div>
        <div class="step-label">${s.label}</div>
      </div>
    `
    )
    .join("");

  if (state.screeningStep === 1) {
    renderStep1Consent(container);
  } else if (state.screeningStep === 2) {
    renderStep2Demographics(container);
  } else if (state.screeningStep === 3) {
    renderStep3Questions(container);
  } else if (state.screeningStep === 4) {
    renderStep4Result(container);
  }
}

function renderStep1Consent(container) {
  container.innerHTML = `
    <div class="wizard-card">
      <span class="pill-crimson">Etika &amp; Keamanan Data</span>
      <h3>Pemberitahuan Privasi &amp; Persetujuan (Informed Consent)</h3>
      <p class="text-muted">Informasi mengenai tujuan skrining, batasan klinis, serta perlindungan data responden.</p>

      <div class="consent-box">
        <ul>
          <li><strong>Tujuan:</strong> Sarana edukasi kesehatan dan skrining awal untuk mengenali indikasi risiko anemia di Kota Pekanbaru.</li>
          <li><strong>Batasan Medis:</strong> Hasil skrining <strong>bukan diagnosis medis</strong> dan tidak menggantikan pemeriksaan kadar Hemoglobin (Hb) maupun konsultasi dokter/bidan.</li>
          <li><strong>Kerahasiaan Data:</strong> Data minimal yang diisikan disimpan secara aman untuk rekapitulasi evaluasi kesehatan dan tidak disebarluaskan kepada pihak tidak berkepentingan.</li>
          <li><strong>Kesukarelaan:</strong> Pengisian dilakukan secara sukarela tanpa paksaan.</li>
        </ul>
      </div>

      <label class="checkbox-consent">
        <input type="checkbox" id="consent-checkbox" ${state.consentGiven ? "checked" : ""} />
        <span>Saya memahami batasan skrining awal ini dan menyetujui pengisian data untuk penilaian risiko anemia.</span>
      </label>

      <div class="wizard-actions right">
        <button type="button" id="btn-step1-next" class="btn btn-primary" ${
          state.consentGiven ? "" : "disabled"
        }>
          Setuju &amp; Lanjutkan →
        </button>
      </div>
    </div>
  `;

  const cb = document.getElementById("consent-checkbox");
  const nextBtn = document.getElementById("btn-step1-next");

  cb.addEventListener("change", (e) => {
    state.consentGiven = e.target.checked;
    nextBtn.disabled = !state.consentGiven;
  });

  nextBtn.addEventListener("click", () => {
    if (!state.consentGiven) return;
    state.screeningStep = 2;
    renderScreeningWizard();
  });
}

function renderStep2Demographics(container) {
  const m = state.respondentMeta;
  container.innerHTML = `
    <div class="wizard-card">
      <span class="pill-crimson">Data Minimal</span>
      <h3>Profil Dasar Responden</h3>
      <p class="text-muted">Digunakan untuk menyesuaikan rekomendasi skrining awal sesuai kelompok sasaran.</p>

      <form id="demo-form" class="form-grid">
        <div class="form-group">
          <label for="inp-nama">Nama Lengkap atau Inisial <span class="req">*</span></label>
          <input type="text" id="inp-nama" required placeholder="Contoh: Nabila Putri atau N.P." value="${escapeHtml(
            m.nama_responden
          )}" />
          <small>Dapat menggunakan inisial demi privasi.</small>
        </div>

        <div class="form-group">
          <label for="inp-usia">Usia (Tahun) <span class="req">*</span></label>
          <input type="number" id="inp-usia" min="10" max="90" required placeholder="Contoh: 17" value="${escapeHtml(
            m.usia
          )}" />
        </div>

        <div class="form-group">
          <label for="inp-kategori">Kategori Sasaran <span class="req">*</span></label>
          <select id="inp-kategori" required>
            ${TARGET_CATEGORIES.map(
              (cat) =>
                `<option value="${cat}" ${
                  m.kategori_pengguna === cat ? "selected" : ""
                }>${cat}</option>`
            ).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="inp-kecamatan">Kecamatan (Kota Pekanbaru) <span class="req">*</span></label>
          <select id="inp-kecamatan" required>
            ${PEKANBARU_DISTRICTS.map(
              (kec) =>
                `<option value="${kec}" ${m.kecamatan === kec ? "selected" : ""}>${kec}</option>`
            ).join("")}
          </select>
        </div>

        <div class="form-group full-width">
          <label for="inp-instansi">Asal Sekolah / Kampus / Instansi <span class="req">*</span></label>
          <input type="text" id="inp-instansi" required placeholder="Contoh: SMAN 8 Pekanbaru / Institut Kesehatan Payung Negeri / Umum" value="${escapeHtml(
            m.instansi_sekolah
          )}" />
        </div>

        <div class="wizard-actions full-width">
          <button type="button" id="btn-step2-prev" class="btn btn-outline">← Kembali</button>
          <button type="submit" class="btn btn-primary">Lanjut ke Kuesioner →</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById("btn-step2-prev").addEventListener("click", () => {
    state.screeningStep = 1;
    renderScreeningWizard();
  });

  document.getElementById("demo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.respondentMeta = {
      nama_responden: document.getElementById("inp-nama").value.trim(),
      usia: Number(document.getElementById("inp-usia").value),
      kategori_pengguna: document.getElementById("inp-kategori").value,
      kecamatan: document.getElementById("inp-kecamatan").value,
      instansi_sekolah: document.getElementById("inp-instansi").value.trim()
    };
    state.screeningStep = 3;
    renderScreeningWizard();
  });
}

function renderStep3Questions(container) {
  const answeredCount = Object.keys(state.answers).length;
  const totalQ = SCREENING_QUESTIONS.length;
  const pct = Math.round((answeredCount / totalQ) * 100);

  container.innerHTML = `
    <div class="q-sticky-progress">
      <div class="q-progress-top">
        <span>Progres Kuesioner (<span id="q-answered-count">${answeredCount}</span> / ${totalQ} terjawab)</span>
        <span id="q-progress-pct">${pct}%</span>
      </div>
      <div class="q-progress-track">
        <div id="q-progress-fill" class="q-progress-fill" style="width: ${pct}%"></div>
      </div>
    </div>

    <div class="wizard-card">
      <div style="margin-bottom:20px;">
        <span class="pill-crimson">12 Indikator Klinis &amp; Gizi</span>
        <h3>Kuesioner Gejala &amp; Faktor Risiko Anemia</h3>
        <p class="text-muted">Pilih jawaban yang paling menggambarkan kondisi Anda dalam 2–4 minggu terakhir.</p>
      </div>

      <form id="questions-form">
        <div class="questions-list">
          ${SCREENING_QUESTIONS.map(
            (q, idx) => `
            <div class="question-item ${state.answers[q.id] !== undefined ? "answered" : ""}" id="q-card-${q.id}">
              <div class="q-meta">
                <span class="q-number">Pertanyaan ${idx + 1}</span>
                <span class="q-cat">${q.category}</span>
              </div>
              <p class="q-text">${q.question}</p>
              <div class="q-options">
                ${q.options
                  .map(
                    (opt) => `
                  <label class="radio-option">
                    <input
                      type="radio"
                      name="${q.id}"
                      value="${opt.score}"
                      ${Number(state.answers[q.id]) === opt.score && state.answers[q.id] !== undefined ? "checked" : ""}
                      required
                    />
                    <span>${opt.label}</span>
                  </label>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          ).join("")}
        </div>

        <div id="screening-submit-error" class="alert-error hidden"></div>

        <div class="wizard-actions">
          <button type="button" id="btn-step3-prev" class="btn btn-outline">← Profil Responden</button>
          <button type="submit" id="btn-submit-screening" class="btn btn-primary">
            Lihat Hasil Skrining →
          </button>
        </div>
      </form>
    </div>
  `;

  container.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const qId = e.target.name;
      state.answers[qId] = Number(e.target.value);
      document.getElementById(`q-card-${qId}`)?.classList.add("answered");

      const done = Object.keys(state.answers).length;
      const newPct = Math.round((done / totalQ) * 100);
      const counterEl = document.getElementById("q-answered-count");
      const pctEl = document.getElementById("q-progress-pct");
      const fillEl = document.getElementById("q-progress-fill");

      if (counterEl) counterEl.textContent = done;
      if (pctEl) pctEl.textContent = `${newPct}%`;
      if (fillEl) fillEl.style.width = `${newPct}%`;
    });
  });

  document.getElementById("btn-step3-prev").addEventListener("click", () => {
    state.screeningStep = 2;
    renderScreeningWizard();
  });

  document.getElementById("questions-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("btn-submit-screening");
    const errBox = document.getElementById("screening-submit-error");
    errBox.classList.add("hidden");

    if (Object.keys(state.answers).length < SCREENING_QUESTIONS.length) {
      errBox.textContent = "Mohon lengkapi seluruh 12 pertanyaan terlebih dahulu.";
      errBox.classList.remove("hidden");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Menghitung & Menyimpan...";

    try {
      const evaluation = evaluateScreening(state.answers, state.respondentMeta);
      const dbPayload = {
        nama_responden: state.respondentMeta.nama_responden,
        usia: state.respondentMeta.usia,
        kategori_pengguna: state.respondentMeta.kategori_pengguna,
        instansi_sekolah: state.respondentMeta.instansi_sekolah,
        kecamatan: state.respondentMeta.kecamatan,
        jawaban_json: evaluation.detailedAnswers,
        skor_total: evaluation.totalScore,
        skor_maksimal: evaluation.maxScore,
        persentase_risiko: evaluation.percentage,
        kategori_risiko: evaluation.riskCategory,
        rekomendasi_utama: evaluation.recommendations[0],
        persetujuan_privasi: true
      };

      const saved = await saveScreeningResponse(dbPayload);
      state.lastResult = evaluation;
      state.lastSavedId = saved?.id || null;
      state.evaluationSubmitted = false;
      state.screeningStep = 4;
      renderScreeningWizard();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      errBox.textContent = err.message || "Terjadi kesalahan saat menyimpan data skrining.";
      errBox.classList.remove("hidden");
      submitBtn.disabled = false;
      submitBtn.textContent = "Lihat Hasil Skrining →";
    }
  });
}

function renderStep4Result(container) {
  const res = state.lastResult;
  const meta = state.respondentMeta;
  if (!res) return;

  const badgeClass =
    res.riskLevelCode === "high"
      ? "risk-banner-high"
      : res.riskLevelCode === "medium"
      ? "risk-banner-medium"
      : "risk-banner-low";

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (res.percentage / 100) * circumference;

  const domainBreakdown = Array.isArray(res.domainBreakdown) ? res.domainBreakdown : [];

  container.innerHTML = `
    <div class="wizard-card result-card">
      <div class="result-banner ${badgeClass}">
        <div>
          <div class="result-tag">HASIL SKRINING AWAL RISIKO ANEMIA</div>
          <h2>${res.riskCategory.toUpperCase()}</h2>
          <p class="result-headline">${res.summaryHeadline}</p>
          <div class="score-pill-row">
            <span>Skor: <strong>${res.totalScore} / ${res.maxScore}</strong></span>
            <span>Responden: <strong>${escapeHtml(meta.nama_responden)}</strong> (${meta.usia} thn • ${escapeHtml(meta.kategori_pengguna)})</span>
            <span>Kec. ${escapeHtml(meta.kecamatan)}</span>
          </div>
        </div>

        <div class="gauge-box" aria-label="Persentase Risiko ${res.percentage}%">
          <svg class="gauge-svg" width="124" height="124" viewBox="0 0 124 124">
            <circle cx="62" cy="62" r="${radius}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="10" />
            <circle
              cx="62" cy="62" r="${radius}"
              fill="none"
              stroke="#ffffff"
              stroke-width="10"
              stroke-linecap="round"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${dashOffset}"
            />
          </svg>
          <div class="gauge-center">
            <strong>${res.percentage}%</strong>
            <span>Indeks</span>
          </div>
        </div>
      </div>

      <div class="result-body">
        <p class="result-desc">${res.description}</p>

        ${
          domainBreakdown.length
            ? `
          <h4 style="margin-bottom:12px;">Profil Risiko Per Aspek Penilaian</h4>
          <div class="domain-breakdown-grid">
            ${domainBreakdown
              .map(
                (d) => `
              <div class="domain-card">
                <div class="domain-card-top">
                  <span>${d.name}</span>
                  <span>${d.score}/${d.max} (${d.percentage}%)</span>
                </div>
                <div class="domain-bar-track">
                  <div class="domain-bar-fill" style="width:${d.percentage}%"></div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        `
            : ""
        }

        <h4>Anjuran &amp; Tindak Lanjut Kesehatan</h4>
        <ul class="recommendation-list">
          ${res.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
        </ul>

        <div class="medical-disclaimer-box">
          <strong>Catatan Penting:</strong> Hasil ini merupakan <em>skrining awal edukatif</em> dan <strong>bukan diagnosis medis</strong>. Pemeriksaan kadar Hemoglobin (Hb) di Puskesmas, Praktik Bidan, Klinik, atau Laboratorium Kesehatan tetap diperlukan untuk memastikan status anemia Anda.
        </div>

        <div class="result-actions-row no-print">
          <button type="button" onclick="window.print()" class="btn btn-outline">Cetak / Simpan PDF</button>
          <button type="button" class="btn btn-secondary" onclick="navigateTo('edukasi')">Buka Panduan Gizi &amp; TTD</button>
          <button type="button" id="btn-reset-screening" class="btn btn-primary">Skrining Baru</button>
        </div>
      </div>
    </div>

    <!-- EVALUASI KEPUASAN PENGGUNA -->
    <div class="wizard-card eval-card no-print">
      <span class="pill-crimson">Umpan Balik Layanan</span>
      <h3>Evaluasi Kemudahan &amp; Kejelasan Informasi</h3>
      <p class="text-muted">Berikan penilaian Anda dari skala 1 (Sangat Kurang) hingga 5 (Sangat Baik).</p>

      ${
        state.evaluationSubmitted
          ? `<div class="alert-success" style="margin-top:16px;">Terima kasih! Penilaian Anda telah tersimpan untuk evaluasi pengembangan layanan kesehatan digital ini.</div>`
          : `
        <form id="user-eval-form" class="eval-grid">
          ${renderEvalPillGroup("fungsi", "1. Fungsi Website (Tombol & Kesesuaian Hasil)")}
          ${renderEvalPillGroup("kemudahan", "2. Kemudahan Penggunaan")}
          ${renderEvalPillGroup("kejelasan", "3. Kejelasan Bahasa & Edukasi")}
          ${renderEvalPillGroup("pemahaman", "4. Pemahaman Batasan Skrining Awal")}
          ${renderEvalPillGroup("tampilan", "5. Kerapian Tampilan (HP & Laptop)")}
          <div class="eval-item full-width">
            <label for="ev-saran">Saran atau Masukan Perbaikan (Opsional)</label>
            <input type="text" id="ev-saran" placeholder="Tuliskan masukan Anda..." />
          </div>
          <div class="full-width">
            <button type="submit" class="btn btn-primary">Kirim Penilaian</button>
          </div>
        </form>
      `
      }
    </div>
  `;

  container.querySelectorAll(".rating-pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-eval-key");
      const val = Number(btn.getAttribute("data-eval-val"));
      state.evalRatings[key] = val;
      container
        .querySelectorAll(`.rating-pill-btn[data-eval-key="${key}"]`)
        .forEach((b) => b.classList.toggle("active", Number(b.getAttribute("data-eval-val")) === val));
    });
  });

  document.getElementById("btn-reset-screening")?.addEventListener("click", () => {
    state.screeningStep = 1;
    state.consentGiven = false;
    state.answers = {};
    state.lastResult = null;
    renderScreeningWizard();
  });

  document.getElementById("user-eval-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await saveUserEvaluation({
        screening_id: state.lastSavedId,
        fungsi_website: state.evalRatings.fungsi,
        kemudahan_penggunaan: state.evalRatings.kemudahan,
        kejelasan_informasi: state.evalRatings.kejelasan,
        pemahaman_hasil: state.evalRatings.pemahaman,
        tampilan_website: state.evalRatings.tampilan,
        saran_masukan: document.getElementById("ev-saran").value.trim()
      });
      state.evaluationSubmitted = true;
      renderScreeningWizard();
    } catch (err) {
      alert("Gagal menyimpan evaluasi: " + err.message);
    }
  });
}

function renderEvalPillGroup(key, label) {
  const current = state.evalRatings[key] || 5;
  return `
    <div class="eval-item">
      <label>${label}</label>
      <div class="rating-pills">
        ${[1, 2, 3, 4, 5]
          .map(
            (num) => `
          <button
            type="button"
            class="rating-pill-btn ${current === num ? "active" : ""}"
            data-eval-key="${key}"
            data-eval-val="${num}"
          >
            ${num}
          </button>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

// ============================================================================
// PORTAL ADMIN: LOGIN & REKAPITULASI RESPONDEN
// ============================================================================
function setupAdminLoginForm() {
  const form = document.getElementById("admin-login-form");
  if (!form) return;

  const pwInput = document.getElementById("admin-password");
  const pwToggle = document.getElementById("toggle-admin-pw");
  if (pwToggle && pwInput) {
    pwToggle.addEventListener("click", () => {
      const isHidden = pwInput.type === "password";
      pwInput.type = isHidden ? "text" : "password";
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("admin-email").value;
    const password = document.getElementById("admin-password").value;
    const errBox = document.getElementById("admin-login-error");
    const submitBtn = document.getElementById("btn-admin-login");

    errBox.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.textContent = "Memverifikasi Akses...";

    try {
      const session = await loginAdmin(email, password);
      state.adminSession = session;
      updateAdminNavState();
      showAdminDashboard();
      await loadAdminDashboardData();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Masuk ke Dashboard";
    }
  });

  document.getElementById("btn-admin-logout")?.addEventListener("click", async () => {
    await logoutAdmin();
    state.adminSession = null;
    updateAdminNavState();
    showAdminLoginBox();
  });

  document.getElementById("filter-search")?.addEventListener("input", renderRespondentsTable);
  document.getElementById("filter-risk")?.addEventListener("change", renderRespondentsTable);
  document.getElementById("filter-category")?.addEventListener("change", renderRespondentsTable);
  document.getElementById("btn-export-csv")?.addEventListener("click", exportResponsesToCSV);
  document.getElementById("btn-refresh-admin")?.addEventListener("click", loadAdminDashboardData);
}

function updateAdminNavState() {
  const navBtn = document.getElementById("nav-admin-btn");
  if (!navBtn) return;
  if (state.adminSession) {
    navBtn.innerHTML = `<span>Dashboard Admin ✓</span>`;
    navBtn.classList.add("admin-logged-in");
  } else {
    navBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>Admin</span>`;
    navBtn.classList.remove("admin-logged-in");
  }
}

function showAdminLoginBox() {
  document.getElementById("admin-login-wrapper")?.classList.remove("hidden");
  document.getElementById("admin-dashboard-wrapper")?.classList.add("hidden");
}

function showAdminDashboard() {
  document.getElementById("admin-login-wrapper")?.classList.add("hidden");
  document.getElementById("admin-dashboard-wrapper")?.classList.remove("hidden");

  const profile = state.adminSession?.profile;
  const nameEl = document.getElementById("logged-admin-name");
  const emailEl = document.getElementById("logged-admin-email");
  if (nameEl) nameEl.textContent = profile?.full_name || "Administrator";
  if (emailEl) emailEl.textContent = `${profile?.email || ""} • Role: ADMIN`;
}

async function loadAdminDashboardData() {
  try {
    const [responses, evaluations, admins] = await Promise.all([
      fetchAllScreeningResponses(),
      fetchAllEvaluations(),
      fetchAdminList()
    ]);

    state.responsesCache = responses;
    state.evaluationsCache = evaluations;
    state.adminsCache = admins;

    renderAdminKPIs();
    renderAdminCharts();
    renderRespondentsTable();
    renderEvaluationsSummary();
    renderAdminsTable();
  } catch (err) {
    alert("Gagal memuat data admin: " + err.message);
  }
}

function renderAdminKPIs() {
  const list = state.responsesCache;
  const total = list.length;
  const high = list.filter((r) => r.kategori_risiko === "Risiko Tinggi").length;
  const med = list.filter((r) => r.kategori_risiko === "Risiko Sedang").length;
  const low = list.filter((r) => r.kategori_risiko === "Risiko Rendah").length;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-high").textContent = high;
  document.getElementById("kpi-high-pct").textContent = total
    ? `${Math.round((high / total) * 100)}% dari total`
    : "0%";
  document.getElementById("kpi-medium").textContent = med;
  document.getElementById("kpi-medium-pct").textContent = total
    ? `${Math.round((med / total) * 100)}% dari total`
    : "0%";
  document.getElementById("kpi-low").textContent = low;
  document.getElementById("kpi-low-pct").textContent = total
    ? `${Math.round((low / total) * 100)}% dari total`
    : "0%";
}

function renderAdminCharts() {
  if (!window.Chart) return;

  const list = state.responsesCache;
  const high = list.filter((r) => r.kategori_risiko === "Risiko Tinggi").length;
  const med = list.filter((r) => r.kategori_risiko === "Risiko Sedang").length;
  const low = list.filter((r) => r.kategori_risiko === "Risiko Rendah").length;

  const ctx1 = document.getElementById("chart-risk-dist");
  if (ctx1) {
    if (state.charts.riskChart) state.charts.riskChart.destroy();
    state.charts.riskChart = new window.Chart(ctx1, {
      type: "doughnut",
      data: {
        labels: ["Risiko Tinggi", "Risiko Sedang", "Risiko Rendah"],
        datasets: [
          {
            data: [high, med, low],
            backgroundColor: ["#b52145", "#d97706", "#059669"],
            borderWidth: 2,
            borderColor: "#ffffff"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        plugins: {
          legend: { position: "bottom" }
        }
      }
    });
  }

  const ctx2 = document.getElementById("chart-target-cat");
  if (ctx2) {
    if (state.charts.categoryChart) state.charts.categoryChart.destroy();
    const counts = TARGET_CATEGORIES.map(
      (cat) => list.filter((r) => r.kategori_pengguna === cat).length
    );

    state.charts.categoryChart = new window.Chart(ctx2, {
      type: "bar",
      data: {
        labels: TARGET_CATEGORIES,
        datasets: [
          {
            label: "Jumlah Responden",
            data: counts,
            backgroundColor: "#b52145",
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

function getFilteredResponses() {
  const search = (document.getElementById("filter-search")?.value || "").toLowerCase();
  const risk = document.getElementById("filter-risk")?.value || "ALL";
  const cat = document.getElementById("filter-category")?.value || "ALL";

  return state.responsesCache.filter((item) => {
    const matchSearch =
      !search ||
      (item.nama_responden || "").toLowerCase().includes(search) ||
      (item.instansi_sekolah || "").toLowerCase().includes(search) ||
      (item.kecamatan || "").toLowerCase().includes(search);

    const matchRisk = risk === "ALL" || item.kategori_risiko === risk;
    const matchCat = cat === "ALL" || item.kategori_pengguna === cat;

    return matchSearch && matchRisk && matchCat;
  });
}

function renderRespondentsTable() {
  const tbody = document.getElementById("respondents-tbody");
  const countLabel = document.getElementById("filtered-count-label");
  if (!tbody) return;

  const filtered = getFilteredResponses();
  if (countLabel) {
    countLabel.textContent = `Menampilkan ${filtered.length} dari ${state.responsesCache.length} responden`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">Belum ada data responden yang sesuai dengan filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((item, idx) => {
      const dateStr = new Date(item.created_at).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const riskBadge =
        item.kategori_risiko === "Risiko Tinggi"
          ? `<span class="badge-red">Risiko Tinggi</span>`
          : item.kategori_risiko === "Risiko Sedang"
          ? `<span class="badge-amber">Risiko Sedang</span>`
          : `<span class="badge-green">Risiko Rendah</span>`;

      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${dateStr}</td>
          <td><strong>${escapeHtml(item.nama_responden)}</strong><br/><small>${item.usia} tahun</small></td>
          <td>${escapeHtml(item.kategori_pengguna)}</td>
          <td>${escapeHtml(item.instansi_sekolah)}<br/><small>Kec. ${escapeHtml(item.kecamatan)}</small></td>
          <td><strong>${item.skor_total}</strong> / ${item.skor_maksimal || 24} (${item.persentase_risiko || 0}%)</td>
          <td>${riskBadge}</td>
          <td class="action-cell">
            <button type="button" class="btn-xs btn-detail" data-detail-id="${item.id}">Detail</button>
            <button type="button" class="btn-xs btn-del" data-del-id="${item.id}">Hapus</button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-detail-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openDetailModal(btn.getAttribute("data-detail-id"));
    });
  });

  tbody.querySelectorAll("[data-del-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-del-id");
      if (!confirm("Hapus data responden ini dari rekapitulasi?")) return;
      try {
        await deleteScreeningResponse(id);
        await loadAdminDashboardData();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

function openDetailModal(id) {
  const item = state.responsesCache.find((r) => String(r.id) === String(id));
  if (!item) return;

  const modal = document.getElementById("detail-modal");
  const body = document.getElementById("detail-modal-body");
  if (!modal || !body) return;

  const answers = Array.isArray(item.jawaban_json) ? item.jawaban_json : [];

  body.innerHTML = `
    <div class="detail-meta-grid">
      <div><span>Nama / Inisial:</span> <strong>${escapeHtml(item.nama_responden)}</strong></div>
      <div><span>Usia:</span> <strong>${item.usia} Tahun</strong></div>
      <div><span>Kategori Sasaran:</span> <strong>${escapeHtml(item.kategori_pengguna)}</strong></div>
      <div><span>Instansi / Sekolah:</span> <strong>${escapeHtml(item.instansi_sekolah)}</strong></div>
      <div><span>Kecamatan:</span> <strong>${escapeHtml(item.kecamatan)}</strong></div>
      <div><span>Hasil Skrining:</span> <strong>${item.kategori_risiko} (Skor ${item.skor_total}/${item.skor_maksimal || 24})</strong></div>
    </div>

    <h4>Rincian Jawaban Kuesioner Responden</h4>
    ${
      answers.length === 0
        ? `<p class="text-muted">Rincian item jawaban tidak tersedia untuk entri ini.</p>`
        : `
      <div class="table-responsive" style="margin-top:10px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Pertanyaan Indikator</th>
              <th>Jawaban</th>
              <th>Skor</th>
            </tr>
          </thead>
          <tbody>
            ${answers
              .map(
                (a, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${escapeHtml(a.question)}</td>
                <td>${escapeHtml(a.answerLabel)}</td>
                <td><strong>${a.score}</strong></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    }
  `;

  modal.classList.remove("hidden");
}

window.closeDetailModal = function () {
  document.getElementById("detail-modal")?.classList.add("hidden");
};

function renderEvaluationsSummary() {
  const container = document.getElementById("eval-rekap-box");
  if (!container) return;

  const list = state.evaluationsCache;
  if (list.length === 0) {
    container.innerHTML = `<p class="text-muted">Belum ada responden yang mengisi kuesioner evaluasi layanan.</p>`;
    return;
  }

  const avg = (key) =>
    (list.reduce((acc, item) => acc + Number(item[key] || 0), 0) / list.length).toFixed(2);

  container.innerHTML = `
    <div class="eval-stats-grid">
      <div class="eval-stat"><span>Total Evaluator</span><strong>${list.length} Orang</strong></div>
      <div class="eval-stat"><span>1. Fungsi Website</span><strong>${avg("fungsi_website")} / 5.0</strong></div>
      <div class="eval-stat"><span>2. Kemudahan</span><strong>${avg("kemudahan_penggunaan")} / 5.0</strong></div>
      <div class="eval-stat"><span>3. Kejelasan Info</span><strong>${avg("kejelasan_informasi")} / 5.0</strong></div>
      <div class="eval-stat"><span>4. Pemahaman Hasil</span><strong>${avg("pemahaman_hasil")} / 5.0</strong></div>
      <div class="eval-stat"><span>5. Tampilan UI</span><strong>${avg("tampilan_website")} / 5.0</strong></div>
    </div>
    <div class="eval-comments">
      <h4>Catatan &amp; Saran Responden:</h4>
      <ul>
        ${list
          .filter((e) => e.saran_masukan)
          .map((e) => `<li>"${escapeHtml(e.saran_masukan)}"</li>`)
          .join("") || "<li>Belum ada komentar teks tambahan.</li>"}
      </ul>
    </div>
  `;
}

function renderAdminsTable() {
  const tbody = document.getElementById("admins-tbody");
  if (!tbody) return;

  tbody.innerHTML = state.adminsCache
    .map(
      (adm, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(adm.full_name || "-")}</strong></td>
        <td><code>${escapeHtml(adm.email)}</code></td>
        <td>${escapeHtml(adm.jabatan || "Tim Kelompok 2")}</td>
        <td><span class="badge-green">${(adm.role || "admin").toUpperCase()}</span></td>
      </tr>
    `
    )
    .join("");
}

// ============================================================================
// EXPORT REKAP RESPONDEN KE CSV
// ============================================================================
function exportResponsesToCSV() {
  const rows = getFilteredResponses();
  if (rows.length === 0) {
    alert("Tidak ada data responden untuk diunduh.");
    return;
  }

  const headers = [
    "No",
    "Waktu Skrining",
    "Nama / Inisial",
    "Usia",
    "Kategori Sasaran",
    "Asal Sekolah / Instansi",
    "Kecamatan Pekanbaru",
    "Skor Total",
    "Skor Maksimal",
    "Persentase Risiko (%)",
    "Kategori Risiko",
    "Rekomendasi Utama"
  ];

  const csvLines = [headers.join(",")];

  rows.forEach((r, i) => {
    const line = [
      i + 1,
      `"${new Date(r.created_at).toLocaleString("id-ID")}"`,
      `"${(r.nama_responden || "").replace(/"/g, '""')}"`,
      r.usia,
      `"${(r.kategori_pengguna || "").replace(/"/g, '""')}"`,
      `"${(r.instansi_sekolah || "").replace(/"/g, '""')}"`,
      `"${(r.kecamatan || "").replace(/"/g, '""')}"`,
      r.skor_total,
      r.skor_maksimal || 24,
      r.persentase_risiko || 0,
      `"${r.kategori_risiko}"`,
      `"${(r.rekomendasi_utama || "").replace(/"/g, '""')}"`
    ];
    csvLines.push(line.join(","));
  });

  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Rekap-Responden-Anemia-Detector-Pekanbaru-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
