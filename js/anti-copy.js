/* ============================================================
   VENTURE COAST — ANTI COPY-PASTE & PROTECTION
   Berlaku untuk seluruh halaman website.
   ============================================================ */

(function () {
  // 1. Blokir menu klik kanan (contextmenu)
  document.addEventListener(
    "contextmenu",
    function (e) {
      e.preventDefault();
    },
    { passive: false }
  );

  // 2. Blokir aksi salin, potong, dan seret teks/gambar
  ["copy", "cut", "dragstart"].forEach(function (evt) {
    document.addEventListener(
      evt,
      function (e) {
        e.preventDefault();
      },
      { passive: false }
    );
  });

  // 3. Blokir pintasan keyboard: Ctrl+C, Ctrl+X, Ctrl+A, Ctrl+U, Ctrl+S
  document.addEventListener(
    "keydown",
    function (e) {
      var key = e.key.toLowerCase();
      if (
        (e.ctrlKey || e.metaKey) &&
        ["c", "x", "a", "u", "s"].indexOf(key) !== -1
      ) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // 4. Izinkan seleksi teks hanya pada input dan textarea
  var selectable = document.querySelectorAll("input, textarea, select");
  selectable.forEach(function (el) {
    el.addEventListener("focus", function () {
      document.body.style.userSelect = "text";
      document.body.style.webkitUserSelect = "text";
    });
    el.addEventListener("blur", function () {
      document.body.style.userSelect = "none";
      document.body.style.webkitUserSelect = "none";
    });
  });
})();
