/*
 * DevConsoleAPI — data layer Dev Console (persiapan integrasi server).
 *
 * Prinsip:
 * - Identitas akun hanya berasal dari sesi Platform Admin yang sah
 *   (token di sessionStorage + verifikasi GET /api/v1/auth/me).
 * - Tanpa konfigurasi base URL atau tanpa token, status dinyatakan
 *   "belum-terhubung"/"anonymous" secara jujur — tidak ada data contoh.
 * - Tidak ada kredensial, Client ID, atau endpoint karangan di berkas ini.
 *
 * Konfigurasi yang harus diisi CEO saat backend diaktifkan:
 * - window.DEVCONSOLE_API_BASE_URL  (origin Platform Admin, mis. https://...)
 * - window.DEVCONSOLE_GOOGLE_CLIENT_ID (Google OAuth Client ID, publik)
 */
(function () {
  "use strict";

  var TOKEN_KEY = "platform_access_token";
  var CONFIG = {
    apiBaseUrl: (
      window.DEVCONSOLE_API_BASE_URL || window.SERVERKIT_API_BASE_URL || ""
    ).replace(/\/+$/, ""),
    googleClientId: window.DEVCONSOLE_GOOGLE_CLIENT_ID || "",
    facebookEnabled: false,
  };

  var state = {
    status: "anonymous", // anonymous | belum-terhubung | loading | authenticated | error
    profile: null,
    errorMessage: null,
  };

  function isConfigured() {
    return CONFIG.apiBaseUrl.length > 0;
  }

  function getToken() {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY);
    } catch (e) {
      return null;
    }
  }

  function clearToken() {
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  function initialsOf(nameOrEmail) {
    var source = (nameOrEmail || "").trim();
    if (!source) return "?";
    var base = source.indexOf("@") > 0 ? source.split("@")[0] : source;
    var parts = base.replace(/[._-]+/g, " ").split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    var initials = parts
      .slice(0, 2)
      .map(function (p) { return p.charAt(0).toUpperCase(); })
      .join("");
    return initials || "?";
  }

  function displayNameOf(profile) {
    if (!profile) return "Belum login";
    return profile.full_name || profile.email || "Akun";
  }

  function renderAccountIdentity() {
    var authenticated = state.status === "authenticated" && state.profile;
    var label = authenticated ? initialsOf(displayNameOf(state.profile)) : "?";
    document.querySelectorAll("[data-account-avatar]").forEach(function (el) {
      el.textContent = label;
    });
    document.querySelectorAll("[data-account-name]").forEach(function (el) {
      el.textContent = authenticated ? displayNameOf(state.profile) : "Belum login";
    });
    document.querySelectorAll("[data-account-toggle]").forEach(function (el) {
      el.setAttribute(
        "aria-label",
        authenticated
          ? "Buka profil akun " + displayNameOf(state.profile)
          : "Buka informasi akun"
      );
      el.title = authenticated ? displayNameOf(state.profile) : "Akun";
    });
  }

  function accountMenuLink(href, label) {
    return (
      '<a href="' + href + '" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition">' +
      label +
      "</a>"
    );
  }

  function buildPopoverContent() {
    var closeBtn =
      '<button type="button" data-account-close aria-label="Tutup profil akun" class="absolute top-3 right-3 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer">&#10005;</button>';
    var footer =
      '<div class="pt-3 mt-1 border-t border-slate-100 flex items-center gap-4 text-[11px] text-slate-400">' +
      '<a href="../pages/privacy.html" class="hover:text-slate-600">Privasi</a>' +
      '<a href="../pages/terms.html" class="hover:text-slate-600">Ketentuan</a>' +
      "</div>";

    if (state.status === "loading") {
      return (
        closeBtn +
        '<div class="text-sm text-slate-500 py-6 text-center">Memuat profil akun&#8230;</div>' +
        footer
      );
    }

    if (state.status === "authenticated" && state.profile) {
      var p = state.profile;
      var roleChip = p.role
        ? '<span class="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-600">' +
          "Peran: " + p.role +
          "</span>"
        : "";
      return (
        closeBtn +
        '<div class="flex items-center gap-3 pr-6">' +
        '<div class="w-11 h-11 rounded-full bg-slate-900 text-white text-sm font-bold grid place-items-center shrink-0">' +
        initialsOf(displayNameOf(p)) +
        "</div>" +
        "<div class=\"min-w-0\">" +
        '<div class="font-semibold text-slate-900 text-sm truncate">' + displayNameOf(p) + "</div>" +
        '<div class="text-xs text-slate-500 truncate">' + (p.email || "") + "</div>" +
        roleChip +
        "</div></div>" +
        '<div class="mt-4 space-y-0.5">' +
        accountMenuLink("../pages/account.html", "Kelola Akun") +
        accountMenuLink("../pages/account.html", "Profil") +
        accountMenuLink("../pages/account.html", "Pengaturan") +
        "</div>" +
        '<button type="button" data-account-logout class="mt-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 border border-rose-100 transition cursor-pointer">Keluar</button>' +
        footer
      );
    }

    var note =
      state.status === "belum-terhubung"
        ? "Sesi login ditemukan, tetapi server belum terhubung pada halaman ini sehingga identitas akun belum dapat diverifikasi."
        : "Masuk dengan akun Platform Admin untuk menampilkan identitas dan data akun Anda di sini.";
    return (
      closeBtn +
      '<div class="flex items-center gap-3 pr-6">' +
      '<div class="w-11 h-11 rounded-full bg-slate-200 text-slate-500 text-sm font-bold grid place-items-center shrink-0">?</div>' +
      "<div>" +
      '<div class="font-semibold text-slate-900 text-sm">Belum login</div>' +
      '<div class="text-xs text-slate-500 mt-0.5 leading-relaxed">' + note + "</div>" +
      "</div></div>" +
      '<a href="../pages/login.html" class="mt-4 block text-center w-full px-3 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition">Masuk</a>' +
      footer
    );
  }

  var popoverEl = null;
  var lastToggleEl = null;

  function ensurePopover() {
    if (popoverEl) return popoverEl;
    popoverEl = document.createElement("div");
    popoverEl.id = "accountPopover";
    popoverEl.setAttribute("role", "dialog");
    popoverEl.setAttribute("aria-label", "Profil akun");
    popoverEl.className =
      "fixed z-50 hidden w-80 max-w-[calc(100vw-2rem)] rounded-[24px] bg-white border border-slate-200 shadow-2xl p-5";
    document.body.appendChild(popoverEl);
    popoverEl.addEventListener("click", function (event) {
      event.stopPropagation();
      if (event.target.closest("[data-account-close]")) {
        closePopover();
      }
      var logoutBtn = event.target.closest("[data-account-logout]");
      if (logoutBtn) {
        logout();
      }
    });
    return popoverEl;
  }

  function openPopover(toggleEl) {
    var popover = ensurePopover();
    lastToggleEl = toggleEl;
    popover.innerHTML = buildPopoverContent();
    var rect = toggleEl.getBoundingClientRect();
    popover.style.top = rect.bottom + 8 + "px";
    var rightSpace = window.innerWidth - rect.right;
    popover.style.right = Math.max(8, rightSpace) + "px";
    popover.style.left = "auto";
    popover.classList.remove("hidden");
    toggleEl.setAttribute("aria-expanded", "true");
    var closeBtn = popover.querySelector("[data-account-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closePopover() {
    if (!popoverEl) return;
    popoverEl.classList.add("hidden");
    document.querySelectorAll("[data-account-toggle]").forEach(function (el) {
      el.setAttribute("aria-expanded", "false");
    });
    if (lastToggleEl) lastToggleEl.focus();
  }

  function togglePopover(toggleEl) {
    var popover = ensurePopover();
    if (popover.classList.contains("hidden")) {
      openPopover(toggleEl);
    } else {
      closePopover();
    }
  }

  function refreshPopoverIfOpen() {
    if (popoverEl && !popoverEl.classList.contains("hidden")) {
      popoverEl.innerHTML = buildPopoverContent();
    }
  }

  function logout() {
    var token = getToken();
    clearToken();
    state.status = "anonymous";
    state.profile = null;
    renderAccountIdentity();
    closePopover();
    if (isConfigured() && token) {
      fetch(CONFIG.apiBaseUrl + "/api/v1/auth/logout", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      }).catch(function () {});
    }
  }

  function fetchProfile() {
    var token = getToken();
    if (!token) {
      state.status = "anonymous";
      state.profile = null;
      renderAccountIdentity();
      refreshPopoverIfOpen();
      return Promise.resolve(state);
    }
    if (!isConfigured()) {
      state.status = "belum-terhubung";
      state.profile = null;
      renderAccountIdentity();
      refreshPopoverIfOpen();
      return Promise.resolve(state);
    }
    state.status = "loading";
    renderAccountIdentity();
    refreshPopoverIfOpen();
    return fetch(CONFIG.apiBaseUrl + "/api/v1/auth/me", {
      headers: { Authorization: "Bearer " + token },
    })
      .then(function (response) {
        if (response.status === 401) {
          clearToken();
          state.status = "anonymous";
          state.profile = null;
          state.errorMessage = "Sesi telah berakhir. Silakan masuk kembali.";
          throw new Error("unauthorized");
        }
        if (!response.ok) throw new Error("profile_fetch_failed");
        return response.json();
      })
      .then(function (data) {
        state.profile = (data && data.data) || data || null;
        state.status = state.profile ? "authenticated" : "error";
        renderAccountIdentity();
        refreshPopoverIfOpen();
        return state;
      })
      .catch(function () {
        if (state.status === "loading") state.status = "error";
        state.profile = null;
        renderAccountIdentity();
        refreshPopoverIfOpen();
        return state;
      });
  }

  function loadApiKeys() {
    var token = getToken();
    if (!token || !isConfigured()) return Promise.resolve(null);
    return fetch(CONFIG.apiBaseUrl + "/api/v1/developer/api-keys", {
      headers: { Authorization: "Bearer " + token },
    })
      .then(function (response) {
        if (!response.ok) return null;
        return response.json();
      })
      .then(function (data) {
        var items = (data && data.data && data.data.items) || (data && data.items) || [];
        return items.map(function (item) {
          return {
            id: item.id,
            project: item.label || item.app_id,
            scope: (item.scopes || []).join(", "),
            key: item.key_prefix || "",
            created: item.created_at
              ? new Date(item.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "",
            tier: item.status || "",
            revealed: false,
            serverManaged: true,
          };
        });
      })
      .catch(function () {
        return null;
      });
  }

  function revokeApiKey(id) {
    var token = getToken();
    if (!token || !isConfigured()) return Promise.resolve(false);
    return fetch(
      CONFIG.apiBaseUrl + "/api/v1/developer/api-keys/" + encodeURIComponent(id) + "/revoke",
      {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      }
    )
      .then(function (response) {
        return response.ok;
      })
      .catch(function () {
        return false;
      });
  }

  // Kontrak data usage/playground belum tersedia di server.
  // Fungsi ini sengaja mengembalikan keadaan belum terhubung —
  // bukan data contoh — sampai CEO menetapkan endpoint resmi.
  function getUsage() {
    return Promise.resolve(null);
  }

  // Kecerdasan API Playground berjalan di ServerKit (sisi server), bukan
  // di browser. Adapter frontend ini memanggil kontrak layanan bersama:
  //
  //   POST /api/v1/developer/playground/ask
  //   Authorization: Bearer <token sesi akun>
  //   Body: { "question": "...", "model": "<opsional, dari pemilih UI>" }
  //   Respons sukses: { success: true, data: {
  //     answer: "jawaban berbasis dokumentasi API aktual",
  //     references: [{ "title": "...", "path": "..." }] } }
  //
  // STATUS KONTRAK: endpoint ini BELUM diimplementasikan di server
  // (tidak ada route playground dalam kode server saat ini) dan memerlukan
  // mandat backend terpisah dari CEO — lihat laporan
  // PERSIAPAN_DATA_DINAMIS_DEV_CONSOLE_SERVERKIT_20261215.md.
  // Adapter hanya benar-benar memanggil jaringan bila base URL terkonfigurasi
  // DAN sesi login sah; selain itu ia mengembalikan keadaan jujur tanpa
  // jawaban contoh. Secret/API Key tidak pernah dikirim ke model dari sini.
  function runPlayground(question, model) {
    if (!isConfigured()) {
      return Promise.resolve({ state: "belum-terhubung" });
    }
    var token = getToken();
    if (!token) {
      return Promise.resolve({ state: "belum-login" });
    }
    var body = { question: question };
    if (model) body.model = model;
    return fetch(CONFIG.apiBaseUrl + "/api/v1/developer/playground/ask", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })
      .then(function (response) {
        if (response.status === 401) {
          clearToken();
          state.status = "anonymous";
          state.profile = null;
          renderAccountIdentity();
          refreshPopoverIfOpen();
          return { state: "belum-login" };
        }
        if (!response.ok) {
          return { state: "error", status: response.status };
        }
        return response.json().then(function (data) {
          var payload =
            (data && data.data && typeof data.data === "object" && data.data) ||
            data ||
            {};
          return {
            state: "ok",
            answer: typeof payload.answer === "string" ? payload.answer : "",
            references: Array.isArray(payload.references)
              ? payload.references
              : [],
          };
        });
      })
      .catch(function () {
        return { state: "error", status: 0 };
      });
  }

  // Google Sign-In memerlukan OAuth Client ID resmi dari CEO.
  // Tanpa konfigurasi, status dinyatakan belum dikonfigurasi;
  // tidak ada token/status berhasil yang direkayasa.
  function signInWithGoogle() {
    if (!CONFIG.googleClientId) {
      return Promise.resolve({ state: "belum-dikonfigurasi" });
    }
    return Promise.resolve({ state: "belum-dikonfigurasi" });
  }

  function init() {
    document.querySelectorAll("[data-account-toggle]").forEach(function (toggleEl) {
      toggleEl.addEventListener("click", function (event) {
        event.stopPropagation();
        togglePopover(toggleEl);
      });
    });
    document.addEventListener("click", function (event) {
      if (!popoverEl || popoverEl.classList.contains("hidden")) return;
      if (!popoverEl.contains(event.target)) closePopover();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closePopover();
    });
    renderAccountIdentity();
    fetchProfile();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.DevConsoleAPI = {
    config: CONFIG,
    getState: function () { return state; },
    isConfigured: isConfigured,
    fetchProfile: fetchProfile,
    loadApiKeys: loadApiKeys,
    revokeApiKey: revokeApiKey,
    getUsage: getUsage,
    runPlayground: runPlayground,
    signInWithGoogle: signInWithGoogle,
    logout: logout,
  };
})();
