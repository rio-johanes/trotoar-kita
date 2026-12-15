/* =====================================================================
   UMUM · DASAR CERITA BUDI (dipakai Bab 1, 2, 3)
   Keadaan Budi (BUDI), pindah sudut pandang Alek <-> Budi (keBudi / keAlek),
   gambar & pose Budi (budiDraw, drawBS), Ibu Budi, properti (helm, HP, alat bengkel),
   NPC (Joko, pelanggan), lokasi rumah Budi & bengkel, naik motor & berkendara (budiRide).
   Adegan per bab: js/bab1/budi.js, js/bab2/budi.js, js/bab3/budi.js.
   ===================================================================== */

const BUDI = {
  on: false, bab: 1, helm: false, reachedJam: false,
  pose: null, poseT: 0, anim: null, animT: 0, phone: false, carry: null, sitY: 0, sitF: 0, stir: false,
  bed: { x: 405, y: 305 }, npcs: [], motor: null, upd: null, under: null, over: null, post: null, fx: [],
};
function budiMode() { return BUDI.on; }
// dipanggil saat cerita utama dimulai (dari awal / langsung Bab 3)
function storyReset() { BUDI.on = true; BUDI.reachedJam = false; BUDI.helm = false; }

/* Pindah sudut pandang: kartu judul di atas adegan sekarang, lalu adegan baru */
function keBudi(h, p, fn) { pindahPOV('🛵 BUDI', h + ' ' + p, fn); }
function keAlek(h, p, fn) { pindahPOV('🚶 ALEK', h + ' ' + p, fn); }
function pindahPOV(h, p, fn) {
  C.mode = 'cine'; setControls(false); setAct(null);
  if (RIDE.st) RIDE.stop();
  cards([{ h, p, ms: 3400 }], () => go(() => { L3.ov.fade = 0; L3.ov.fadeTo = 0; fn(); }));
}

/* ---------- Gambar ---------- */
const BUDI_BG = {
  bgBudiKamar: 'assets/budi/bg-budi-kamar.png',     // kamar Budi (kasur lantai)
  bgBudiTamu: 'assets/budi/bg-budi-tamu.png',       // ruang tamu (sofa, meja, TV)
  bgBudiRumah: 'assets/budi/bg-budi-rumah.png',     // depan rumah Budi (cat pudar, gang)
  bgBengkelLuar: 'assets/budi/bg-bengkel-luar.png', // deretan kios pasar + bengkel
  bgBengkelDalam: 'assets/budi/bg-bengkel-dalam.png', // isi bengkel
};
Object.entries(BUDI_BG).forEach(([k, src]) => { const im = new Image(); im.onload = () => { IMG[k] = im; }; im.src = src; });

/* Ibu Budi (sel 150x204, menghadap KANAN). Nama animasi sama dengan IBU_ANIM supaya mesin Ibu bisa dipakai. */
const IBU_B_ANIM = {
  idle:  { src: 'assets/budi/ibub-idle.png',  frames: 4, fps: 4 },
  walk:  { src: 'assets/budi/ibub-walk.png',  frames: 5, fps: 8 },
  talk:  { src: 'assets/budi/ibub-talk.png',  frames: 3, fps: 6 },
  turn:  { src: 'assets/budi/ibub-turn.png',  frames: 4, fps: 5, once: true },   // 0 = depan ... 3 = membelakangi
  sad:   { src: 'assets/budi/ibub-sad.png',   frames: 3, fps: 2.5 },
  shock: { src: 'assets/budi/ibub-shock.png', frames: 4, fps: 6 },
};
Object.values(IBU_B_ANIM).forEach((a) => { a.type = 'ibu'; const im = new Image(); im.onload = () => { a.img = im; }; im.src = a.src; });

// wajah ibu Budi di kotak dialog: f 0 = biasa, 1 = sedih, 2 = kaget
function drawIbuBudiFace(c, f) {
  const a = [IBU_B_ANIM.idle, IBU_B_ANIM.sad, IBU_B_ANIM.shock][f] || IBU_B_ANIM.idle;
  if (!a.img) return false;
  const fw = a.img.width / a.frames, fi = f === 2 ? 1 : 0;
  c.drawImage(a.img, fw * fi + 26, 4, 96, 96, 0, 0, 64, 64);
  return true;
}

/* Pose Budi (gambar baru, tanpa helm). Ukuran piksel sama dengan sprite pemotor (skala PM_K).
   ax = titik jangkar mendatar di dalam sel, seat = baris permukaan duduk (untuk pose duduk/tidur). */
const BS_META = {"idle":{"frames":4,"w":94,"h":184,"ax":49,"seat":null},"piringPegang":{"frames":3,"w":103,"h":178,"ax":47,"seat":null},"piringJalan":{"frames":5,"w":114,"h":197,"ax":48,"seat":null},"piringTaruh":{"frames":4,"w":154,"h":194,"ax":4,"seat":null},"bicara":{"frames":3,"w":115,"h":201,"ax":52,"seat":null},"menoleh":{"frames":4,"w":98,"h":205,"ax":50,"seat":null},"kaget":{"frames":3,"w":117,"h":208,"ax":53,"seat":null},"helm":{"frames":5,"w":108,"h":200,"ax":49,"seat":null},"helmLain":{"frames":4,"w":109,"h":200,"ax":49,"seat":null},"duduk":{"frames":4,"w":105,"h":167,"ax":54,"seat":123},"dudukNoleh":{"frames":5,"w":98,"h":166,"ax":45,"seat":122},"dudukBicara":{"frames":4,"w":111,"h":171,"ax":48,"seat":126},"dudukSantai":{"frames":4,"w":116,"h":176,"ax":63,"seat":133},"dudukMakan":{"frames":4,"w":105,"h":179,"ax":46,"seat":133},"dudukTunggu":{"frames":4,"w":100,"h":182,"ax":49,"seat":135},"tidurDuduk":{"frames":2,"w":100,"h":162,"ax":49,"seat":118},"tidurDuduk2":{"frames":2,"w":138,"h":153,"ax":69,"seat":111},"bangun":{"frames":4,"w":124,"h":167,"ax":60,"seat":125},"terlentang":{"frames":4,"w":151,"h":130,"ax":72,"seat":96},"obeng":{"frames":4,"w":134,"h":187,"ax":53,"seat":null},"kunci":{"frames":4,"w":114,"h":187,"ax":46,"seat":null},"tang":{"frames":4,"w":116,"h":188,"ax":48,"seat":null},"palu":{"frames":4,"w":121,"h":188,"ax":45,"seat":null},"alat":{"frames":5,"w":115,"h":200,"ax":49,"seat":null},"pakaiAlat":{"frames":2,"w":187,"h":186,"ax":183,"seat":null},"kotakAlat":{"frames":1,"w":104,"h":195,"ax":47,"seat":null}};
const BS = {};
Object.entries(BS_META).forEach(([k, m]) => { BS[k] = Object.assign({}, m); const im = new Image(); im.onload = () => { BS[k].img = im; }; im.src = 'assets/budi/pose/budi-' + k + '.png'; });
// gambar satu frame pose Budi; footY = dasar sel (lantai). o.seat = letakkan baris dudukan di y ini
function drawBS(name, frame, x, footY, s, flip, o) {
  const a = BS[name];
  if (!a || !a.img) return false;
  o = o || {};
  const k = PM_K * s, f = Math.max(0, Math.min(a.frames - 1, frame));
  if (o.seat != null && a.seat != null) footY = o.seat + (a.h - a.seat) * k;
  const ax = o.ax != null ? o.ax : a.ax;
  c2.save(); c2.translate(x, footY); if (flip) c2.scale(-1, 1);
  if (o.alpha != null) c2.globalAlpha = o.alpha;
  c2.drawImage(a.img, a.w * f, 0, a.w, a.h, -ax * k, -a.h * k, a.w * k, a.h * k);
  c2.restore();
  return true;
}
const bsLoop = (name, fps, ph) => Math.floor(C.t * fps + (ph || 0)) % (BS[name] ? BS[name].frames : 1);
// aksi sekali jalan (pakai/lepas helm, menaruh piring): BUDI.act = { name, frames, fps, t0 }
function budiAct(name, frames, fps, done) {
  BUDI.act = { name, frames, fps, t0: C.t };
  wait(frames.length / fps, () => { BUDI.act = null; if (done) done(); });
}

// tokoh tambahan: potret & suara
Object.assign(PORTRAIT3, { Joko: 'p3Idle', Pelanggan: 'bpkIdle', 'Penjual Nasi': 'w3Idle' });
Object.assign(VOICE, {
  Joko:      { duty: 0.25, f: 360, steps: [0, 2, 4, 7], vol: 0.09, every: 2, len: 0.05 },
  Pelanggan: { duty: 0.125, f: 250, steps: [0, 3, 5],   vol: 0.09, every: 2, len: 0.055 },
});

/* ---------- Lokasi (koordinat kanvas, tinggi gambar = 360) ---------- */
Object.assign(CS, {
  budiKamar:   { bg: 'bgBudiKamar',    name: 'Kamar Budi',            door: 872, desk: 722, ground: 342, scale: 1.5,  dlgTop: true },
  budiTamu:    { bg: 'bgBudiTamu',     name: 'Rumah Budi · Ruang Tamu', doorL: 58, doorR: 932, ground: 345, scale: 1.45, dlgTop: true },
  budiLuar:    { bg: 'bgBudiRumah',    name: 'Rumah Budi',            door: 756, ground: 322, scale: 1.0,  dlgTop: true },
  bengkelLuar: { bg: 'bgBengkelLuar',  name: 'Pasar · Bengkel Motor', ground: 257, scale: 0.92, dlgTop: true },
  bengkel:     { bg: 'bgBengkelDalam', name: 'Bengkel Motor',         ground: 350, scale: 1.3,  dlgTop: true },
});
// sofa & meja ruang tamu (makan bersama)
const TAMU = { seat: 284, table: [498, 284, 641, 337], budiX: 556, ibuX: 628 };
// ubin jalan raya untuk berkendara: rumah Budi & deretan kios + bengkel (oy = geser supaya trotoarnya sejajar)
const TILE_RUMAH = { key: 'bgBudiRumah', oy: -34 };
const TILE_BENGKEL = { key: 'bgBengkelLuar', oy: 24 };

/* =====================================================================
   GAMBAR BUDI, MOTOR, NPC
   ===================================================================== */
const BK = (k) => (BUDI.helm
  ? { idle: 'pmIdle', walk: 'pmWalk', talk: 'pmTalk', sad: 'pmSad', shock: 'pmShock', turn: 'pmTurn' }
  : { idle: 'pkIdle', walk: 'pkWalk', talk: 'pkTalk', sad: 'pkSad', shock: 'pkShock', turn: 'pkTurn' })[k];
function budiAnim(a) { BUDI.anim = a; BUDI.animT = C.t; }
function budiPose(p) { BUDI.pose = p; BUDI.poseT = C.t; }
const SIT_K = 0.53;   // skala sprite duduk (duduk.png): paha di baris 157, telapak di baris 185 dari 187
function sitFoot(seatTop, s) { return seatTop + 30 * SIT_K * s; }

function budiDraw() {
  if (!C.mc.vis) return true;
  const x = C.mc.x - C.cam, gy = C.cfg.ground || GROUND, s = C.cfg.scale || 1, P = BUDI.pose, flip = C.mc.flip;
  const talking = C.dlg && C.type && !C.type.done && C.type.who === 'Budi';
  // aksi sekali jalan
  if (BUDI.act) {
    const A = BUDI.act, i = Math.min(A.frames.length - 1, Math.floor((C.t - A.t0) * A.fps));
    if (drawBS(A.name, A.frames[i], x, gy, s, flip, A.o)) return true;
  }
  // tidur di kasur lantai (terlentang), bangun = duduk di tepi kasur lalu berdiri
  if (P === 'sleep') {
    drawBS('terlentang', BUDI.stir ? 3 : [0, 1, 2, 1][Math.floor(C.t * 0.8) % 4], BUDI.bed.x - C.cam, 0, s, false, { seat: BUDI.bed.y });
    return true;
  }
  if (P === 'getup' || P === 'liedown') {
    const seq = P === 'getup' ? [1, 2, 2, 3, 3] : [3, 1, 0];
    const i = Math.floor((C.t - BUDI.poseT) / 0.45);
    if (i >= seq.length) { budiPose(P === 'getup' ? null : 'sleep'); if (P === 'getup') C.mc.x = BUDI.bed.x + 20; return budiDraw(); }
    drawBS('bangun', seq[i], BUDI.bed.x - C.cam, 0, s, false, { seat: BUDI.bed.y });
    return true;
  }
  if (P === 'sit') {   // duduk (sofa, bangku warung, kursi rumah sakit)
    let name = 'duduk', f = [0, 1, 2, 3, 2, 1][Math.floor(C.t * 2) % 6];
    if (BUDI.eat) { name = 'dudukMakan'; f = bsLoop(name, 2.4); }
    else if (talking) { name = 'dudukBicara'; f = 1 + Math.floor(C.t * 6) % 3; }
    else if (BUDI.sitAnim) { name = BUDI.sitAnim; f = bsLoop(name, 1.2); }
    if (BUDI.phone && BS.hpDuduk && BS.hpDuduk.img) { name = 'hpDuduk'; f = [0, 1, 2, 1, 0, 5][Math.floor(C.t * 1.4) % 6]; }   // duduk sambil main HP
    drawBS(name, f, x, 0, s, flip, { seat: BUDI.sitY });
    if (BUDI.phone && name !== 'hpDuduk') drawPhone(x + (flip ? -1 : 1) * 16 * PM_K * s, BUDI.sitY - 62 * PM_K * s, s);
    return true;
  }
  if (P === 'work') {   // berjongkok memperbaiki motor pelanggan (gambar sudah termasuk motornya)
    const m = BUDI.motor;
    drawBS('pakaiAlat', Math.floor(C.t * 1.6) % 2, m.x - C.cam + 66 * PM_K * s, m.y + 2 * s, s, false);
    return true;
  }
  if (BUDI.helm) {   // memakai helm: sprite pemotor yang lama
    const k = C.mc.moving ? 'walk' : talking && !BUDI.anim ? 'talk' : (BUDI.anim || 'idle');
    drawSpr(BK(k), x, gy, s, flip, undefined, { t0: BUDI.animT });
    return true;
  }
  const dir = flip ? -1 : 1;
  if (C.mc.moving) {   // berjalan
    if (BUDI.carry === 'piring') drawBS('piringJalan', bsLoop('piringJalan', 8), x, gy, s, flip);
    else if (BUDI.carry === 'helm' && !BUDI.tool && drawBS('helmJalan', bsLoop('helmJalan', 8), x, gy, s, flip)) { /* berjalan sambil memegang helm */ }
    else {
      drawSpr('pkWalk', x, gy, s, flip);
      if (BUDI.carry === 'helm') drawHelmProp(x + dir * 17 * s, gy - 40 * s, s * 0.8);
      if (BUDI.tool === 'kotak') drawToolbox(x + dir * 12 * s, gy - 22 * s, s);
    }
  } else if (BUDI.carry === 'piring') drawBS('piringPegang', bsLoop('piringPegang', 3), x, gy, s, flip);
  else if (BUDI.phone && BS.hpBerdiri && BS.hpBerdiri.img && BUDI.anim !== 'shock') drawBS('hpBerdiri', [1, 2, 3, 4, 3, 2, 5][Math.floor(C.t * 1.6) % 7], x, gy, s, flip);   // berdiri memegang HP
  else if (BUDI.carry === 'helm') drawBS('helmLain', 1, x, gy, s, flip);
  else if (BUDI.tool === 'kotak') drawBS('kotakAlat', 0, x, gy, s, flip);
  else if (BUDI.tool) drawBS(BUDI.tool, bsLoop(BUDI.tool, 2.5), x, gy, s, flip);
  else if (BUDI.anim === 'shock') drawBS('kaget', Math.min(2, Math.floor((C.t - BUDI.animT) * 5)), x, gy, s, flip);
  else if (BUDI.anim === 'turn') drawBS('menoleh', Math.min(3, Math.floor((C.t - BUDI.animT) * 5)), x, gy, s, flip);
  else if (BUDI.anim === 'sad') drawSpr('pkSad', x, gy, s, flip);
  else if (talking) drawBS('bicara', Math.floor(C.t * 6) % 3, x, gy, s, flip);
  else drawBS('idle', bsLoop('idle', 4), x, gy, s, flip);
  if (BUDI.phone && !(BS.hpBerdiri && BS.hpBerdiri.img) && !C.mc.moving) drawPhone(x + dir * 15 * s, gy - 62 * s, s);
  return true;
}
function drawToolbox(x, y, s) {
  c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 9 * s, y - 8 * s, 18 * s, 10 * s);
  c2.fillStyle = '#c8281e'; c2.fillRect(x - 8 * s, y - 7 * s, 16 * s, 8 * s);
  c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 4 * s, y - 11 * s, 8 * s, 2 * s);
}

function drawPhone(x, y, s) {
  c2.fillStyle = '#16181f'; c2.fillRect(x - 3 * s, y, 7 * s, 12 * s);
  c2.fillStyle = '#7fd0ff'; c2.fillRect(x - 2 * s, y + 1.5 * s, 5 * s, 8 * s);
}
function drawWrench(x, y, s) {
  const a = Math.sin(C.t * 9) * 0.6;
  c2.save(); c2.translate(x, y); c2.rotate(a); c2.scale(s, s);
  c2.fillStyle = '#1f2a1f'; c2.fillRect(-1.5, -1.5, 15, 4);
  c2.fillStyle = '#c9ced8'; c2.fillRect(-1, -1, 14, 3);
  c2.beginPath(); c2.arc(14, 0.5, 3.5, 0, 7); c2.fill();
  c2.restore();
}
function drawSpoon(x, fy, s) {
  const k = SIT_K * s, up = (Math.sin(C.t * 3) + 1) / 2;
  c2.fillStyle = '#d9dde3'; c2.fillRect(x + 24 * k, fy - 70 * k - up * 22 * k, 3 * s, 9 * s);
}
function drawHelmProp(x, y, s) {
  c2.save(); c2.translate(x, y); c2.scale(s, s);
  c2.fillStyle = '#0e0e12'; c2.beginPath(); c2.ellipse(0, 0, 12, 11, 0, Math.PI, 0); c2.fill(); c2.fillRect(-12, -1, 24, 4);
  c2.fillStyle = '#3a3c46'; c2.beginPath(); c2.ellipse(0, -1, 10, 9, 0, Math.PI, 0); c2.fill();
  c2.fillStyle = '#5b6170'; c2.fillRect(2, -6, 9, 3);
  c2.restore();
}
function drawKey(x, y, s) {
  c2.save(); c2.translate(x, y); c2.scale(s, s);
  c2.fillStyle = '#1f2a1f'; c2.beginPath(); c2.arc(0, -3, 4, 0, 7); c2.fill();
  c2.fillStyle = '#e9c24a'; c2.beginPath(); c2.arc(0, -3, 2.6, 0, 7); c2.fill(); c2.fillRect(2, -4, 9, 2); c2.fillRect(8, -4, 2, 4);
  c2.fillStyle = '#d33a2c'; c2.fillRect(-7, -2, 4, 3);
  c2.restore();
}
function drawBackpack(x, y, s) {
  c2.save(); c2.translate(x, y); c2.scale(s, s);
  c2.fillStyle = '#1f2a1f'; c2.fillRect(-10, -20, 20, 20);
  c2.fillStyle = '#3b3f4a'; c2.fillRect(-9, -19, 18, 18);
  c2.fillStyle = '#2a2d36'; c2.fillRect(-7, -9, 14, 7); c2.fillStyle = '#8a8f9c'; c2.fillRect(-2, -8, 4, 2);
  c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 2; c2.beginPath(); c2.arc(0, -20, 5, Math.PI, 0); c2.stroke();
  c2.restore();
}
// piring makan (n = jumlah piring), dipakai di meja & saat dibawa ke dapur
function drawPlates(x, y, s, n) {
  for (let i = 0; i < n; i++) {
    c2.fillStyle = '#1f2a1f'; c2.beginPath(); c2.ellipse(x, y - i * 2.5 * s, 11 * s, 3.4 * s, 0, 0, 7); c2.fill();
    c2.fillStyle = '#f3f1ea'; c2.beginPath(); c2.ellipse(x, y - i * 2.5 * s - 0.6 * s, 10 * s, 2.6 * s, 0, 0, 7); c2.fill();
  }
}
// hidangan di meja: nasi, lauk, sayur, teh
function drawMeal(x, y, s, done) {
  c2.fillStyle = '#1f2a1f'; c2.beginPath(); c2.ellipse(x, y, 13 * s, 4 * s, 0, 0, 7); c2.fill();
  c2.fillStyle = '#f3f1ea'; c2.beginPath(); c2.ellipse(x, y - 0.6 * s, 12 * s, 3.2 * s, 0, 0, 7); c2.fill();
  if (!done) {
    c2.fillStyle = '#fffdf4'; c2.beginPath(); c2.ellipse(x - 3 * s, y - 3 * s, 6 * s, 3.4 * s, 0, 0, 7); c2.fill();   // nasi
    c2.fillStyle = '#c9863d'; c2.fillRect(x + 3 * s, y - 4 * s, 6 * s, 3 * s);                                      // tempe
    c2.fillStyle = '#3f8f3a'; c2.fillRect(x - 1 * s, y - 2 * s, 4 * s, 1.6 * s);                                    // sayur
  }
}
function drawTea(x, y, s) {
  c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 4 * s, y - 11 * s, 8 * s, 11 * s);
  c2.fillStyle = 'rgba(220,235,245,.9)'; c2.fillRect(x - 3 * s, y - 10 * s, 6 * s, 9 * s);
  c2.fillStyle = '#b5652a'; c2.fillRect(x - 3 * s, y - 7 * s, 6 * s, 6 * s);
}

// motor di adegan berjalan kaki: kosong (parkir) atau dikendarai Budi (rider)
function drawMotorProp(m) {
  const x = m.x - C.cam, y = m.y != null ? m.y : C.cfg.ground, s = (m.s || 1) * (C.cfg.scale || 1);
  if (m.rider) drawPM(m.moving ? 'jalan' : 'idle', undefined, x, y, s);
  else drawSpr('motorKosong', x, y + 2 * s, s, m.flip, 0, { rot: m.rot });
}

function addNpc(o) {
  const n = Object.assign({ x: 0, flip: false, vis: true, tx: null, cb: null, sp: 110, moving: false, key: 'p3Idle', walkKey: 'p3Walk', talkKey: null, who: null, s: 1, y: null, t0: 0, front: false }, o);
  BUDI.npcs.push(n);
  return n;
}
function npcDraw(n) {
  if (!n.vis) return;
  const x = n.x - C.cam;
  if (x < -120 || x > 1020) return;
  const talking = n.who && C.dlg && C.type && !C.type.done && C.type.who === n.who;
  const key = n.moving ? n.walkKey : talking && n.talkKey ? n.talkKey : n.key;
  const bob = talking && !n.talkKey ? Math.sin(C.t * 14) * 0.8 : 0;
  if (n.draw) return n.draw(n, x);
  drawSpr(key, x, (n.y != null ? n.y : C.cfg.ground) + bob, (C.cfg.scale || 1) * n.s, n.flip, undefined, { t0: n.t0 });
  if (n.phone) drawPhone(x + (n.flip ? -1 : 1) * 10 * (C.cfg.scale || 1), (n.y != null ? n.y : C.cfg.ground) - 70 * (C.cfg.scale || 1), C.cfg.scale || 1);
}
function npcWalk(n, x, cb) { n.tx = x; n.cb = cb || null; }

/* Siapkan adegan cerita Budi (memakai mesin cerita Alek, tetapi yang digambar adalah Budi) */
function budiScene(name, o) {
  setScene(name, o);
  C.ibu.skin = 'budi';   // ibu di adegan Budi = ibu Budi
  Object.assign(BUDI, { pose: null, anim: null, phone: false, carry: null, eat: false, stir: false, tool: null, act: null, sitAnim: null, npcs: [], motor: null, upd: null, leaveUpd: null, under: null, over: null, post: null });
  C.hk.mc = budiDraw;
  C.hk.update = (dt) => {
    BUDI.npcs.forEach((n) => stepActor(n, dt));
    if (BUDI.motor) stepActor(BUDI.motor, dt);
    if (BUDI.upd) BUDI.upd(dt);
    L3.helmOff = !BUDI.helm;
  };
  C.hk.under = () => {
    if (BUDI.under) BUDI.under();
    if (BUDI.motor && !BUDI.motor.front && BUDI.pose !== 'work') drawMotorProp(BUDI.motor);
    BUDI.npcs.filter((n) => !n.front).sort((a, b) => (a.y || 0) - (b.y || 0)).forEach(npcDraw);
  };
  C.hk.over = () => {
    if (BUDI.motor && BUDI.motor.front) drawMotorProp(BUDI.motor);
    BUDI.npcs.filter((n) => n.front).forEach(npcDraw);
    if (BUDI.over) BUDI.over();
  };
  C.hk.post = () => { if (BUDI.post) BUDI.post(); };
}

// interaksi bebas urutan: semua item harus selesai, lalu done()
function taskWalk(obj, items, done) {
  const left = items.filter((it) => !it.done);
  if (!left.length) return done();
  const n = items.length - left.length;
  startWalk({
    obj: obj + (items.length > 1 ? ' (' + n + '/' + items.length + ')' : ''),
    interact: left.map((it) => ({ x: it.x, r: it.r || 55, label: it.label, use: () => {
      walkTo(C.mc, it.at != null ? it.at : C.mc.x, () => {
        if (it.face != null) C.mc.flip = it.face;
        it.use(() => { it.done = true; taskWalk(obj, items, done); });
      });
    } })),
  });
}

function think(text, dur) {
  bubble(text, () => [C.mc.x - C.cam, (C.cfg.ground || GROUND) - 108 * (C.cfg.scale || 1)], dur || 2.6, { think: true });
  SND.blip('Budi');
}
function sayAt(n, text, dur) {   // balon kata di atas NPC
  const s = C.cfg.scale || 1;
  bubble(text, () => [n.x - C.cam, (n.y != null ? n.y : C.cfg.ground) - 100 * s * (n.s || 1)], dur || 2.4);
}
function ibuBubble(text, dur) {
  bubble(text, () => [C.ibu.x - C.cam, (C.cfg.ground || GROUND) - IBU_H * (C.cfg.scale || 1) - 6], dur || 2.4);
  SND.blip('Ibu');
}

// mengerjakan sesuatu di motor (duduk di bangku, kunci berputar, bunyi logam)
function workOn(sec, done, line) {
  const s = C.cfg.scale || 1;
  budiPose('work');
  let n = 0;
  const tick = () => { if (BUDI.pose !== 'work') return; MUS.sfx.thud(); n++; if (n * 0.45 < sec) wait(0.45, tick); };
  tick();
  if (line) wait(Math.min(1.2, sec / 2), () => bubble(line, () => [BUDI.motor.x - C.cam - 30, C.cfg.ground - 100 * s], 2.4, { think: true }));
  wait(sec, () => { budiPose(null); MUS.sfx.item(); done(); });
}

/* =====================================================================
   LOKASI RUANG TAMU BUDI (dipakai Bab 1-3) — Ibu, kunci motor, helm, berpamitan
   ===================================================================== */
function tamuBase(light) {
  budiScene('budiTamu', { x: CS.budiTamu.doorR, flip: true, light });
  BUDI.items = { kunci: true, helm: true };
  BUDI.meal = null;   // { budi: sudah dimakan?, ibu, clean }
  BUDI.under = () => {
    if (BUDI.items.kunci) drawKey(700 - C.cam, 230, 1.2);
    if (BUDI.items.helm) drawHelmProp(176 - C.cam, 243, 1.15);
  };
  BUDI.over = () => {
    if (C.ibu.sit || BUDI.pose === 'sit') bgPatch(TAMU.table);   // meja tamu di depan yang duduk
    const M = BUDI.meal;
    if (M && !M.clean) {
      drawMeal(548 - C.cam, 290, 1.25, M.budi); drawTea(575 - C.cam, 291, 1.2);
      drawMeal(604 - C.cam, 290, 1.25, M.ibu); drawTea(630 - C.cam, 291, 1.2);
    }
  };
}

/* =====================================================================
   LOKASI DEPAN RUMAH BUDI (dipakai Bab 1-3) — pakai helm, naik motor
   ===================================================================== */
function luarBase(light, x) {
  budiScene('budiLuar', { x, flip: true, light });
  BUDI.motor = { x: 520, y: 324, s: 1, tx: null, cb: null, sp: 0, moving: false, flip: false, rider: false };
}

// jalan ke motor, pakai helm, naik, lalu motor melaju ke kanan
function naikMotor(onMount, done) {
  startWalk({ obj: 'Jalan ke motor yang diparkir', interact: { x: BUDI.motor.x - 30, r: 60, label: 'Pakai helm & naik motor', use: () => {
    walkTo(C.mc, BUDI.motor.x - 34, () => {
      C.mc.flip = false;
      BUDI.carry = null;
      budiAct('helm', [1, 2, 3, 4], 3, () => { BUDI.helm = true; MUS.sfx.item(); showBanner('⛑️ Helm dipakai', 1.6); });
      wait(1.6, () => {
        C.mc.vis = false; BUDI.motor.rider = true; MUS.sfx.revUp(); MUS.engine(true, 0.2);
        if (onMount) onMount();
        wait(1.3, () => {
          BUDI.motor.sp = 0; BUDI.motor.tx = C.worldW + 200;
          C.camFix = null;
          BUDI.upd = (dt) => { const m = BUDI.motor; m.sp = Math.min(260, m.sp + 220 * dt); C.mc.x = m.x; };
          wait(2.2, () => { MUS.engine(false); done(); });
        });
      });
    });
  } } });
}

function budiRide(R) {
  setScene('jalan', { x: 0, light: R.light });
  C.mc.vis = false;
  BUDI.helm = true;
  MUS.amb('birds', false); MUS.play('ride', 1.2);
  $('#camp-title').textContent = 'Budi · ' + R.title;
  RIDE.start({
    kind: R.kind, tiles: { [R.fromTile || 0]: R.from }, dest: R.dest, hud: R.hud,
    onFail: () => rideFail(() => budiRide(R)),
    onEnd: () => {
      setRideControls(false); $('#camp-obj').textContent = ''; C.barsTo = 1;
      wait(1.6, () => go(R.next));
    },
  });
  $('#camp-obj').textContent = '🎯 ' + R.obj + ' · W / S pindah jalur';
  if (R.intro) {   // pertama kali berkendara: jelaskan kontrol dulu
    RIDE.st.hold = true;
    cards([{ h: 'BERKENDARA', p: 'Motor melaju sendiri. W / ▲ = jalur atas, S / ▼ = jalur bawah. Hindari mobil, bus, angkot, truk, dan motor lain!', ms: 4600, clear: true }], () => { if (RIDE.st) RIDE.st.hold = false; });
  }
  const t0 = R.intro ? 4.6 : 0;
  R.mono.forEach(([t, txt]) => wait(t0 + t, () => {
    if (RIDE.st && RIDE.st.r && RIDE.st.phase !== 'fail') { bubble(txt, above(RIDE.w, RIDE.st.r, 105), 2.8, { think: true }); SND.blip('Budi'); }
  }));
}

/* =====================================================================
   LOKASI BENGKEL DI AREA PASAR (dipakai Bab 1-3)
   ===================================================================== */
// pembeli & pejalan kaki di depan kios pasar (datang dan pergi)
const AMB_PASAR_B = [
  { walk: 'w2Walk', idle: 'w2Idle', x: 150, x0: 40, x1: 420, v: 28, y: 252, s: 0.9 },
  { walk: 'bpkWalk', idle: 'bpkIdle', x: 360, x0: 220, x1: 560, v: 22, y: 254, s: 0.9 },
  { still: true, idle: 'w1Talk', x: 300, y: 250, s: 0.9 },
  { walk: 'p1Walk', idle: 'p1Idle', x: 620, x0: 560, x1: 720, v: 32, y: 253, s: 0.9 },
];

function bengkelLuarBase(light, x) {
  budiScene('bengkelLuar', { x, flip: false, light });
  BUDI.motor = { x: 742, y: 262, s: 1, tx: null, cb: null, sp: 120, moving: false, flip: false, rider: false };
  BUDI.under = () => {   // papan warung nasi di gerobak kuning
    const x = 492 - C.cam;
    c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 34, 133, 68, 16);
    c2.fillStyle = '#fff6d6'; c2.fillRect(x - 32, 135, 64, 12);
    c2.font = 'bold 10px sans-serif'; c2.textAlign = 'center'; c2.fillStyle = '#c8281e'; c2.fillText('NASI RAMES', x, 145); c2.textAlign = 'left';
  };
  MUS.amb('crowd', true, 0.25); MUS.amb('traffic', true, 0.3);
}

function bengkelDalamBase(light) {
  budiScene('bengkel', { x: 900, flip: true, light });
  BUDI.helm = false;
  BUDI.motor = { x: 245, y: 352, s: 1, tx: null, cb: null, sp: 70, moving: false, flip: false, rider: false };
  BUDI.tools = { kunci: true, ban: false, kotak: false };
  BUDI.under = () => {
    // kunci pas di papan perkakas (diambil saat bekerja)
    if (!BUDI.tools.kunci) { c2.fillStyle = '#2e3442'; c2.fillRect(383 - C.cam, 150, 14, 62); }
    // ban bekas yang belum dirapikan (sore)
    if (BUDI.tools.ban) { c2.fillStyle = '#16161c'; c2.beginPath(); c2.ellipse(820 - C.cam, 340, 22, 9, 0, 0, 7); c2.fill(); c2.fillStyle = '#3a3c46'; c2.beginPath(); c2.ellipse(820 - C.cam, 338, 11, 4, 0, 0, 7); c2.fill(); }
    // perkakas berserakan di meja kerja (sore)
    if (BUDI.tools.kotak) { c2.fillStyle = '#c9ced8'; c2.fillRect(430 - C.cam, 254, 16, 3); c2.fillRect(456 - C.cam, 252, 3, 6); c2.fillRect(520 - C.cam, 254, 14, 3); }
  };
  MUS.amb('traffic', true, 0.2); MUS.amb('crowd', true, 0.15);
}

// duduk makan di sofa (Budi menghadap kanan, Ibu menghadap depan), meja tamu di depan
function sitAtTable() {
  C.mc.x = TAMU.budiX; C.mc.flip = false;
  BUDI.sitY = TAMU.seat; BUDI.sitAnim = null; budiPose('sit');
  Object.assign(C.ibu, { vis: true, x: TAMU.ibuX, flip: true, lock: 'turn', frame: 0, sit: { y: TAMU.seat + 46, clip: TAMU.table[1] + 4 } });
}
function standFromTable() {
  budiPose(null); BUDI.eat = false; C.mc.x = TAMU.budiX - 70;
  Object.assign(C.ibu, { lock: null, frame: undefined, sit: null, x: TAMU.ibuX + 100 });
}
