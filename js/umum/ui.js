/* ===== UI UMUM: pindah halaman & pop-up ===== */
const $ = (selector) => document.querySelector(selector);

// Tampilkan satu halaman, sembunyikan yang lain
function showScreen(id) {
  document.querySelectorAll('.screen').forEach((el) => {
    el.classList.toggle('on', el.id === id);
  });
  closeOverlay();
  if (id !== 'game') gameRunning = false;
  if (id !== 'camp' && typeof campStop === 'function') campStop();
}

// Ikon tombol & judul (SVG, warna mengikuti teks)
const ICON = {
  play:    '<path d="M7 4l13 8-13 8z"/>',
  gear:    '<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>',
  restart: '<path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>',
  home:    '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>',
  back:    '<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>',
  sound:   '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
  mute:    '<path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>',
  full:    '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>',
  star:    '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01z"/>',
  clock:   '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.2 13.2L11 12.4V7h1.5v4.6l4.4 2.4-.7 1.2z"/>',
  check:   '<path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm4.5 12.6L18 7.1 16.6 5.7l-7.1 7.1-3.1-3.1L5 11.1l4.5 4.5z"/>',
  pause:   '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  flag:    '<path d="M5 2h2v20H5zM8 3h12l-2.5 4.5L20 12H8z"/>',
};
const icon = (name, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[name] || '') + '</svg>';

/* Pop-up: openOverlay(judul, isi HTML, [[label, fungsi, warna, ikon], ...], opsi)
   opsi.kind = 'pause' | 'done' -> tampilan kartu hijau tua seperti desain menu
   opsi.icon = nama ikon di samping judul, opsi.sub = kalimat di bawah judul */
function openOverlay(title, bodyHtml, buttons = [], opt = {}) {
  const ov = $('#overlay');
  ov.dataset.kind = opt.kind || '';
  const t = $('#overlay-title');
  if (opt.icon) t.innerHTML = icon(opt.icon, 'ic-title') + '<span></span>'; else t.textContent = '';
  if (opt.icon) t.lastChild.textContent = title; else t.textContent = title;
  $('#overlay-sub').textContent = opt.sub || '';
  $('#overlay-sub').style.display = opt.sub ? '' : 'none';
  $('#overlay-body').innerHTML = bodyHtml || '';

  const wrap = $('#overlay-buttons');
  wrap.innerHTML = '';
  buttons.forEach(([label, action, color, ico]) => {
    const btn = document.createElement('button');
    btn.className = 'btn ' + (color || '');
    if (ico) { btn.innerHTML = icon(ico, 'ic-btn') + '<span></span>'; btn.lastChild.textContent = label; } else btn.textContent = label;
    btn.onclick = () => { closeOverlay(); if (action) action(); };
    wrap.appendChild(btn);
  });

  ov.classList.add('on');
}

// Menu Pengaturan (dibuka dari menu jeda). back = fungsi untuk kembali ke menu jeda
function openSettings(back) {
  openOverlay('PENGATURAN', '', [
    [SND.on ? 'SUARA & MUSIK: NYALA' : 'SUARA & MUSIK: MATI', () => { SND.setOn(!SND.on); openSettings(back); }, 'g', SND.on ? 'sound' : 'mute'],
    ['LAYAR PENUH', () => { toggleFullscreen(); openSettings(back); }, 'g', 'full'],
    ['KEMBALI', back, 'y', 'back'],
  ], { kind: 'pause', icon: 'gear', sub: 'Atur suara dan tampilan' });
}

function closeOverlay() {
  $('#overlay').classList.remove('on');
}

function showHowTo() {
  openOverlay('CARA BERMAIN',
    '<p><b>Cerita utama:</b> jalan dengan <b>◀ ▶</b> / <b>A D</b>, tekan <b>E</b> atau tombol INTERAKSI untuk kursi dan pintu, ' +
    '<b>Enter</b> / <b>Spasi</b> untuk melanjutkan dialog. Lompat hanya dipakai di jalan yang ada rintangannya.</p>' +
    '<p>Karaktermu berjalan otomatis di trotoar. Tekan <b>Spasi</b> / <b>↑</b> / ketuk layar untuk melompat. ' +
    'Tekan <b>↓</b> / <b>S</b> / geser layar ke bawah saat di udara untuk jatuh lebih cepat.</p>' +
    '<p><b>Kenali pemotornya:</b><br>' +
    '🛵 <b>Ngetem</b> — diam dengan mesin menyala, lompati saja.<br>' +
    '💨 <b>Nyelonong</b> — jalan pelan, lalu tancap gas tiba-tiba.<br>' +
    '🛑 <b>Ngerem</b> — berhenti mendadak, lalu ngebut lagi. Jangan tertipu!<br>' +
    '💥 <b>Oleng</b> — menabrak barikade/kerucut lalu jatuh. Lompati motor dan pengendaranya.</p>' +
    '<p>Kerucut, barikade, dan rambu bisa dilompati. Tiap tabrakan mengurangi rasa aman, ' +
    'tapi berjalan 100 m tanpa tertabrak memulihkan 1 hati. Sampai tujuan = perjalanan selesai!</p>',
    [['MENGERTI', null, 'y']]);
}

function showAbout() {
  openOverlay('TENTANG GAME',
    '<p>Trotoar adalah hak pejalan kaki. Game ini mengajak kita memahami risiko penyerobotan trotoar ' +
    'dari dua sisi: pejalan kaki dan pengendara.</p>',
    [['TUTUP', null, 'y']]);
}


/* ---------- Layar penuh ---------- */
function isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

function enterFullscreen() {   // dipanggil dari tombol (browser hanya mengizinkan lewat sentuhan/klik)
  try {
    if (isFullscreen()) return;
    const el = document.documentElement;
    const f = el.requestFullscreen || el.webkitRequestFullscreen;
    const p = f && f.call(el);
    if (p && p.catch) p.catch(() => {});
  } catch (e) { /* tidak didukung (mis. iPhone): game tetap memenuhi lebar layar */ }
}

function toggleFullscreen() {
  if (!isFullscreen()) return enterFullscreen();
  const f = document.exitFullscreen || document.webkitExitFullscreen;
  if (f) f.call(document);
}

['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, () => {
  document.querySelectorAll('.btn-fs').forEach((b) => { b.textContent = isFullscreen() ? '🗗' : '⛶'; });
}));

/* ---------- Menu utama: Alek berdiri idle (animasi) di sisi kiri ---------- */
(function menuIdle() {
  const cv = document.getElementById('menu-mc');
  if (!cv) return;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  (function frame() {
    const on = document.getElementById('menu').classList.contains('on');
    const a = typeof ANIM !== 'undefined' && ANIM.idle;
    if (on && a && a.img) {
      const fw = a.img.width / a.frames;
      const i = Math.floor(performance.now() / 1000 * a.fps) % a.frames;
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(a.img, fw * i, 0, fw, a.img.height, 0, 0, cv.width, cv.height);
    }
    requestAnimationFrame(frame);
  })();
})();
