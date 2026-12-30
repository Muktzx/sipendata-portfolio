(function () {
  "use strict";

  const STORAGE_KEY = "sipendata_prototype_state_v2";

  // =========================================================
  // 1. DAFTAR AKUN RESMI (FORMAT USER: desa_kecamatan)
  // =========================================================
  const PROVIDED_ACCOUNTS = [
    {
      username: "sukamaju_cibadak",
      password: "user123",
      nama: "Budi Santoso",
      role: "user",
      desa: "Desa Sukamaju",
      kecamatan: "Kecamatan Cibadak"
    },
    {
      username: "mekarjaya_sukaraja",
      password: "user123",
      nama: "Siti Aminah",
      role: "user",
      desa: "Desa Mekarjaya",
      kecamatan: "Kecamatan Sukaraja"
    },
    {
      username: "harapan_cisaat",
      password: "user123",
      nama: "Andi Pratama",
      role: "user",
      desa: "Desa Harapan",
      kecamatan: "Kecamatan Cisaat"
    },
    {
      username: "karanganyar_cikembar",
      password: "user123",
      nama: "Dewi Lestari",
      role: "user",
      desa: "Desa Karanganyar",
      kecamatan: "Kecamatan Cikembar"
    },
    {
      username: "admin",
      password: "admin123",
      nama: "Administrator Pusat",
      role: "admin",
      desa: "Semua Desa",
      kecamatan: "Semua Kecamatan"
    }
  ];

  // =========================================================
  // 2. DAFTAR 10 PEKERJAAN YANG DIPERBOLEHKAN (MAKSIMAL 2)
  // =========================================================
  const JOB_OPTIONS = [
    "Petani atau Buruh Tani",
    "Nelayan",
    "Tukang Ojek",
    "Pedagang",
    "Juru Parkir",
    "Supir Angkutan",
    "Tukang Becak",
    "Pengelolaan Tempat Ibadah",
    "Tenaga Pendidikan Agama Non Formal",
    "Kuli Panggul"
  ];

  // =========================================================
  // 3. DATA AWAL PROTOTIPE (SEED)
  // =========================================================
  function createSeedState() {
    return {
      entries: [
        {
          id: "DATA-1001",
          nik: "3202011205880001",
          nama: "Ahmad Fauzi",
          alamat: "Jl. Raya Sukamaju No. 14",
          rt: "001",
          rw: "002",
          desa: "Desa Sukamaju",
          kecamatan: "Kecamatan Cibadak",
          pekerjaan: ["Petani atau Buruh Tani"],
          lain: "No. HP: 081211112222",
          createdByUsername: "sukamaju_cibadak",
          createdByName: "Budi Santoso",
          createdAt: "2026-12-01T08:15:00+07:00",
          statusCek: "Terverifikasi",
          catatanAdmin: "Data sesuai KTP."
        },
        {
          id: "DATA-1002",
          nik: "3202022408910002",
          nama: "Rina Marlina",
          alamat: "Dusun Melati Blok B No. 5",
          rt: "003",
          rw: "001",
          desa: "Desa Mekarjaya",
          kecamatan: "Kecamatan Sukaraja",
          pekerjaan: ["Pedagang", "Pengelolaan Tempat Ibadah"],
          lain: "No. HP: 081234567890",
          createdByUsername: "mekarjaya_sukaraja",
          createdByName: "Siti Aminah",
          createdAt: "2026-12-01T09:10:00+07:00",
          statusCek: "Belum Dicek",
          catatanAdmin: ""
        },
        {
          id: "DATA-1003",
          nik: "3202031503850003",
          nama: "Hendra Wijaya",
          alamat: "Kp. Harapan Baru No. 22",
          rt: "002",
          rw: "004",
          desa: "Desa Harapan",
          kecamatan: "Kecamatan Cisaat",
          pekerjaan: ["Tukang Ojek"],
          lain: "-",
          createdByUsername: "harapan_cisaat",
          createdByName: "Andi Pratama",
          createdAt: "2026-12-01T10:05:00+07:00",
          statusCek: "Belum Dicek",
          catatanAdmin: ""
        },
        {
          id: "DATA-1004",
          nik: "3202040911900004",
          nama: "Sri Wahyuni",
          alamat: "Jl. Kenanga No. 8, Karanganyar",
          rt: "004",
          rw: "002",
          desa: "Desa Karanganyar",
          kecamatan: "Kecamatan Cikembar",
          pekerjaan: ["Tenaga Pendidikan Agama Non Formal"],
          lain: "-",
          createdByUsername: "karanganyar_cikembar",
          createdByName: "Dewi Lestari",
          createdAt: "2026-12-01T11:20:00+07:00",
          statusCek: "Terverifikasi",
          catatanAdmin: "Sudah diverifikasi."
        }
      ],
      loginLogs: [
        {
          id: "LOG-1001",
          username: "sukamaju_cibadak",
          nama: "Budi Santoso",
          role: "user",
          desa: "Desa Sukamaju",
          kecamatan: "Kecamatan Cibadak",
          loginAt: "2026-12-01T08:05:12+07:00",
          logoutAt: "2026-12-01T08:40:00+07:00"
        },
        {
          id: "LOG-1002",
          username: "mekarjaya_sukaraja",
          nama: "Siti Aminah",
          role: "user",
          desa: "Desa Mekarjaya",
          kecamatan: "Kecamatan Sukaraja",
          loginAt: "2026-12-01T09:02:45+07:00",
          logoutAt: "2026-12-01T09:30:10+07:00"
        },
        {
          id: "LOG-1003",
          username: "harapan_cisaat",
          nama: "Andi Pratama",
          role: "user",
          desa: "Desa Harapan",
          kecamatan: "Kecamatan Cisaat",
          loginAt: "2026-12-01T09:58:00+07:00",
          logoutAt: "2026-12-01T10:25:00+07:00"
        }
      ],
      session: null
    };
  }

  let state = null;
  let selectedLoginRole = "user";
  let currentCheckEntryId = null;

  state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.entries) && Array.isArray(parsed.loginLogs)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Gagal membaca localStorage:", e);
    }
    const seed = createSeedState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch (e) {
      console.warn("Gagal menyimpan seed ke localStorage:", e);
    }
    return seed;
  }

  function saveState(nextState = state) {
    state = nextState;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
    syncStateToServerIfAvailable(state);
  }

  async function syncStateToServerIfAvailable(currentState) {
    if (window.location.protocol === "file:") return;
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentState)
      });
    } catch {
      // Optional server sync; silent fallback to localStorage
    }
  }

  async function tryLoadFromServerOnInit() {
    if (window.location.protocol === "file:") return;
    try {
      const res = await fetch("/api/state");
      if (!res.ok) return;
      const serverState = await res.json();
      if (serverState && Array.isArray(serverState.entries) && Array.isArray(serverState.loginLogs)) {
        const hasV2Shape = serverState.entries.every((e) => typeof e.nik === "string");
        if (!hasV2Shape) return;
        const localSession = state.session;
        state = {
          entries: serverState.entries,
          loginLogs: serverState.loginLogs,
          session: localSession || serverState.session || null
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        routeView();
      }
    } catch {
      // Ignore if running without backend API
    }
  }

  // =========================================================
  // 4. UTILITIES
  // =========================================================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateTime(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function formatTodayIndo() {
    return new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function formatJobsText(pekerjaan) {
    if (Array.isArray(pekerjaan)) {
      return pekerjaan.filter(Boolean).join(", ") || "-";
    }
    return pekerjaan || "-";
  }

  function stripWilayahPrefix(value, wilayah) {
    const prefixes = {
      desa: /^(?:desa|kelurahan)\s+/i,
      kecamatan: /^kecamatan\s+/i
    };
    return String(value || "").replace(prefixes[wilayah], "").trim();
  }

  function normalizeNik(nik) {
    return String(nik || "").replace(/\D/g, "");
  }

  function isNikDuplicate(nik) {
    const target = normalizeNik(nik);
    if (!target) return false;
    return state.entries.some((entry) => normalizeNik(entry.nik) === target);
  }

  function sortEntriesByDesa(entries) {
    return [...entries].sort((a, b) => {
      const desaCmp = (a.desa || "").localeCompare(b.desa || "", "id", { sensitivity: "base" });
      if (desaCmp !== 0) return desaCmp;
      const rwCmp = (a.rw || "").localeCompare(b.rw || "", "id", { numeric: true });
      if (rwCmp !== 0) return rwCmp;
      const rtCmp = (a.rt || "").localeCompare(b.rt || "", "id", { numeric: true });
      if (rtCmp !== 0) return rtCmp;
      return (a.nama || "").localeCompare(b.nama || "", "id", { sensitivity: "base" });
    });
  }

  function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function getStatusBadgeClass(status) {
    if (status === "Terverifikasi") return "badge-emerald";
    if (status === "Perlu Revisi") return "badge-danger";
    return "badge-amber";
  }

  // =========================================================
  // 5. VIEW ROUTING & LOGIN / LOGOUT (WAJIB KETIK MANUAL)
  // =========================================================
  function routeView() {
    const views = document.querySelectorAll(".view");
    views.forEach((v) => v.classList.remove("active"));

    if (!state.session) {
      document.getElementById("view-login").classList.add("active");
      updateLoginFormPlaceholders();
      return;
    }

    if (state.session.role === "admin") {
      document.getElementById("view-admin").classList.add("active");
      renderAdminView();
    } else {
      document.getElementById("view-user").classList.add("active");
      renderUserView();
    }
  }

  function updateLoginFormPlaceholders() {
    const usernameInput = document.getElementById("login-username");
    usernameInput.placeholder =
      selectedLoginRole === "admin" ? "Ketik username admin" : "Format user: desa_kecamatan";
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;
    const errorEl = document.getElementById("login-error");

    const account = PROVIDED_ACCOUNTS.find(
      (acc) => acc.username.toLowerCase() === username.toLowerCase() && acc.password === password
    );

    if (!account) {
      errorEl.textContent = "Username atau password tidak cocok dengan daftar akun yang terdaftar.";
      errorEl.classList.remove("hidden");
      return;
    }

    errorEl.classList.add("hidden");
    const nowIso = new Date().toISOString();
    const logId = `LOG-${Date.now()}`;

    state.loginLogs.unshift({
      id: logId,
      username: account.username,
      nama: account.nama,
      role: account.role,
      desa: account.desa,
      kecamatan: account.kecamatan,
      loginAt: nowIso,
      logoutAt: null
    });

    state.session = {
      logId,
      username: account.username,
      nama: account.nama,
      role: account.role,
      desa: account.desa,
      kecamatan: account.kecamatan,
      loginAt: nowIso
    };

    saveState(state);
    document.getElementById("login-form").reset();
    showToast(`Selamat datang, ${account.nama}!`, "success");
    routeView();
  }

  function handleLogout() {
    if (!state.session) return;
    const activeLog = state.loginLogs.find((l) => l.id === state.session.logId);
    if (activeLog && !activeLog.logoutAt) {
      activeLog.logoutAt = new Date().toISOString();
    }
    const name = state.session.nama;
    state.session = null;
    saveState(state);
    showToast(`${name} telah keluar dari sesi.`, "warning");
    routeView();
  }

  // =========================================================
  // 6. HALAMAN USER (INPUT TERKUNCI DESA+KECAMATAN, NIK UNIK, MAX 2 PEKERJAAN)
  // =========================================================
  function populateJobSelects() {
    const job1 = document.getElementById("input-pekerjaan-1");
    const job2 = document.getElementById("input-pekerjaan-2");
    const optsHtml =
      `<option value="">-- Pilih Pekerjaan --</option>` +
      JOB_OPTIONS.map((j) => `<option value="${escapeHtml(j)}">${escapeHtml(j)}</option>`).join("");

    job1.innerHTML = optsHtml;
    job2.innerHTML =
      `<option value="">-- Pilih Pekerjaan ke-2 (Opsional) --</option>` +
      JOB_OPTIONS.map((j) => `<option value="${escapeHtml(j)}">${escapeHtml(j)}</option>`).join("");
  }

  function syncJob2Options() {
    const job1Val = document.getElementById("input-pekerjaan-1").value;
    const job2 = document.getElementById("input-pekerjaan-2");
    Array.from(job2.options).forEach((opt) => {
      if (!opt.value) return;
      opt.disabled = Boolean(job1Val && opt.value === job1Val);
    });
    if (job1Val && job2.value === job1Val) {
      job2.value = "";
    }
  }

  function showSecondJobField() {
    document.getElementById("pekerjaan-2-wrap").classList.remove("hidden");
    document.getElementById("btn-add-pekerjaan").classList.add("hidden");
    document.getElementById("pekerjaan-limit-info").classList.remove("hidden");
    syncJob2Options();
  }

  function hideSecondJobField() {
    const job2 = document.getElementById("input-pekerjaan-2");
    job2.value = "";
    document.getElementById("pekerjaan-2-wrap").classList.add("hidden");
    document.getElementById("btn-add-pekerjaan").classList.remove("hidden");
    document.getElementById("pekerjaan-limit-info").classList.add("hidden");
  }

  function applySessionWilayahToInputForm() {
    if (!state.session) return;
    document.getElementById("input-desa").value = state.session.desa || "";
    document.getElementById("input-kecamatan").value = state.session.kecamatan || "";
  }

  function clearNikWarning() {
    document.getElementById("nik-duplicate-warning").classList.add("hidden");
    document.getElementById("input-nik").classList.remove("input-invalid");
  }

  function checkNikLive() {
    const nikInput = document.getElementById("input-nik");
    const cleaned = normalizeNik(nikInput.value);
    if (nikInput.value !== cleaned) {
      nikInput.value = cleaned;
    }
    const warning = document.getElementById("nik-duplicate-warning");
    if (cleaned && isNikDuplicate(cleaned)) {
      warning.classList.remove("hidden");
      nikInput.classList.add("input-invalid");
      return true;
    }
    clearNikWarning();
    return false;
  }

  function resetUserInputForm() {
    document.getElementById("data-input-form").reset();
    applySessionWilayahToInputForm();
    hideSecondJobField();
    clearNikWarning();
    syncJob2Options();
  }

  function renderUserView() {
    const sess = state.session;
    document.getElementById("user-display-name").textContent = sess.nama;
    document.getElementById("user-topbar-desa").textContent = `${sess.desa}, ${sess.kecamatan}`;
    document.getElementById("user-wilayah-badge").textContent = `${sess.desa} — ${sess.kecamatan}`;
    document.getElementById("user-login-time").textContent = `Login: ${formatDateTime(sess.loginAt)}`;

    populateJobSelects();
    resetUserInputForm();
    renderUserOutputTable();
  }

  function handleUserDataSubmit(e) {
    e.preventDefault();
    const desa = state.session.desa;
    const kecamatan = state.session.kecamatan;
    const nik = normalizeNik(document.getElementById("input-nik").value);
    const nama = document.getElementById("input-nama").value.trim();
    const alamat = document.getElementById("input-alamat").value.trim();
    const rt = document.getElementById("input-rt").value.trim();
    const rw = document.getElementById("input-rw").value.trim();
    const job1 = document.getElementById("input-pekerjaan-1").value;
    const job2WrapVisible = !document.getElementById("pekerjaan-2-wrap").classList.contains("hidden");
    const job2 = job2WrapVisible ? document.getElementById("input-pekerjaan-2").value : "";
    const lain = document.getElementById("input-lain").value.trim();

    if (!nik) {
      showToast("NIK wajib diisi dengan angka.", "error");
      document.getElementById("input-nik").focus();
      return;
    }

    if (isNikDuplicate(nik)) {
      checkNikLive();
      showToast("NIK sudah terdaftar! Tidak bisa mengisi NIK yang sama 2 kali.", "error");
      document.getElementById("input-nik").focus();
      return;
    }

    if (!nama || !alamat || !rt || !rw) {
      showToast("Mohon lengkapi NIK, Nama, Alamat, RT, dan RW.", "error");
      return;
    }

    if (!job1 || !JOB_OPTIONS.includes(job1)) {
      showToast("Silakan pilih pekerjaan pertama dari daftar yang tersedia.", "error");
      document.getElementById("input-pekerjaan-1").focus();
      return;
    }

    const pekerjaan = [job1];
    if (job2) {
      if (!JOB_OPTIONS.includes(job2)) {
        showToast("Pekerjaan ke-2 harus dipilih dari 10 opsi yang tersedia.", "error");
        return;
      }
      if (job2 === job1) {
        showToast("Pekerjaan ke-2 tidak boleh sama dengan pekerjaan pertama.", "warning");
        return;
      }
      pekerjaan.push(job2);
    }

    const newEntry = {
      id: `DATA-${Date.now()}`,
      nik,
      nama,
      alamat,
      rt,
      rw,
      desa,
      kecamatan,
      pekerjaan,
      lain: lain || "-",
      createdByUsername: state.session.username,
      createdByName: state.session.nama,
      createdAt: new Date().toISOString(),
      statusCek: "Belum Dicek",
      catatanAdmin: ""
    };

    state.entries.push(newEntry);
    saveState(state);

    resetUserInputForm();
    renderUserOutputTable();
    showToast(`Data "${nama}" (NIK: ${nik}) berhasil disimpan & disortir di tabel bawah.`, "success");
  }

  function renderUserOutputTable() {
    const tbody = document.getElementById("user-table-body");
    const keyword = document.getElementById("user-search-table").value.trim().toLowerCase();

    // Auto-sort wajib berdasarkan Desa
    let sorted = sortEntriesByDesa(state.entries);

    if (keyword) {
      sorted = sorted.filter((item) =>
        [
          item.desa,
          item.kecamatan,
          item.nik,
          item.nama,
          item.alamat,
          item.rt,
          item.rw,
          formatJobsText(item.pekerjaan),
          item.lain,
          item.createdByName
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword)
      );
    }

    document.getElementById("user-total-rows").textContent = `${sorted.length} Data`;

    if (sorted.length === 0) {
      tbody.innerHTML = `<tr><td colspan="12" class="empty-row">Belum ada data yang sesuai.</td></tr>`;
      return;
    }

    tbody.innerHTML = sorted
      .map(
        (item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td><span class="badge badge-blue">${escapeHtml(item.desa)}</span></td>
        <td>${escapeHtml(item.kecamatan || "-")}</td>
        <td><code>${escapeHtml(item.nik || "-")}</code></td>
        <td><strong>${escapeHtml(item.nama)}</strong></td>
        <td>${escapeHtml(item.alamat)}</td>
        <td>RT ${escapeHtml(item.rt)} / RW ${escapeHtml(item.rw)}</td>
        <td>${escapeHtml(formatJobsText(item.pekerjaan))}</td>
        <td>${escapeHtml(item.lain || "-")}</td>
        <td>${escapeHtml(item.createdByName)}</td>
        <td>${formatDateTime(item.createdAt)}</td>
        <td>
          <button type="button" class="btn btn-sm btn-outline-primary btn-use-for-surat" data-entry-id="${escapeHtml(item.id)}">
            Buat Surat
          </button>
        </td>
      </tr>
    `
      )
      .join("");

    tbody.querySelectorAll(".btn-use-for-surat").forEach((btn) => {
      btn.addEventListener("click", () => {
        openSuratModal(btn.dataset.entryId);
      });
    });
  }

  // =========================================================
  // 7. EDITOR & EXPORT SURAT PERNYATAAN (PDF)
  // =========================================================
  function populateSuratSourceDropdown() {
    const select = document.getElementById("surat-source-row");
    const sorted = sortEntriesByDesa(state.entries);
    select.innerHTML =
      `<option value="">-- Pilih data dari tabel output --</option>` +
      sorted
        .map(
          (e) =>
            `<option value="${escapeHtml(e.id)}">${escapeHtml(e.desa)} — ${escapeHtml(e.nama)} (NIK: ${escapeHtml(e.nik || "-")})</option>`
        )
        .join("");
  }

  function applyEntryToSuratForm(entry) {
    if (!entry) return;
    document.getElementById("surat-source-row").value = entry.id;
    updateSuratPreview();
  }

  function clearSuratEditorFields() {
    [
      "surat-nomor",
      "surat-alamat-kantor",
      "surat-telepon",
      "surat-email",
      "surat-kode-pos",
      "surat-nama-kepala-desa",
      "surat-nama-camat",
      "surat-nip-camat"
    ].forEach((id) => {
      document.getElementById(id).value = "";
    });
  }

  function openSuratModal(entryId = "") {
    populateSuratSourceDropdown();
    clearSuratEditorFields();
    const modal = document.getElementById("surat-modal");
    modal.classList.remove("hidden");

    const sourceSelect = document.getElementById("surat-source-row");
    sourceSelect.value = "";
    if (entryId) {
      const found = state.entries.find((e) => e.id === entryId);
      if (found) applyEntryToSuratForm(found);
    } else {
      updateSuratPreview();
    }
  }

  function closeSuratModal() {
    document.getElementById("surat-modal").classList.add("hidden");
  }

  function getSuratFormData() {
    const entryId = document.getElementById("surat-source-row").value;
    const sourceEntry = state.entries.find((entry) => entry.id === entryId) || null;
    const desa = sourceEntry ? stripWilayahPrefix(sourceEntry.desa, "desa") : "";
    const kecamatan = sourceEntry ? stripWilayahPrefix(sourceEntry.kecamatan, "kecamatan") : "";
    const entries = sourceEntry
      ? sortEntriesByDesa(state.entries.filter((entry) => entry.desa === sourceEntry.desa))
      : [];

    return {
      desa,
      kecamatan,
      nomor: document.getElementById("surat-nomor").value.trim(),
      alamatKantor: document.getElementById("surat-alamat-kantor").value.trim(),
      telepon: document.getElementById("surat-telepon").value.trim(),
      email: document.getElementById("surat-email").value.trim(),
      kodePos: document.getElementById("surat-kode-pos").value.trim(),
      namaKepalaDesa: document.getElementById("surat-nama-kepala-desa").value.trim(),
      namaCamat: document.getElementById("surat-nama-camat").value.trim(),
      nipCamat: document.getElementById("surat-nip-camat").value.trim(),
      tempat: desa,
      tanggal: formatTodayIndo(),
      entries
    };
  }

  function getSuratDocumentData() {
    const data = getSuratFormData();
    const readText = (id) => document.getElementById(id).textContent.trim();

    return {
      ...data,
      desa: readText("prev-desa"),
      kecamatan: readText("prev-kecamatan"),
      nomor: document.getElementById("surat-nomor").value.trim(),
      alamatKantor: document.getElementById("surat-alamat-kantor").value.trim(),
      telepon: document.getElementById("surat-telepon").value.trim(),
      email: document.getElementById("surat-email").value.trim(),
      kodePos: document.getElementById("surat-kode-pos").value.trim(),
      namaKepalaDesa: document.getElementById("surat-nama-kepala-desa").value.trim(),
      namaCamat: document.getElementById("surat-nama-camat").value.trim(),
      nipCamat: document.getElementById("surat-nip-camat").value.trim(),
      tempat: readText("prev-tempat"),
      tanggal: readText("prev-tanggal")
    };
  }

  function updateSuratPreview() {
    const d = getSuratFormData();
    const desa = d.desa;
    const kecamatan = d.kecamatan;
    document.getElementById("prev-kecamatan-heading").textContent = kecamatan
      ? kecamatan.toLocaleUpperCase("id-ID")
      : "[NAMA KECAMATAN]";
    document.getElementById("prev-desa-heading").textContent = desa
      ? desa.toLocaleUpperCase("id-ID")
      : "[NAMA DESA]";
    document.getElementById("prev-alamat-kantor").textContent = d.alamatKantor || "[Alamat Kantor Desa]";
    document.getElementById("prev-telepon").textContent = d.telepon || "[Nomor Telepon]";
    document.getElementById("prev-email").textContent = d.email || "[Alamat Email]";
    document.getElementById("prev-kode-pos").textContent = d.kodePos || "[Kode Pos]";
    document.getElementById("prev-nomor").textContent = d.nomor || "[Nomor Surat]";
    document.getElementById("prev-nama-kepala-desa").textContent = d.namaKepalaDesa || "[Nama Kepala Desa]";
    document.getElementById("prev-alamat-kepala-desa").textContent = `Desa ${desa || "[Nama Desa]"} Kecamatan ${kecamatan || "[Nama Kecamatan]"}`;
    document.getElementById("prev-jabatan-kepala-desa").textContent = `Kepala Desa ${desa || "[Nama Desa]"} Kecamatan ${kecamatan || "[Nama Kecamatan]"}`;
    document.getElementById("prev-desa").textContent = desa || "[Nama Desa]";
    document.getElementById("prev-kecamatan").textContent = kecamatan || "[Nama Kecamatan]";
    document.getElementById("prev-tempat").textContent = d.tempat || "[Tempat]";
    document.getElementById("prev-tanggal").textContent = d.tanggal;
    document.getElementById("prev-jabatan-camat").textContent = `Camat ${kecamatan || "[Nama Kecamatan]"}`;
    document.getElementById("prev-nama-camat").textContent = d.namaCamat || "[Nama Camat]";
    document.getElementById("prev-nip-camat").textContent = d.nipCamat || "[NIP Camat]";
    document.getElementById("prev-jabatan-kades-sign").textContent = `Kepala Desa ${desa || "[Nama Desa]"}`;
    document.getElementById("prev-nama-kades-sign").textContent = d.namaKepalaDesa || "[Nama Kepala Desa]";
    document.getElementById("prev-annex-location").textContent = `Desa ${desa || "[Nama Desa]"} Kecamatan ${kecamatan || "[Nama Kecamatan]"}`;

    const annexBody = document.getElementById("prev-annex-body");
    annexBody.innerHTML = d.entries.length
      ? d.entries
          .map(
            (entry, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${escapeHtml(entry.nik || "-")}</td>
              <td>${escapeHtml(entry.nama || "-")}</td>
              <td>${escapeHtml(entry.alamat || "-")}</td>
              <td>RT ${escapeHtml(entry.rt || "-")} / RW ${escapeHtml(entry.rw || "-")}</td>
              <td>${escapeHtml(formatJobsText(entry.pekerjaan))}</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="6">Pilih data dari tabel output untuk memuat lampiran.</td></tr>`;
  }

  function validateSuratForm() {
    const sourceSelect = document.getElementById("surat-source-row");
    const data = getSuratDocumentData();

    if (!sourceSelect.value) {
      showToast("Pilih data dari tabel output terlebih dahulu.", "warning");
      sourceSelect.focus();
      return false;
    }
    if (!data.namaKepalaDesa || data.namaKepalaDesa.startsWith("[") || !data.namaKepalaDesa.trim()) {
      showToast("Nama Kepala Desa wajib diisi pada formulir atau langsung pada lembar surat.", "warning");
      document.getElementById("surat-nama-kepala-desa").focus();
      return false;
    }
    if (!data.namaCamat || data.namaCamat.startsWith("[") || !data.namaCamat.trim()) {
      showToast("Nama Camat wajib diisi pada formulir atau langsung pada lembar surat.", "warning");
      document.getElementById("surat-nama-camat").focus();
      return false;
    }
    return true;
  }

  function printSuratAsPdf() {
    if (!validateSuratForm()) return;
    window.print();
  }

  // =========================================================
  // 8. HALAMAN ADMIN (MONITORING LOGIN, CEK DATA, EXPORT)
  // =========================================================
  function renderAdminView() {
    const sess = state.session;
    document.getElementById("admin-display-name").textContent = sess.nama;
    document.getElementById("admin-login-time").textContent = `Login: ${formatDateTime(sess.loginAt)}`;

    renderAdminKpis();
    renderAdminDesaSummary();
    populateAdminFilters();
    renderAdminDataTable();
    renderAdminLoginLogs();
    renderAdminAccountsTable();
  }

  function renderAdminKpis() {
    const entries = state.entries;
    const verifiedCount = entries.filter((e) => e.statusCek === "Terverifikasi").length;
    const uniqueDesa = new Set(entries.map((e) => e.desa).filter(Boolean));
    const latestLog = state.loginLogs[0];

    document.getElementById("kpi-total-data").textContent = entries.length;
    document.getElementById("kpi-verified-sub").textContent = `${verifiedCount} Terverifikasi`;
    document.getElementById("kpi-total-desa").textContent = uniqueDesa.size;
    document.getElementById("kpi-total-logins").textContent = state.loginLogs.length;
    document.getElementById("kpi-last-login-sub").textContent = latestLog
      ? `Terakhir: ${latestLog.nama}`
      : "Belum ada login";
    document.getElementById("kpi-total-accounts").textContent = PROVIDED_ACCOUNTS.length;
  }

  function renderAdminDesaSummary() {
    const container = document.getElementById("admin-desa-summary");
    const filterDesaSelect = document.getElementById("admin-filter-desa");
    const activeFilter = filterDesaSelect.value;

    const counts = new Map();
    for (const acc of PROVIDED_ACCOUNTS) {
      if (acc.role === "user" && acc.desa) {
        counts.set(acc.desa, 0);
      }
    }
    for (const e of state.entries) {
      counts.set(e.desa, (counts.get(e.desa) || 0) + 1);
    }

    const sortedDesas = Array.from(counts.keys()).sort((a, b) =>
      a.localeCompare(b, "id", { sensitivity: "base" })
    );

    let html = `
      <button type="button" class="desa-card ${activeFilter === "ALL" ? "active" : ""}" data-desa-card="ALL">
        <strong>Semua Desa</strong>
        <span>${state.entries.length} Total Data</span>
      </button>
    `;

    html += sortedDesas
      .map(
        (desa) => `
      <button type="button" class="desa-card ${activeFilter === desa ? "active" : ""}" data-desa-card="${escapeHtml(desa)}">
        <strong>${escapeHtml(desa)}</strong>
        <span>${counts.get(desa)} Data Masuk</span>
      </button>
    `
      )
      .join("");

    container.innerHTML = html;

    container.querySelectorAll(".desa-card").forEach((card) => {
      card.addEventListener("click", () => {
        filterDesaSelect.value = card.dataset.desaCard;
        renderAdminDesaSummary();
        renderAdminDataTable();
      });
    });
  }

  function populateAdminFilters() {
    const desaSelect = document.getElementById("admin-filter-desa");
    const prevDesa = desaSelect.value || "ALL";
    const allDesas = new Set(PROVIDED_ACCOUNTS.filter((a) => a.role === "user").map((a) => a.desa));
    state.entries.forEach((e) => {
      if (e.desa) allDesas.add(e.desa);
    });

    const sortedDesas = Array.from(allDesas).sort((a, b) =>
      a.localeCompare(b, "id", { sensitivity: "base" })
    );
    desaSelect.innerHTML =
      `<option value="ALL">Semua Desa</option>` +
      sortedDesas.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
    if (Array.from(desaSelect.options).some((o) => o.value === prevDesa)) {
      desaSelect.value = prevDesa;
    }

    const logUserSelect = document.getElementById("admin-filter-log-user");
    const prevUser = logUserSelect.value || "ALL";
    logUserSelect.innerHTML =
      `<option value="ALL">Semua User</option>` +
      PROVIDED_ACCOUNTS.map(
        (a) => `<option value="${escapeHtml(a.username)}">${escapeHtml(a.nama)} (${escapeHtml(a.username)})</option>`
      ).join("");
    if (Array.from(logUserSelect.options).some((o) => o.value === prevUser)) {
      logUserSelect.value = prevUser;
    }
  }

  function getFilteredAdminEntries() {
    const desaFilter = document.getElementById("admin-filter-desa").value;
    const statusFilter = document.getElementById("admin-filter-status").value;
    const keyword = document.getElementById("admin-search-data").value.trim().toLowerCase();

    let rows = sortEntriesByDesa(state.entries);
    if (desaFilter !== "ALL") {
      rows = rows.filter((r) => r.desa === desaFilter);
    }
    if (statusFilter !== "ALL") {
      rows = rows.filter((r) => (r.statusCek || "Belum Dicek") === statusFilter);
    }
    if (keyword) {
      rows = rows.filter((r) =>
        [
          r.desa,
          r.kecamatan,
          r.nik,
          r.nama,
          r.alamat,
          r.rt,
          r.rw,
          formatJobsText(r.pekerjaan),
          r.lain,
          r.createdByName,
          r.statusCek
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword)
      );
    }
    return rows;
  }

  function renderAdminDataTable() {
    const tbody = document.getElementById("admin-data-body");
    const rows = getFilteredAdminEntries();

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="13" class="empty-row">Tidak ada data yang cocok dengan filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((item, idx) => {
        const status = item.statusCek || "Belum Dicek";
        return `
        <tr>
          <td>${idx + 1}</td>
          <td><span class="badge badge-blue">${escapeHtml(item.desa)}</span></td>
          <td>${escapeHtml(item.kecamatan || "-")}</td>
          <td><code>${escapeHtml(item.nik || "-")}</code></td>
          <td><strong>${escapeHtml(item.nama)}</strong></td>
          <td>${escapeHtml(item.alamat)}</td>
          <td>RT ${escapeHtml(item.rt)} / RW ${escapeHtml(item.rw)}</td>
          <td>${escapeHtml(formatJobsText(item.pekerjaan))}</td>
          <td>${escapeHtml(item.lain || "-")}</td>
          <td>${escapeHtml(item.createdByName)}<br /><small class="muted">${escapeHtml(item.createdByUsername)}</small></td>
          <td>${formatDateTime(item.createdAt)}</td>
          <td><span class="badge ${getStatusBadgeClass(status)}">${escapeHtml(status)}</span></td>
          <td>
            <button type="button" class="btn btn-sm btn-outline-primary btn-admin-check" data-entry-id="${escapeHtml(item.id)}">
              Cek Data
            </button>
          </td>
        </tr>
      `;
      })
      .join("");

    tbody.querySelectorAll(".btn-admin-check").forEach((btn) => {
      btn.addEventListener("click", () => openAdminCheckModal(btn.dataset.entryId));
    });
  }

  function openAdminCheckModal(entryId) {
    const entry = state.entries.find((e) => e.id === entryId);
    if (!entry) return;
    currentCheckEntryId = entryId;

    const container = document.getElementById("admin-check-detail");
    container.innerHTML = `
      <dl class="check-detail-list">
        <dt>ID Data</dt><dd>${escapeHtml(entry.id)}</dd>
        <dt>Desa</dt><dd><strong>${escapeHtml(entry.desa)}</strong></dd>
        <dt>Kecamatan</dt><dd>${escapeHtml(entry.kecamatan || "-")}</dd>
        <dt>NIK</dt><dd><code>${escapeHtml(entry.nik || "-")}</code></dd>
        <dt>Nama</dt><dd>${escapeHtml(entry.nama)}</dd>
        <dt>Pekerjaan</dt><dd>${escapeHtml(formatJobsText(entry.pekerjaan))}</dd>
        <dt>Alamat</dt><dd>${escapeHtml(entry.alamat)}</dd>
        <dt>RT / RW</dt><dd>RT ${escapeHtml(entry.rt)} / RW ${escapeHtml(entry.rw)}</dd>
        <dt>Lain-lain</dt><dd>${escapeHtml(entry.lain || "-")}</dd>
        <dt>Diinput Oleh</dt><dd>${escapeHtml(entry.createdByName)} (${escapeHtml(entry.createdByUsername)})</dd>
        <dt>Waktu Input</dt><dd>${formatDateTime(entry.createdAt)}</dd>
      </dl>
      <div class="form-stack">
        <div class="form-group">
          <label for="check-status-select">Status Pengecekan Admin</label>
          <select id="check-status-select">
            <option value="Belum Dicek">Belum Dicek</option>
            <option value="Terverifikasi">Terverifikasi</option>
            <option value="Perlu Revisi">Perlu Revisi</option>
          </select>
        </div>
        <div class="form-group">
          <label for="check-admin-note">Catatan Pengecekan (Opsional)</label>
          <textarea id="check-admin-note" rows="3" placeholder="Tambahkan catatan hasil pengecekan data...">${escapeHtml(entry.catatanAdmin || "")}</textarea>
        </div>
      </div>
    `;

    document.getElementById("check-status-select").value = entry.statusCek || "Belum Dicek";
    document.getElementById("admin-check-modal").classList.remove("hidden");
  }

  function closeAdminCheckModal() {
    currentCheckEntryId = null;
    document.getElementById("admin-check-modal").classList.add("hidden");
  }

  function saveAdminCheckStatus() {
    if (!currentCheckEntryId) return;
    const entry = state.entries.find((e) => e.id === currentCheckEntryId);
    if (!entry) return;

    entry.statusCek = document.getElementById("check-status-select").value;
    entry.catatanAdmin = document.getElementById("check-admin-note").value.trim();
    saveState(state);

    closeAdminCheckModal();
    renderAdminKpis();
    renderAdminDataTable();
    showToast(`Status data "${entry.nama}" diperbarui menjadi ${entry.statusCek}.`, "success");
  }

  function renderAdminLoginLogs() {
    const tbody = document.getElementById("admin-logs-body");
    const userFilter = document.getElementById("admin-filter-log-user").value;
    const keyword = document.getElementById("admin-search-logs").value.trim().toLowerCase();

    let logs = [...state.loginLogs].sort((a, b) => new Date(b.loginAt) - new Date(a.loginAt));

    if (userFilter !== "ALL") {
      logs = logs.filter((l) => l.username === userFilter);
    }
    if (keyword) {
      logs = logs.filter((l) =>
        [l.nama, l.username, l.desa, l.kecamatan, l.role].join(" ").toLowerCase().includes(keyword)
      );
    }

    if (logs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-row">Belum ada riwayat login yang sesuai.</td></tr>`;
      return;
    }

    tbody.innerHTML = logs
      .map((log, idx) => {
        const isActiveSession = !log.logoutAt;
        const statusCell = isActiveSession
          ? `<span class="badge badge-emerald">Sedang Aktif</span>`
          : escapeHtml(formatDateTime(log.logoutAt));

        return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(log.nama)}</strong></td>
          <td><code>${escapeHtml(log.username)}</code></td>
          <td><span class="badge ${log.role === "admin" ? "badge-blue" : "badge-slate"}">${escapeHtml(log.role.toUpperCase())}</span></td>
          <td>${escapeHtml(log.desa)}</td>
          <td>${escapeHtml(log.kecamatan || "-")}</td>
          <td><strong>${formatDateTime(log.loginAt)}</strong></td>
          <td>${statusCell}</td>
        </tr>
      `;
      })
      .join("");
  }

  function renderAdminAccountsTable() {
    const tbody = document.getElementById("admin-accounts-body");

    tbody.innerHTML = PROVIDED_ACCOUNTS.map((acc) => {
      const userLogs = state.loginLogs
        .filter((l) => l.username === acc.username)
        .sort((a, b) => new Date(b.loginAt) - new Date(a.loginAt));
      const lastLogin = userLogs[0] ? formatDateTime(userLogs[0].loginAt) : "Belum pernah login";

      return `
        <tr>
          <td><code>${escapeHtml(acc.username)}</code></td>
          <td><strong>${escapeHtml(acc.nama)}</strong></td>
          <td><span class="badge ${acc.role === "admin" ? "badge-blue" : "badge-slate"}">${escapeHtml(acc.role.toUpperCase())}</span></td>
          <td>${escapeHtml(acc.desa)}</td>
          <td>${escapeHtml(acc.kecamatan)}</td>
          <td>${userLogs.length}x</td>
          <td>${lastLogin}</td>
        </tr>
      `;
    }).join("");
  }

  // =========================================================
  // 9. ADMIN CSV / EXCEL EXPORTS
  // =========================================================
  function toCsvCell(val) {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  }

  function downloadCsv(filename, headers, rows) {
    const lines = [
      headers.map(toCsvCell).join(","),
      ...rows.map((row) => row.map(toCsvCell).join(","))
    ];
    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportAdminDataExcel() {
    const rows = getFilteredAdminEntries();
    if (rows.length === 0) {
      showToast("Tidak ada data untuk diexport.", "warning");
      return;
    }

    if (!window.XlsxExporter) {
      showToast("Fitur export Excel tidak tersedia. Muat ulang halaman dan coba lagi.", "error");
      return;
    }

    const headers = [
      "No",
      "Desa",
      "Kecamatan",
      "NIK",
      "Nama",
      "Alamat",
      "RT / RW",
      "Pekerjaan",
      "Lain-lain",
      "Petugas Input",
      "Waktu Input",
      "Status Pengecekan"
    ];

    const body = rows.map((r, i) => [
      i + 1,
      stripWilayahPrefix(r.desa, "desa"),
      stripWilayahPrefix(r.kecamatan || "-", "kecamatan"),
      r.nik || "-",
      r.nama,
      r.alamat,
      `RT ${r.rt} / RW ${r.rw}`,
      formatJobsText(r.pekerjaan),
      r.lain || "-",
      `${r.createdByName}\n${r.createdByUsername}`,
      formatDateTime(r.createdAt),
      r.statusCek || "Belum Dicek"
    ]);

    const desaTag = document.getElementById("admin-filter-desa").value
      .replace(/[<>:"/\\|?*]/g, "_")
      .replace(/\s+/g, "_");
    const filename = `Data_Warga_${desaTag}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    window.XlsxExporter.downloadXlsx({
      filename,
      sheetName: "Data Warga",
      headers,
      rows: body,
      centeredColumns: [0]
    });
    showToast(`Berhasil mengexport ${rows.length} data ke ${filename}.`, "success");
  }

  function exportAdminLoginLogsCsv() {
    const logs = [...state.loginLogs].sort((a, b) => new Date(b.loginAt) - new Date(a.loginAt));
    if (logs.length === 0) {
      showToast("Belum ada riwayat login untuk diexport.", "warning");
      return;
    }

    const headers = [
      "No",
      "ID Log",
      "Nama Pengguna",
      "Username",
      "Role",
      "Desa",
      "Kecamatan",
      "Waktu Login",
      "Waktu Logout / Status"
    ];

    const body = logs.map((l, i) => [
      i + 1,
      l.id,
      l.nama,
      l.username,
      l.role.toUpperCase(),
      l.desa,
      l.kecamatan || "-",
      formatDateTime(l.loginAt),
      l.logoutAt ? formatDateTime(l.logoutAt) : "Sedang Aktif"
    ]);

    const filename = `Riwayat_Login_User_${new Date().toISOString().slice(0, 10)}.csv`;
    downloadCsv(filename, headers, body);
    showToast(`Berhasil mengexport ${logs.length} log login ke ${filename}.`, "success");
  }

  // =========================================================
  // 10. EVENT LISTENERS INITIALIZATION
  // =========================================================
  function initEventListeners() {
    // Login Role Tabs
    document.querySelectorAll("[data-login-role]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("[data-login-role]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        selectedLoginRole = tab.dataset.loginRole;
        document.getElementById("login-error").classList.add("hidden");
        updateLoginFormPlaceholders();
      });
    });

    // Toggle Password Visibility
    document.getElementById("toggle-password").addEventListener("click", () => {
      const pwInput = document.getElementById("login-password");
      const btn = document.getElementById("toggle-password");
      if (pwInput.type === "password") {
        pwInput.type = "text";
        btn.textContent = "Tutup";
      } else {
        pwInput.type = "password";
        btn.textContent = "Lihat";
      }
    });

    // Login & Logout
    document.getElementById("login-form").addEventListener("submit", handleLoginSubmit);
    document.getElementById("btn-user-logout").addEventListener("click", handleLogout);
    document.getElementById("btn-admin-logout").addEventListener("click", handleLogout);

    // User Input Form, NIK validation, & Max 2 Pekerjaan
    document.getElementById("data-input-form").addEventListener("submit", handleUserDataSubmit);
    document.getElementById("btn-reset-input-form").addEventListener("click", resetUserInputForm);
    document.getElementById("input-nik").addEventListener("input", checkNikLive);
    document.getElementById("input-nik").addEventListener("blur", checkNikLive);
    document.getElementById("input-pekerjaan-1").addEventListener("change", syncJob2Options);
    document.getElementById("btn-add-pekerjaan").addEventListener("click", showSecondJobField);
    document.getElementById("btn-remove-pekerjaan").addEventListener("click", hideSecondJobField);
    document.getElementById("user-search-table").addEventListener("input", renderUserOutputTable);

    // Surat Pernyataan Modal & Live Editor
    document.getElementById("btn-open-surat-modal").addEventListener("click", () => openSuratModal(""));
    document.getElementById("btn-close-surat-modal").addEventListener("click", closeSuratModal);
    document.getElementById("surat-source-row").addEventListener("change", updateSuratPreview);

    const suratFieldByPreviewId = {
      "prev-nomor": "surat-nomor",
      "prev-alamat-kantor": "surat-alamat-kantor",
      "prev-telepon": "surat-telepon",
      "prev-email": "surat-email",
      "prev-kode-pos": "surat-kode-pos",
      "prev-nama-kepala-desa": "surat-nama-kepala-desa",
      "prev-nama-kades-sign": "surat-nama-kepala-desa",
      "prev-nama-camat": "surat-nama-camat",
      "prev-nip-camat": "surat-nip-camat"
    };
    document.getElementById("surat-paper-preview").addEventListener("input", (event) => {
      const selection = document.getSelection();
      const selectionNode = selection && selection.anchorNode;
      const selectionElement = selectionNode && (
        selectionNode.nodeType === 1 ? selectionNode : selectionNode.parentElement
      );
      const previewField = selectionElement
        ? selectionElement.closest("[id]")
        : event.target.closest("[id]");
      const formFieldId = previewField && suratFieldByPreviewId[previewField.id];
      if (formFieldId) {
        const value = previewField.textContent.trim();
        document.getElementById(formFieldId).value = value;
        if (previewField.id === "prev-nama-kepala-desa") {
          document.getElementById("prev-nama-kades-sign").textContent = value;
        } else if (previewField.id === "prev-nama-kades-sign") {
          document.getElementById("prev-nama-kepala-desa").textContent = value;
        }
      }
    });

    [
      "surat-nomor",
      "surat-alamat-kantor",
      "surat-telepon",
      "surat-email",
      "surat-kode-pos",
      "surat-nama-kepala-desa",
      "surat-nama-camat",
      "surat-nip-camat"
    ].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateSuratPreview);
    });

    document.getElementById("btn-print-surat-pdf").addEventListener("click", printSuratAsPdf);

    // Admin Tabs
    document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(`admin-panel-${tab.dataset.adminTab}`).classList.add("active");
      });
    });

    // Admin Filters & Exports
    document.getElementById("admin-filter-desa").addEventListener("change", () => {
      renderAdminDesaSummary();
      renderAdminDataTable();
    });
    document.getElementById("admin-filter-status").addEventListener("change", renderAdminDataTable);
    document.getElementById("admin-search-data").addEventListener("input", renderAdminDataTable);
    document.getElementById("admin-filter-log-user").addEventListener("change", renderAdminLoginLogs);
    document.getElementById("admin-search-logs").addEventListener("input", renderAdminLoginLogs);

    document.getElementById("btn-admin-export-data").addEventListener("click", exportAdminDataExcel);
    document.getElementById("btn-admin-export-logs").addEventListener("click", exportAdminLoginLogsCsv);

    // Admin Check Modal
    document.getElementById("btn-close-check-modal").addEventListener("click", closeAdminCheckModal);
    document.getElementById("btn-cancel-check-modal").addEventListener("click", closeAdminCheckModal);
    document.getElementById("btn-save-check-status").addEventListener("click", saveAdminCheckStatus);

    // Close modals on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSuratModal();
        closeAdminCheckModal();
      }
    });
  }

  // Boot app
  initEventListeners();
  routeView();
  tryLoadFromServerOnInit();
})();
