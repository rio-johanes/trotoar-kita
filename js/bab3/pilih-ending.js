/* =====================================================================
   BAB 3 · PILIH ENDING DARI MENU
   Tombol "PILIH ENDING" muncul di menu utama & halaman Pilih Mode setelah
   pemain menemukan minimal 1 ending. Ending yang sudah ditemukan bisa
   ditonton lagi: cerita mulai dari Budi pulang dari bengkel (jalan dibuat
   pendek), lalu pilihan saat macet & setelah tabrakan diambil otomatis.
   Ending yang belum ditemukan tetap terkunci (???).
   ===================================================================== */

const PILIH = { path: null };
// urutan pilihan menuju tiap ending: [saat macet, setelah tabrakan]
//   'kabur' saat macet = naik ke trotoar, 'bantu' saat macet = tetap di jalan raya
const ENDING_PATH = { 1: ['kabur', 'kabur'], 2: ['kabur', 'bantu'], 3: ['bantu'] };

function endingCount() { return [1, 2, 3].filter((k) => L3.found[k]).length; }

// tampilkan / sembunyikan tombol PILIH ENDING sesuai jumlah ending yang ditemukan
function updateEndingButtons() {
  const n = endingCount();
  document.querySelectorAll('.btn-ending').forEach((b) => {
    b.style.display = n ? '' : 'none';
    const c = b.querySelector('.end-count'); if (c) c.textContent = n + '/3';
  });
}

function openPilihEnding() {
  const E = (k) => ENDINGS_BUDI[k] || ENDINGS[k];
  const buttons = [1, 2, 3].filter((k) => L3.found[k]).map((k) => [E(k).h, () => playEnding(k), 'g', 'play']);
  const locked = [1, 2, 3].filter((k) => !L3.found[k]).map((k) => '<div>🔒 ENDING 0' + k + ' — ??? (belum ditemukan)</div>').join('');
  buttons.push(['KEMBALI', () => updateEndingButtons(), 'y', 'back']);
  openOverlay('PILIH ENDING',
    (locked ? '<div class="endings">' + locked + '</div>' : '') +
    '<p class="res-note">Ending ditemukan: <b>' + endingCount() + '/3</b>' +
    (locked ? ' · Ending yang terkunci harus ditemukan dulu lewat cerita.' : ' · Semua ending sudah terbuka!') + '</p>',
    buttons, { kind: 'done', icon: 'flag', sub: 'Tonton lagi ending yang sudah kamu temukan' });
}

// mulai dari Budi pulang dari bengkel, pilihan diambil otomatis menuju ending n
function playEnding(n) {
  if (!L3.found[n]) return;
  if (typeof enterFullscreen === 'function') enterFullscreen();
  showScreen('camp');
  startLoop();
  storyReset();
  Object.assign(L3, { on: true, chosen: null, quest: {}, snaps: [], jamHint: false, vig: 0 });
  Object.assign(L3.ov, { fade: 0, fadeTo: 0, flash: 0, big: null, bubbles: [] });
  MUS.allOff();
  PILIH.path = ENDING_PATH[n].slice();
  cards([{ h: 'PUTAR ULANG', p: (ENDINGS_BUDI[n] || ENDINGS[n]).h, ms: 2600 }], () => go(() => budiRideHome({ quick: true })));
}

// tombol diperbarui setiap kembali ke menu; jalur otomatis dibatalkan kalau keluar dari cerita
(function () {
  const orig = showScreen;
  showScreen = function (id) {
    orig(id);
    if (id !== 'camp') PILIH.path = null;
    if (id === 'menu' || id === 'modes') updateEndingButtons();
  };
})();
updateEndingButtons();
