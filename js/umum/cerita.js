/* =====================================================================
   UMUM · MESIN CERITA (dipakai semua bab)
   Lokasi (CS), keadaan cerita (C), transisi, dialog, kartu judul, kontrol jalan,
   loop & gambar adegan, Alek & Ibu Alek, level lari (runLevel).
   
   ALUR CERITA (Alek & Budi bergantian sesuai waktu):
   BAB 1 (pagi)       : Alek bangun -> kompleks -> lari ke kampus -> kuliah pagi       [js/bab1/alek.js]
                        -> Budi bangun -> berangkat ke bengkel -> kerja -> istirahat   [js/bab1/budi.js]
   BAB 2 (sore-malam) : Alek kelas sore -> pulang -> pungut sampah -> kamar malam      [js/bab2/alek.js]
                        -> Budi beres-beres -> pulang -> makan malam -> tidur          [js/bab2/budi.js]
   BAB 3 (keesokan)   : Alek bangun -> disuruh Ibu -> belanja di pasar                 [js/bab3/alek.js]
                        -> Budi sarapan, bengkel, berpapasan dengan Alek, pulang, macet [js/bab3/budi.js]
                        -> pilihan -> tabrakan -> 3 ending                             [js/bab3/kejadian.js]
   ===================================================================== */

/* ---------- Level perjalanan (rintangan) ----------
   Memakai mesin rintangan yang sama dengan Mode 01 (js/game.js). Dibuat lebih ramah dari arcade. */
const CAMP_RUN = [
  { name: 'Menuju Kampus', mono: 'berangkat', g: 310, s: 195, rest: 1.2, cruise: 60, fast: 160, crashV: 110, wait: 0.8,
    mix: { cone: 34, barrier: 14, rambu: 10, parked: 10, rush: 22, brake: 6, crash: 4 } },
  { name: 'Perjalanan Pulang', mono: 'pulang', g: 360, s: 210, rest: 1.05, cruise: 70, fast: 185, crashV: 120, wait: 0.9,
    mix: { cone: 22, barrier: 16, rambu: 12, parked: 10, rush: 20, brake: 12, crash: 8 } },
];

/* ---------- Lokasi: background + titik penting (piksel kanvas, kanvas = 900 x 360) ----------
   Kalau mengganti gambar background, sesuaikan angka di sini. */
/* Pengaturan tambahan per lokasi (boleh dihapus, nilai bawaan: ground = 280, scale = 1):
     ground = posisi kaki karakter (y)     scale = pembesaran karakter (ruangan dalam gambarnya lebih besar)
     dlgTop = kotak dialog di atas (supaya kaki karakter tidak tertutup)
     seat   = posisi x Alek saat duduk     seatTop = tinggi permukaan dudukan (kursi / sofa)
     seatPatch = bagian gambar latar [x0, y0, x1, y1] yang digambar ulang DI DEPAN Alek saat duduk
                 (papan meja / ujung meja tamu), supaya kakinya terlihat masuk ke kolong meja
     deskTop = tinggi permukaan meja (buku catatan diletakkan di sini) */
const CS = {
  kamar:    { bg: 'bgKamar',    name: 'Kamar Alek',          door: 850, desk: 453, ground: 320, scale: 1.65, dlgTop: true },
  kompleks: { bg: 'bgKompleks', name: 'Kompleks Rumah',    home: 543 },
  kampus:   { bg: 'bgKampus',   name: 'Wilayah Kampus',    gate: 1145, ground: 286 },
  // kelas (gambar baru): pintu di kiri, papan tulis di kanan. Alek duduk di bangku paling depan (dekat papan tulis).
  kelas:    { bg: 'bgKelas',    name: 'Ruang Kelas',       door: 62, chair: 770, seat: 806, seatTop: 251, seatPatch: [[795, 220, 851, 232]], deskTop: 224, ground: 314, scale: 1.15, dlgTop: true },   // skala 1.15: Alek setinggi dosen & mahasiswa lain
  // ----- Level 3 -----
  // sofa: Alek duduk di bantalan kiri, menghadap kanan (ke arah Ibu)
  rumah:    { bg: 'bgRumah',    name: 'Ruang Tengah',      door: 176, sofa: 398, seatTop: 257, seatPatch: [[415, 259, 446, 308]], ground: 322, scale: 1.3, dlgTop: true },
  pasar:    { bg: 'bgPasar',    name: 'Pasar Pagi',        ground: 287, scale: 1.05, dlgTop: true },
  rsDepan:  { bg: 'bgRsDepan',  name: 'Rumah Sakit',       ground: 280, dlgTop: true },
  rsDalam:  { bg: 'bgRsDalam',  name: 'Ruang Tunggu IGD',  ground: 330, scale: 1.3, dlgTop: true },
};

const WALK_SPEED = 170;   // kecepatan jalan di scene bebas (piksel/detik)
const RUN_SPEED  = 270;   // kecepatan lari di cutscene (piksel/detik)
const FAST_RUN_SPEED = 340;   // lari cepat menuju kampus (cutscene Level 1 selesai)
const TYPE_SEC   = 0.028; // jeda antar huruf saat dialog diketik (detik); makin kecil makin cepat
const GROUND = 280;       // posisi kaki karakter (sama dengan GROUND_Y di game.js)

/* ---------- Keadaan cerita ---------- */
const cv2 = $('#camp-canvas');
const c2 = cv2.getContext('2d');
const C = {
  active: false, paused: false, mode: 'idle', t: 0, last: 0,
  cfg: CS.kamar, light: 'pagi', lightMix: null, tween: null,
  cam: 0, worldW: 900,
  mc:  { x: 0, flip: false, seated: false, tx: null, cb: null, sp: 150, moving: false, vis: true, run: false },
  ibu: { x: 0, flip: true,  tx: null, cb: null, sp: 120, moving: false, vis: false, anim: 'idle', animT: 0, lock: null },
  keys: { l: false, r: false },
  goal: null, interact: null, timers: [],
  dlg: null, type: null, cardOn: false, cardTimer: 0, cardNext: null,
  banner: '', bannerT: 0,
  fx: [], fxT: 0, bars: 0, barsTo: 0,
  runs: [],
  hk: {}, camFix: null,
};

const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Mulai / transisi ---------- */
function startCampaign() {
  storyReset();
  C.runs = [];
  fadeTo(() => { showScreen('camp'); sceneKamar(); });
}

// Transisi layar hitam; fn() dijalankan saat layar gelap
function fadeTo(fn) {
  const el = $('#fade');
  el.classList.add('on');
  setTimeout(() => {
    fn();
    setTimeout(() => el.classList.remove('on'), 150);
  }, 480);
}

// Pindah ke scene cerita (layar cerita ditampilkan, mesin dijalankan)
function go(fn) {
  fadeTo(() => { showScreen('camp'); startLoop(); fn(); });
}

function startLoop() {
  if (C.active) return;
  C.active = true;
  C.last = performance.now();
  requestAnimationFrame(campLoop);
}

function campStop() {
  C.active = false;
  C.timers = [];
  C.dlg = null;
  C.type = null;
  C.cardOn = false;
  clearTimeout(C.cardTimer);
  $('#camp-dialog').classList.remove('on');
  $('#camp-card').classList.remove('on');
}

function setScene(name, o) {
  const s = CS[name];
  C.cfg = s;
  C.worldW = IMG[s.bg] ? Math.max(900, IMG[s.bg].width * 360 / IMG[s.bg].height) : 900;
  C.light = o.light;
  C.lightMix = null;
  C.tween = null;
  const x0 = o.x === 'end' ? C.worldW - 70 : o.x;   // 'end' = mulai dari ujung kanan
  C.amb = []; C.still = null;
  Object.assign(C.mc, { drink: false, x: x0, flip: !!o.flip, seated: false, tx: null, cb: null, sp: 150, moving: false, vis: true, run: false });
  Object.assign(C.ibu, { vis: false, tx: null, cb: null, moving: false, anim: 'idle', animT: 0, lock: null, sp: 120, sit: null, frame: undefined, skin: null });
  C.goal = null; C.interact = null; C.mode = 'idle'; C.timers = [];
  C.dlg = null; C.type = null; C.cardOn = false; clearTimeout(C.cardTimer);
  C.fx = []; C.bars = 0; C.barsTo = 0;
  C.hk = {}; C.camFix = null;   // kait gambar/pembaruan khusus (dipakai Level 3)
  if (typeof L3 !== 'undefined') L3.ov.bubbles = [];
  $('#camp-dialog').classList.remove('on');
  $('#camp-card').classList.remove('on');
  C.cam = clampN(x0 - (o.flip && o.x === 'end' ? 570 : 330), 0, C.worldW - 900);
  $('#camp-title').textContent = s.name;
  $('#camp-obj').textContent = '';
  setControls(false);
  setAct(null);
}

// Mode jalan bebas: kiri/kanan + tombol interaksi. Lompat tidak aktif di sini.
function startWalk(o) {
  C.mode = 'walk';
  C.goal = o.goal || null;
  C.interact = o.interact || null;
  $('#camp-obj').textContent = '🎯 ' + o.obj;
  setControls(true);
}

function wait(sec, fn) { C.timers.push({ t: sec, fn }); }
function walkTo(a, x, cb) { a.tx = x; a.cb = cb || null; }
function showBanner(text, sec) { C.banner = text; C.bannerT = sec; }

/* ---------- Dialog ---------- */
function say(lines, done) {
  let i = 0;
  const box = $('#camp-dialog');

  const show = () => {
    const l = lines[i];
    $('#dlg-who').textContent = l.w === 'Narasi' ? '' : l.w;
    $('#dlg-who').style.display = l.w === 'Narasi' ? 'none' : 'inline-block';
    $('#dlg-next').textContent = i === lines.length - 1 ? 'SELESAI ▶' : 'LANJUT ▶';
    drawPortrait(l);
    startType(l);
  };

  C.dlg = {
    advance() {
      if (C.type && !C.type.done) { finishType(); return; }   // ketukan pertama: tampilkan semua teks dulu
      i++;
      if (i >= lines.length) {
        C.dlg = null; C.type = null;
        box.classList.remove('on');
        if (done) done();
      } else show();
    },
  };
  box.classList.toggle('top', !!C.mc.seated || !!C.cfg.dlgTop);   // dialog di atas supaya karakter / animasinya terlihat
  box.classList.add('on');
  setControls(false);
  show();
}

/* ---------- Teks diketik huruf per huruf + suara blip ---------- */
function startType(l) {
  C.type = { who: l.w, text: l.t, a: l.a, n: 0, k: 0, acc: 0, next: 0.06, done: false };
  $('#dlg-text').innerHTML = '<span></span><span style="visibility:hidden"></span>';   // bagian belum tampil tetap memakan tempat
  paintType();
}

function paintType() {
  const T = C.type, el = $('#dlg-text');
  if (!T || el.childNodes.length !== 2) return;
  el.firstChild.textContent = T.text.slice(0, T.n);
  el.lastChild.textContent = T.text.slice(T.n);
}

function finishType() {
  C.type.n = C.type.text.length;
  C.type.done = true;
  paintType();
}

function typeStep(dt) {
  const T = C.type;
  if (!T || T.done) return;
  const v = voiceOf(T.who);
  T.acc += dt;
  while (!T.done && T.acc >= T.next) {
    T.acc -= T.next;
    const ch = T.text[T.n++];
    if (/[\p{L}\p{N}]/u.test(ch) && T.k++ % v.every === 0) SND.blip(T.who);
    T.next = TYPE_SEC + (/[,;:]/.test(ch) ? 0.10 : /[.!?]/.test(ch) ? 0.18 : 0);   // jeda kecil di tanda baca
    if (T.n >= T.text.length) T.done = true;
  }
  paintType();
}

function drawPortrait(l) {
  const cv = $('#dlg-pic'), c = cv.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  cv.style.display = l.w === 'Narasi' ? 'none' : 'block';
  if (l.w === 'Alek' && FACES.img) {
    const fw = FACES.img.width / FACES.frames;
    c.drawImage(FACES.img, fw * (l.f || 0), 0, fw, FACES.img.height, 0, 0, 64, 64);
  } else if (l.w === 'Ibu' && C.ibu.skin === 'budi' && drawIbuBudiFace(c, l.f || 0)) {
    /* wajah ibu Budi */
  } else if (l.w === 'Ibu' && IBU_FACES.img) {
    const fw = IBU_FACES.img.width / IBU_FACES.frames;
    c.drawImage(IBU_FACES.img, fw * (l.f || 0), 0, fw, IBU_FACES.img.height, 0, 0, 64, 64);
  } else if (typeof drawPortraitNS === 'function' && drawPortraitNS(c, l.w)) {
    /* dosen & pedagang pasar (sprite baru) */
  } else if (typeof drawPortrait3 === 'function' && drawPortrait3(c, l)) {
    /* potret tokoh Level 3 (pengendara, penjual, warga, petugas) */
  } else {
    c.font = '40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(l.w === 'Dosen' ? '👨‍🏫' : '💬', 32, 36);
  }
}

$('#dlg-next').onclick = () => { if (C.dlg) C.dlg.advance(); };
$('#camp-dialog').addEventListener('pointerdown', (e) => {
  if (e.target.id !== 'dlg-next' && C.dlg) C.dlg.advance();
});

/* ---------- Kartu judul (LEVEL 1 COMPLETED, LEVEL 2, 2 Jam Kemudian...) ---------- */
function cards(list, done) {
  let i = 0;
  const el = $('#camp-card');

  const next = () => {
    clearTimeout(C.cardTimer);
    if (i >= list.length) {
      C.cardOn = false;
      el.classList.remove('on');
      return done && done();
    }
    const c = list[i++];
    C.cardOn = true;
    el.className = 'on' + (c.clear ? ' clear' : '');
    $('#card-h').textContent = c.h;
    $('#card-p').textContent = c.p || '';
    if (c.start) c.start();
    C.cardTimer = setTimeout(next, c.ms || 2400);
  };
  C.cardNext = next;
  next();
}
$('#camp-card').addEventListener('pointerdown', () => { if (C.cardOn && C.cardNext) C.cardNext(); });

// Ubah cahaya pelan-pelan, mis. siang -> sore
function tweenLight(a, b, sec) { C.tween = { a, b, t: 0, dur: sec }; }

/* ---------- Kontrol ---------- */
function setControls(on) {
  $('#camp-controls').style.visibility = on ? 'visible' : 'hidden';
}

function setAct(label) {
  const b = $('#btn-act');
  b.disabled = !label;
  b.textContent = label ? '💬 ' + label + ' (E)' : 'INTERAKSI (E)';
}

// interact boleh 1 objek atau daftar objek (mis. 3 kios di pasar): pilih yang paling dekat & dalam jangkauan
function nearInteract() {
  const list = Array.isArray(C.interact) ? C.interact : (C.interact ? [C.interact] : []);
  let best = null;
  list.forEach((it) => { const d = Math.abs(C.mc.x - it.x); if (d <= it.r && (!best || d < Math.abs(C.mc.x - best.x))) best = it; });
  return best;
}

function interactNow() {
  const it = nearInteract();
  if (C.mode !== 'walk' || !it || C.dlg) return;
  C.interact = null;
  C.mode = 'idle';
  C.mc.moving = false;
  setControls(false);
  setAct(null);
  it.use();
}

function holdBtn(id, key) {
  const b = $(id);
  const set = (v) => (e) => { e.preventDefault(); C.keys[key] = v; };
  b.addEventListener('pointerdown', set(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, set(false)));
}
holdBtn('#btn-left', 'l');
holdBtn('#btn-right', 'r');
$('#btn-act').onclick = interactNow;

addEventListener('keydown', (e) => {
  if (!C.active || C.paused) return;
  if (['ArrowLeft', 'KeyA'].includes(e.code))  { C.keys.l = true; e.preventDefault(); }
  if (['ArrowRight', 'KeyD'].includes(e.code)) { C.keys.r = true; e.preventDefault(); }
  if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
    if (e.repeat) { e.preventDefault(); return; }   // tahan tombol tidak melompati dialog
    if (C.dlg) C.dlg.advance();
    else if (C.cardOn && C.cardNext) C.cardNext();
    else if (e.code !== 'Space') interactNow();
    e.preventDefault();
  }
  if (e.code === 'Escape') campMenu();
});
addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'KeyA'].includes(e.code))  C.keys.l = false;
  if (['ArrowRight', 'KeyD'].includes(e.code)) C.keys.r = false;
});

function campMenu() {
  if (!C.active || C.paused) return;
  C.paused = true;
  if (typeof MUS !== 'undefined') MUS.pause(true);
  campMenuOverlay();
}

function campMenuOverlay() {
  const back = () => { C.paused = false; C.last = performance.now(); if (typeof MUS !== 'undefined') MUS.pause(false); };
  const btns = [['LANJUTKAN', back, 'y', 'play'], ['PENGATURAN', () => openSettings(campMenuOverlay), 'g', 'gear']];
  if (typeof BUDI !== 'undefined' && BUDI.reachedJam) btns.push(['ULANGI DARI PERJALANAN PULANG BUDI', () => { back(); budiCheckpoint(); }, 'y', 'restart']);
  if (typeof L3 !== 'undefined' && L3.on) btns.push(['ULANGI BAB 3 DARI AWAL', () => { back(); startLevel3(); }, 'y', 'restart']);
  btns.push(['ULANGI CERITA DARI AWAL', () => { back(); startCampaign(); }, 'y', 'restart']);
  btns.push(['KEMBALI KE MENU', () => { back(); showScreen('menu'); }, 'r', 'home']);
  openOverlay('GAME PAUSED', '', btns, { kind: 'pause', icon: 'pause', sub: 'Game sedang dijeda · cerita tetap tersimpan selama kamu masih di halaman ini' });
}

/* ---------- Loop ---------- */
function stepActor(a, dt) {
  if (a.tx === null) return;
  const d = a.tx - a.x, step = a.sp * dt;
  a.moving = true;
  if (Math.abs(d) <= step) {
    a.x = a.tx; a.tx = null; a.moving = false;
    const cb = a.cb; a.cb = null;
    if (cb) cb();
  } else {
    a.x += Math.sign(d) * step;
    a.flip = d < 0;
  }
}

function campLoop(now) {
  if (!C.active) return;
  const dt = Math.min(0.05, (now - C.last) / 1000);
  C.last = now;
  try {
    if (!C.paused) campUpdate(dt);
    campDraw();
  } catch (e) { console.error(e); }   // satu kesalahan tidak boleh membekukan permainan
  requestAnimationFrame(campLoop);
}

function campUpdate(dt) {
  C.t += dt;
  if (C.bannerT > 0) C.bannerT -= dt;

  // pewaktu skrip
  const due = [];
  C.timers.forEach((tm) => { tm.t -= dt; if (tm.t <= 0) due.push(tm); });
  if (due.length) { C.timers = C.timers.filter((tm) => !due.includes(tm)); due.forEach((tm) => tm.fn()); }

  // transisi cahaya
  if (C.tween) {
    C.tween.t += dt;
    const k = Math.min(1, C.tween.t / C.tween.dur);
    C.lightMix = mixLight(C.tween.a, C.tween.b, k);
    if (k >= 1) { C.light = C.tween.b; C.lightMix = null; C.tween = null; }
  }

  stepActor(C.mc, dt);
  stepActor(C.ibu, dt);
  if (typeof ambUpdate === 'function') ambUpdate(dt);
  typeStep(dt);
  ibuAuto();

  // efek debu saat berlari + garis hitam sinematik (cutscene)
  C.fx.forEach((f) => { f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt; });
  C.fx = C.fx.filter((f) => f.age < f.life);
  if (C.mc.run && C.mc.moving) {
    C.fxT -= dt;
    if (C.fxT <= 0) {
      C.fxT = 0.07;
      C.fx.push({ x: C.mc.x + (C.mc.flip ? 22 : -22), y: C.cfg.ground || GROUND, vx: C.mc.flip ? 40 : -40, vy: -14, age: 0, life: 0.45, w: 34 });
    }
  }
  C.bars += (C.barsTo - C.bars) * Math.min(1, dt * 4);

  // jalan bebas (hanya kiri / kanan)
  if (C.mode === 'walk' && !C.dlg) {
    const dir = (C.keys.r ? 1 : 0) - (C.keys.l ? 1 : 0);
    C.mc.moving = dir !== 0;
    if (dir) {
      C.mc.flip = dir < 0;
      C.mc.x = clampN(C.mc.x + dir * WALK_SPEED * dt, 30, C.worldW - 30);
    }
    if (C.goal && C.mc.x >= C.goal.x) {
      const done = C.goal.done;
      C.goal = null; C.mode = 'idle'; C.mc.moving = false;
      setControls(false); setAct(null);
      done();
    } else {
      const it = nearInteract();
      setAct(it ? it.label : null);
    }
  }

  if (C.hk.update) C.hk.update(dt);
  if (typeof l3Tick === 'function') l3Tick(dt);
  if (typeof MUS !== 'undefined') MUS.duck(!!C.dlg);
  if (C.hk.noCam) return;

  const lead = C.mode === 'cine' && C.mc.flip ? 570 : 330;   // saat berlari ke kiri, kamera melihat ke depan
  const target = clampN((C.camFix != null ? C.camFix : C.mc.x) - lead, 0, C.worldW - 900);
  C.cam += (target - C.cam) * Math.min(1, dt * (C.camFix != null ? 2.5 : 8));
}

/* ---------- Gambar ---------- */
// o = { s: skala, run: true kalau berlari }
function drawMC(x, y, flip, anim, o) {
  o = o || {};
  const s = o.s || 1;
  const a = ANIM[anim] && ANIM[anim].img ? ANIM[anim] : ANIM.idle;
  if (!a.img) { c2.fillStyle = '#1f6b4a'; c2.fillRect(x - 15 * s, y - 60 * s, 30 * s, 60 * s); return; }
  const fw = a.img.width / a.frames;
  const fps = o.run ? 15 : (a.fps || 6);
  const i = Math.floor(C.t * fps) % a.frames;
  const w = SIZE.player.w * s, h = SIZE.player.h * s;
  c2.save();
  c2.translate(x, y - (o.run ? Math.abs(Math.sin(C.t * fps * Math.PI / 2)) * 5 * s : 0));   // naik-turun saat berlari
  if (o.run) c2.rotate((flip ? -1 : 1) * 0.1);                                               // badan condong ke depan
  if (flip) c2.scale(-1, 1);
  c2.drawImage(a.img, fw * i, 0, fw, a.img.height, -w / 2, -h, w, h);
  c2.restore();
}

/* Pose duduk (lihat SIT di js/assets.js). x = tengah badan, y = permukaan duduk (baris row sprite). */
function drawSit(key, x, y, s, flip, o) {
  const a = SIT[key];
  if (!a || !a.img) return;
  o = o || {};
  const kx = SIZE.player.w * s / 141, ky = SIZE.player.h * s / 146;
  const fw = a.img.width / a.frames, fh = a.img.height;
  const i = o.frame !== undefined ? o.frame : Math.floor(C.t * (a.fps || 1) + (o.ph || 0)) % a.frames;
  c2.save();
  c2.translate(x, y);
  if (flip) c2.scale(-1, 1);
  c2.drawImage(a.img, fw * i, 0, fw, fh, -fw / 2 * kx, -a.row * ky, fw * kx, fh * ky);
  c2.restore();
}

/* Gambar ulang sepotong latar [x0, y0, x1, y1] (koordinat dunia) di atas karakter, mis. papan meja */
function bgPatch(r) {
  const img = IMG[C.cfg.bg];
  if (!img) return;
  const k = img.height / 360, [x0, y0, x1, y1] = r;
  c2.drawImage(img, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0 - C.cam, y0, x1 - x0, y1 - y0);
}

/* Pilih animasi Ibu otomatis: jalan saat bergerak, berbicara saat dia mengetik dialog,
   lalu kembali diam / pose di baris dialog (a). C.ibu.lock = animasi yang dikunci oleh adegan. */
function setIbuAnim(name) {
  if (C.ibu.anim !== name) { C.ibu.anim = name; C.ibu.animT = C.t; }
}

function ibuAuto() {
  const a = C.ibu;
  if (!a.vis) return;
  if (a.lock) return setIbuAnim(a.lock);
  if (a.moving) return setIbuAnim('walk');
  const T = C.type;
  if (C.dlg && T && T.who === 'Ibu') return setIbuAnim(T.done ? (T.a || 'idle') : 'talk');
  setIbuAnim('idle');
}

function drawIbu() {
  const a = C.ibu;
  const set = a.skin === 'budi' ? IBU_B_ANIM : IBU_ANIM;   // adegan Budi: ibu Budi
  const an = set[a.anim] && set[a.anim].img ? set[a.anim] : set.idle;
  if (!a.vis || !an.img) return;
  const s = C.cfg.scale || 1;
  const fw = an.img.width / an.frames;
  const n = Math.floor((C.t - a.animT) * an.fps);
  const i = a.frame !== undefined ? a.frame : an.once ? Math.min(an.frames - 1, n) : n % an.frames;
  const h = IBU_H * s, w = h * fw / an.img.height;
  c2.save();
  // a.sit = { y, clip }: duduk di balik meja (badan bawah tidak digambar)
  if (a.sit) { c2.beginPath(); c2.rect(0, 0, 900, a.sit.clip); c2.clip(); }
  c2.translate(a.x - C.cam, a.sit ? a.sit.y : (C.cfg.ground || GROUND));
  if (a.flip) c2.scale(-1, 1);
  c2.drawImage(an.img, fw * i, 0, fw, an.img.height, -w / 2, -h, w, h);
  c2.restore();
}

function drawArrow(x, label) {
  const y = 150 + Math.sin(C.t * 5) * 5;
  c2.font = 'bold 14px sans-serif';
  const w = c2.measureText(label).width + 22;
  c2.fillStyle = '#ffd75e'; c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 3;
  const lx = clampN(x, w / 2 + 6, 894 - w / 2);   // kotak label tidak keluar layar
  c2.beginPath(); c2.rect(lx - w / 2, y - 46, w, 26); c2.fill(); c2.stroke();
  c2.fillStyle = '#1f2a1f'; c2.textAlign = 'center'; c2.fillText(label, lx, y - 28);
  c2.beginPath(); c2.moveTo(x - 9, y - 18); c2.lineTo(x + 9, y - 18); c2.lineTo(x, y - 4); c2.closePath();
  c2.fillStyle = '#ffd75e'; c2.fill(); c2.stroke();
  c2.textAlign = 'left';
}

function drawBanner() {
  if (C.bannerT <= 0) return;
  c2.font = 'bold 16px sans-serif';
  const w = c2.measureText(C.banner).width + 36, x = (900 - w) / 2;
  c2.globalAlpha = Math.min(1, C.bannerT * 2);
  c2.fillStyle = 'rgba(31,42,31,.85)'; c2.fillRect(x, 14, w, 34);
  c2.fillStyle = '#fff'; c2.fillText(C.banner, x + 18, 37);
  c2.globalAlpha = 1;
}

function campDraw() {
  c2.clearRect(0, 0, 900, 360);
  if (C.hk.draw) { C.hk.draw(); campDrawTop(); return; }   // adegan dengan gambar sendiri (mis. jalan raya Level 3)
  const img = IMG[C.cfg.bg];
  if (img) c2.drawImage(img, -C.cam, 0, img.width * 360 / img.height, 360);
  else { c2.fillStyle = '#d9c8a0'; c2.fillRect(0, 0, 900, 360); }
  if (C.hk.under) C.hk.under();
  if (typeof ambDraw === 'function') ambDraw();

  // penanda tujuan & interaksi
  if (C.mode === 'walk') {
    if (C.goal) drawArrow(C.goal.x - C.cam - (C.goal.off || 0), C.goal.label);
    const list = Array.isArray(C.interact) ? C.interact : (C.interact ? [C.interact] : []);
    list.forEach((it) => { if (it.x - C.cam > -40 && it.x - C.cam < 940) drawArrow(it.x - C.cam, it.label); });
  }

  drawIbu();

  // debu di kaki saat berlari
  C.fx.forEach((f) => {
    if (!IMG.fxDust) return;
    const w = f.w * (1 + f.age * 1.6), h = w * IMG.fxDust.height / IMG.fxDust.width;
    c2.globalAlpha = Math.max(0, 1 - f.age / f.life) * 0.85;
    c2.drawImage(IMG.fxDust, f.x - C.cam - w / 2, f.y - h * 0.8, w, h);
  });
  c2.globalAlpha = 1;

  if (C.hk.mc && C.hk.mc()) { /* Alek digambar oleh adegan */ } else if (C.mc.vis) {
    const x = C.mc.x - C.cam;
    const gy = C.cfg.ground || GROUND, s = C.cfg.scale || 1;
    if (C.mc.seated && C.cfg === CS.kelas && typeof kelasSeatDraw === 'function' && NS.kelas.belajar.img) {
      kelasSeatDraw();   // Alek duduk di kursi belajar (sprite baru, kursi & meja ikut)
    } else if (C.mc.seated) {
      // duduk di kursi / sofa: paha di dudukan, kaki menapak; meja di depannya digambar ulang di atas kaki
      drawSit('mc', x, C.cfg.seatTop, s, C.mc.flip);
      (C.cfg.seatPatch || []).forEach((r) => bgPatch(r));
      if (C.cfg.deskTop) {   // buku catatan + pena di atas meja
        const bw = 34 * s, nx = C.mc.flip ? x + 3 * s - bw : x - 3 * s;
        const px = nx + bw / 2 + Math.sin(C.t * 3) * 6 * s;
        c2.fillStyle = '#ffffff'; c2.fillRect(nx, C.cfg.deskTop - 3, bw, 4);
        c2.fillStyle = '#1f4f9f'; c2.fillRect(px, C.cfg.deskTop - 8, 2, 7);
      }
    } else if (C.mc.run && C.mc.moving) {
      drawMC(x, gy, C.mc.flip, 'walk', { s, run: true });
    } else if (typeof alekDrinkDraw === 'function' && (alekDrinkDraw() || alekTrashDraw())) {
      /* Alek memegang es teh / kantong sampah (sprite baru) */
    } else {
      drawMC(x, gy, C.mc.flip, C.mc.moving ? 'walk' : 'idle', { s });
    }
  }
  if (C.hk.over) C.hk.over();

  applyLight(c2, C.lightMix || C.light);
  campDrawTop();
}

// Lapisan atas: kait 'post' (setelah cahaya), garis sinematik, banner, efek Level 3
function campDrawTop() {
  if (C.hk.draw) applyLight(c2, C.lightMix || C.light);
  if (typeof stillDraw === 'function') stillDraw();   // gambar penuh (tidur / tandu)
  if (C.hk.post) C.hk.post();
  if (C.bars > 0.01) {   // garis hitam atas-bawah saat cutscene
    c2.fillStyle = '#000';
    c2.fillRect(0, 0, 900, 34 * C.bars);
    c2.fillRect(0, 360 - 34 * C.bars, 900, 34 * C.bars);
  }
  drawBanner();
  if (typeof l3Overlay === 'function') l3Overlay();
}

/* 3. BAB 1: PERJALANAN MENUJU KAMPUS (ada rintangan) */
function runLevel(i) {
  C.active = false;                       // hentikan mesin cerita selama level jalan
  startLevel(0, {
    level: CAMP_RUN[i],
    label: 'Bab ' + (i + 1),
    title: i === 0 ? 'BAB 1 · MENUJU KAMPUS' : 'BAB 2 · PERJALANAN PULANG',
    text: i === 0
      ? 'Alek berjalan ke kampus. Beberapa pemotor naik ke trotoar, ada juga kerucut, barikade, dan rambu. Lompati rintangan dan jaga rasa aman!'
      : 'Hari sudah menjelang malam. Pengendara makin terburu-buru, jadi tetap waspada sampai ke rumah!',
    light: i === 0 ? 'pagi' : 'senja',
    onDone: (res) => {
      C.runs[i] = res;
      go(i === 0 ? sceneKampusPagi : sceneKompleksSenja);
    },
  });
}

/* Cutscene: Alek berlari otomatis ke titik x (dengan debu & garis sinematik), lalu done() */
function runTo(x, speed, done) {
  C.mode = 'cine';
  C.mc.run = true; C.mc.sp = speed;
  walkTo(C.mc, x, () => {
    C.mc.run = false; C.mc.sp = 150;
    wait(0.5, done);
  });
}

/* (Tidak dipakai lagi) lanjut ke Bab 3 (js/bab3/). Layar GAME COMPLETED lama tetap ada di gameSelesaiLama(). */
function gameSelesai() {
  cards([{ h: 'BAB 2 SELESAI', p: 'Alek sampai di rumah dengan selamat', ms: 3000 }], () => startLevel3(true));
}

function gameSelesaiLama() {
  const r = C.runs.filter(Boolean);
  const sum = (k) => r.reduce((a, x) => a + x[k], 0);
  const safe = r.length ? Math.round(sum('safe') / r.length) : 100;
  cards([
    { h: 'BAB 2 SELESAI', p: 'Alek sampai di rumah dengan selamat', ms: 3000 },
    { h: 'GAME COMPLETED', p: 'Jaga trotoar, jaga kota kita!', ms: 2600 },
  ], () => {
    openOverlay('🏆 GAME COMPLETED 🏆',
      '<div class="stats">' +
        '<div>Rasa aman<b>' + safe + '%</b></div>' +
        '<div>Tertabrak<b>' + sum('hits') + 'x</b></div>' +
        '<div>Hampir tersenggol<b>' + sum('near') + 'x</b></div>' +
      '</div>' +
      '<p class="note"><b>Catatan Pejalan Kaki</b><br>Trotoar adalah hak pejalan kaki. Saat kendaraan naik ke trotoar, ' +
      'yang paling dirugikan adalah orang yang berjalan kaki.</p>',
      [['↻ MAIN LAGI DARI AWAL', startCampaign, 'y'], ['🏠 KEMBALI KE MENU', () => showScreen('menu'), 'r']]);
  });
}
