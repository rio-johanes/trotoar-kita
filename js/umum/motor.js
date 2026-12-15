/* =====================================================================
   UMUM · DUNIA JALAN RAYA + GAMEPLAY MOTOR (Budi berangkat/pulang kerja, Bab 3)
   Jalan raya digambar dari game-bg.jpg (trotoar) + aspal 2 jalur di bawahnya.
   Kamera bisa "menunduk" (dy): dy = 0 tampilan biasa, dy = 120 tampilan jalan raya.
   Koordinat dunia: wx = posisi mendatar, wy = posisi kaki/roda.
     Jalur 0 = trotoar (wy 280)   Jalur 1 = jalan tengah (wy 372)   Jalur 2 = jalan bawah (wy 462)
   Layar: x = wx - camX, y = wy - dy.  Kontrol: W / ↑ = jalur atas, S / ↓ = jalur bawah.
   ===================================================================== */

const LANE_Y = [280, 372, 462];
const ROAD_DY = 120;           // kamera tampilan jalan raya
const RIDER_SX = 190;          // posisi layar pengendara
const TILE_W = 1116;           // lebar game-bg.jpg saat tinggi 360
const DEPTH = (wy) => 1 + (wy - 280) / 182 * 0.24;   // makin bawah (dekat kamera) makin besar

/* Gelombang lalu lintas (ubah di sini).
   V = kecepatan pengendara, v1/v2 = kecepatan kendaraan lain di jalur tengah/bawah (searah, lebih lambat)
   dur = lama gelombang (detik), gap = jeda aman minimal saat harus pindah jalur (detik): makin kecil makin sulit
   same = jeda antar kendaraan di jalur yang sama, alt = peluang kendaraan berikutnya muncul di jalur lain, car = peluang mobil */
const RIDE_WAVES = {
  normal: [
    { V: 300, v1: 150, v2: 125, dur: 15, gap: 1.05, same: [0.5, 1.2], alt: 0.55, car: 0.5, name: 'Jalan mulai ramai' },
    { V: 350, v1: 165, v2: 135, dur: 17, gap: 0.85, same: [0.4, 1.0], alt: 0.6, car: 0.55, name: 'Lalu lintas makin padat' },
    { V: 400, v1: 180, v2: 145, dur: 18, gap: 0.72, same: [0.35, 0.9], alt: 0.62, car: 0.6, name: 'Jam sibuk' },
  ],
  kabur: [
    { V: 360, v1: 170, v2: 140, dur: 18, gap: 0.9, same: [0.45, 1.1], alt: 0.6, car: 0.55, name: '' },
    { V: 400, v1: 180, v2: 150, dur: 20, gap: 0.8, same: [0.4, 1.0], alt: 0.6, car: 0.6, name: '' },
  ],
  bantu: [   // sedikit lebih mudah dari perjalanan awal
    { V: 330, v1: 165, v2: 140, dur: 17, gap: 1.0, same: [0.55, 1.2], alt: 0.55, car: 0.5, name: 'Menuju rumah sakit' },
    { V: 360, v1: 175, v2: 145, dur: 17, gap: 0.9, same: [0.5, 1.1], alt: 0.58, car: 0.55, name: 'Rumah sakit makin dekat' },
  ],
};
/* Cerita Budi: campuran kendaraan per gelombang (bag). car5/car6 = bus, car7/car13 = truk, car8 = pikap, car9 = angkot */
const BAG_GANG = ['car1', 'car3', 'car9', 'car9', 'car10', 'car2', 'car8'];
const BAG_KOTA = ['car1', 'car2', 'car3', 'car4', 'car9', 'car9', 'car10', 'car8', 'car5', 'car7'];
const BAG_BESAR = ['car5', 'car6', 'car7', 'car13', 'car9', 'car9', 'car1', 'car3', 'car8', 'car10', 'car4'];
RIDE_WAVES.budiPergi = [   // berangkat kerja: pemanasan, lebih longgar
  { V: 270, v1: 135, v2: 115, dur: 12, gap: 1.25, same: [0.7, 1.4], alt: 0.5, car: 0.45, bag: BAG_GANG, name: 'Keluar dari gang' },
  { V: 310, v1: 150, v2: 125, dur: 14, gap: 1.05, same: [0.55, 1.2], alt: 0.55, car: 0.5, bag: BAG_KOTA, name: 'Masuk jalan raya' },
];
RIDE_WAVES.budiPulang = [  // pulang kerja: makin ramai bertahap (bus, truk, angkot), tetap ada celah
  { V: 290, v1: 145, v2: 120, dur: 13, gap: 1.15, same: [0.6, 1.3], alt: 0.5, car: 0.5, bag: BAG_KOTA, name: 'Jalan pulang' },
  { V: 330, v1: 160, v2: 132, dur: 15, gap: 0.95, same: [0.5, 1.1], alt: 0.58, car: 0.58, bag: BAG_BESAR, name: 'Bus dan truk mulai banyak' },
  { V: 370, v1: 172, v2: 140, dur: 16, gap: 0.82, same: [0.42, 1.0], alt: 0.6, car: 0.62, bag: BAG_BESAR, name: 'Jam pulang kerja' },
];
const RIDE_HP = 3;
const JAM_DECIDE_SEC = 14;     // lama kesempatan memilih saat macet (tidak menekan W = tetap di jalan)

/* ---------- Sprite tambahan Level 3 ----------
   type 'mc'  = sel 141x146 seperti mc-*.png (digambar 89x90 x skala)
   type 'ibu' = sel seperti ibu-*.png (tinggi IBU_H x skala) */
const PM_K = 0.53;   // skala gambar pemotor baru (piksel kanvas per piksel gambar)
const PM = 'assets/pemotor/baru/';
const SPR3 = {
  // PEMOTOR di atas motor (menghadap kanan)
  mIdle:   { src: PM + 'motor-idle.png', frames: 3, fps: 4, type: 'pm', k: 0.55 },
  mJalan:  { src: PM + 'motor-jalan.png', frames: 4, fps: 10, type: 'pm', k: 0.55 },
  mKiri:   { src: PM + 'motor-belok-kiri.png', frames: 3, type: 'pm', k: 0.55 },     // pindah ke jalur atas
  mKanan:  { src: PM + 'motor-belok-kanan.png', frames: 3, type: 'pm', k: 0.55 },    // pindah ke jalur bawah
  mRem:    { src: PM + 'motor-rem.png', frames: 4, type: 'pm', k: 0.55 },
  mTurun:  { src: PM + 'motor-turun.png', frames: 4, type: 'pm', k: 0.55 },          // 0-2 turun dari motor, 3 berdiri tampak depan
  mNolehKa: { src: PM + 'motor-noleh-kanan.png', frames: 1, type: 'pm', k: 0.55 },
  mNolehKi: { src: PM + 'motor-noleh-kiri.png', frames: 1, type: 'pm', k: 0.55 },
  mKaget:  { src: PM + 'motor-kaget.png', frames: 1, type: 'pm', k: 0.55 },
  // PEMOTOR berjalan kaki, memakai helm
  pmIdle:  { src: PM + 'helm-idle.png', frames: 5, fps: 5, type: 'pm' },
  pmWalk:  { src: PM + 'helm-jalan.png', frames: 5, fps: 9, type: 'pm' },
  pmTalk:  { src: PM + 'helm-bicara.png', frames: 3, fps: 6, type: 'pm' },
  pmTurn:  { src: PM + 'helm-menoleh.png', frames: 4, fps: 5, type: 'pm', once: true },   // berakhir membelakangi kamera
  pmSad:   { src: PM + 'helm-sedih.png', frames: 3, fps: 2.5, type: 'pm' },
  pmShock: { src: PM + 'helm-kaget.png', frames: 4, fps: 7, type: 'pm', once: true },
  pmDepan: { src: PM + 'motor-turun.png', frames: 4, type: 'pm', fixed: 3 },               // berdiri menghadap depan
  // PEMOTOR tanpa helm (helm dilepas)
  pkIdle:  { src: PM + 'kaki-idle.png', frames: 5, fps: 5, type: 'pm' },
  pkWalk:  { src: PM + 'kaki-jalan.png', frames: 5, fps: 9, type: 'pm' },
  pkTalk:  { src: PM + 'kaki-bicara.png', frames: 3, fps: 6, type: 'pm' },
  pkTurn:  { src: PM + 'kaki-menoleh.png', frames: 4, fps: 5, type: 'pm', once: true },
  pkSad:   { src: PM + 'kaki-sedih.png', frames: 3, fps: 2.5, type: 'pm' },
  pkShock: { src: PM + 'kaki-kaget.png', frames: 4, fps: 7, type: 'pm', once: true },
  motorBonc: { src: PM + 'motor-boncengan.png', frames: 1, type: 'pm', k: 0.115 },   // pengendara + Alek dibonceng ke rumah sakit
  alekBag: { src: 'assets/mc-bag.png', frames: 12, type: 'alek' },   // Alek bawa belanjaan: 0-2 diam, 3-5 jalan, 6 bicara, 7 diam, 8 membelakangi, 9 sedih, 10 kaget
  pkSit:   { src: PM + 'duduk.png', frames: 2, type: 'pm' },                                // 0 = duduk, 1 = duduk menunduk
  motorKosong: { src: PM + 'motor-kosong.png', frames: 1, type: 'pm', k: 0.53 },   // motor yang sama dengan yang dikendarai Budi
  // PENJUAL PASAR (menghadap depan)
  v1: { src: 'assets/warga/penjual-1.png', frames: 1, type: 'ibu' },
  v2: { src: 'assets/warga/penjual-2.png', frames: 1, type: 'ibu' },
  v3: { src: 'assets/warga/penjual-3.png', frames: 1, type: 'ibu' },
  v4: { src: 'assets/warga/penjual-4.png', frames: 1, type: 'ibu' },
  vPak: { src: 'assets/warga/penjual-bapak.png', frames: 1, type: 'ibu' },
  vPak2: { src: 'assets/warga/penjual-bapak-2.png', frames: 1, type: 'ibu' },
  p1Walk: { src: 'assets/warga/pria1-walk.png', frames: 4, fps: 8, type: 'mc' },
  p1Idle: { src: 'assets/warga/pria1-idle.png', frames: 4, fps: 5, type: 'mc' },
  p1Kneel: { src: 'assets/warga/pria1-jongkok.png', frames: 1, type: 'mc' },
  p2Walk: { src: 'assets/warga/pria2-walk.png', frames: 4, fps: 8, type: 'mc' },
  p2Idle: { src: 'assets/warga/pria2-idle.png', frames: 4, fps: 5, type: 'mc' },
  p2Kneel: { src: 'assets/warga/pria2-jongkok.png', frames: 1, type: 'mc' },
  p3Walk: { src: 'assets/warga/pria3-walk.png', frames: 4, fps: 8, type: 'mc' },
  p3Idle: { src: 'assets/warga/pria3-idle.png', frames: 4, fps: 5, type: 'mc' },
  petWalk: { src: 'assets/warga/petugas-walk.png', frames: 4, fps: 8, type: 'mc' },
  petIdle: { src: 'assets/warga/petugas-idle.png', frames: 4, fps: 5, type: 'mc' },
  bpkIdle: { src: 'assets/warga/bapak-idle.png', frames: 4, fps: 4, type: 'mc' },
  bpkWalk: { src: 'assets/warga/bapak-walk.png', frames: 4, fps: 8, type: 'mc' },
  w1Walk: { src: 'assets/warga/wanita1-walk.png', frames: 5, fps: 8, type: 'ibu' },
  w1Idle: { src: 'assets/warga/wanita1-idle.png', frames: 5, fps: 4, type: 'ibu' },
  w1Talk: { src: 'assets/warga/wanita1-talk.png', frames: 3, fps: 7, type: 'ibu' },
  w2Walk: { src: 'assets/warga/wanita2-walk.png', frames: 5, fps: 8, type: 'ibu' },
  w2Idle: { src: 'assets/warga/wanita2-idle.png', frames: 5, fps: 4, type: 'ibu' },
  w2Talk: { src: 'assets/warga/wanita2-talk.png', frames: 3, fps: 7, type: 'ibu' },
  w3Walk: { src: 'assets/warga/wanita3-walk.png', frames: 5, fps: 8, type: 'ibu' },
  w3Idle: { src: 'assets/warga/wanita3-idle.png', frames: 5, fps: 4, type: 'ibu' },
  w3Talk: { src: 'assets/warga/wanita3-talk.png', frames: 3, fps: 7, type: 'ibu' },
};
const CAR_INFO = {
  car1: { wk: 1.0, len: 150, wt: 10 },
  car2: { wk: 0.93, len: 150, wt: 6 },
  car3: { wk: 0.97, len: 150, wt: 8 },
  car4: { wk: 0.97, len: 150, wt: 5 },
  car5: { wk: 1.71, len: 256, wt: 3 },
  car6: { wk: 1.9, len: 285, wt: 3 },
  car7: { wk: 0.96, len: 150, wt: 5 },
  car8: { wk: 1.0, len: 150, wt: 5 },
  car9: { wk: 0.88, len: 150, wt: 6 },
  car10: { wk: 0.87, len: 150, wt: 7 },
  car11: { wk: 1.07, len: 160, wt: 3 },
  car12: { wk: 1.0, len: 150, wt: 2 },
  car13: { wk: 1.63, len: 244, wt: 3 },
};   // wk = lebar gambar relatif sedan, len = panjang kotak tabrak, wt = peluang muncul
const CAR_BAG = [];
for (let i = 1; i <= 13; i++) { SPR3['car' + i] = { src: 'assets/kendaraan/mobil' + i + '.png', frames: 1, type: 'car', wk: CAR_INFO['car' + i].wk }; for (let k = 0; k < CAR_INFO['car' + i].wt; k++) CAR_BAG.push('car' + i); }
const CAR_KEYS = CAR_BAG;
function pickCar(bag) { const B = bag || CAR_BAG; return B[Math.floor(Math.random() * B.length)]; }
Object.values(IBU_ANIM).forEach((a) => { a.type = 'ibu'; });
Object.values(SPR3).forEach((a) => { const im = new Image(); im.onload = () => { a.img = im; }; im.src = a.src; });

/* Gambar satu frame sprite. footY = posisi kaki. */
function drawSpr(key, x, footY, s, flip, frame, o) {
  const a = typeof key === 'string' ? (SPR3[key] || ANIM[key] || IBU_ANIM[key]) : key;
  if (!a || !a.img) return;
  o = o || {};
  const cc = o.ctx || c2;
  const fw = a.img.width / a.frames, fh = a.img.height;
  let f = frame === undefined ? Math.floor(C.t * (a.fps || 6)) % a.frames : Math.min(a.frames - 1, frame);
  if (a.fixed !== undefined) f = a.fixed;
  else if (a.once && frame === undefined) f = Math.min(a.frames - 1, Math.floor((C.t - (o.t0 || 0)) * (a.fps || 6)));
  let w, h;
  if (a.type === 'pm') { const k = (a.k || PM_K) * s; w = fw * k; h = fh * k; }
  else if (a.type === 'alek') { h = 86 * s; w = h * fw / fh; }
  else if (a.type === 'car') { w = 154 * (a.wk || 1) * s; h = w * fh / fw; }
  else if (a.type === 'motor') { w = fw * MOTOR_SCALE * 1.18 * s; h = fh * MOTOR_SCALE * 1.18 * s; }
  else if (a.type === 'ibu') { h = IBU_H * s; w = h * fw / fh; }
  else { w = SIZE.player.w * s; h = SIZE.player.h * s; }
  cc.save();
  if (o.alpha !== undefined) cc.globalAlpha = o.alpha;
  cc.translate(x, footY);
  if (o.rot) cc.rotate(o.rot);
  if (flip) cc.scale(-1, 1);
  cc.drawImage(a.img, fw * f, 0, fw, fh, -w / 2, -h + (o.dyImg || 0), w, h);
  cc.restore();
}

/* Kantong belanja (kresek) berisi bayam, telur, minyak goreng */
function drawBag(x, y, s, flip, swing) {
  c2.save();
  c2.translate(x, y); c2.rotate((swing || 0) * 0.15); if (flip) c2.scale(-1, 1); c2.scale(s, s);
  c2.fillStyle = '#2a7a2a'; c2.fillRect(-7, -22, 4, 8); c2.fillRect(-2, -25, 4, 10); c2.fillRect(3, -21, 3, 7);   // daun bayam
  c2.fillStyle = '#f2c230'; c2.fillRect(4, -24, 5, 12); c2.fillStyle = '#c0392b'; c2.fillRect(4, -26, 5, 3);       // botol minyak
  c2.fillStyle = '#1f2a1f'; c2.fillRect(-10, -16, 21, 19);
  c2.fillStyle = '#f4f4f0'; c2.fillRect(-9, -15, 19, 17);
  c2.fillStyle = '#d9382c'; c2.fillRect(-9, -9, 19, 3);
  c2.fillStyle = '#dcdcd6'; c2.fillRect(-9, -1, 19, 3);
  c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 1.5; c2.beginPath(); c2.moveTo(-6, -15); c2.lineTo(-3, -20); c2.lineTo(3, -20); c2.lineTo(6, -15); c2.stroke();
  c2.restore();
}

/* Alek berjalan sambil membawa belanjaan (tangan depan) */
function drawMCWithBag(x, footY, s, flip, moving) {
  const a = SPR3.alekBag;
  if (!a || !a.img) {   // cadangan kalau gambar belum termuat
    drawMC(x, footY, flip, moving ? 'walk' : 'idle', { s });
    const dir = flip ? -1 : 1, sw = moving ? Math.sin(C.t * 8) : 0;
    drawBag(x + dir * 15 * s, footY - 30 * s, s * 0.9, flip, sw);
    return;
  }
  const talking = C.dlg && C.type && !C.type.done && C.type.who === 'Alek';
  let f;
  if (moving) f = [3, 4, 5, 4][Math.floor(C.t * 8) % 4];
  else if (talking) f = Math.floor(C.t * 5) % 2 ? 6 : 7;
  else f = [0, 1, 2, 1][Math.floor(C.t * 3) % 4];
  drawSpr(a, x, footY + 1 * s, s, flip, f);
}

function drawAnimFrame(anim, frame, x, footY, s, flip, rot) {
  const a = ANIM[anim];
  if (!a || !a.img) return;
  const fw = a.img.width / a.frames, w = SIZE.player.w * s, h = SIZE.player.h * s;
  c2.save(); c2.translate(x, footY); if (rot) c2.rotate(rot); if (flip) c2.scale(-1, 1);
  c2.drawImage(a.img, fw * frame, 0, fw, a.img.height, -w / 2, -h, w, h); c2.restore();
}

/* Pemotor dari atlas (menghadap kanan). anim = idle | jalan | akselerasi | berhenti | jatuh | kembali */
function drawRider(skin, anim, frame, x, footY, s, flip, o) {
  const atlas = MOTOR_IMG[skin];
  if (!atlas) return;
  const a = MOTOR_ANIM[anim] || MOTOR_ANIM.idle;
  const f = frame === undefined ? Math.floor(C.t * a.fps) % a.frames : Math.min(a.frames - 1, frame);
  const dw = a.fw * MOTOR_SCALE * s, dh = a.fh * MOTOR_SCALE * s;
  c2.save(); c2.translate(x, footY + 3 * s);
  if (o && o.rot) c2.rotate(o.rot);
  if (flip) c2.scale(-1, 1);
  if (o && o.alpha !== undefined) c2.globalAlpha = o.alpha;
  c2.drawImage(atlas, f * a.fw, a.y, a.fw, a.fh, -dw / 2, -dh, dw, dh);
  c2.restore();
}

/* Pemotor (gambar baru) di atas motor. anim = idle | jalan | akselerasi | berhenti | belokKiri | belokKanan
   | nolehKiri | nolehKanan | kaget | turun */
const PM_ANIM = { idle: 'mIdle', jalan: 'mJalan', akselerasi: 'mJalan', berhenti: 'mRem', belokKiri: 'mKiri', belokKanan: 'mKanan', nolehKiri: 'mNolehKi', nolehKanan: 'mNolehKa', kaget: 'mKaget', turun: 'mTurun' };
function drawPM(anim, frame, x, footY, s, o) {
  const a = SPR3[PM_ANIM[anim] || 'mJalan'];
  if (!a || !a.img) return;
  let f = frame;
  if (f === undefined) f = Math.floor(C.t * (anim === 'akselerasi' ? 16 : (a.fps || 6))) % a.frames;
  drawSpr(a, x, footY + 2 * s, s, false, f, { rot: o && o.rot, alpha: o && o.alpha });
}

/* Tandu dorong rumah sakit */
function drawStretcher(x, y, s, withMC) {
  c2.save(); c2.translate(x, y); c2.scale(s, s);
  c2.fillStyle = '#1f2a1f'; c2.fillRect(-44, -26, 88, 7);
  c2.fillStyle = '#e8eef2'; c2.fillRect(-43, -25, 86, 5);
  c2.fillStyle = '#7f8a94'; c2.fillRect(-36, -19, 3, 14); c2.fillRect(33, -19, 3, 14); c2.fillRect(-36, -9, 72, 3);
  c2.fillStyle = '#1f2a1f'; [-34, 34].forEach((wx) => { c2.beginPath(); c2.arc(wx, -3, 3.5, 0, 7); c2.fill(); });
  c2.restore();
  if (withMC) {
    drawAnimFrame('idle', 0, x + 4 * s, y - 26 * s - 16 * s, s * 0.95, false, -Math.PI / 2);
    c2.fillStyle = '#cfe3ef'; c2.fillRect(x - 10 * s, y - 40 * s, 52 * s, 13 * s);   // selimut
    c2.fillStyle = '#9fbdd0'; c2.fillRect(x - 10 * s, y - 30 * s, 52 * s, 3 * s);
  }
}

/* ---------- Aspal jalan (dibuat sekali) ---------- */
const ROAD_TEX = (() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 180;
  const g = cv.getContext('2d');
  g.fillStyle = '#4a5170'; g.fillRect(0, 0, 256, 180);
  for (let i = 0; i < 900; i++) {
    const v = Math.random();
    g.fillStyle = v < 0.5 ? 'rgba(30,34,52,.35)' : 'rgba(120,126,150,.25)';
    g.fillRect(Math.random() * 256, Math.random() * 180, 2, 2);
  }
  g.fillStyle = 'rgba(20,24,40,.25)';
  for (let i = 0; i < 6; i++) g.fillRect(Math.random() * 256, Math.random() * 180, 10 + Math.random() * 30, 2);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, 256, 6);   // bayangan kanstin
  return cv;
})();

/* =====================================================================
   DUNIA: kumpulan aktor + kamera. drawWorld(w) dipakai gameplay maupun adegan.
   ===================================================================== */
function newWorld(o) {
  return Object.assign({ camX: 0, dy: ROAD_DY, zoom: 1, zx: 450, zy: 180, shake: 0, actors: [], hospTile: null, ramp: null, fx: [] }, o || {});
}

function drawWorld(w) {
  const sh = w.shake > 0 ? w.shake * 9 : 0;
  c2.save();
  if (sh) c2.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  // zoom: titik fokus (zx, zy) dipindah ke (cx, cy) di layar
  if (w.zoom !== 1 || w.cx != null) { c2.translate(w.cx != null ? w.cx : w.zx, w.cy != null ? w.cy : w.zy); c2.scale(w.zoom, w.zoom); c2.translate(-w.zx, -w.zy); }
  const camX = Math.round(w.camX), dy = w.dy;

  // latar (trotoar & kota / rumah sakit)
  const first = Math.floor(camX / TILE_W) - 1;
  for (let i = first; i <= first + 3; i++) {
    let img = IMG.gameBg, oy = 0;
    if (i === w.hospTile && IMG.bgRsDepan) img = IMG.bgRsDepan;
    else if (w.tiles && w.tiles[i] && IMG[w.tiles[i].key]) { img = IMG[w.tiles[i].key]; oy = w.tiles[i].oy || 0; }   // cerita Budi: rumah / bengkel
    if (img) c2.drawImage(img, i * TILE_W - camX, -dy + oy, TILE_W + 1, 360);
  }
  // aspal 2 jalur
  const top = 303 - dy;
  if (top < 360) {
    c2.save(); c2.beginPath(); c2.rect(-100, top, 1100, 400); c2.clip();
    for (let x = -((camX % 256) + 256) % 256 - 256; x < 1000; x += 256) c2.drawImage(ROAD_TEX, x, top);
    c2.fillStyle = '#f1ead6';
    const dash = ((camX % 120) + 120) % 120;
    for (let x = -dash - 120; x < 1000; x += 120) c2.fillRect(x, 418 - dy, 62, 4);
    c2.fillRect(-100, 474 - dy, 1100, 3);
    c2.restore();
  }
  // celah trotoar (kanstin landai) saat macet
  if (w.ramp != null) {
    const x = w.ramp - camX, y = 282 - dy;
    c2.fillStyle = '#8f93a3'; c2.beginPath(); c2.moveTo(x - 46, y + 1); c2.lineTo(x + 46, y + 1); c2.lineTo(x + 58, y + 22); c2.lineTo(x - 58, y + 22); c2.closePath(); c2.fill();
    c2.fillStyle = '#b8bccb'; c2.beginPath(); c2.moveTo(x - 40, y + 3); c2.lineTo(x + 40, y + 3); c2.lineTo(x + 50, y + 20); c2.lineTo(x - 50, y + 20); c2.closePath(); c2.fill();
    c2.fillStyle = 'rgba(60,60,80,.35)'; for (let i = -36; i <= 36; i += 9) c2.fillRect(x + i, y + 6, 2, 12);
  }

  // aktor diurutkan dari belakang (atas) ke depan (bawah)
  const list = w.actors.filter((a) => !a.hidden).sort((a, b) => (a.wy - b.wy) || (a.z || 0) - (b.z || 0));
  list.forEach((a) => drawActor(a, w));
  // efek (asap, debu, ledakan, barang berserakan)
  w.fx.forEach((f) => {
    const x = f.wx - camX, y = f.wy - dy;
    if (f.item) return drawItem(f, x, y);
    const img = IMG[f.key]; if (!img) return;
    const ww = (f.w + f.grow * f.age), hh = ww * img.height / img.width;
    c2.globalAlpha = Math.max(0, 1 - f.age / f.life) * 0.9;
    c2.drawImage(img, x - ww / 2, y - hh / 2, ww, hh);
    c2.globalAlpha = 1;
  });
  c2.restore();
}

function drawItem(f, x, y) {
  c2.save(); c2.translate(x, y - (f.h || 0)); c2.rotate(f.rot || 0);
  const t = f.item;
  if (t === 'bag') { c2.rotate(1.2); drawBag(0, 8, 0.9, false, 0); }
  else if (t === 'egg') { c2.fillStyle = f.broken ? '#f6c945' : '#f7ecd8'; c2.beginPath(); c2.ellipse(0, 0, f.broken ? 6 : 3.5, f.broken ? 2.5 : 4.5, 0, 0, 7); c2.fill(); if (f.broken) { c2.fillStyle = '#fff'; c2.fillRect(-7, -1, 3, 2); c2.fillRect(4, 0, 3, 2); } }
  else if (t === 'leaf') { c2.fillStyle = '#2f8a30'; c2.fillRect(-4, -1.5, 8, 3); c2.fillStyle = '#4fae3d'; c2.fillRect(-3, -1, 4, 1.5); }
  else if (t === 'oil') { c2.fillStyle = '#1f2a1f'; c2.fillRect(-9, -4, 18, 8); c2.fillStyle = '#f2c230'; c2.fillRect(-8, -3, 14, 6); c2.fillStyle = '#c0392b'; c2.fillRect(6, -2, 3, 4); }
  c2.restore();
}

function drawActor(a, w) {
  const x = a.wx - w.camX, y = a.wy - w.dy;
  if (x < -260 || x > 1160) return;
  const s = (a.s || 1) * DEPTH(a.wy);
  // bayangan
  if (a.kind !== 'item' && !a.noShadow) {
    const sw = a.kind === 'car' ? (a.len || 150) * 0.53 : a.kind === 'rider' || a.kind === 'motor' ? 38 : 22;
    c2.fillStyle = 'rgba(0,0,0,.22)'; c2.beginPath(); c2.ellipse(x, y + 2, sw * s, 5 * s, 0, 0, 7); c2.fill();
  }
  if (a.blink && Math.floor(C.t * 14) % 2) c2.globalAlpha = 0.45;
  switch (a.kind) {
    case 'rider':
      if (a.passenger) {   // pengendara membonceng Alek (satu gambar utuh)
        drawSpr('motorBonc', x, y + 2 * s + (a.bob && a.anim !== 'idle' ? Math.sin(C.t * 22) * 0.7 : 0), s, false, 0, { rot: a.rot });
        break;
      }
      if (a.skin === 'hitam') drawPM(a.anim || 'jalan', a.frame, x, y + (a.bob && a.anim !== 'idle' ? Math.sin(C.t * 22) * 0.7 : 0), s, { rot: a.rot });
      else drawRider(a.skin, a.anim || 'jalan', a.frame, x, y, s, a.flip, { rot: a.rot });
      break;
    case 'motor':
      drawRider(a.skin, a.anim || 'jalan', a.frame, x, y + (a.v === 0 ? Math.sin(C.t * 26 + a.ph) * 0.6 : 0), s, false);
      break;
    case 'car': {
      const bob = a.v === 0 ? Math.sin(C.t * 24 + (a.ph || 0)) * 0.6 : 0;
      drawSpr(a.key, x, y + 4 * s + bob, s, false, 0);
      if (a.brake) { c2.fillStyle = 'rgba(255,60,40,.55)'; c2.beginPath(); c2.arc(x - (a.len || 150) * 0.53 * s, y - 22 * s, 6 * s, 0, 7); c2.fill(); }
      break;
    }
    case 'mc':
      if (a.pose === 'lie') drawAnimFrame('hit', 2, x, y, s, a.flip);
      else if (a.pose === 'hit') drawAnimFrame('hit', Math.min(3, a.frame || 0), x, y, s, a.flip);
      else if (a.pose === 'kneel') drawAnimFrame('slide', 1, x, y, s, a.flip);
      else if (a.hurt && typeof drawNS === 'function' && drawNS('alek', 'sakit', a.moving ? nsSeq([0, 1, 2, 1], 4) : nsSeq([0, 0, 1, 2, 1], 2.5), x, y, ALEK_K(s), a.flip)) { /* kesakitan */ }
      else if (a.bag) drawMCWithBag(x, y, s, a.flip, a.moving);
      else drawMC(x, y, a.flip, a.moving ? 'walk' : 'idle', { s, run: a.run });
      if (a.limp) { /* jalan pelan dibantu: sudah tergambar di atas */ }
      break;
    case 'spr': {
      // berjalan -> walkKey, sedang bicara di kotak dialog -> talkKey
      const talking = a.talkKey && C.dlg && C.type && !C.type.done && C.type.who === (a.talkWho || 'Budi');
      const key = a.moving && a.walkKey ? a.walkKey : talking ? a.talkKey : a.key;
      drawSpr(key, x, y, s, a.flip, a.frame, { alpha: a.alpha, rot: a.rot, t0: a.t0 });
      if (a.phone) { const d = a.flip ? -1 : 1; c2.fillStyle = '#1f2a1f'; c2.fillRect(x + d * 9 * s - 3 * s, y - 70 * s, 6 * s, 10 * s); c2.fillStyle = '#7fd0ff'; c2.fillRect(x + d * 9 * s - 2 * s, y - 69 * s, 4 * s, 6 * s); }
      break;
    }
    case 'motorKosong':
      drawSpr('motorKosong', x, y + 2 * s, s, a.flip, 0, { rot: a.rot });
      break;
    case 'stretcher':
      drawStretcher(x, y, s * 1.45, a.withMC);
      break;
    case 'helm':
      c2.fillStyle = '#1f2a1f'; c2.beginPath(); c2.ellipse(x, y - 9 * s, 11 * s, 9 * s, 0, Math.PI, 0); c2.fill();
      c2.fillStyle = '#3a3c46'; c2.beginPath(); c2.ellipse(x, y - 9 * s, 10 * s, 8 * s, 0, Math.PI, 0); c2.fill();
      c2.fillStyle = '#0e0e12'; c2.fillRect(x + 2 * s, y - 11 * s, 8 * s, 3 * s);
      break;
  }
  c2.globalAlpha = 1;
}

/* =====================================================================
   GAMEPLAY PENGENDARA
   RIDE.start({ kind: 'normal'|'kabur'|'bantu', intro, passenger, flash, onEnd(result), onFail() })
   result: 'jam' (sampai kemacetan, tunggu pilihan) | 'stop' (berhenti di pinggir jalan) | 'hospital' (sampai rumah sakit)
   ===================================================================== */
const RIDE = {
  w: null, st: null, o: null,

  start(o) {
    this.o = o;
    if (this._updPark0) this.updPark = this._updPark0;   // rumah sakit / tujuan Budi mengganti updPark: kembalikan dulu
    const w = this.w = newWorld({ dy: o.intro ? 0 : ROAD_DY, tiles: Object.assign({}, o.tiles || {}) });
    const r = { kind: 'rider', skin: 'hitam', anim: 'jalan', wx: 0, wy: LANE_Y[2], z: 5, bob: true, passenger: !!o.passenger };
    w.actors.push(r);
    const st = this.st = {
      t: 0, phase: o.intro ? 'intro' : 'cruise', phaseT: 0, ts: 1, r, lane: 2, laneFrom: 2, laneK: 1,
      V: RIDE_WAVES[o.kind][0].V, speed: RIDE_WAVES[o.kind][0].V, hp: RIDE_HP, hits: 0, inv: 0,
      waves: o.waves || RIDE_WAVES[o.kind], wi: -1, plan: [], planT: 0, lastEnd: [0, 0, 0], waveEnd: 0,
      ctrl: false, camOff: 0, toast: '', toastT: 0, flashCd: 9, flashN: 0, flashT: 0, flashImg: null, hornT: 2, prog: 0, progMax: 0,
      bubbles: [],
    };
    st.progMax = st.waves.reduce((a, wv) => a + wv.dur, 0) + st.waves.length * 3;
    w.camX = r.wx - RIDER_SX;
    if (o.intro) this.setupIntro();
    else this.nextWave(1.6);
    C.mode = 'ride';
    C.hk = { draw: () => this.draw(), update: (dt) => this.update(dt), post: () => this.drawHud(), noCam: true };
    setRideControls(true);
    MUS.engine(true, 0.5);
    MUS.amb('traffic', true, 0.8);
  },

  /* Pembuka POV: kamera mengikuti Alek di trotoar, lalu "meninggalkan" Alek, menunduk ke jalan raya, dan menemukan pengendara */
  setupIntro() {
    const st = this.st, w = this.w;
    st.mc = { kind: 'mc', wx: 2000, wy: LANE_Y[0], bag: true, moving: true, flip: false };
    w.actors.push(st.mc);
    st.r.wx = 2000 - 2140; st.speed = 300;
    w.camX = st.mc.wx - 420; w.dy = 0;
  },

  nextWave(delay) {
    const st = this.st;
    st.wi++;
    if (st.wi >= st.waves.length) { st.phase = 'end'; st.phaseT = 0; return; }
    const wv = st.waves[st.wi];
    st.phase = 'ramp'; st.phaseT = 0; st.rampFrom = st.speed; st.rampTo = wv.V; st.rampDelay = delay || 0;
  },

  beginWave() {
    const st = this.st, wv = st.waves[st.wi];
    st.V = wv.V; st.speed = wv.V; st.phase = 'play'; st.phaseT = 0;
    st.lastEnd = [st.t, st.t, st.t]; st.planT = st.t; st.waveEnd = st.t + wv.dur;
    if (wv.name) showBanner('🛵 ' + wv.name, 2.4);
    MUS.setIntensity(this.o.kind === 'kabur' ? 0.35 + st.wi * 0.3 : 0.2 + st.wi * 0.35);
  },

  /* Penjadwal adil: dua jalur tidak pernah terhalang bersamaan, selalu ada jeda untuk pindah jalur */
  planNext() {
    const st = this.st, wv = st.waves[st.wi];
    const prevLane = st.planLane || (Math.random() < 0.5 ? 1 : 2);
    const lane = Math.random() < wv.alt ? 3 - prevLane : prevLane;
    const isCar = Math.random() < wv.car;
    const carKey = isCar ? pickCar(wv.bag) : null;
    const len = isCar ? CAR_INFO[carKey].len : 62;
    const v = lane === 1 ? wv.v1 : wv.v2;
    const c = wv.V - v;
    const lead = (820 + len / 2 - (len / 2 + 30)) / c;   // waktu dari muncul sampai mulai sejajar pengendara
    const same = wv.same[0] + Math.random() * (wv.same[1] - wv.same[0]);
    let tin = Math.max(st.lastEnd[lane] + same, st.lastEnd[3 - lane] + wv.gap + Math.random() * 0.5, st.t + lead + 0.05);
    const ts = tin - lead;
    const tout = tin + (len + 60) / c;
    if (tin > st.waveEnd) { st.planT = Infinity; return; }
    st.plan.push({ ts, lane, isCar, len, v, carKey });
    st.lastEnd[lane] = tout; st.planLane = lane; st.planT = tin;
  },

  spawn(p) {
    const st = this.st, w = this.w;
    const a = p.isCar
      ? { kind: 'car', key: p.carKey || pickCar(), len: p.len }
      : { kind: 'motor', skin: MOTOR_SKINS[1 + Math.floor(Math.random() * 4)], anim: 'jalan', len: p.len, ph: Math.random() * 6 };
    Object.assign(a, { wx: st.r.wx + 820 + p.len / 2, wy: LANE_Y[p.lane], lane: p.lane, v: p.v, veh: true });
    w.actors.push(a);
  },

  input(dir) {
    const st = this.st;
    if (!st || C.paused || C.dlg) return;
    if (st.phase === 'jam' && dir < 0 && !st.chose) { st.chose = true; this.o.onTrotoar && this.o.onTrotoar(); return; }
    if (!st.ctrl && !(st.phase === 'cruise' || st.phase === 'ramp')) return;
    const to = st.lane + dir;
    if (to < 1) {   // kanstin tinggi: trotoar bukan jalur kendaraan
      st.bump = 0.25; MUS.sfx.thud();
      st.toast = '⛔ Trotoar untuk pejalan kaki'; st.toastT = 1.4;
      return;
    }
    if (to > 2) return;
    st.laneFrom = st.r.wy; st.lane = to; st.laneK = 0;
  },

  update(dt) {
    const st = this.st, w = this.w;
    if (!st || st.phase === 'fail') return;
    const r = st.r;
    st.toastT -= dt; st.bump = Math.max(0, (st.bump || 0) - dt);
    w.shake = Math.max(0, w.shake - dt * 2);
    const sdt = dt * st.ts;
    st.t += sdt; st.phaseT += dt;
    st.inv -= sdt; r.blink = st.inv > 0;

    // pindah jalur halus
    if (st.laneK < 1) { st.laneK = Math.min(1, st.laneK + dt / 0.24); const k = 1 - Math.pow(1 - st.laneK, 2); r.wy = st.laneFrom + (LANE_Y[st.lane] - st.laneFrom) * k; }

    // fase
    switch (st.phase) {
      case 'intro': this.updIntro(dt); break;
      case 'cruise': if (st.phaseT > 0.3 && !st.hold) this.nextWave(1.8); break;
      case 'ramp':
        st.speed += (st.rampTo - st.speed) * Math.min(1, dt * 1.2);
        if (st.phaseT > st.rampDelay) { st.ctrl = true; this.beginWave(); }
        break;
      case 'play':
        while (st.planT < st.t + 4 && st.planT !== Infinity) this.planNext();
        st.plan = st.plan.filter((p) => { if (p.ts <= st.t) { this.spawn(p); return false; } return true; });
        if (st.planT === Infinity && !st.plan.length && !w.actors.some((a) => a.veh && a.wx > r.wx - 300)) this.nextWave(2.4);
        break;
      case 'end': this.updEnd(dt); break;
      case 'jamIn': this.updJamIn(dt); break;
      case 'jam': this.updJam(dt); break;
      case 'climb': this.updClimb(dt); break;
      case 'trotoar': this.updTrotoar(dt); break;
      case 'release': this.updRelease(dt); break;
      case 'park': this.updPark(dt); break;
      case 'after': this.updAfter(dt); break;
    }

    // gerak dunia
    r.wx += st.speed * sdt;
    w.actors.forEach((a) => { if (a.veh || a.walker) a.wx += (a.v || 0) * sdt; });
    w.actors = w.actors.filter((a) => !(a.veh && !a.jam && a.wx < r.wx - 700));
    w.fx.forEach((f) => {
      f.age += sdt; f.wx += (f.vx || 0) * sdt;
      if (f.item) { if (f.h > 0 || f.vh > 0) { f.vh -= 900 * sdt; f.h = Math.max(0, f.h + f.vh * sdt); f.rot += (f.vr || 0) * sdt; if (f.h === 0) { f.vx *= 0.3; f.vr = 0; } } else f.vx = 0; }
      else f.wy += (f.vy || 0) * sdt;
    });
    w.fx = w.fx.filter((f) => f.item || f.age < f.life);

    // tabrakan dengan kendaraan lain
    if (st.ctrl && (st.phase === 'play' || st.phase === 'ramp')) this.collide();

    // kamera
    if (st.phase !== 'intro' && !st.camLock) {
      const tx = r.wx - RIDER_SX + st.camOff;
      w.camX += (tx - w.camX) * Math.min(1, dt * 6);
    }
    const kSpeed = st.speed / 400;
    const turning = st.laneK < 1 && Math.abs(LANE_Y[st.lane] - st.laneFrom) > 20;
    // Pindah jalur tidak lagi memakai animasi belok: Budi tetap memakai gambar jalan lurus
    r.anim = st.forceAnim || (st.speed < 5 ? (r.animStop || 'idle') : st.braking ? 'berhenti' : st.accel ? 'akselerasi' : 'jalan');
    if (st.forceAnim) { /* frame diatur adegan */ }
    else if (r.anim === 'berhenti') r.frame = Math.min(3, Math.floor((st.brakeT = (st.brakeT || 0) + dt) * 7));
    else { r.frame = undefined; st.brakeT = 0; }
    if (!st.engineOff) MUS.engine(true, kSpeed);

    // klakson acak dari lalu lintas
    st.hornT -= dt;
    if (st.hornT <= 0) { st.hornT = st.phase === 'jam' || st.phase === 'jamIn' ? 0.25 + Math.random() * 0.8 : 2.5 + Math.random() * 4; if (st.phase !== 'trotoar' && st.phase !== 'after' && !st.quiet) MUS.sfx.horn(); }

    // kilas balik (ending kabur)
    if (this.o.flash && st.phase === 'play') this.updFlash(dt);
    else st.ts = st.phase === 'trotoar' ? st.ts : 1;
    if (this.o.flash && st.flashT > 0) { st.flashT -= dt; if (st.flashT <= 0) st.ts = 1; }

    st.prog = Math.min(st.progMax, st.prog + (st.phase === 'play' || st.phase === 'ramp' ? sdt : 0));
    st.bubbles.forEach((b) => { b.t += dt; });
    st.bubbles = st.bubbles.filter((b) => b.t < b.dur);
  },

  collide() {
    const st = this.st, r = st.r;
    if (st.inv > 0) return;
    for (const a of this.w.actors) {
      if (!a.veh || a.hit) continue;
      if (Math.abs(a.wy - r.wy) > 46) continue;
      if (Math.abs(a.wx - r.wx) < a.len / 2 + 26) {
        a.hit = true; st.hp--; st.hits++; st.inv = 1.5; this.w.shake = 0.45;
        MUS.sfx.thud(); MUS.sfx.horn(0.3, 1.1);
        this.w.fx.push({ key: 'fxBurst', wx: r.wx + 30, wy: r.wy - 40, life: 0.35, w: 40, grow: 40, age: 0 });
        st.toast = st.hp > 0 ? '💥 Tersenggol! Hati-hati' : ''; st.toastT = 1.3;
        if (st.hp <= 0) { st.phase = 'fail'; st.ctrl = false; MUS.engine(false); this.o.onFail && this.o.onFail(); }
        return;
      }
    }
  },

  updIntro(dt) {
    const st = this.st, w = this.w, t = st.phaseT;
    st.mc.v = 52; st.mc.walker = true;
    if (t < 2.4) w.camX += ((st.mc.wx - 420) - w.camX) * Math.min(1, dt * 5);
    else if (t < 6) {   // kamera berhenti mengikuti Alek, mundur pelan, lalu menunduk ke jalan raya
      w.camX -= 110 * dt;
      const k = Math.min(1, (t - 2.4) / 3.2); w.dy = ROAD_DY * (k * k * (3 - 2 * k));
      st.cam0 = w.camX;
    } else {   // pengendara masuk dari kiri, kamera berpindah dan mengunci ke pengendara
      const k = Math.min(1, (t - 6) / 1.6), e = k * k * (3 - 2 * k);
      w.camX = st.cam0 + (st.r.wx - RIDER_SX - st.cam0) * e;
      if (k >= 1) {
        w.actors = w.actors.filter((a) => a !== st.mc); st.mc = null;
        st.phase = 'cruise'; st.phaseT = 0;
        this.o.onIntroDone && this.o.onIntroDone();
        return;
      }
    }
    if (st.mc && st.mc.wx - w.camX > 940) st.mc.hidden = true;   // Alek sudah keluar bingkai
  },

  updEnd(dt) {
    const st = this.st, o = this.o;
    if (st.phaseT < 0.05) return;
    if (o.kind === 'normal') this.startJam();
    else if (o.kind === 'kabur') this.startPark();
    else if (o.kind === 'bantu') this.startHospital();
    else if (o.dest) this.startArrive();
  },

  /* ---------- Cerita Budi: sampai tujuan (bengkel / rumah), latar tujuan muncul di depan ---------- */
  startArrive() {
    const st = this.st, w = this.w, r = st.r, d = this.o.dest;
    st.phase = 'park'; st.phaseT = 0; st.ctrl = false;
    const tile = Math.floor((r.wx + 1200) / TILE_W) + 1;
    w.tiles[tile] = { key: d.key, oy: d.oy || 0 };
    st.stopX = tile * TILE_W + d.stop;
    if (st.lane !== 1) { st.laneFrom = r.wy; st.lane = 1; st.laneK = 0; }
    if (d.banner) showBanner(d.banner, 2.6);
    this.updPark = (dt) => {
      const dd = st.stopX - r.wx;
      st.speed = Math.min(st.speed, Math.sqrt(Math.max(0, 2 * 220 * dd)));
      st.braking = dd < 200 && dd > 2;
      if ((dd < 2 || st.speed < 3) && !st.parked) { st.parked = true; st.speed = 0; r.wx = st.stopX; st.braking = false; st.engineOff = true; MUS.engine(false); MUS.sfx.engineOff(); this.o.onEnd && this.o.onEnd('arrive'); }
    };
  },

  /* ---------- KEMACETAN ---------- */
  startJam() {
    const st = this.st, w = this.w, r = st.r;
    st.phase = 'jamIn'; st.phaseT = 0; st.ctrl = false;
    MUS.play('macet', 2.5); MUS.amb('traffic', true, 1.4);
    // antrean kendaraan diam di 2 jalur, trotoar kosong
    const startX = r.wx + 760;
    [1, 2].forEach((lane) => {
      let x = startX + (lane === 1 ? 190 : 0);   // ada ruang kosong di depan celah trotoar
      for (let i = 0; i < 16; i++) {
        const isCar = Math.random() < 0.55, ck = isCar ? pickCar() : null, len = isCar ? CAR_INFO[ck].len : 62;
        x += len / 2;
        const a = isCar ? { kind: 'car', key: ck, brake: true, ph: Math.random() * 6 }
                        : { kind: 'motor', skin: MOTOR_SKINS[1 + Math.floor(Math.random() * 4)], anim: 'idle', ph: Math.random() * 6 };
        Object.assign(a, { wx: x, wy: LANE_Y[lane], lane, v: 0, len, veh: true, jam: true });
        w.actors.push(a);
        if (i === 0) st['qEnd' + lane] = x - len / 2;
        x += len / 2 + 14 + Math.random() * 18;
      }
    });
    st.stopX = st['qEnd' + st.lane] - 70;
    w.ramp = st.stopX + 40;
    st.camOff = 0;
    showBanner('🚗 Di depan macet...', 2.6);
  },

  updJamIn(dt) {
    const st = this.st, r = st.r;
    const d = st.stopX - r.wx;
    const vmax = Math.sqrt(Math.max(0, 2 * 230 * d));
    st.speed = Math.min(st.speed, vmax);
    st.braking = d < 260;
    st.camOff = Math.min(280, st.camOff + dt * 120);     // kamera sedikit memperlihatkan antrean
    if (d < 2 || st.speed < 4) {
      st.speed = 0; r.wx = st.stopX; st.braking = false;
      st.phase = 'jam'; st.phaseT = 0;
      this.o.onJam && this.o.onJam();
    }
  },

  updJam(dt) {
    const st = this.st, t = st.phaseT;
    if (t > 2.5) st.camOff = Math.max(0, st.camOff - dt * 90);
    if (!st.chose && t > JAM_DECIDE_SEC && !this.o.noAuto) { st.chose = true; this.o.onPatience && this.o.onPatience(); }
  },

  /* Pengendara memilih naik ke trotoar lewat celah kanstin */
  climb(mc) {
    const st = this.st, r = st.r;
    st.phase = 'climb'; st.phaseT = 0; st.laneFrom = r.wy; st.lane = 0; st.laneK = 1; st.camOff = 0;
    st.mcA = mc;
    MUS.sfx.revUp();
  },
  updClimb(dt) {
    const st = this.st, r = st.r, k = Math.min(1, st.phaseT / 1.2);
    st.speed = 60;
    r.wy = st.laneFrom + (LANE_Y[0] - st.laneFrom) * (k * k * (3 - 2 * k));
    r.rot = Math.sin(k * Math.PI) * -0.12;
    if (k > 0.5 && !st.thudDone) { st.thudDone = true; MUS.sfx.thud(); this.w.shake = 0.15; }
    if (k >= 1) { r.rot = 0; st.phase = 'trotoar'; st.phaseT = 0; st.accel = true; this.o.onTrotoar2 && this.o.onTrotoar2(); }
  },
  updTrotoar(dt) {
    const st = this.st, r = st.r, mc = st.mcA;
    if (!st.braking) st.speed = Math.min(260, st.speed + 170 * dt);
    if (st.speed > 220) st.accel = false;
    const gap = mc.wx - r.wx;
    if (gap < 300 && !st.slow) { st.slow = true; st.ts = 0.42; MUS.play('tegang', 0.3); this.o.onSlow && this.o.onSlow(); }
    if (st.slow) { st.hbT = (st.hbT || 0) - dt; if (st.hbT <= 0) { st.hbT = 0.75; MUS.sfx.heartbeat(0.9); } }
    if (gap < 165 && !mc.turned) { mc.turned = true; mc.moving = false; mc.v = 0; mc.flip = true; mc.pose = 'hit'; mc.frame = 0; mc.bag = false; this.o.onTurn && this.o.onTurn(); }
    if (gap < 125 && !st.braking) { st.braking = true; MUS.sfx.brake(); this.w.fx.push({ key: 'fxDust', wx: r.wx - 20, wy: r.wy - 6, life: 0.6, w: 60, grow: 20, age: 0 }); }
    if (st.braking) st.speed = Math.max(140, st.speed - 300 * dt);
    if (gap < 48) this.impact();
  },
  impact() {
    const st = this.st, r = st.r, mc = st.mcA, w = this.w;
    st.phase = 'after'; st.phaseT = 0; st.ts = 1;
    this.o.onImpact && this.o.onImpact();
    w.shake = 0.8;
    w.fx.push({ key: 'fxBurst', wx: mc.wx - 10, wy: mc.wy - 48, life: 0.45, w: 50, grow: 70, age: 0 });
    // belanjaan berserakan (tidak ada luka yang digambar)
    const items = ['bag', 'oil', 'egg', 'egg', 'egg', 'egg', 'leaf', 'leaf', 'leaf', 'leaf', 'leaf'];
    items.forEach((it, i) => w.fx.push({ item: it, wx: mc.wx, wy: mc.wy + 4 + Math.random() * 14, h: 30, vh: 200 + Math.random() * 220, vx: 60 + Math.random() * 220, rot: 0, vr: (Math.random() - 0.5) * 14, broken: it === 'egg' && i % 2 === 0, age: 0 }));
    // Alek terjatuh, pengendara berhenti beberapa langkah di depannya
    mc.pose = 'hit'; mc.frame = 1; st.fallT = 0;
    st.speed = 0; st.slideTo = mc.wx + 75;
    st.engineOff = true; MUS.engine(false);
  },
  // dipanggil tiap frame setelah tabrakan
  updAfter(dt) {
    const st = this.st, r = st.r, mc = st.mcA;
    if (!mc) return;
    st.fallT += dt;
    if (st.fallT < 0.6) { mc.wx += 70 * dt; mc.frame = st.fallT < 0.25 ? 1 : 2; }
    else if (!st.fallDone) { st.fallDone = true; mc.pose = 'lie'; }
    if (st.slideTo && r.wx < st.slideTo) { r.wx = Math.min(st.slideTo, r.wx + 160 * dt); st.forceAnim = 'berhenti'; r.frame = 3; }
    else if (st.forceAnim === 'berhenti') { st.forceAnim = 'kaget'; r.frame = 0; st.braking = false; r.animStop = 'idle'; }
  },

  /* ---------- BERSABAR: lalu lintas mulai terurai ---------- */
  release() {
    const st = this.st;
    st.phase = 'release'; st.phaseT = 0;
    this.w.ramp = null;
  },
  updRelease(dt) {
    const st = this.st, r = st.r;
    const t = st.phaseT;
    this.w.actors.forEach((a) => {
      if (!a.jam) return;
      const delay = (a.wx - r.wx) / 900;
      const target = t > delay ? (a.lane === 1 ? 180 : 150) : 0;
      a.v += (target - a.v) * Math.min(1, dt * 0.8);
      if (a.kind === 'motor') a.anim = a.v > 10 ? 'jalan' : 'idle';
      if (a.kind === 'car') a.brake = a.v < 20;
    });
    // pengendara ikut maju pelan menjaga jarak
    const ahead = this.w.actors.filter((a) => a.jam && a.lane === st.lane && a.wx > r.wx).sort((a, b) => a.wx - b.wx)[0];
    const want = ahead ? Math.max(0, Math.min(200, (ahead.wx - ahead.len / 2 - r.wx - 90) * 1.5)) : 200;
    st.speed += (want - st.speed) * Math.min(1, dt * 1.5);
  },

  /* ---------- KABUR: berhenti di pinggir jalan ---------- */
  startPark() {
    const st = this.st;
    st.phase = 'park'; st.phaseT = 0; st.ctrl = false;
    if (st.lane !== 1) { st.laneFrom = st.r.wy; st.lane = 1; st.laneK = 0; }
  },
  updPark(dt) {
    const st = this.st;
    st.speed = Math.max(0, st.speed - 140 * dt);
    st.braking = st.speed > 0 && st.speed < 120;
    if (st.speed === 0 && !st.parked) { st.parked = true; st.braking = false; st.engineOff = true; MUS.engine(false); MUS.sfx.engineOff(); this.o.onEnd && this.o.onEnd('stop'); }
  },

  /* ---------- BANTU: sampai rumah sakit ---------- */
  startHospital() {
    const st = this.st, w = this.w, r = st.r;
    st.phase = 'park'; st.phaseT = 0; st.ctrl = false;
    w.hospTile = Math.floor((r.wx + 1200) / TILE_W) + 1;
    st.stopX = w.hospTile * TILE_W + 470;
    if (st.lane !== 1) { st.laneFrom = r.wy; st.lane = 1; st.laneK = 0; }
    st.hospital = true;
    showBanner('🏥 Rumah sakit sudah terlihat!', 2.6);
    this.updPark = (dt) => {
      const d = st.stopX - r.wx;
      st.speed = Math.min(st.speed, Math.sqrt(Math.max(0, 2 * 200 * d)));
      st.braking = d < 200 && d > 2;
      if ((d < 2 || st.speed < 3) && !st.parked) { st.parked = true; st.speed = 0; r.wx = st.stopX; st.braking = false; st.engineOff = true; MUS.engine(false); MUS.sfx.engineOff(); this.o.onEnd && this.o.onEnd('hospital'); }
    };
  },

  /* ---------- Kilas balik saat melarikan diri ---------- */
  updFlash(dt) {
    const st = this.st, r = st.r;
    st.flashCd -= dt;
    if (st.flashCd > 0 || st.flashT > 0) return;
    // hanya saat aman: tidak ada kendaraan dekat di jalur pengendara
    const near = this.w.actors.some((a) => a.veh && Math.abs(a.wy - r.wy) < 46 && a.wx > r.wx - 40 && a.wx - r.wx < 430);
    if (near) return;
    const pool = L3.snaps.filter(Boolean);
    st.flashImg = pool.length ? pool[st.flashN % pool.length] : null;
    st.flashN = (st.flashN || 0) + 1;
    st.flashT = 0.95; st.flashDur = 0.95; st.ts = 0.45; st.flashCd = 8 + Math.random() * 4;
    const k = st.flashN % 3;
    if (k === 1) MUS.sfx.muffled(); else if (k === 2) MUS.sfx.voice(300); else MUS.sfx.heartbeat(1);
    MUS.setIntensity(Math.min(1, 0.4 + st.flashN * 0.15));
  },

  /* ---------- Gambar ---------- */
  draw() {
    const st = this.st, w = this.w;
    if (w) drawWorld(w);
    if (!st) return;
    if (st.bump > 0) { c2.fillStyle = 'rgba(255,255,255,' + st.bump + ')'; c2.fillRect(0, 0, 900, 3); }
    // kilas balik
    if (st.flashT > 0 && st.flashImg) {
      const k = st.flashT / st.flashDur, a = Math.sin(k * Math.PI) * 0.62;
      c2.save(); c2.globalAlpha = a; c2.filter = 'grayscale(1) contrast(1.25) brightness(.9)';
      for (let y = 0; y < 360; y += 24) { const off = (Math.random() - 0.5) * 18 * k; c2.drawImage(st.flashImg, 0, y, 900, 24, off, y, 900, 24); }
      c2.filter = 'none'; c2.globalAlpha = a * 0.5; c2.fillStyle = '#5a0000'; c2.fillRect(0, 0, 900, 360);
      c2.restore();
    }
  },

  // HUD gameplay (digambar setelah pencahayaan)
  drawHud() {
    const st = this.st;
    if (!st) return;
    if (['play', 'ramp', 'cruise'].includes(st.phase) && st.ctrl) {
      c2.font = 'bold 14px sans-serif'; c2.textAlign = 'left';
      c2.fillStyle = 'rgba(14,22,16,.75)'; c2.fillRect(10, 10, 250, 46);
      c2.fillStyle = '#fff'; c2.fillText('Kondisi', 18, 28);
      for (let i = 0; i < RIDE_HP; i++) { c2.fillStyle = i < st.hp ? '#ff5d5d' : '#444'; c2.fillRect(78 + i * 20, 17, 14, 12); }
      c2.fillStyle = '#fff'; c2.fillText(this.o.hud || (this.o.kind === 'bantu' ? 'Rumah sakit' : 'Perjalanan'), 18, 49);
      c2.fillStyle = '#333'; c2.fillRect(110, 40, 140, 10);
      c2.fillStyle = this.o.kind === 'bantu' ? '#ff6b6b' : '#7ee081'; c2.fillRect(110, 40, 140 * st.prog / st.progMax, 10);
      c2.fillStyle = 'rgba(14,22,16,.6)'; c2.fillRect(650, 330, 240, 22);
      c2.fillStyle = '#fff'; c2.font = 'bold 12px sans-serif'; c2.fillText('W / ▲  jalur atas    S / ▼  jalur bawah', 660, 345);
    }
    if (st.toastT > 0 && st.toast) {
      c2.font = 'bold 16px sans-serif'; c2.textAlign = 'center';
      const tw = c2.measureText(st.toast).width + 30;
      c2.globalAlpha = Math.min(1, st.toastT * 3);
      c2.fillStyle = '#ffd75e'; c2.fillRect(450 - tw / 2, 66, tw, 30); c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 3; c2.strokeRect(450 - tw / 2, 66, tw, 30);
      c2.fillStyle = '#1f2a1f'; c2.fillText(st.toast, 450, 87); c2.globalAlpha = 1;
    }
    c2.textAlign = 'left';
  },

  stop() { this.st = null; setRideControls(false); MUS.engine(false); },
};

RIDE._updPark0 = RIDE.updPark;

/* Kontrol layar sentuh untuk motor (▲ / ▼) */
function setRideControls(on) {
  const el = $('#ride-controls');
  if (!el) return;
  el.style.display = on ? 'flex' : 'none';
  $('#camp-controls').style.display = on ? 'none' : 'flex';
}
['pointerdown'].forEach(() => {
  const up = $('#btn-lane-up'), dn = $('#btn-lane-down');
  if (up) up.addEventListener('pointerdown', (e) => { e.preventDefault(); RIDE.input(-1); });
  if (dn) dn.addEventListener('pointerdown', (e) => { e.preventDefault(); RIDE.input(1); });
});
addEventListener('keydown', (e) => {
  if (!C.active || C.paused || C.mode !== 'ride' || !RIDE.st) return;
  if (['KeyW', 'ArrowUp'].includes(e.code)) { e.preventDefault(); if (!e.repeat) RIDE.input(-1); }
  if (['KeyS', 'ArrowDown'].includes(e.code)) { e.preventDefault(); if (!e.repeat) RIDE.input(1); }
});
// geser layar ke atas / bawah = pindah jalur
(function () {
  let y0 = null;
  $('#camp-canvas').addEventListener('pointerdown', (e) => { y0 = e.clientY; });
  $('#camp-canvas').addEventListener('pointerup', (e) => {
    if (y0 === null || C.mode !== 'ride') return;
    const d = e.clientY - y0; y0 = null;
    if (Math.abs(d) > 30) RIDE.input(d < 0 ? -1 : 1);
  });
})();
