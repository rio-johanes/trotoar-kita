/* =====================================================================
   BAB 1 · ALEK (pagi): MENUJU KAMPUS
   Kamar (dibangunkan Ibu) -> kompleks -> level lari ke kampus -> kampus -> ruang kelas:
   duduk, kuliah dosen, teman sebangku. Lalu pindah ke Budi (js/bab1/budi.js).
   Ruang kelas (mahasiswa, dosen, Alek duduk) juga dipakai lagi di Bab 2 (kelas sore).
   Dialog bisa diubah di bagian DLG_* di bawah.
   ===================================================================== */

/* ---------- Dialog & narasi (ubah teks di sini) ---------- */
const DLG_KAMAR = [
  { w: 'Ibu', t: 'Nak, bangun. Udah pagi nih, nanti kamu telat kuliah.' },
  { w: 'Alek',  t: 'Iya, Bu. Ini juga mau siap-siap.' },
  { w: 'Ibu', t: 'Udah sarapan belum?' },
  { w: 'Alek',  t: 'Belum, Bu. Nanti aja sekalian sebelum berangkat.' },
  { w: 'Ibu', t: 'Ya udah, tapi nanti di jalan hati-hati ya. Soalnya sekarang ada beberapa pengendara motor yang suka naik ke trotoar.', f: 1, a: 'sad' },
  { w: 'Alek',  t: 'Lah, kok bisa sampai naik trotoar, Bu?', f: 2 },
  { w: 'Ibu', t: 'Iya, makanya kamu harus hati-hati. Jangan sampai nggak fokus pas jalan.' },
  { w: 'Alek',  t: 'Iya, Bu. Tenang aja, aku bakal hati-hati.' },
  { w: 'Ibu', t: 'Ya udah, sana siap-siap. Jangan sampai telat.' },
  { w: 'Alek',  t: 'Oke, Bu. Aku berangkat dulu, ya.', f: 1 },
  { w: 'Ibu', t: 'Iya, hati-hati di jalan!' },
];

const DLG_KULIAH = [
  { w: 'Narasi', t: 'Kuliah pun dimulai. Alek duduk di kursinya dan mengeluarkan buku catatan.' },
  { w: 'Dosen',  t: 'Selamat pagi semuanya. Hari ini kita bahas etika bermasyarakat, salah satunya soal hak pejalan kaki.' },
  { w: 'Dosen',  t: 'Trotoar itu diperuntukkan bagi pejalan kaki. Kendaraan bermotor tidak boleh naik ke trotoar.' },
  { w: 'Alek',     t: 'Pantesan tadi Ibu wanti-wanti... ternyata memang ada aturannya.', f: 2 },
  { w: 'Dosen',  t: 'Kalau trotoar dipakai kendaraan, yang jadi korban adalah pejalan kaki. Jadi tolong dipahami, ya.' },
  { w: 'Narasi', t: 'Alek mencatat semuanya dengan serius sampai perkuliahan hari ini berakhir.' },
];

/* =====================================================================
   ALUR CERITA
   ===================================================================== */

/* 1. KAMAR Alek (pagi): hanya percakapan, tanpa kontrol gerak */
function sceneKamar() {
  startLoop();
  setScene('kamar', { x: 225, flip: false, light: 'pagi' });
  showBanner('☀️ Pagi hari · Kamar Alek', 3);
  C.ibu.vis = true; C.ibu.x = CS.kamar.door; C.ibu.flip = true;
  wait(1.2, () => walkTo(C.ibu, 366, () => say(DLG_KAMAR, kamarSelesai)));
}

function kamarSelesai() {
  C.ibu.lock = 'turn';                       // Ibu menoleh dulu...
  wait(1.2, () => {
    C.ibu.lock = null; C.ibu.flip = false;   // ...lalu berjalan ke pintu (kanan)
    walkTo(C.ibu, CS.kamar.door, ibuPergi);
  });
}

function ibuPergi() {
  C.ibu.vis = false;
  showBanner('🎒 Alek bersiap berangkat...', 4.5);
  walkTo(C.mc, CS.kamar.desk, () => wait(1.1, () =>
    walkTo(C.mc, CS.kamar.door, () => go(sceneKompleksPagi))));
}

/* 2. KOMPLEKS RUMAH (pagi): jalan ke pintu keluar, tanpa rintangan */
function sceneKompleksPagi() {
  setScene('kompleks', { x: CS.kompleks.home, flip: false, light: 'pagi' });
  showBanner('☀️ Pagi hari · Kompleks rumah', 3);
  ambAdd(AMB_KOMPLEKS_PAGI);
  if (typeof MUS !== 'undefined') MUS.amb('birds', true, 0.35);
  startWalk({
    obj: 'Jalan ke kanan menuju pintu keluar kompleks',
    goal: { x: C.worldW - 110, label: 'PINTU KELUAR →', done: () => go(() => runLevel(0)) },
  });
}

/* 4. WILAYAH KAMPUS (Level 1): jalan ke gerbang */
function sceneKampusPagi() {
  setScene('kampus', { x: 40, flip: false, light: 'siang' });
  showBanner('🏫 Tiba di wilayah kampus', 2.4);
  ambAdd(AMB_KAMPUS_PAGI);
  // CUTSCENE: tujuan tercapai, Alek berlari cepat ke gerbang kampus (tanpa kontrol)
  C.mode = 'cine'; C.barsTo = 1;
  wait(0.9, () => {
    showBanner('🏃 Hampir telat! Alek berlari ke gerbang kampus', 2.8);
    runTo(CS.kampus.gate, FAST_RUN_SPEED, () => {
      C.barsTo = 0;
      wait(0.6, () => go(sceneKelasPagi));
    });
  });
}

/* 5. RUANG KELAS (Level 1): duduk di kursi, kuliah */
function sceneKelasPagi() {
  setScene('kelas', { x: CS.kelas.door + 18, flip: false, light: 'siang' });   // masuk dari pintu (kiri)
  showBanner('📚 Ruang kelas', 3);
  KELAS.friend = false;
  kelasSetup(true);   // mahasiswa lain sudah duduk, dosen di depan papan tulis
  startWalk({
    obj: 'Jalan ke kursi, lalu tekan INTERAKSI untuk duduk',
    interact: { x: CS.kelas.chair, r: 60, label: 'Duduk di kursi', use: duduk },
  });
}

function duduk() {
  C.interact = null; C.mode = 'cine';   // label "Duduk di kursi" hilang setelah dipilih
  walkTo(C.mc, CS.kelas.seat, () => {
    C.mc.seated = true; C.mc.flip = false;   // menghadap papan tulis (kanan)
    wait(0.8, () => say(DLG_KULIAH_A, () => {
      KELAS.friend = true;   // teman sebangku menyapa Alek
      wait(0.8, () => say(DLG_TEMAN, () => say(DLG_KULIAH_B, () => keBudi('Di pagi yang sama...', 'Di sebuah gang kecil, Budi baru bangun tidur.', b1Kamar))));
    }));
  });
}

/* =====================================================================
   WARGA LATAR
   x0..x1 = batas jalan bolak-balik, v = kecepatan, s = skala (anak kecil = 0.62),
   still = berdiri diam / mengobrol (pakai animasi bicara)
   ===================================================================== */
const AMB_KOMPLEKS_PAGI = [
  { walk: 'w1Walk',  idle: 'w1Idle',  x: 330,  x0: 190,  x1: 470,  v: 30 },
  { walk: 'p3Walk',  idle: 'p3Idle',  x: 700,  x0: 630,  x1: 770,  v: 46, s: 0.62, y: 283 },
  { walk: 'bpkWalk', idle: 'bpkIdle', x: 930,  x0: 830,  x1: 1180, v: 24 },
  { still: true, idle: 'w3Talk', x: 1040, y: 282 },
  { still: true, idle: 'w2Idle', x: 1088, y: 282, flip: true },
  { walk: 'p2Walk',  idle: 'p2Idle',  x: 1270, x0: 1170, x1: 1420, v: 34 },
];
const AMB_KAMPUS_PAGI = [
  { walk: 'p1Walk', idle: 'p1Idle', x: 260,  x0: 160,  x1: 520,  v: 36, y: 288 },
  { walk: 'w1Walk', idle: 'w1Idle', x: 640,  x0: 560,  x1: 900,  v: 32, y: 292 },
  { still: true, idle: 'w2Talk', x: 760, y: 286 },
  { still: true, idle: 'p2Idle', x: 808, y: 286, flip: true },
  { walk: 'w3Walk', idle: 'w3Idle', x: 1260, x0: 1190, x1: 1500, v: 34, y: 290 },
  { walk: 'p3Walk', idle: 'p3Idle', x: 1450, x0: 1300, x1: 1700, v: 40, y: 286 },
  { still: true, idle: 'w1Talk', x: 1590, y: 288 },
  { still: true, idle: 'p1Idle', x: 1638, y: 288, flip: true },
  { walk: 'p2Walk', idle: 'p2Idle', x: 1820, x0: 1700, x1: 1900, v: 30, y: 292 },
];

/* =====================================================================
   TEMAN DI RUANG KELAS (duduk di bangku sebelah kiri Alek)
   ===================================================================== */
const KELAS = { friend: false, seatX: 702, patch: [691, 220, 747, 232] };   // bangku di belakang Alek + papan mejanya

const DLG_KULIAH_A = [
  { w: 'Narasi', t: 'Kuliah pun dimulai. Alek duduk di kursinya dan mengeluarkan buku catatan.' },
  { w: 'Dosen',  t: 'Selamat pagi semuanya. Hari ini kita bahas etika bermasyarakat, salah satunya soal hak pejalan kaki.' },
  { w: 'Dosen',  t: 'Trotoar itu diperuntukkan bagi pejalan kaki. Kendaraan bermotor tidak boleh naik ke trotoar.', a: 'tunjuk' },
  { w: 'Alek',   t: 'Pantesan tadi Ibu wanti-wanti... ternyata memang ada aturannya.', f: 2 },
  { w: 'Dosen',  t: 'Kalau trotoar dipakai kendaraan, yang jadi korban adalah pejalan kaki. Jadi tolong dipahami, ya.' },
];
const DLG_TEMAN = [
  { w: 'Narasi', t: 'Di sela-sela perkuliahan, teman sebangku Alek menyenggol lengannya pelan.' },
  { w: 'Teman',  t: 'Eh, tugas kemarin udah selesai?' },
  { w: 'Alek',   t: 'Belum semuanya. Masih ada yang bikin pusing.' },
  { w: 'Teman',  t: 'Wkwk, sama. Kirain gue doang.' },
];
const DLG_KULIAH_B = [
  { w: 'Narasi', t: 'Alek mencatat semuanya dengan serius sampai perkuliahan hari ini berakhir.' },
];

function kelasTemanDraw() {
  if (!KELAS.friend) return;
  const c = CS.kelas, x = KELAS.seatX - C.cam;
  if (x < -80 || x > 980) return;
  drawSit('friend', x, c.seatTop, c.scale, false, { ph: 0.5 });   // duduk di kursi, kaki masuk ke kolong meja
  bgPatch(KELAS.patch);
}

/* =====================================================================
   RUANG KELAS: mahasiswa lain, teman sebangku, Alek duduk, dosen
   ===================================================================== */
const KELAS2 = {
  units: [155, 258, 358, 461, 565, 668, 772],   // tepi kiri kursi tiap bangku pada gambar kelas
  floor: 284,
  students: [{ u: 1, n: 'cowok', ph: 1.3 }, { u: 2, n: 'hijab', ph: 0 }, { u: 3, n: 'cewek', ph: 4 }, { u: 4, n: 'cowok', ph: 3.1 }],
  on: true, sleepy: false,
  dosen: { x: 884, vis: true, mode: 'stand', tx: null, sp: 62 },
};
// Semua karakter di kelas dibuat setinggi sama: tinggi asli tiap sprite (kepala sampai lantai, piksel)
// diskalakan ke KELAS_H piksel kanvas. Dosen & Alek yang berdiri dibuat kira-kira setinggi itu juga.
const KELAS_H = 92;
const KELAS_TALL = { belajar: 280, belajarTeman: 280, cowok: 243, cewek: 281, hijab: 292 };
const kelasK = (n) => KELAS_H / KELAS_TALL[n];
const DOSEN_K = 94 / 177;
// tutup bangku di gambar latar dengan potongan dinding+lantai polos (supaya kursi & meja tidak dobel)
function kelasClear(x0, x1) {
  const img = IMG[C.cfg.bg]; if (!img) return;
  const k = img.height / 360, sx = 856, sw = 30, y0 = 200, h = 96;
  for (let x = x0; x < x1; x += sw) {
    const w = Math.min(sw, x1 - x);
    c2.drawImage(img, sx * k, y0 * k, w * k, h * k, x - C.cam, y0, w, h);
  }
}
function kelasUnit(n, u, frame) {
  const x = KELAS2.units[u];
  kelasClear(x - 8, x + 86);
  drawNS('kelas', n, frame, x - 2 - C.cam, KELAS2.floor, kelasK(n), false);
}
// dipanggil sebagai C.hk.under di adegan kelas
function kelasDraw() {
  if (KELAS2.on) KELAS2.students.forEach((st) => {
    const seq = st.n === 'cowok' ? [0, 1, 2, 3, 4, 5] : [0, 0, 0, 3, 3, 5, 5, 1, 2, 1, 0, 4, 4, 0];
    kelasUnit(st.n, st.u, nsSeq(seq, st.n === 'cowok' ? 2.2 : 1.4, st.ph));
  });
  if (KELAS.friend) {
    const talking = C.dlg && C.type && !C.type.done && C.type.who === 'Teman';
    kelasUnit('belajarTeman', 5, talking ? 0 : nsSeq([0, 1, 1, 2, 1], 0.8, 2));
  }
  drawDosen();
}
// Alek duduk di bangku paling depan
function kelasSeatDraw() {
  const talking = C.dlg && C.type && !C.type.done && C.type.who === 'Alek';
  const f = KELAS2.sleepy ? 3 : talking ? 0 : nsSeq([1, 1, 1, 0, 1, 1, 2], 0.9);
  kelasUnit('belajar', 6, f);
}
function drawDosen() {
  const d = KELAS2.dosen; if (!d.vis) return;
  const x = d.x - C.cam, y = 300, k = DOSEN_K;
  const talking = C.dlg && C.type && !C.type.done && C.type.who === 'Dosen';
  if (d.mode === 'walk') drawNS('dosen', 'laptop', nsSeq([0, 1, 2, 3, 4], 7), x, y, k, d.tx < d.x);
  else if (C.dlg && C.type && C.type.who === 'Dosen' && C.type.a === 'tunjuk') drawNS('dosen', 'tunjuk', 2, x, y, k, false);   // menunjuk papan tulis
  else if (talking) drawNS('dosen', 'bicara', nsSeq([1, 2, 1, 3, 1, 0], 3), x, y, k, true);
  else drawNS('dosen', 'idle', nsSeq([0, 1, 2, 3], 2), x, y, k, true);
}
function dosenUpdate(dt) {
  const d = KELAS2.dosen;
  if (d.mode === 'walk' && d.tx != null) {
    const dir = Math.sign(d.tx - d.x); d.x += dir * d.sp * dt;
    if ((dir < 0 && d.x <= d.tx) || (dir > 0 && d.x >= d.tx)) { d.x = d.tx; d.vis = false; d.mode = 'stand'; }
  }
}
function kelasSetup(morning) {
  KELAS2.on = morning; KELAS2.sleepy = !morning;
  Object.assign(KELAS2.dosen, { x: 884, vis: true, mode: 'stand', tx: null });
  C.hk.under = kelasDraw;
  const up = C.hk.update;
  C.hk.update = (dt) => { if (up) up(dt); dosenUpdate(dt); };
}
// dosen membawa laptop keluar kelas (sore)
function dosenKeluar() { Object.assign(KELAS2.dosen, { mode: 'walk', tx: CS.kelas.door - 20 }); }
