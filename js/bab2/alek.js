/* =====================================================================
   BAB 2 · ALEK (sore-malam): PULANG KE RUMAH
   Kelas sore -> kampus (beli es teh, opsional) -> level lari pulang -> kompleks senja
   -> ruang tengah (duduk di sofa, pungut sampah) -> kamar malam (chat teman, tidur).
   Dialog bisa diubah di bagian DLG_* / MSG_* di bawah.
   ===================================================================== */

const DLG_SORE = [
  { w: 'Narasi', t: 'Perkuliahan hari ini sudah selesai. Satu per satu mahasiswa meninggalkan kelas.' },
  { w: 'Alek',     t: 'Wah, udah sore aja. Kuliahnya udah selesai, ya.', f: 2 },
  { w: 'Alek',     t: 'Pulang, ah. Jalan pulang nanti juga harus tetap hati-hati.' },
];

const DLG_RUMAH = [
  { w: 'Alek',  t: 'Bu, aku pulang!', f: 1 },
  { w: 'Ibu', t: 'Alhamdulillah, udah sampai. Tadi di jalan aman, kan?' },
  { w: 'Alek',  t: 'Aman, Bu. Aku sampai rumah dengan selamat. Tadi aku hati-hati banget.', f: 1 },
  { w: 'Ibu', t: 'Bagus. Sana istirahat dulu ya, Nak.' },
];

/* 6. BAB 1 SELESAI -> BAB 2 -> 2 Jam Kemudian... (siang -> sore). Dipanggil setelah bagian Budi (istirahat siang). */
function alekKelasSore() {
  setScene('kelas', { x: CS.kelas.seat, flip: false, light: 'siang' });
  C.mc.seated = true; C.mode = 'cine';
  kelasSetup(false);   // sore: kelas sudah sepi, Alek mengantuk
  level1Selesai();
}
function level1Selesai() {
  KELAS.friend = false;
  const r = C.runs[0] || { safe: 100, near: 0 };
  cards([
    { h: 'BAB 1 SELESAI', p: 'Rasa aman ' + r.safe + '% · Hampir tersenggol ' + r.near + 'x', ms: 3200 },
    { h: 'BAB 2', p: 'Sore sampai Malam', ms: 2200 },
    { h: 'ALEK', p: 'Kembali ke ruang kelas', ms: 2000 },
    { h: '2 Jam Kemudian...', clear: true, ms: 4200, start: () => { C.light = 'siang'; tweenLight('siang', 'sore', 3.6); } },
  ], () => {
    showBanner('🌇 Sore hari · Ruang kelas', 3);
    wait(0.5, () => { dosenKeluar(); say(DLG_SORE, berdiri); });
  });
}

function berdiri() {
  KELAS2.sleepy = false;
  C.mc.seated = false; C.mc.x = CS.kelas.seat - 40; C.mc.flip = true;
  startWalk({
    obj: 'Jalan ke pintu kelas (kiri), lalu tekan INTERAKSI',
    interact: { x: CS.kelas.door, r: 55, label: 'Keluar kelas', use: () => go(sceneKampusSore) },
  });
}

/* 7. WILAYAH KAMPUS (Level 2): keluar dari area kampus */
function sceneKampusSore() {
  setScene('kampus', { x: CS.kampus.gate, flip: false, light: 'sore' });   // Alek keluar dari gerbang
  showBanner('🌇 Sore hari · Wilayah kampus', 3);
  ambAdd(AMB_KAMPUS_SORE);
  WARUNG.bought = false; WARUNG.glass = null;
  C.hk.under = drawWarung; C.hk.over = drawCupInHand;
  kampusSoreWalk();
}

/* 9. CUTSCENE (setelah Level 2): Alek berlari pulang di kompleks rumah, lalu dialog dengan Ibu.
   Tidak ada kontrol: Alek masuk dari pintu keluar (kanan) dan berlari otomatis ke rumahnya. */
function sceneKompleksSenja() {
  setScene('kompleks', { x: 'end', flip: true, light: 'senja' });
  C.mode = 'cine'; C.barsTo = 1;
  showBanner('🌆 Sore menjelang senja · Kompleks rumah', 3);
  ambAdd(AMB_KOMPLEKS_SENJA);
  wait(0.8, () => {
    showBanner('🏃 Langit mulai gelap, Alek berlari memasuki kompleks!', 2.6);
    runTo(C.worldW - 330, RUN_SPEED, () => {   // lari masuk kompleks, lalu pemain mengendalikan Alek
      C.barsTo = 0;
      showBanner('🚶 Jalan ke kiri menuju rumah', 3);
      wait(0.4, () => startWalk({
        obj: 'Jalan ke kiri menuju rumah, lalu tekan INTERAKSI',
        interact: { x: CS.kompleks.home + 70, r: 70, label: 'Pulang ke rumah', use: pulangRumah },
      }));
    });
  });
}

// Alek tiba di depan rumah: Ibu keluar, lalu ruang tengah (Bab 2 berlanjut sampai malam)
function pulangRumah() {
  walkTo(C.mc, CS.kompleks.home + 70, () => {
    C.mc.flip = true;
    Object.assign(C.ibu, { vis: true, x: CS.kompleks.home, flip: false, lock: null });
    wait(0.8, () => say(DLG_RUMAH, () => go(sceneRumahSore)));
  });
}
const AMB_KOMPLEKS_SENJA = [
  { still: true, idle: 'w1Talk', x: 330, y: 282 },
  { still: true, idle: 'w3Idle', x: 378, y: 282, flip: true },
  { walk: 'w2Walk',  idle: 'w2Idle',  x: 700,  x0: 640,  x1: 860,  v: 26 },
  { walk: 'p3Walk',  idle: 'p3Idle',  x: 1220, x0: 1170, x1: 1330, v: 50, s: 0.62, y: 283 },
  { walk: 'bpkWalk', idle: 'bpkIdle', x: 1330, x0: 1180, x1: 1420, v: 22 },
];
const AMB_KAMPUS_SORE = [
  { walk: 'w2Walk', idle: 'w2Idle', x: 330,  x0: 200,  x1: 620,  v: 34, y: 290 },
  { walk: 'p1Walk', idle: 'p1Idle', x: 900,  x0: 700,  x1: 1000, v: 36, y: 288 },
  { still: true, idle: 'w3Talk', x: 1250, y: 288 },
  { still: true, idle: 'p3Idle', x: 1298, y: 288, flip: true },
  { walk: 'p2Walk', idle: 'p2Idle', x: 1700, x0: 1590, x1: 1870, v: 32, y: 290 },
];

/* =====================================================================
   GEROBAK ES TEH KECIL DI KAMPUS (sore, setelah kuliah) — beli es teh (opsional)
   ===================================================================== */
const WARUNG = { x: 1450, bought: false, glass: null, gt0: 0 };

const DLG_WARUNG_A = [
  { w: 'Alek',    t: 'Wah, haus banget. Mampir bentar deh.' },
  { w: 'Penjual', t: 'Eh, baru pulang kuliah?' },
  { w: 'Alek',    t: 'Iya, Bu. Hari ini lumayan capek.' },
  { w: 'Penjual', t: 'Biasalah anak kuliahan. Mau beli apa?' },
  { w: 'Alek',    t: 'Es teh satu, Bu.' },
  { w: 'Penjual', t: 'Oke, tunggu sebentar, ya.' },
];
const DLG_WARUNG_B = [
  { w: 'Alek',    t: 'Makasih, Bu.', f: 1 },
];

function drawWarung() {
  const cx = WARUNG.x - C.cam;
  if (cx < -90 || cx > 990) return;
  const c = c2, gy = 288;
  c.save();
  c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(cx, gy, 46, 4, 0, 0, 7); c.fill();
  // penjual berdiri di belakang gerobak (badan bawah tertutup)
  c.save(); c.beginPath(); c.rect(0, 0, 900, 254); c.clip();
  drawSpr('v1', cx + 12, 278 + Math.sin(C.t * 1.6) * 0.6, 0.85, false, 0);
  c.restore();
  // roda & gagang
  c.fillStyle = '#2b2d36';
  [-26, 26].forEach((dx) => { c.beginPath(); c.arc(cx + dx, 281, 7, 0, 7); c.fill(); });
  c.fillStyle = '#9aa0ad'; [-26, 26].forEach((dx) => { c.beginPath(); c.arc(cx + dx, 281, 2.5, 0, 7); c.fill(); });
  c.strokeStyle = '#5a3a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 38, 262); c.lineTo(cx - 54, 254); c.stroke();
  // badan gerobak
  c.fillStyle = '#b07a46'; c.fillRect(cx - 38, 252, 76, 28);
  c.fillStyle = '#8f5f33'; c.fillRect(cx - 38, 276, 76, 4);
  c.fillStyle = '#d9a066'; c.fillRect(cx - 41, 247, 82, 6);
  c.fillStyle = '#fff'; c.fillRect(cx - 22, 258, 44, 15); c.strokeStyle = '#1f2a1f'; c.lineWidth = 2; c.strokeRect(cx - 22, 258, 44, 15);
  c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c0392b'; c.fillText('ES TEH', cx, 269); c.textAlign = 'left';
  // dispenser, gelas
  c.fillStyle = 'rgba(210,225,235,.92)'; c.fillRect(cx - 34, 230, 14, 17); c.fillStyle = '#e8b04a'; c.fillRect(cx - 32, 235, 10, 11);
  c.fillStyle = '#c0392b'; c.fillRect(cx - 34, 227, 14, 3);
  [0, 1, 2].forEach((i) => { c.fillStyle = 'rgba(235,245,250,.88)'; c.fillRect(cx - 14 + i * 9, 237, 7, 10); c.fillStyle = '#b5651d'; c.fillRect(cx - 13 + i * 9, 241, 5, 5); });
  // gelas yang sedang dibuat / diserahkan
  const g = WARUNG.glass;
  if (g) {
    const t = C.t - WARUNG.gt0;
    let gx = cx + 28, gyy = 247, fill = 0;
    if (g === 'pour') fill = Math.min(1, t / 1.8);
    else if (g === 'slide') { fill = 1; const k = Math.min(1, t / 0.7); gx = cx + 28 + k * 34; gyy = 247 - Math.sin(k * Math.PI) * 6; }
    c.fillStyle = 'rgba(235,245,250,.92)'; c.fillRect(gx - 4, gyy - 13, 8, 13);
    c.fillStyle = '#b5651d'; c.fillRect(gx - 3, gyy - 1 - 10 * fill, 6, 10 * fill);
    if (g === 'pour') { c.strokeStyle = '#b5651d'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 27, 245); c.lineTo(gx, gyy - 13); c.stroke(); }
  }
  // payung bergaris
  c.strokeStyle = '#5a3a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + 4, 196); c.lineTo(cx + 4, 247); c.stroke();
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#f4f1e8' : '#c8281e';
    c.beginPath(); c.moveTo(cx + 4, 196); c.arc(cx + 4, 196, 46, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.closePath(); c.fill();
  }
  c.fillStyle = '#1f2a1f'; c.fillRect(cx - 42, 195, 92, 2);
  c.restore();
}

function drawCupInHand() {
  if (!C.mc.drink || !C.mc.vis || !C.mc.moving) return;   // diam: sprite Alek memegang es teh
  const dir = C.mc.flip ? -1 : 1, gy = C.cfg.ground || GROUND, s = C.cfg.scale || 1;
  const x = C.mc.x - C.cam + dir * 17 * s, y = gy - 36 * s + (C.mc.moving ? Math.sin(C.t * 10) * 1.5 : 0);
  c2.save();
  c2.fillStyle = 'rgba(235,245,250,.92)'; c2.fillRect(x - 4, y - 13, 8, 13);
  c2.fillStyle = '#b5651d'; c2.fillRect(x - 3, y - 9, 6, 8);
  c2.fillStyle = 'rgba(255,255,255,.85)'; c2.fillRect(x - 2, y - 8, 2, 2);
  c2.strokeStyle = '#1f6b4a'; c2.lineWidth = 1.5; c2.beginPath(); c2.moveTo(x + 1, y - 10); c2.lineTo(x + 3, y - 18); c2.stroke();
  c2.restore();
}

// Jalan keluar kampus; gerobak es teh boleh dikunjungi (opsional) sebelum keluar
function kampusSoreWalk() {
  startWalk({
    obj: WARUNG.bought ? 'Jalan ke kanan untuk keluar dari area kampus' : 'Jalan ke kanan untuk keluar kampus (boleh mampir beli es teh di gerobak)',
    goal: { x: C.worldW - 70, label: 'KELUAR KAMPUS', done: () => go(() => runLevel(1)) },
    interact: WARUNG.bought ? null : { x: WARUNG.x + 72, r: 80, label: 'Beli es teh', use: warungBeli },
  });
}

function warungBeli() {
  walkTo(C.mc, WARUNG.x + 72, () => {
    C.mc.flip = true;
    say(DLG_WARUNG_A, () => {
      // penjual menuang es teh, lalu gelasnya digeser ke Alek
      WARUNG.glass = 'pour'; WARUNG.gt0 = C.t;
      if (typeof MUS !== 'undefined') MUS.sfx.whoosh();
      wait(1.9, () => {
        WARUNG.glass = 'slide'; WARUNG.gt0 = C.t;
        wait(0.8, () => {
          WARUNG.glass = null; C.mc.drink = true;
          if (typeof MUS !== 'undefined') MUS.sfx.item();
          showBanner('🧋 Es teh dibeli', 2.2);
          say(DLG_WARUNG_B, () => { WARUNG.bought = true; kampusSoreWalk(); });
        });
      });
    });
  });
}

/* =====================================================================
   RUANG TENGAH SORE: duduk sebentar di sofa, lalu bantu Ibu memungut sampah
   ===================================================================== */
/* Sampah yang berserakan (x = posisi di lantai) dan tempat sampah (bin). kind: kertas | botol | bungkus | kulit */
const RUMAH = {
  bin: 925,
  trash: [
    { x: 268, kind: 'kertas' },
    { x: 566, kind: 'bungkus' },
    { x: 762, kind: 'botol' },
    { x: 852, kind: 'kulit' },
  ],
  carry: 0, binT: -9,
};

const DLG_SAMPAH = [
  { w: 'Ibu',  t: 'Nak, bantu Ibu pungutin sampah yang berserakan di lantai, dong. Habis itu buang ke tempat sampah, ya.' },
  { w: 'Alek', t: 'Yah, baru juga mau rebahan.', f: 2 },
  { w: 'Ibu',  t: 'Sebentar aja kok.' },
  { w: 'Alek', t: 'Iya, iya. Hehehe.', f: 1 },
];
const DLG_SAMPAH_B = [
  { w: 'Ibu',  t: 'Makasih ya, Nak. Rumahnya jadi bersih. Makan malamnya sebentar lagi siap.' },
  { w: 'Alek', t: 'Siap, Bu. Aku istirahat di kamar dulu, ya.', f: 1 },
];

// Satu sampah di lantai (x, y = titik tengah-bawah), s = skala
function drawTrash(kind, x, y, s) {
  const c = c2;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, 0, 9, 2.2, 0, 0, 7); c.fill();
  c.lineWidth = 1.5; c.strokeStyle = '#1f2a1f';
  if (kind === 'kertas') {          // kertas diremas
    c.fillStyle = '#f3f0e6'; c.beginPath(); c.moveTo(-6, -1); c.lineTo(-7, -6); c.lineTo(-3, -10); c.lineTo(3, -10); c.lineTo(7, -6); c.lineTo(6, -1); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#b9b4a4'; c.beginPath(); c.moveTo(-4, -6); c.lineTo(0, -4); c.lineTo(3, -8); c.moveTo(-1, -9); c.lineTo(1, -5); c.stroke();
  } else if (kind === 'botol') {    // botol plastik tergeletak
    c.fillStyle = 'rgba(170,215,240,.95)'; c.fillRect(-9, -7, 14, 6); c.strokeRect(-9, -7, 14, 6);
    c.fillStyle = '#e0f2fb'; c.fillRect(5, -6, 3, 4); c.strokeRect(5, -6, 3, 4);
    c.fillStyle = '#2b7bd0'; c.fillRect(8, -5.5, 2.5, 3);
    c.fillStyle = '#d33a2c'; c.fillRect(-5, -7, 5, 6);
  } else if (kind === 'bungkus') {  // bungkus jajanan
    c.fillStyle = '#f2b632'; c.beginPath(); c.moveTo(-8, -2); c.lineTo(-6, -8); c.lineTo(7, -7); c.lineTo(8, -1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d6452b'; c.fillRect(-3, -6, 6, 3);
    c.fillStyle = '#fff6d6'; c.fillRect(-7, -3, 2, 1);
  } else {                          // kulit pisang
    c.fillStyle = '#f2d43a';
    c.beginPath(); c.ellipse(0, -3, 4, 3, 0, 0, 7); c.fill(); c.stroke();
    [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(d * 2, -2); c.quadraticCurveTo(d * 9, -4, d * 10, 0); c.lineTo(d * 6, -1); c.closePath(); c.fill(); c.stroke(); });
    c.fillStyle = '#6b4a1e'; c.fillRect(-1, -8, 2, 3);
  }
  c.restore();
}

function drawBin(x, y, s) {
  const c = c2, bump = Math.max(0, 1 - (C.t - RUMAH.binT) / 0.35);   // tutup sedikit terangkat saat sampah masuk
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, 13, 3, 0, 0, 7); c.fill();
  c.lineWidth = 2; c.strokeStyle = '#1f2a1f';
  c.fillStyle = '#3f8f5a'; c.beginPath(); c.moveTo(-10, -26); c.lineTo(10, -26); c.lineTo(8, 0); c.lineTo(-8, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#56a872'; c.fillRect(-7, -23, 3, 20);
  c.fillStyle = '#e9f4ec'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('♻', 1, -10); c.textAlign = 'left';
  c.save(); c.translate(0, -26 - bump * 4); c.rotate(-bump * 0.25);
  c.fillStyle = '#2f6e45'; c.fillRect(-12, -4, 24, 5); c.strokeRect(-12, -4, 24, 5);
  c.fillRect(-3, -7, 6, 3); c.strokeRect(-3, -7, 6, 3);
  c.restore();
  c.restore();
}

// posisi tangan Alek (untuk sampah yang dipungut / kantong yang dibawa)
function handPos() {
  const s = C.cfg.scale || 1, dir = C.mc.flip ? -1 : 1;
  return [C.mc.x - C.cam + dir * 17 * s, (C.cfg.ground || GROUND) - 30 * s];
}

function rumahUnder() {
  const c = c2;
  // meja ruang tengah: piring + panci yang mengepul (Ibu menyiapkan makan malam)
  const tx = 492 - C.cam;
  c.fillStyle = '#f6f1e6'; c.beginPath(); c.ellipse(tx - 38, 291, 13, 4, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(tx + 40, 291, 13, 4, 0, 0, 7); c.fill();
  c.fillStyle = '#7b5a3a'; c.fillRect(tx - 11, 278, 22, 13); c.fillStyle = '#5b3e24'; c.fillRect(tx - 13, 276, 26, 4);
  for (let i = 0; i < 3; i++) {
    const k = (C.t * 0.5 + i / 3) % 1;
    c.globalAlpha = Math.sin(k * Math.PI) * 0.45; c.fillStyle = '#fff';
    c.beginPath(); c.arc(tx + Math.sin(k * 6 + i) * 4, 272 - k * 30, 3 + k * 3, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // tempat sampah + sampah di lantai
  drawBin(RUMAH.bin - C.cam, 302, 1.25);
  RUMAH.trash.forEach((t) => { if (!t.got) drawTrash(t.kind, t.x - C.cam, 321, 1.3); });
}

function rumahOver() {
  const [hx, hy] = handPos();
  // sampah yang sedang dipungut melayang ke tangan / dari kantong ke tempat sampah
  RUMAH.trash.forEach((t) => {
    if (!t.fly) return;
    const k = Math.min(1, (C.t - t.fly.t0) / t.fly.dur);
    if (k >= 1) { t.fly = null; return; }
    const [x0, y0] = t.fly.from(), [x1, y1] = t.fly.to();
    drawTrash(t.kind, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 26, 1.1);
  });
  // kantong kresek berisi sampah yang dibawa Alek
  if (RUMAH.carry <= 0 || !C.mc.vis || C.mc.seated || NS.alek.sampah.img) return;   // sprite baru sudah membawa kantong
  const r = 6 + RUMAH.carry * 1.6, sw = C.mc.moving ? Math.sin(C.t * 10) * 1.5 : 0;
  c2.save(); c2.translate(hx + sw, hy);
  c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 1.5;
  c2.fillStyle = 'rgba(245,245,245,.9)';
  c2.beginPath(); c2.moveTo(-r * 0.7, 2); c2.quadraticCurveTo(-r, r * 1.5, 0, r * 1.7); c2.quadraticCurveTo(r, r * 1.5, r * 0.7, 2); c2.closePath(); c2.fill(); c2.stroke();
  c2.beginPath(); c2.moveTo(-r * 0.5, 2); c2.lineTo(-2, -4); c2.lineTo(2, -4); c2.lineTo(r * 0.5, 2); c2.stroke();
  const col = { kertas: '#e6e1d2', botol: '#9fd2ee', bungkus: '#f2b632', kulit: '#f2d43a' };
  RUMAH.trash.filter((t) => t.got && !t.binned).forEach((t, i) => { c2.fillStyle = col[t.kind]; c2.fillRect(-r * 0.4 + (i % 2) * r * 0.4, r * 0.4 + Math.floor(i / 2) * 4, r * 0.4, 3); });
  c2.restore();
}

function sceneRumahSore() {
  setScene('rumah', { x: CS.rumah.door + 36, flip: false, light: 'senja' });
  RUMAH.trash.forEach((t) => { t.got = false; t.binned = false; t.fly = null; });
  RUMAH.carry = 0; RUMAH.binT = -9;
  C.mode = 'cine';
  C.hk.under = rumahUnder; C.hk.over = rumahOver;
  showBanner('🌇 Sore hari · Ruang tengah', 3);
  Object.assign(C.ibu, { vis: true, x: 690, flip: true, lock: null });
  wait(0.8, () => walkTo(C.mc, CS.rumah.sofa, () => {
    C.mc.flip = false; C.mc.seated = true;   // duduk di sofa
    if (typeof MUS !== 'undefined') MUS.sfx.thud && MUS.sfx.thud();
    wait(0.5, () => bubble('Haah... enaknya duduk sebentar.', () => [C.mc.x - C.cam, 152], 2.6, { think: true }));
    wait(3.4, () => say(DLG_SAMPAH, () => {
      C.mc.seated = false;   // berdiri dari sofa
      wait(0.3, sampahWalk);
    }));
  }));
}

function sampahWalk() {
  const left = RUMAH.trash.filter((t) => !t.got);
  const n = RUMAH.trash.length - left.length;
  if (left.length) {
    startWalk({
      obj: 'Bantu Ibu: pungut sampah di lantai (' + n + '/' + RUMAH.trash.length + ') · tekan INTERAKSI di dekat sampah',
      interact: left.map((t) => ({ x: t.x, r: 46, label: 'Pungut sampah', use: () => pungut(t) })),
    });
  } else {
    startWalk({
      obj: 'Semua sampah sudah dipungut. Buang ke tempat sampah (kanan), lalu tekan INTERAKSI',
      interact: { x: RUMAH.bin - 34, r: 56, label: 'Buang sampah', use: buangSampah },
    });
  }
}

function pungut(t) {
  walkTo(C.mc, t.x + (C.mc.x < t.x ? -16 : 16), () => {
    C.mc.flip = t.x < C.mc.x;
    const fx = t.x;
    t.got = true; t.fly = { t0: C.t, dur: 0.35, from: () => [fx - C.cam, 321], to: handPos };
    if (typeof MUS !== 'undefined') MUS.sfx.item();
    wait(0.36, () => { RUMAH.carry++; wait(0.2, sampahWalk); });
  });
}

function buangSampah() {
  walkTo(C.mc, RUMAH.bin - 34, () => {
    C.mc.flip = false;
    const list = RUMAH.trash.filter((t) => t.got && !t.binned);
    list.forEach((t, i) => wait(0.3 * i, () => {
      t.binned = true; RUMAH.carry = Math.max(0, RUMAH.carry - 1);
      t.fly = { t0: C.t, dur: 0.3, from: handPos, to: () => [RUMAH.bin - C.cam, 302 - 34] };
      wait(0.28, () => { RUMAH.binT = C.t; if (typeof MUS !== 'undefined') MUS.sfx.item(); });
    }));
    wait(0.3 * list.length + 0.6, () => {
      showBanner('🗑️ Sampah sudah dibuang, rumah jadi bersih', 2.4);
      wait(1.2, () => walkTo(C.mc, 640, () => {
        C.mc.flip = false;
        say(DLG_SAMPAH_B, () => keBudi('Sementara itu...', 'Di bengkel dekat pasar, hari kerja Budi hampir selesai.', b1Sore));
      }));
    });
  });
}

function malamHari() {
  cards([{ h: 'Malam harinya...', clear: true, ms: 3000, start: () => { tweenLight('senja', 'malam', 2.6); } }], () => go(sceneKamarMalam));
}

/* =====================================================================
   KAMAR MALAM: pesan dari teman, lalu tidur -> BAB 2 SELESAI
   ===================================================================== */
const MSG_MALAM = [
  { t: 'Besok jadi ngerjain tugas bareng nggak?' },
  { t: 'Jadi lah. Jangan tiba-tiba ngilang aja.', me: true },
  { t: 'Wkwkwk, santai.' },
  { t: 'Ya udah, besok kabarin lagi.', me: true },
];

function sceneKamarMalam() {
  setScene('kamar', { x: CS.kamar.door - 40, flip: true, light: 'malam' });
  C.mode = 'cine'; C.barsTo = 1;
  showBanner('🌙 Malam hari · Kamar Alek', 3);
  MUS.play('malam', 1.5);
  const s = CS.kamar.scale, H = SIZE.player.h * s;
  const K = L3.K = { pose: 'stand', t: 0, ray: 0, feetX: 246, bedY: 213 };
  const pivot = () => [K.feetX - 0.3 * H, K.bedY];
  C.hk.update = (dt) => { K.t += dt; };
  C.hk.mc = () => {
    if (K.pose === 'phone') return alekPhoneDraw(K.t);   // berdiri membaca chat di HP
    bedPoseDraw(K, s, H, pivot); stillSet(K.pose === 'sleep' ? 'tidur' : null, { zoom: 0.06, speed: 1.6 });
  };
  C.hk.post = () => {
    if (K.pose === 'sleep' && !stillOn() && !NS.alek.bangun.img) {   // Zzz (sprite baru sudah punya Zzz)
      c2.save(); c2.font = 'bold 16px sans-serif'; c2.fillStyle = '#fff'; c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const k = (K.t * 0.45 + i / 3) % 1, x = 100 + k * 30, y = 175 - k * 60; c2.globalAlpha = Math.sin(k * Math.PI); c2.strokeText('z', x, y); c2.fillText('z', x, y); }
      c2.restore();
    }
    if (K.pose === 'phone') {   // cahaya layar ponsel di wajah Alek
      const px = C.mc.x - C.cam - 30, py = CS.kamar.ground - 60;
      const g = c2.createRadialGradient(px + 30, py - 40, 4, px + 30, py - 40, 90);
      g.addColorStop(0, 'rgba(170,210,255,.32)'); g.addColorStop(1, 'rgba(170,210,255,0)');
      c2.fillStyle = g; c2.fillRect(px - 70, py - 140, 220, 220);
    }
  };
  walkTo(C.mc, 330, () => {
    C.mc.flip = true;
    MUS.sfx.phone && MUS.sfx.phone();
    // HP berbunyi: Alek berdiri membaca chat, lalu naik ke kasur
    K.pose = 'phone'; K.t = 0;
    wait(1.2, () => phoneChat(MSG_MALAM, () => {
      K.pose = 'stand'; K.t = 0;
      wait(0.4, () => {
        K.pose = 'hopin'; K.t = 0; C.mc.vis = false;
        wait(0.8, () => {
          K.pose = 'sit'; K.t = 0;
          bubble('Ya udah, tidur dulu...', () => [pivot()[0] + 10, pivot()[1] - 1.0 * H], 2.2, { think: true });
          wait(2.4, () => {
            K.pose = 'laydown'; K.t = 0;
            wait(1.0, () => {
              K.pose = 'sleep'; K.t = 0;
              wait(4.5, () => fadeCanvas(1, 2.4, () => bab1Selesai()));
            });
          });
        });
      });
    }));
  });
}

function bab1Selesai() {   // Alek sudah tidur -> Budi juga bersiap tidur -> BAB 2 SELESAI
  keBudi('Di malam yang sama...', 'Budi juga bersiap beristirahat.', b1Tidur);
}


/* =====================================================================
   ALEK: es teh, kantong sampah, HP, tidur/bangun, kesakitan
   ===================================================================== */
// Alek berdiri memegang es teh (saat berjalan tetap animasi jalan + gelas)
function alekDrinkDraw() {
  if (!C.mc.drink || C.mc.moving || !C.mc.vis || C.mc.seated) return false;
  const s = C.cfg.scale || 1;
  return drawNS('alek', 'esteh', nsSeq([0, 0, 0, 1, 2, 2, 1, 0, 0, 3], 2.2), C.mc.x - C.cam, C.cfg.ground || GROUND, ALEK_K(s), C.mc.flip);
}
// Alek membawa kantong sampah
function alekTrashDraw() {
  if (typeof RUMAH === 'undefined' || RUMAH.carry <= 0 || !C.mc.vis || C.mc.seated) return false;
  const s = C.cfg.scale || 1;
  const f = C.mc.moving ? nsSeq([2, 0, 2, 3], 5) : 0;
  return drawNS('alek', 'sampah', f, C.mc.x - C.cam, C.cfg.ground || GROUND, ALEK_K(s), C.mc.flip);
}
// Alek berdiri membaca HP (kamar malam)
function alekPhoneDraw(t) {
  const s = C.cfg.scale || 1, f = t < 0.9 ? Math.min(3, Math.floor(t / 0.3)) : nsSeq([2, 3, 3, 2, 3], 1.2);
  return drawNS('alek', 'hp', f, C.mc.x - C.cam, C.cfg.ground || GROUND, ALEK_K(s), C.mc.flip);
}
