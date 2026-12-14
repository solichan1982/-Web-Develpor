const PRODUCTS = [
  {
    id: 'vortex-field',
    name: 'Vortex Field',
    category: 'Konstruksi & Pekerjaan Lapangan',
    tagline: 'Pengelolaan proyek dan pekerjaan lapangan end-to-end.',
    shortDescription: 'Aplikasi pengelolaan proyek konstruksi, renovasi, instalasi, dan manufaktur. Mengelola planning, eksekusi lapangan, QC/HSE, material, tenaga kerja, progres, dokumen, dan absensi pekerja proyek.',
    platform: ['Web (React SPA)', 'Electron (Desktop)', 'Capacitor (Mobile)'],
    users: ['Project Manager', 'Site Supervisor', 'Field Worker', 'QC Inspector', 'HSE Officer', 'Client Viewer'],
    keyFeatures: [
      'Manajemen Proyek: CRUD, timeline, budget, status.',
      'Daily Report & Work Log per site.',
      'Manajemen Tenaga Kerja: absensi PIN/QR, geo-fencing.',
      'Progress Tracking: persentase per paket kerja/BOQ, milestone, S-Curve.',
      'QC & Inspeksi: checklist, bukti foto, NCR.',
      'HSE / Keselamatan: safety talk, laporan insiden, permit to work.',
      'Dokumentasi: foto dan dokumen per aktivitas, versioning.',
      'Client Portal: akses baca progres dan dokumen.',
    ],
    problems: [
      'Spreadsheet dan komunikasi manual tidak skalabel untuk multi-proyek, multi-lokasi.',
      'Tidak ada jejak audit (audit trail) untuk QC, HSE, dan progres pekerjaan.',
      'Data biaya proyek (material, tenaga kerja) harus masuk ke akuntansi pusat untuk kapitalisasi dan pelaporan.',
    ],
    benefits: [
      'Visibilitas real-time kondisi proyek di lapangan.',
      'Pengelolaan tenaga kerja proyek dengan absensi berbasis PIN/QR.',
      'Pengawasan kualitas melalui QC Inspection terstruktur.',
      'Pengelolaan material dan procurement proyek.',
      'Data biaya proyek untuk konsolidasi ke Venture Coast OPEX-CAPEX.',
      'Dokumentasi pekerjaan lengkap dengan foto/bukti lapangan.',
    ],
    status: 'SPA React tersedia, backend dalam pengembangan',
    heroText: 'Kontrol penuh proyek konstruksi dari planning hingga penyerahan.'
  },
  {
    id: 'sincroniq',
    name: 'SincronIQ',
    category: 'Operasional Food & Beverage',
    tagline: 'Sistem operasional outlet F&B terpadu: POS, persediaan, penjualan.',
    shortDescription: 'Aplikasi operasional bisnis Food & Beverage. Sistem POS offline-first, manajemen persediaan, penjualan, pembelian, karyawan, dan absensi outlet.',
    platform: ['Flutter (Admin)', 'Flutter (POS)', 'Hive / SQLite (lokal)'],
    users: ['Outlet Manager', 'Cashier', 'Supervisor', 'Area Manager', 'Owner'],
    keyFeatures: [
      'POS/Kasir: transaksi, pembayaran multi-metode, cetak struk.',
      'Manajemen Outlet: CRUD, konfigurasi, status operasional.',
      'Persediaan & Stok: produk, varian, waste, transfer, stock opname.',
      'Penjualan & Transaksi: dine-in, takeaway, delivery, rekap harian.',
      'Pembelian & Pemasok: purchase request, PO, GRN.',
      'SDM & Absensi Outlet: karyawan, shift, PIN POS, buka/tutup outlet.',
      'Chat Internal: komunikasi outlet dan admin.',
      'Sinkronisasi Offline: local-first, sync otomatis saat online.',
    ],
    problems: [
      'Sistem POS umum tidak mendukung kebutuhan spesifik F&B Indonesia.',
      'Data operasional outlet tersebar dan sulit dikonsolidasikan untuk akuntansi pusat.',
      'Konektivitas internet outlet tidak stabil, membutuhkan sistem offline-first.',
    ],
    benefits: [
      'Sistem POS offline-first untuk outlet F&B.',
      'Manajemen transaksi penjualan, persediaan stok, dan pembelian secara terintegrasi.',
      'Pengawasan operasional outlet melalui dashboard manajemen.',
      'Data keuangan outlet untuk konsolidasi ke Venture Coast OPEX-CAPEX.',
      'Pengelolaan SDM outlet termasuk absensi karyawan dan jam operasional.',
    ],
    status: 'Client aplikasi tersedia (Admin + POS), backend dalam pengembangan',
    heroText: 'Operasional F&B terpadu dari kasir hingga manajemen outlet.'
  },
  {
    id: 'venture-attendance',
    name: 'Venture Attendance',
    category: 'Absensi Karyawan Kantor',
    tagline: 'Sistem absensi karyawan kantor terpusat dengan verifikasi biometrik dan GPS.',
    shortDescription: 'Aplikasi mandiri pengelolaan absensi karyawan kantor. Check-in/out via HP sendiri, sidik jari, PIN + foto, GPS/geofencing, izin, cuti, lembur, rekapitulasi, dan persetujuan HRD.',
    platform: ['Flutter (Web/Admin)', 'Flutter (Mobile Employee)', 'Flutter (Desktop Terminal)'],
    users: ['Employee', 'HR Officer', 'Department Manager', 'Payroll Officer', 'Auditor'],
    keyFeatures: [
      'Data Karyawan Kantor: master, jabatan, departemen, kontrak.',
      'Jadwal & Shift: tetap, fleksibel, rotating, remote/hybrid.',
      'Kehadiran: check-in/out via HP, sidik jari, PIN + foto, GPS.',
      'Keterlambatan & Pulang Cepat: threshold, grace period, otomatis.',
      'Izin & Cuti: jenis cuti, saldo, accrual, persetujuan HRD.',
      'Lembur: request, persetujuan, tarif, cap.',
      'Rekapitulasi: harian, mingguan, bulanan, export payroll.',
      'Audit Trail: catatan aktivitas lengkap dan terstruktur.',
    ],
    problems: [
      'Tidak ada aplikasi absensi kantor — 0 artefak di seluruh repositori.',
      'Kebutuhan kantor (shift fleksibel, cuti, remote work, GPS/biometrik) berbeda dengan outlet dan proyek.',
      'Data kehadiran dibutuhkan untuk payroll dan alokasi biaya operasional.',
    ],
    benefits: [
      'Sistem absensi terpusat untuk karyawan kantor.',
      'Absensi via HP karyawan sendiri, menggantikan mesin fingerprint.',
      'Sidik jari via sensor HP; jika tidak didukung, PIN + foto.',
      'Jam kerja dan shift disetel di Pengaturan, tidak ditentukan mati oleh aplikasi.',
      'Mengotomatisasi perhitungan kehadiran untuk keperluan payroll.',
      'Menyediakan data absensi akurat untuk alokasi biaya ke Venture Coast OPEX-CAPEX.',
    ],
    status: 'Belum ada artefak, dalam perencanaan konsep',
    heroText: 'Absensi karyawan kantor yang sederhana, akurat, dan terpusat.'
  }
];

function renderProductCards(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof PRODUCTS === 'undefined') return;

  container.innerHTML = PRODUCTS.map(product => `
    <article class="app-card fade-in-up">
      <div class="app-card-header">
        <div class="app-icon">📱</div>
        <div>
          <h3>${product.name}</h3>
          <div class="app-category">${product.category}</div>
        </div>
      </div>
      <p>${product.shortDescription}</p>
      <div class="app-features">
        ${product.keyFeatures.slice(0, 3).map(f => `<span class="app-feature">${f}</span>`).join('')}
      </div>
      <div class="app-meta">
        <strong>Platform:</strong> ${product.platform.join(', ')}<br>
        <strong>Status:</strong> ${product.status}
      </div>
      <div class="app-card-footer">
        <a href="products/${product.id}.html" class="btn btn-ghost">Lihat Detail →</a>
      </div>
    </article>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderProductCards('products-grid');
});
