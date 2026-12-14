/*
 * ServerKitAPI — klien bersama situs publik Venture Coast ke ServerKit
 * (backend Platform Admin, admin/server_admin).
 *
 * Prinsip (Mandat CEO 15 Des 2026):
 * - Identitas akun HANYA berasal dari server: login via
 *   POST /api/v1/auth/login, profil via GET /api/v1/auth/me.
 * - Token sesi disimpan di sessionStorage dengan kunci yang sama
 *   dengan Dev Console ("platform_access_token") sehingga satu sesi
 *   berlaku di seluruh situs. Tidak ada lagi user palsu di localStorage.
 * - Tanpa konfigurasi base URL, status dinyatakan "belum-terhubung"
 *   secara jujur — tidak ada sesi/data contoh yang direkayasa.
 * - Tidak ada kredensial atau secret di berkas ini.
 *
 * Konfigurasi yang harus diatur CEO saat backend diaktifkan
 * (sebelum berkas ini dimuat, mis. dari halaman atau config.js situs):
 * - window.SERVERKIT_API_BASE_URL  (origin Platform Admin, mis. https://...)
 *   Dev Console memakai window.DEVCONSOLE_API_BASE_URL; nilai mana pun
 *   yang terisi akan dipakai bersama agar kedua permukaan konsisten.
 */
(function () {
  "use strict";

  var TOKEN_KEY = "platform_access_token";
  var CONFIG = {
    apiBaseUrl: (
      window.SERVERKIT_API_BASE_URL || window.DEVCONSOLE_API_BASE_URL || ""
    ).replace(/\/+$/, ""),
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

  function setToken(token) {
    try {
      window.sessionStorage.setItem(TOKEN_KEY, token);
    } catch (e) {}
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
      .map(function (p) {
        return p.charAt(0).toUpperCase();
      })
      .join("");
    return initials || "?";
  }

  function unwrap(data) {
    if (!data || typeof data !== "object") return null;
    return data.data && typeof data.data === "object" ? data.data : data;
  }

  function normalizeProfile(raw) {
    var p = unwrap(raw);
    if (!p || (!p.email && !p.full_name && !p.id)) return null;
    return {
      id: p.id || null,
      email: p.email || "",
      full_name: p.full_name || "",
      role: p.role || "",
      is_active:
        typeof p.is_active === "boolean" ? p.is_active : null,
      last_login_at: p.last_login_at || null,
      created_at: p.created_at || null,
    };
  }

  function displayNameOf(profile) {
    if (!profile) return "";
    return profile.full_name || profile.email || "";
  }

  function postJson(path, body, token) {
    var headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return fetch(CONFIG.apiBaseUrl + path, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body || {}),
    }).then(function (response) {
      return response
        .json()
        .catch(function () {
          return null;
        })
        .then(function (data) {
          return { status: response.status, ok: response.ok, data: data };
        });
    });
  }

  function errorMessageFor(status) {
    if (status === 401) return "Email atau kata sandi salah. Silakan coba lagi.";
    if (status === 429)
      return "Terlalu banyak percobaan masuk. Tunggu sebentar, lalu coba lagi.";
    if (status === 400) return "Periksa kembali isian email dan kata sandi Anda.";
    return "Login gagal (HTTP " + status + "). Silakan coba lagi.";
  }

  function applyTokenPair(result) {
    var payload = unwrap(result.data);
    var token =
      payload && (payload.access_token || payload.accessToken);
    if (result.ok && token) {
      setToken(token);
      return { state: "ok", profile: null };
    }
    return {
      state: "error",
      status: result.status,
      message: errorMessageFor(result.status),
    };
  }

  function login(email, password) {
    if (!isConfigured()) return Promise.resolve({ state: "belum-terhubung" });
    return postJson("/api/v1/auth/login", { email: email, password: password })
      .then(applyTokenPair)
      .catch(function () {
        return {
          state: "error",
          status: 0,
          message:
            "Tidak dapat terhubung ke server. Periksa koneksi dan alamat ServerKit, lalu coba lagi.",
        };
      });
  }

  // Persiapan Google Sign-In: server memverifikasi {id_token} melalui
  // POST /api/v1/auth/google. Token ID hanya dapat diperoleh dari tombol
  // Google Identity Services resmi dengan Client ID publik yang diatur
  // CEO (window.DEVCONSOLE_GOOGLE_CLIENT_ID / GOOGLE_CLIENT_ID). Tanpa itu,
  // fungsi ini tidak pernah dipanggil dan tidak ada status berhasil palsu.
  function googleLogin(idToken) {
    if (!isConfigured()) return Promise.resolve({ state: "belum-terhubung" });
    if (!idToken) return Promise.resolve({ state: "error", status: 0, message: "Token Google tidak tersedia." });
    return postJson("/api/v1/auth/google", { id_token: idToken })
      .then(applyTokenPair)
      .catch(function () {
        return {
          state: "error",
          status: 0,
          message:
            "Tidak dapat terhubung ke server. Periksa koneksi dan alamat ServerKit, lalu coba lagi.",
        };
      });
  }

  function fetchProfile() {
    var token = getToken();
    if (!isConfigured()) return Promise.resolve({ state: "belum-terhubung" });
    if (!token) return Promise.resolve({ state: "anonymous" });
    return fetch(CONFIG.apiBaseUrl + "/api/v1/auth/me", {
      headers: { Authorization: "Bearer " + token },
    })
      .then(function (response) {
        if (response.status === 401) {
          clearToken();
          return { state: "anonymous", unauthorized: true };
        }
        if (!response.ok) {
          return { state: "error", status: response.status };
        }
        return response.json().then(function (data) {
          var profile = normalizeProfile(data);
          if (!profile) return { state: "error", status: response.status };
          return { state: "ok", profile: profile };
        });
      })
      .catch(function () {
        return { state: "error", status: 0 };
      });
  }

  function logout() {
    var token = getToken();
    clearToken();
    if (!isConfigured() || !token) return Promise.resolve();
    return fetch(CONFIG.apiBaseUrl + "/api/v1/auth/logout", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    }).catch(function () {});
  }

  window.ServerKitAPI = {
    config: CONFIG,
    isConfigured: isConfigured,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken,
    initialsOf: initialsOf,
    displayNameOf: displayNameOf,
    login: login,
    googleLogin: googleLogin,
    fetchProfile: fetchProfile,
    logout: logout,
  };
})();
