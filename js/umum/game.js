/* ===== MODE 01: PETUALANGAN TROTOAR ===== */

/* ---------- Data level (ubah di sini) ----------
   g      = jarak tujuan (meter)               s      = kecepatan trotoar (piksel/detik)
   rest   = jeda aman antar rintangan (detik): makin kecil makin padat
   cruise = kecepatan motor "jalan" (di atas kecepatan trotoar)
   fast   = kecepatan motor setelah akselerasi
   crashV = kecepatan motor yang akan menabrak        wait = lama motor diam setelah berhenti (detik)
   mix    = peluang tiap pola rintangan (angka relatif, bukan persen)
   Pola:  cone, barrier, rambu,
          parked (motor ngetem, mesin menyala), rush (motor nyelonong lalu ngebut),
          brake (motor berhenti lalu tancap gas), crash (motor menabrak barikade/kerucut, pengendara jatuh) */
const LEVELS = [
  { name: 'Jalan Sudirman', g: 300, s: 205, rest: 1.0, cruise: 70, fast: 190, crashV: 120, wait: 0.8,
    mix: { cone: 40, parked: 10, rush: 30 },
    t: 'Pagi hari, Sari berangkat ke sekolah menyusuri Jalan Sudirman. Trotoarnya lebar, tapi beberapa motor mulai nyelonong.' },
  { name: 'Pasar Pagi', g: 480, s: 240, rest: 0.75, cruise: 95, fast: 245, crashV: 135, wait: 0.9,
    mix: { cone: 14, barrier: 16, parked: 10, rush: 20, brake: 18, crash: 16 },
    t: 'Pasar mulai ramai. Pedagang berjejer, barikade ditaruh sembarangan, dan pengendara yang terburu-buru mencari jalan pintas.' },
  { name: 'Simpang Padat', g: 700, s: 265, rest: 0.74, cruise: 110, fast: 290, crashV: 145, wait: 1.0,
    mix: { cone: 8, barrier: 10, rambu: 10, rush: 18, brake: 18, crash: 16, parked: 10 },
    t: 'Jam sibuk! Macet panjang membuat banyak motor naik ke trotoar. Bertahanlah sampai halte.' },
];

/* ---------- Pengaturan ---------- */
const GROUND_Y   = 280;   // posisi kaki karakter (tanah trotoar), samakan dengan trotoar di background
const PLAYER_X   = 110;
const JUMP_POWER = 760;   // makin besar = lompat makin tinggi dan lama di udara
const GRAVITY    = 1700;
const MAX_HP     = 3;
const SLIDE_TIME = 0.8;   // lama menunduk (detik)
const HIT_TIME   = 1.2;   // lama animasi terkena rintangan + kebal sementara (detik)
const HEAL_DIST  = 100;   // jarak bersih tanpa tertabrak (meter) untuk memulihkan 1 rasa aman
const LAND_LOCK  = 0.07;  // jeda singkat setelah mendarat (mencegah lompat beruntun tanpa henti)
const JUMP_BUFFER = 0.12; // ketukan lompat sedikit sebelum mendarat tetap dihitung
const SPAWN_X    = 960;   // posisi munculnya rintangan (di luar layar kanan)

const canvas = $('#canvas');
const ctx = canvas.getContext('2d');

let state;                // data level yang sedang dimainkan
let gameRunning = false;
let lastTime = 0;
let levelIndex = 0;
let cur = null;           // pengaturan level yang sedang dimainkan
let runOpts = null;       // diisi kalau level ini bagian dari cerita utama (js/umum/cerita.js)

/* ---------- Mulai / kontrol ---------- */
// startLevel(index)        -> mode arcade (LEVELS)
// startLevel(0, opts)      -> level perjalanan di cerita utama: opts = { level, label, title, text, light, onDone }
function startLevel(index, opts) {
  levelIndex = index;
  runOpts = opts || null;
  showScreen('game');
  const level = opts ? opts.level : LEVELS[index];
  cur = level;

  state = {
    hp: MAX_HP, hits: 0, nearMiss: 0,
    dist: 0, x: 0, time: 0, clean: 0,
    playerY: 0, velY: 0,
    obstacles: [], fx: [],
    speed: level.s, baseSpeed: level.s,
    invincible: 0, warning: 0, warnText: '', slide: 0,
    pending: null, lastClear: 0, groups: 0, lastKind: '',
    msg: '', msgT: 0, jumpBuf: 0, landLock: 0,
    label: opts ? opts.label : 'Level ' + (index + 1),
    light: opts ? opts.light : null,
    peds: [], pedT: 1.2,
  };
  monoInit();

  updateHud();
  draw();
  startIdle();
  openOverlay(
    opts ? opts.title : 'LEVEL ' + (index + 1) + ' · ' + level.name.toUpperCase(),
    '<p>' + (opts ? opts.text : level.t) + '</p><p><b>Tujuan: ' + level.g + ' m</b></p>',
    [['▶ MULAI JALAN', resumeGame]]
  );
}

// Saat pop-up tampil, gambar tetap diperbarui supaya animasi jalan terlihat
let idleOn = false;
function startIdle() {
  if (idleOn) return;
  idleOn = true;
  (function frame() {
    if (gameRunning || !$('#game').classList.contains('on')) { idleOn = false; return; }
    draw();
    requestAnimationFrame(frame);
  })();
}

function resumeGame() {
  gameRunning = true;
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function doJump() {
  state.velY = JUMP_POWER;
  state.slide = 0;
  state.jumpBuf = 0;
}

function jump() {
  if (!gameRunning) return;
  if (state.playerY <= 0 && state.landLock <= 0) doJump();
  else state.jumpBuf = JUMP_BUFFER;   // diingat sebentar, dipakai begitu mendarat
}

// Menunduk/slide di tanah. Kalau sedang di udara = jatuh cepat lalu langsung slide.
function slideDown() {
  if (!gameRunning) return;
  if (state.playerY > 0) state.velY = -900;
  state.slide = SLIDE_TIME;
}

function pauseGame() {
  if (!gameRunning) return;
  gameRunning = false;
  startIdle();
  pauseMenu();
}

function pauseMenu() {
  openOverlay('GAME PAUSED', '', [
    ['LANJUTKAN',      resumeGame, 'y', 'play'],
    ['PENGATURAN',     () => openSettings(pauseMenu), 'g', 'gear'],
    [runOpts ? 'ULANGI BAB INI' : 'ULANGI LEVEL', () => startLevel(levelIndex, runOpts), 'y', 'restart'],
    ['KEMBALI KE MENU', () => showScreen('menu'), 'r', 'home'],
  ], { kind: 'pause', icon: 'pause', sub: 'Game sedang dijeda' });
}

addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); jump(); }
  if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); slideDown(); }
  if (e.code === 'Escape') pauseGame();
});
// Layar sentuh: ketuk = lompat, geser ke bawah = menunduk
let touchStartY = 0;
canvas.addEventListener('pointerdown', (e) => { touchStartY = e.clientY; });
canvas.addEventListener('pointerup', (e) => {
  if (e.clientY - touchStartY > 35) slideDown(); else jump();
});

/* ---------- HUD ---------- */
function updateHud() {
  const hp = Math.max(0, state.hp);
  $('#hud-level').textContent = state.label;
  $('#hud-goal').textContent  = cur.g;
  $('#hud-dist').textContent  = Math.floor(state.dist);
  $('#hud-hp').textContent    = '❤️'.repeat(hp) + '🖤'.repeat(MAX_HP - hp);
  $('#hud-bar').style.width   = Math.min(100, state.dist / cur.g * 100) + '%';
  updateFace();
}

// Wajah di HUD: biasa, senang (level selesai), kaget (terkena rintangan)
function updateFace(forced) {
  if (!FACES.img) return;
  const el = $('#hud-face');
  el.style.display = 'block';
  const index = forced !== undefined ? forced : (state.invincible > 0 ? 2 : 0);
  const fw = FACES.img.width / FACES.frames;
  const c = el.getContext('2d');
  c.clearRect(0, 0, 36, 36);
  c.drawImage(FACES.img, fw * index, 0, fw, FACES.img.height, 0, 0, 36, 36);
}

/* ---------- Efek kecil (asap, debu, ledakan) ---------- */
function rand(a, b) { return a + Math.random() * (b - a); }
function lerp(a, b, k) { return a + (b - a) * Math.min(1, Math.max(0, k)); }

function addFx(key, x, y, opt) {
  state.fx.push(Object.assign({ key, x, y, vx: -state.speed, vy: 0, age: 0, life: 0.5, w: 30, grow: 0 }, opt));
}

function updateFx(dt) {
  state.fx.forEach((f) => { f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt; });
  state.fx = state.fx.filter((f) => f.age < f.life);
}

function drawFx() {
  state.fx.forEach((f) => {
    const img = IMG[f.key];
    if (!img) return;
    const w = f.w + f.grow * f.age;
    const h = w * img.height / img.width;
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life) * 0.9;
    ctx.drawImage(img, f.x - w / 2, f.y - h / 2, w, h);
  });
  ctx.globalAlpha = 1;
}

/* ---------- PEMOTOR: mesin status ----------
   idle        diam, mesin menyala (ngetem)
   jalan       jalan pelan menyusuri trotoar
   akselerasi  tancap gas sampai kecepatan penuh
   berhenti    ngerem sampai berhenti  ->  idle sebentar  ->  kembali jalan  ->  akselerasi
   crash       menabrak penghalang, lalu jatuh      ->  fallen (pengendara tergeletak)
   gv = kecepatan motor terhadap TANAH. Di layar motor bergerak (kecepatan trotoar + gv) ke kiri. */
function setSt(o, st) { o.st = st; o.t = 0; o.gv0 = o.gv; }

function motorFrame(o, anim) {
  const a = MOTOR_ANIM[anim];
  return Math.floor((o.t + o.ph) * a.fps) % a.frames;
}

function stepMotor(o, dt, speed, emit) {
  o.t += dt;
  o.fxT -= dt;

  // menabrak penghalang di depannya?
  if (o.tgt && o.st !== 'crash' && o.st !== 'fallen' && o.x <= o.tgt.x + o.tgt.w - 6) {
    setSt(o, 'crash');
    if (emit) {
      addFx('fxBurst', o.x + 6, GROUND_Y - 34, { life: 0.4, w: 40, grow: 34 });
      addFx('fxPuff1', o.x + 20, GROUND_Y - 18, { life: 0.7, w: 26, grow: 22, vy: -24 });
    }
  }

  switch (o.st) {
    case 'idle':
      o.gv = 0; o.anim = 'idle'; o.frame = motorFrame(o, 'idle');
      if (o.wait && o.t >= o.wait) { o.wait = 0; setSt(o, 'kembali'); }
      break;

    case 'jalan':
      o.anim = 'jalan'; o.frame = motorFrame(o, 'jalan');
      if (o.trig && o.x <= o.trig) setSt(o, o.next);
      break;

    case 'akselerasi': {
      const k = o.t / 0.55;
      o.gv = lerp(o.gv0, o.fast, k);
      o.anim = 'akselerasi';
      o.frame = k < 1 ? Math.min(4, Math.floor(k * 5)) : 3 + (Math.floor(o.t * 9) % 2);   // setelah penuh: ulang frame 4-5
      if (emit && o.fxT <= 0) {
        o.fxT = 0.11;
        addFx('fxPuff' + (1 + Math.floor(Math.random() * 3)), o.x + o.w + 6, GROUND_Y - 16, { vy: -30, life: 0.55, w: 28, grow: 16 });
      }
      break;
    }

    case 'berhenti': {
      const k = o.t / 0.5;
      o.gv = lerp(o.gv0, 0, k);
      o.anim = 'berhenti'; o.frame = Math.min(2, Math.floor(k * 3));
      if (emit && o.fxT <= 0) { o.fxT = 0.12; addFx('fxDust', o.x + o.w / 2 + 12, GROUND_Y - 6, { life: 0.4, w: 54 }); }
      if (k >= 1) { o.wait = o.waitTime; setSt(o, 'idle'); }
      break;
    }

    case 'kembali': {
      const k = o.t / 0.45;
      o.gv = lerp(0, o.cruise, k);
      o.anim = 'kembali'; o.frame = Math.min(2, Math.floor(k * 3));
      if (emit && o.fxT <= 0) { o.fxT = 0.14; addFx('fxPuff2', o.x + o.w + 6, GROUND_Y - 14, { vy: -22, life: 0.5, w: 22, grow: 12 }); }
      if (k >= 1) { o.gv = o.cruise; setSt(o, 'akselerasi'); }
      break;
    }

    case 'crash': {
      // berhenti cepat di depan penghalang, supaya "gundukan" motor + penghalang tidak terlalu lebar
      o.anim = 'jatuh';
      o.frame = o.t < 0.12 ? 0 : (o.t < 0.28 ? 1 : 2);
      o.gv = lerp(o.gv0, 0, o.t / 0.35);
      if (o.t >= 0.75) {
        setSt(o, 'fallen');
        o.gv = 0; o.w = HITBOX.fallen.w; o.h = HITBOX.fallen.h;   // pengendara tergeletak: rendah, mudah dilompati
      }
      break;
    }

    case 'fallen':
      o.gv = 0; o.anim = 'jatuh'; o.frame = 3;
      break;
  }

  o.x -= (speed + o.gv) * dt;
}

function stepObstacle(o, dt, speed, emit) {
  if (o.type === 'motor') stepMotor(o, dt, speed, emit);
  else o.x -= speed * dt;
}

/* ---------- Pola rintangan ---------- */
function pickSkin() {
  let r = Math.random() * MOTOR_SKINS.reduce((a, k) => a + MOTOR_SKIN_WEIGHT[k], 0);
  for (const k of MOTOR_SKINS) { r -= MOTOR_SKIN_WEIGHT[k]; if (r <= 0) return k; }
  return MOTOR_SKINS[0];
}

function item(type, dx) {
  return { type, x: SPAWN_X + dx, w: HITBOX[type].w, h: HITBOX[type].h };
}

function motor(dx, L, opt) {
  return Object.assign({
    type: 'motor', x: SPAWN_X + dx, w: HITBOX.motor.w, h: HITBOX.motor.h,
    skin: pickSkin(), st: 'jalan', t: 0, gv: L.cruise, gv0: L.cruise, anim: 'jalan', frame: 0,
    ph: Math.random(), fxT: 0, cruise: L.cruise, fast: L.fast, waitTime: L.wait, wait: 0,
  }, opt);
}

// Tiap pola menghasilkan satu kelompok rintangan: { objs, warn }
function makeGroup(kind, L) {
  const g = buildGroup(kind, L);
  g.objs.forEach((o) => { o.kind = kind; });
  return g;
}

function buildGroup(kind, L) {
  switch (kind) {
    case 'cone':    return { objs: [item('cone', 0)] };
    case 'barrier': return { objs: [item('barrier', 0)] };
    case 'rambu':   return { objs: [item('rambu', 0)] };
    case 'parked':
      return { objs: [motor(0, L, { st: 'idle', gv: 0, gv0: 0, anim: 'idle' })] };
    case 'rush':
      return { objs: [motor(0, L, { trig: rand(520, 700), next: 'akselerasi' })], warn: '⚠ AWAS MOTOR DI DEPAN!' };
    case 'brake':
      return { objs: [motor(0, L, { trig: rand(540, 660), next: 'berhenti' })], warn: '⚠ MOTOR BERHENTI, LALU NGEBUT!' };
    case 'crash': {
      const barrier = Math.random() < 0.65;
      const obs = item(barrier ? 'barrier' : 'cone', 0);
      const m = motor(250 + rand(0, 50), L, { gv: L.crashV, gv0: L.crashV, tgtI: 0 });
      return { objs: [obs, m], warn: '⚠ MOTOR OLENG KE ' + (barrier ? 'BARIKADE!' : 'KERUCUT!') };
    }
  }
}

function linkGroup(g) {
  g.objs.forEach((o) => { if (o.tgtI !== undefined) o.tgt = g.objs[o.tgtI]; });
  return g;
}

// Simulasi cepat: kapan kelompok ini mulai menyentuh pemain (A) dan kapan sudah lewat sepenuhnya (C)
function simulate(g, speed) {
  const copy = linkGroup({ objs: g.objs.map((o) => Object.assign({}, o)) });
  const contact = PLAYER_X + HITBOX.player.w;
  let t = 0, A = null;
  while (t < 15) {
    copy.objs.forEach((o) => stepObstacle(o, 1 / 30, speed, false));
    t += 1 / 30;
    if (A === null && copy.objs.some((o) => o.x < contact)) A = t;
    if (copy.objs.every((o) => o.x + o.w < PLAYER_X)) break;
  }
  return { A: A === null ? t : A, C: t };
}

function pickKind(L) {
  const list = Object.entries(L.mix).map(([k, w]) => [k, k === state.lastKind ? w * 0.3 : w]);
  let r = Math.random() * list.reduce((a, e) => a + e[1], 0);
  for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
  return list[0][0];
}

/* Penjadwal: rintangan berikutnya dijadwalkan supaya baru mulai menyentuh pemain
   setelah kelompok sebelumnya lewat + jeda "rest". Jadi tidak pernah ada kombinasi yang mustahil. */
function updateSpawner() {
  const L = cur;
  if (!state.pending) {
    const kind = state.groups === 0 ? 'cone' : pickKind(L);   // rintangan pertama selalu ringan
    const g = linkGroup(makeGroup(kind, L));
    const sim = simulate(g, state.speed);
    const rest = L.rest * (0.9 + Math.random() * 0.45);
    const at = Math.max(state.time + 0.02, state.lastClear + rest - sim.A);
    state.pending = { g, at };
    state.lastClear = at + sim.C;
    state.lastKind = kind;
    state.groups++;
  }
  if (state.time >= state.pending.at) {
    const g = state.pending.g;
    g.objs.forEach((o) => state.obstacles.push(o));
    if (g.warn) { state.warning = 1.2; state.warnText = g.warn; }
    state.pending = null;
  }
}

/* ---------- Loop utama ---------- */
function gameLoop(now) {
  if (!gameRunning) return;
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;

  // FASE LARI: tujuan tercapai di cerita utama -> Alek tidak berhenti, malah berlari kencang
  if (state.finish != null) {
    state.finish += dt;
    state.speed = lerp(state.baseSpeed, state.baseSpeed * 2.1, state.finish / 0.6);
    state.msgT = Math.max(state.msgT, 0.5);
    if (Math.random() < dt * 14) addFx('fxDust', PLAYER_X + 4, GROUND_Y - 6, { life: 0.4, w: 40 });
    if (state.finish > 1.9) {
      gameRunning = false;
      const done = runOpts.onDone;
      return done(state.result);
    }
  }

  // gerak dunia
  state.time += dt;
  state.x    += state.speed * dt;
  const step  = state.speed * dt * 0.05;
  state.dist += step;
  state.clean += step;

  // pulih: jarak bersih tanpa tertabrak mengembalikan 1 rasa aman
  if (state.clean >= HEAL_DIST && state.hp < MAX_HP) {
    state.hp++; state.clean = 0;
    state.msg = '❤️ Rasa aman pulih +1'; state.msgT = 1.6;
  } else if (state.hp >= MAX_HP) {
    state.clean = Math.min(state.clean, HEAL_DIST);
  }

  if (state.finish == null) updateSpawner();

  // fisika lompat
  const wasAir = state.playerY > 0;
  state.velY    -= GRAVITY * dt;
  state.playerY += state.velY * dt;
  if (state.playerY < 0) { state.playerY = 0; state.velY = 0; }
  if (wasAir && state.playerY <= 0) state.landLock = LAND_LOCK;
  state.landLock = Math.max(0, state.landLock - dt);
  state.jumpBuf  = Math.max(0, state.jumpBuf - dt);
  if (state.jumpBuf > 0 && state.playerY <= 0 && state.landLock <= 0) doJump();

  state.invincible -= dt;
  state.slide = Math.max(0, state.slide - dt);
  state.warning -= dt;
  state.msgT    -= dt;

  // tabrakan
  const playerH = state.slide > 0 && state.playerY <= 0 ? HITBOX.player.slideH : HITBOX.player.h;
  const pBottom = GROUND_Y - state.playerY;
  const pTop    = pBottom - playerH;

  for (const o of state.obstacles) {
    stepObstacle(o, dt, state.speed, true);
    if (state.finish != null) continue;
    const overlapX = o.x < PLAYER_X + HITBOX.player.w && o.x + o.w > PLAYER_X;
    if (!overlapX || o.hit) continue;

    // rintangan di tanah (motor, kerucut, barikade, rambu)
    const oTop    = o.over ? 0 : GROUND_Y - o.h;
    const oBottom = o.over ? GROUND_Y - o.clear : GROUND_Y;
    const overlapY = pTop < oBottom - 4 && pBottom > oTop + 4;

    if (overlapY) {
      if (state.invincible <= 0) {
        o.hit = true;
        state.hp--;
        state.hits++;
        state.clean = 0;
        state.invincible = HIT_TIME;
        state.slide = 0;
      }
    } else if (!o.counted) {
      const gap = o.over ? pTop - oBottom : oTop - pBottom;
      if (gap >= 0 && gap < 26) { o.counted = true; state.nearMiss++; }   // lolos tipis
    }
  }
  state.obstacles = state.obstacles.filter((o) => o.x > -140);
  updateFx(dt);
  if (cur.mono) { pedsUpdate(dt); monoTick(dt); }

  updateHud();
  draw();

  if (state.hp <= 0) return gameOver();
  if (state.dist >= cur.g && state.finish == null) {
    if (runOpts && runOpts.onDone) {          // cerita utama: lanjut lari dulu
      state.finish = 0;
      state.result = { hits: state.hits, near: state.nearMiss, safe: Math.max(0, 100 - state.hits * 20) };
      state.msg = '✅ Tujuan tercapai!'; state.msgT = 2;
      state.obstacles = state.obstacles.filter((o) => o.x < PLAYER_X);
    } else return levelComplete();
  }
  requestAnimationFrame(gameLoop);
}

function gameOver() {
  gameRunning = false;
  updateFace(2);
  startIdle();
  openOverlay('COBA LAGI!',
    '<p>Terlalu banyak senggolan. Rasa amanmu habis. Jalan di kota memang butuh kewaspadaan bersama.</p>',
    [[runOpts ? '↻ ULANGI BAB INI' : '↻ ULANGI LEVEL', () => startLevel(levelIndex, runOpts), 'y'],
     ['🏠 KEMBALI KE MENU', () => showScreen('menu'),     'r']]);
}

function levelComplete() {
  gameRunning = false;
  updateFace(1);
  startIdle();
  const safe = Math.max(0, 100 - state.hits * 20);

  // Bagian dari cerita utama: serahkan ke js/umum/cerita.js, tidak ada pop-up hasil
  if (runOpts && runOpts.onDone) {
    const done = runOpts.onDone;
    const result = { hits: state.hits, near: state.nearMiss, safe };
    state.msg = '✅ Tujuan tercapai!'; state.msgT = 1.3;
    setTimeout(() => done(result), 1200);
    return;
  }

  const hasNext = levelIndex < LEVELS.length - 1;

  // Skor: dasar 1000, dikurangi tiap tersenggol, bonus kecil untuk tiap nyaris tersenggol
  const score = Math.max(0, 1000 - state.hits * 150) + state.nearMiss * 25;
  const secs = Math.round(state.time), mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  let ends = 0;
  try { const f = JSON.parse(localStorage.getItem('tk_endings') || '{}'); ends = [1, 2, 3].filter((k) => f[k]).length; } catch (e) { /* abaikan */ }
  const body =
    '<div class="res">' +
      '<div class="res-row">' + icon('star', 'ic-star') + '<span>Skor</span><i>:</i><b>' + score + '</b></div>' +
      '<div class="res-row">' + icon('clock') + '<span>Waktu</span><i>:</i><b>' + mm + ':' + ss + '</b></div>' +
      '<div class="res-row">' + icon('check') + '<span>Ending</span><i>:</i><b>' + String(ends).padStart(2, '0') + ' / 03</b></div>' +
    '</div>';

  const buttons = [['KEMBALI KE MENU', () => showScreen('menu'), 'y', 'home']];
  if (hasNext) buttons.push(['LANJUT KE LEVEL BERIKUTNYA', () => startLevel(levelIndex + 1), 'g', 'play']);
  buttons.push(['ULANGI LEVEL', () => startLevel(levelIndex), 'r', 'restart']);

  openOverlay('LEVEL SELESAI', body, buttons, { kind: 'done', icon: 'flag', sub: 'Kamu berhasil menyelesaikan level ini!' });
}

/* ---------- Gambar (ubah warna/bentuk di sini) ---------- */
const COLOR = {
  skyTop: '#bfe3f2', skyBottom: '#fdecc8',
  sidewalk: '#e8c98a', curb: '#b89a60', road: '#4a4d5c', roadDash: '#f6ecd8',
  building1: '#a9c7d6', building2: '#d9b99a', building3: '#8fb79a', window: '#fff4d0',
};

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Gambar sprite: titik tengah-bawah gambar = (cx, bottomY)
function drawSprite(img, size, cx, bottomY) {
  ctx.drawImage(img, cx - size.w / 2, bottomY - size.h, size.w, size.h);
}

// Background dari gambar: diulang ke samping, tinggi = tinggi kanvas
function drawImageBackground() {
  const img = IMG.gameBg;
  const h = 360;
  const w = img.width * (h / img.height);
  const offset = (state.x * BG_SCROLL) % w;
  for (let x = -offset; x < 900; x += w) ctx.drawImage(img, x, 0, w, h);
}

function drawBackground() {
  if (IMG.gameBg) return drawImageBackground();

  // langit
  const sky = ctx.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, COLOR.skyTop);
  sky.addColorStop(1, COLOR.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 360);

  // gedung (bergerak pelan = efek parallax)
  const offset = (state.x * 0.25) % 260;
  for (let i = -1; i < 5; i++) {
    const x = i * 260 - offset;
    const h = 90 + ((i + 8) * 37 % 80);
    rect(x,       250 - h,      120, h,      i % 2 ? COLOR.building1 : COLOR.building2);
    rect(x + 130, 250 - h * .6, 90,  h * .6, COLOR.building3);
    for (let j = 0; j < 4; j++) rect(x + 12 + j * 26, 250 - h + 12, 14, 14, COLOR.window);
  }

  // trotoar + jalan
  rect(0, GROUND_Y - 6,  900, 50, COLOR.sidewalk);
  rect(0, GROUND_Y + 44, 900, 8,  COLOR.curb);
  rect(0, GROUND_Y + 52, 900, 60, COLOR.road);

  // garis putus-putus jalan
  const dash = state.x % 100;
  for (let i = -1; i < 10; i++) rect(i * 100 - dash, GROUND_Y + 82, 50, 5, COLOR.roadDash);
}

// Pilih animasi sesuai keadaan karakter
function drawPlayerAnim(x, y) {
  let name = 'walk';
  if (!gameRunning)              name = 'idle';
  else if (state.invincible > 0) name = 'hit';
  else if (state.playerY > 0)    name = 'jump';
  else if (state.slide > 0)      name = 'slide';

  const own  = !!ANIM[name].img;
  const anim = own ? ANIM[name] : ANIM.walk;   // kalau animasinya belum ada, pakai jalan
  if (!anim.img) return false;

  let index;
  if (own && name === 'hit') {
    index = Math.floor((1 - state.invincible / HIT_TIME) * anim.frames);
  } else if (own && name === 'jump') {
    // frame lompat mengikuti naik -> turun
    index = Math.floor((JUMP_POWER - state.velY) / (2 * JUMP_POWER) * anim.frames);
  } else if (own && name === 'slide') {
    index = Math.floor((1 - state.slide / SLIDE_TIME) * anim.frames);
  } else {
    index = Math.floor(performance.now() / 1000 * anim.fps * (state.finish != null ? 2 : 1)) % anim.frames;
  }
  index = Math.min(anim.frames - 1, Math.max(0, index));

  const fw = anim.img.width / anim.frames;
  const cx = x + HITBOX.player.w / 2;
  ctx.globalAlpha = 1;
  ctx.drawImage(anim.img, fw * index, 0, fw, anim.img.height,
                cx - SIZE.player.w / 2, y - SIZE.player.h, SIZE.player.w, SIZE.player.h);
  return true;
}

function drawPlayer() {
  const x = PLAYER_X;
  const y = GROUND_Y - state.playerY;
  const blink = state.invincible > 0 && Math.floor(state.invincible * 12) % 2;
  if (blink) ctx.globalAlpha = 0.4;

  if (drawPlayerAnim(x, y)) {
    ctx.globalAlpha = 1;
    return;
  }

  if (IMG.player) {
    drawSprite(IMG.player, SIZE.player, x + HITBOX.player.w / 2, y);
    ctx.globalAlpha = 1;
    return;
  }

  const step = Math.sin(state.time * 14) * (state.playerY > 0 ? 0 : 7);
  rect(x + 6,  y - 14, 7, 14 + step / 2, '#2d2d2d');   // kaki
  rect(x + 17, y - 14, 7, 14 - step / 2, '#2d2d2d');
  rect(x + 2,  y - 40, 26, 28, '#ffd75e');             // badan
  rect(x + 2,  y - 40, 26, 6,  '#1f6b4a');             // kerah
  circle(x + 15, y - 50, 10, '#f2c9a0');               // kepala
  rect(x + 5,  y - 62, 20, 7, '#2a1a10');              // rambut

  ctx.globalAlpha = 1;
}

// Pemotor: gambar dari atlas, dibalik karena bergerak ke kiri
function drawMotor(o) {
  const atlas = MOTOR_IMG[o.skin];
  if (!atlas) return drawMotorFallback(o);
  const a  = MOTOR_ANIM[o.anim] || MOTOR_ANIM.idle;
  const dw = a.fw * MOTOR_SCALE, dh = a.fh * MOTOR_SCALE;
  const cx = o.x + o.w / 2;

  // garis kecepatan di belakang motor yang ngebut
  if (o.gv > 140 && IMG.fxLines && o.st !== 'crash') {
    const lw = 62, lh = lw * IMG.fxLines.height / IMG.fxLines.width;
    ctx.globalAlpha = 0.75;
    ctx.drawImage(IMG.fxLines, o.x + o.w - 4, GROUND_Y - 62, lw, lh);
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(cx, GROUND_Y + 3);
  ctx.scale(-1, 1);
  ctx.drawImage(atlas, o.frame * a.fw, a.y, a.fw, a.fh, -dw / 2, -dh, dw, dh);
  ctx.restore();
}

function drawMotorFallback(o) {
  const y = GROUND_Y - 34;
  rect(o.x + 6, y + 8, o.w - 14, 16, '#c8281e');
  rect(o.x + o.w - 18, y, 10, 12, '#222');
  rect(o.x + 6, y - 6, 14, 14, '#1f2a1f');
  circle(o.x + 10, GROUND_Y + 2, 9, '#222');
  circle(o.x + o.w - 10, GROUND_Y + 2, 9, '#222');
}

function drawObstacle(o) {
  if (o.type === 'motor') return drawMotor(o);
  if (IMG[o.type]) {
    drawSprite(IMG[o.type], SIZE[o.type], o.x + o.w / 2, GROUND_Y + 2);
    return;
  }
  const y = GROUND_Y - o.h;
  if (o.type === 'cart') {
    rect(o.x, y + 14, o.w, o.h - 14, '#c77d2b');
    rect(o.x - 4, y, o.w + 8, 14, '#c8281e');
    circle(o.x + 10, GROUND_Y + 2, 6, '#222');
    circle(o.x + o.w - 10, GROUND_Y + 2, 6, '#222');
  } else {
    rect(o.x, y, o.w, o.h, '#e8742a');   // kerucut / barikade / rambu bawaan (kotak)
  }
}

function drawWarning() {
  ctx.font = 'bold 15px sans-serif';
  const w = Math.max(240, ctx.measureText(state.warnText).width + 30);
  const x = 880 - w;
  rect(x, 20, w, 30, '#ffd75e');
  ctx.strokeStyle = '#1f2a1f';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, 20, w, 30);
  ctx.fillStyle = '#1f2a1f';
  ctx.fillText(state.warnText, x + 15, 41);
}

function drawMessage() {
  ctx.font = 'bold 18px sans-serif';
  const w = ctx.measureText(state.msg).width + 30;
  const x = (900 - w) / 2;
  ctx.globalAlpha = Math.min(1, state.msgT * 2);
  rect(x, 64, w, 32, '#ffffff');
  ctx.strokeStyle = '#1f6b4a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, 64, w, 32);
  ctx.fillStyle = '#1f2a1f';
  ctx.fillText(state.msg, x + 15, 86);
  ctx.globalAlpha = 1;
}

function draw() {
  ctx.clearRect(0, 0, 900, 360);
  drawBackground();
  drawPeds();
  drawPlayer();
  state.obstacles.forEach(drawObstacle);
  drawFx();
  if (state.light) applyLight(ctx, state.light);   // suasana pagi / sore / senja (cerita utama)
  drawMono();
  if (state.warning > 0) drawWarning();
  if (state.msgT > 0) drawMessage();
}


/* =====================================================================
   MONOLOG ALEK SAAT BERJALAN + PEJALAN KAKI LATAR
   Hanya aktif di level cerita (CAMP_RUN punya mono: 'berangkat' / 'pulang').
   - Monolog tidak menghentikan permainan: kotak kecil di pojok kiri atas, satu kalimat sekali tampil.
   - Tiap rangkaian (id) hanya dipicu SATU kali per level, saat kejadiannya benar-benar terlihat.
   - keep = jumlah kalimat awal yang selalu dipakai, extra = tambahan acak dari sisanya.
   ===================================================================== */
const MONO_SETS = {
  berangkat: [
    { id: 'hampir', f: 2, keep: 1, extra: 1, when: () => MONO.ev.near > 0, lines: [
      'Eh, eh! Awas dong!', 'Waduh! Hampir aja!', 'Ya ampun, kaget banget gue.',
      'Nggak bisa pelan sedikit apa?', 'Kalau tadi aku nggak minggir, gimana coba?', 'Jalan kaki aja sekarang harus hati-hati banget.' ] },
    { id: 'motor1', f: 2, keep: 2, extra: 1, when: () => monoMotorVisible(), lines: [
      'Eh? Itu motor kok naik ke trotoar?', 'Lah, trotoar juga dilewatin?', 'Padahal udah ada jalan raya, kenapa harus naik sini?',
      'Orang-orang yang lagi jalan jadi harus minggir, deh.', 'Trotoar kan memang buat orang jalan kaki, bukan buat motor.', 'Semoga aja nggak ada yang ketabrak.' ] },
    { id: 'ped', f: 0, keep: 1, extra: 1, when: () => monoPedBothered(), lines: [
      'Lho, ibu itu sampai harus minggir.', 'Padahal beliau lagi bawa belanjaan.', 'Anak kecil juga jadi susah lewat.',
      'Trotoarnya jadi sempit gara-gara motor.', 'Masa pejalan kaki yang harus ngalah terus?', 'Harusnya mereka bisa jalan dengan aman di sini.' ] },
    { id: 'lega', f: 1, keep: 1, extra: 1, when: () => monoCalm(0.5), lines: [
      'Huft... akhirnya agak sepi.', 'Jalan kaki jadi nggak tenang kalau begini.', 'Padahal berangkat kuliah aja udah buru-buru.', 'Semoga perjalanan selanjutnya aman.' ] },
  ],
  pulang: [
    { id: 'hampir', f: 2, keep: 1, extra: 1, when: () => MONO.ev.near > 0, lines: [
      'WOI! Hati-hati dong!', 'Astaga, hampir kena lagi!', 'Jantung gue hampir copot.',
      'Dia nggak lihat ada orang jalan, apa gimana?', 'Kalau sampai ketabrak, siapa yang tanggung jawab?', 'Kesel banget, jalan kaki aja rasanya nggak aman.' ] },
    { id: 'rumah', prio: true, f: 1, keep: 1, extra: 1, when: () => state.dist >= cur.g * 0.72, lines: [
      'Huft... akhirnya sampai juga.', 'Capek kuliah, ditambah perjalanan yang kayak gini.', 'Semoga besok nggak ada kejadian seperti ini lagi.', 'Aku cuma pengen jalan kaki dengan tenang.' ] },
    { id: 'keluar', f: 0, keep: 2, extra: 0, when: () => state.time > 0.7, lines: [
      'Akhirnya selesai juga kuliahnya.', 'Lumayan bikin kepala penuh hari ini.', 'Pengen cepat sampai rumah, terus rebahan.', 'Mudah-mudahan jalan pulang nggak terlalu ramai.' ] },
    { id: 'motor1', f: 2, keep: 2, extra: 0, when: () => monoMotorVisible(), lines: [
      'Yah, ketemu lagi sama motor yang naik trotoar.', 'Pagi tadi juga udah begini.', 'Emang trotoar sekarang jadi jalan alternatif, ya?',
      'Kalau semua pengendara begini, pejalan kaki mau lewat mana?', 'Nggak semua orang bisa langsung menghindar.', 'Apalagi kalau yang lewat orang tua atau anak kecil.' ] },
    { id: 'ped', f: 0, keep: 1, extra: 1, when: () => monoPedBothered(), lines: [
      'Kasihan bapak itu harus berhenti gara-gara motor.', 'Ibu yang bawa anaknya juga jadi susah lewat.', 'Mereka kan cuma mau jalan.',
      'Kenapa malah pejalan kaki yang harus cari jalan lain?', 'Harusnya trotoar bisa dipakai tanpa takut diserobot kendaraan.' ] },
  ],
};

const MONO = { cur: null, q: [], fired: {}, gap: 1, ev: { near: 0, ped: 0 }, seen: { n: 0, h: 0 } };

function monoInit() {
  Object.assign(MONO, { cur: null, q: [], fired: {}, gap: 1.2, ev: { near: 0, ped: 0 }, seen: { n: 0, h: 0 } });
}

const monoMotorVisible = () => state.obstacles.some((o) => o.type === 'motor' && o.x < 820 && o.x > PLAYER_X + 120 && o.st !== 'fallen');
const monoPedBothered = () => MONO.ev.ped > 0 && state.peds.some((p) => p.side && p.x > 20 && p.x < 880);   // orang yang minggir masih terlihat
// "lega": sudah melewati beberapa rintangan, dan tidak ada rintangan dekat di depan
const monoCalm = (frac) => state.groups >= 6 && state.dist >= cur.g * frac && !state.obstacles.some((o) => o.x < PLAYER_X + 420);

function monoPick(g) {
  const keep = g.lines.slice(0, g.keep).map((t, i) => [i, t]);
  const rest = g.lines.slice(g.keep).map((t, i) => [g.keep + i, t]);
  const extra = [];
  while (extra.length < g.extra && rest.length) extra.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
  return keep.concat(extra).sort((a, b) => a[0] - b[0]).map((e) => ({ t: e[1], f: g.f }));
}

function monoNext() {
  const l = MONO.q.shift();
  if (!l) return;
  MONO.cur = { text: l.t, f: l.f, t: 0, k: 0, n: 0, dur: l.t.length * 0.03 + 1.45 };
}

function monoTick(dt) {
  const M = MONO;
  M.ev.near = Math.max(0, M.ev.near - dt);
  M.ev.ped = Math.max(0, M.ev.ped - dt);
  if (state.nearMiss > M.seen.n || state.hits > M.seen.h) M.ev.near = 1.8;   // kejadian baru: berlaku sebentar saja
  M.seen.n = state.nearMiss; M.seen.h = state.hits;

  if (M.cur) {
    const c = M.cur;
    c.t += dt;
    const n = Math.min(c.text.length, Math.floor(c.t / 0.03));
    while (c.n < n) { const ch = c.text[c.n++]; if (/[\p{L}\p{N}]/u.test(ch) && c.k++ % 3 === 0) SND.blip('Alek'); }
    if (c.t > c.dur) { M.cur = null; M.gap = M.q.length ? 0.25 : 1.6; }
    return;
  }
  M.gap -= dt;
  if (M.gap > 0) return;
  const set = MONO_SETS[cur.mono] || [];
  const pr = set.find((g) => g.prio && !M.fired[g.id] && g.when());   // kalimat penting (mis. hampir sampai rumah) memotong antrean
  if (pr) { M.fired[pr.id] = true; M.q = monoPick(pr); return monoNext(); }
  if (M.q.length) return monoNext();
  for (const g of set) {
    if (M.fired[g.id] || !g.when()) continue;
    M.fired[g.id] = true;
    M.q = monoPick(g);
    return monoNext();
  }
}

function drawMono() {
  const M = MONO.cur;
  if (!M || !cur || !cur.mono) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, M.t * 6, (M.dur - M.t) * 4));
  ctx.font = 'bold 14px sans-serif';
  const w = Math.min(580, ctx.measureText(M.text).width + 76), x = 10, y = 10, h = 48;
  ctx.fillStyle = 'rgba(255,253,246,.95)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#1f2a1f'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  if (typeof FACES !== 'undefined' && FACES.img) {
    const fw = FACES.img.width / FACES.frames;
    ctx.drawImage(FACES.img, fw * M.f, 0, fw, FACES.img.height, x + 6, y + 6, 36, 36);
  }
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#2f7d4a'; ctx.fillText('ALEK', x + 50, y + 17);
  ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#1f2a1f'; ctx.fillText(M.text.slice(0, M.n), x + 50, y + 37);
  ctx.restore();
}

/* ---------- Pejalan kaki di trotoar (latar): minggir kalau ada motor lewat / ngetem ---------- */
const PED_TYPES = [
  { walk: 'w2Walk',  idle: 'w2Idle',  s: 0.82, bag: true },    // ibu membawa belanjaan
  { walk: 'w1Walk',  idle: 'w1Idle',  s: 0.82, bag: true },
  { walk: 'bpkWalk', idle: 'bpkIdle', s: 0.84 },               // orang tua
  { walk: 'p3Walk',  idle: 'p3Idle',  s: 0.56 },               // anak kecil
  { walk: 'w3Walk',  idle: 'w3Idle',  s: 0.82 },
  { walk: 'p2Walk',  idle: 'p2Idle',  s: 0.8 },
];

function pedsUpdate(dt) {
  state.pedT -= dt;
  if (state.pedT <= 0 && state.peds.length < 3 && state.time < cur.g / (cur.s * 0.05) - 2.5) {
    state.pedT = 2.6 + Math.random() * 3;
    const ty = PED_TYPES[Math.floor(Math.random() * PED_TYPES.length)], dir = Math.random() < 0.55 ? -1 : 1;
    state.peds.push(Object.assign({ x: SPAWN_X + 40, dir, v: 24 + Math.random() * 14, y: GROUND_Y - 3 - Math.random() * 9, t: Math.random() * 4, bother: 0, cool: 0, off: 0, side: false }, ty));
  }
  state.peds.forEach((p) => {
    p.t += dt;
    p.cool -= dt;
    p.bother = Math.max(0, p.bother - dt);
    if (p.cool <= 0 && !p.side) {
      const hit = state.obstacles.find((o) => o.type === 'motor' && o.st !== 'fallen' && o.x + o.w > p.x - 70 && o.x < p.x + 50);
      if (hit) { p.bother = 2.4; p.cool = 99; p.side = true; p.t0 = p.t; if (p.x > 20 && p.x < 880) MONO.ev.ped = 6; }
    }
    p.off += ((p.side ? -4 : 0) - p.off) * Math.min(1, dt * 5);   // minggir sedikit ke arah pagar, kaki tetap di ubin trotoar
    p.x += (-state.speed + (p.bother > 0.4 ? 0 : p.dir * p.v)) * dt;
  });
  state.peds = state.peds.filter((p) => p.x > -120);
}

function drawPeds() {
  if (!state.peds || !state.peds.length) return;
  state.peds.slice().sort((a, b) => (a.y + a.off) - (b.y + b.off)).forEach((p) => {
    const y = p.y + p.off, moving = p.bother < 0.4;
    const a = SPR3[moving ? p.walk : p.idle];
    const hop = 0;   // tidak melompat: kaki selalu menapak trotoar
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(p.x, y, 20 * p.s, 4, 0, 0, 7); ctx.fill();
    if (a && a.img) drawSpr(a, p.x, y - hop, p.s, p.dir < 0, Math.floor(p.t * (a.fps || 6)) % a.frames, { ctx });
    if (p.bag) {   // kantong belanja
      const bx = p.x + (p.dir < 0 ? -13 : 13) * p.s * 1.2, by = y - 22 * p.s - hop;
      ctx.fillStyle = '#e9dcc0'; ctx.fillRect(bx - 5, by, 10, 12); ctx.strokeStyle = '#8a7a58'; ctx.lineWidth = 1; ctx.strokeRect(bx - 5, by, 10, 12);
    }
    if (p.bother > 0.2) {   // tanda seru: kaget / terganggu
      const ty = y - 78 * p.s - hop;
      ctx.fillStyle = '#ffd75e'; ctx.strokeStyle = '#1f2a1f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, ty, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f2a1f'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', p.x, ty + 5); ctx.textAlign = 'left';
    }
  });
}
