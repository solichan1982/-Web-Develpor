const mobileToggle = document.getElementById("mobileToggle");
const navbarCollapse = document.getElementById("navbarCollapse");
const dropdownItems = document.querySelectorAll("[data-dropdown]");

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

// ================= AVATAR & POPOVER PROFIL =================
function getUser() {
  return JSON.parse(localStorage.getItem("vc_user") || localStorage.getItem("ans_user") || "null");
}

function getInitials(name) {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function initAuthSlot() {
  const slot = document.getElementById("navAuthSlot");
  if (!slot) return;

  const user = getUser();

  if (!user) {
    slot.innerHTML = '<a href="pages/login.html" class="btn btn-text">Client Portal</a>';
    return;
  }

  const avatarUrl = user.avatar || null;
  const initials = getInitials(user.name);

  slot.innerHTML = `
    <div class="auth-dropdown" style="position:relative;display:inline-block;">
      <button class="avatar-btn" type="button" aria-label="Profil ${user.name}" style="width:36px;height:36px;border-radius:50%;border:none;background:${avatarUrl ? 'url(' + avatarUrl + ') center/cover no-repeat' : '#7c3aed'};color:#ffffff;display:grid;place-items:center;font-weight:700;font-size:14px;cursor:pointer;">
        ${avatarUrl ? '' : initials}
      </button>
      <div class="profile-popover" style="position:absolute;top:44px;right:0;min-width:260px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 24px 48px rgba(17,24,39,0.12);padding:16px;display:none;z-index:50;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <div style="width:48px;height:48px;border-radius:50%;background:${avatarUrl ? 'url(' + avatarUrl + ') center/cover no-repeat' : '#7c3aed'};color:#ffffff;display:grid;place-items:center;font-weight:700;font-size:18px;">
            ${avatarUrl ? '' : initials}
          </div>
          <div>
            <div style="font-weight:700;font-size:14px;">${user.name}</div>
            <div style="font-size:12px;color:#6b7280;">${user.email}</div>
          </div>
        </div>
        <hr style="border:none;border-top:1px solid #f3f4f6;margin:12px 0;">
        <a href="pages/account.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">👤 Kelola Akun Anda</a>
        <a href="dev_console/api-keys-portal.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">🚀 Dev Console</a>
        <a href="pages/download.html" class="popover-item" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;color:#111827;text-decoration:none;font-size:14px;font-weight:500;">⬇️ Download Aplikasi</a>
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
    localStorage.removeItem("vc_user");
    localStorage.removeItem("ans_user");
    popover.style.display = "none";
    slot.innerHTML = '<a href="pages/login.html" class="btn btn-text">Client Portal</a>';
  });

  document.addEventListener("click", (e) => {
    if (!slot.contains(e.target)) {
      popover.style.display = "none";
    }
  });
}

initAuthSlot();
