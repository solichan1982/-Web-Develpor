const mobileToggle = document.getElementById("mobileToggle");
const navbarCollapse = document.getElementById("navbarCollapse");
const dropdownItems = document.querySelectorAll("[data-dropdown]");

// Awalan path relatif dari halaman saat ini ke akar website.
// Halaman di subdirektori (pages/, products/, dev_console/) membutuhkan "../".
const pathBase =
  window.location.pathname.includes("/pages/") ||
  window.location.pathname.includes("/products/") ||
  window.location.pathname.includes("/dev_console/")
    ? "../"
    : "";

// Buka/tutup menu utama khusus pada layar HP/Tablet (<= 1024px)
if (mobileToggle && navbarCollapse) {
  mobileToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    navbarCollapse.classList.toggle("open");
  });
}

// Pada layar HP/Tablet (perangkat sentuh tanpa hover), ketuk untuk membuka sub-menu
dropdownItems.forEach((item) => {
  const trigger = item.querySelector(".nav-trigger");
  trigger.addEventListener("click", (e) => {
    if (window.innerWidth <= 1024) {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = item.classList.contains("active");
      dropdownItems.forEach((other) => other.classList.remove("active"));
      if (!isOpen) item.classList.add("active");
    }
  });
});

document.addEventListener("click", () => {
  if (navbarCollapse) navbarCollapse.classList.remove("open");
  dropdownItems.forEach((item) => item.classList.remove("active"));
});

// ================= AVATAR & POPOVER PROFIL (ServerKit) =================
// Identitas akun berasal dari sesi ServerKit (ServerKitAPI di
// js/serverkit-api.js, token sessionStorage "platform_access_token").
// Tidak ada lagi identitas localStorage palsu. Tanpa konfigurasi server
// atau tanpa sesi sah, slot menampilkan tautan "Client Portal" seperti semula.
function escHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function renderAnonymousSlot(slot) {
  slot.innerHTML = `<a href="${pathBase}pages/login.html" class="btn btn-text">Client Portal</a>`;
}

function renderAuthenticatedSlot(slot, profile) {
  const displayName = window.ServerKitAPI.displayNameOf(profile) || "Akun";
  const initials = window.ServerKitAPI.initialsOf(displayName) || getInitials(displayName);
  const roleChip = profile.role
    ? `<div style="display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;background:#f3f4f6;color:#4b5563;font-size:11px;font-weight:600;">Peran: ${escHtml(profile.role)}</div>`
    : "";

  slot.innerHTML = `
    <div class="auth-dropdown" style="position:relative;display:inline-flex;align-items:center;">
      <button class="avatar-btn" type="button" aria-label="Profil ${escHtml(displayName)}" aria-haspopup="true" style="display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;cursor:pointer;padding:0;color:inherit;font:inherit;">
        <span style="width:36px;height:36px;border-radius:50%;background:#7c3aed;color:#ffffff;display:grid;place-items:center;font-weight:700;font-size:14px;flex-shrink:0;">${escHtml(initials)}</span>
        <span style="font-size:14px;font-weight:600;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(displayName)}</span>
      </button>
      <div class="profile-popover" role="menu" style="position:absolute;top:44px;right:0;min-width:260px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 24px 48px rgba(17,24,39,0.12);padding:16px;display:none;z-index:50;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <div style="width:48px;height:48px;border-radius:50%;background:#7c3aed;color:#ffffff;display:grid;place-items:center;font-weight:700;font-size:18px;flex-shrink:0;">
            ${escHtml(initials)}
          </div>
          <div style="min-width:0;">
            <div style="font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(displayName)}</div>
            <div style="font-size:12px;color:#6b7280;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(profile.email || "")}</div>
            ${roleChip}
          </div>
        </div>
        <hr style="border:none;border-top:1px solid #f3f4f6;margin:12px 0;">
        <a href="${pathBase}pages/account.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">👤 Kelola Akun Anda</a>
        <a href="${pathBase}dev_console/api-keys-portal.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">🚀 Dev Console</a>
        <a href="${pathBase}pages/download.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">⬇️ Download Aplikasi</a>
        <hr style="border:none;border-top:1px solid #f3f4f6;margin:12px 0;">
        <button class="popover-item logout-btn" style="display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border-radius:8px;color:#dc2626;border:none;background:transparent;text-align:left;font-size:14px;font-weight:500;cursor:pointer;">🚪 Keluar</button>
      </div>
    </div>
  `;

  const avatarBtn = slot.querySelector(".avatar-btn");
  const popover = slot.querySelector(".profile-popover");
  const logoutBtn = slot.querySelector(".logout-btn");

  avatarBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    popover.style.display = popover.style.display === "block" ? "none" : "block";
  });

  logoutBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    popover.style.display = "none";
    window.ServerKitAPI.logout().then(() => {
      renderAnonymousSlot(slot);
    });
  });

  document.addEventListener("click", (e) => {
    if (!slot.contains(e.target)) {
      popover.style.display = "none";
    }
  });
}

function initAuthSlot() {
  const slot = document.getElementById("navAuthSlot");
  if (!slot) return;

  renderAnonymousSlot(slot);

  if (!window.ServerKitAPI || !window.ServerKitAPI.isConfigured()) return;

  window.ServerKitAPI.fetchProfile().then((result) => {
    if (result && result.state === "ok" && result.profile) {
      renderAuthenticatedSlot(slot, result.profile);
    }
  });
}

function ensureServerKitThenInit() {
  if (window.ServerKitAPI) {
    initAuthSlot();
    return;
  }
  const script = document.createElement("script");
  script.src = pathBase + "js/serverkit-api.js";
  script.onload = initAuthSlot;
  script.onerror = () => {
    const slot = document.getElementById("navAuthSlot");
    if (slot) renderAnonymousSlot(slot);
  };
  document.head.appendChild(script);
}

ensureServerKitThenInit();
