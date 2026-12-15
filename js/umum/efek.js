/* =====================================================================
   UMUM · EFEK & ALAT BANTU ADEGAN (dipakai semua bab)
   Layar gelap / kilat / teks besar / balon kata (L3.ov), potret tokoh tambahan,
   langit malam & bintang, gambar penuh (tidur, tandu), warga latar (amb*),
   layar chat ponsel (phoneChat), Alek di kasur (bedPoseDraw), adegan jalan raya (CS.jalan).
   ===================================================================== */

CS.jalan = { bg: 'gameBg', name: 'Jalan Raya', dlgTop: true };

/* ---------- Keadaan Level 3 ---------- */
const L3 = {
  on: false, reachedRide: false, chosen: null, quest: {}, snaps: [], jamHint: false, vig: 0,
  ov: { fade: 0, fadeTo: 0, fadeSp: 1.2, flash: 0, big: null, bubbles: [] },
  found: (() => { try { return JSON.parse(localStorage.getItem('tk_endings') || '{}'); } catch (e) { return {}; } })(),
};

/* ---------- Lapisan efek: layar gelap, kilat, teks besar, balon kata ---------- */
function l3Tick(dt) {
  const o = L3.ov;
  if (o.fade !== o.fadeTo) { const d = o.fadeTo - o.fade, st = dt / o.fadeSp; o.fade = Math.abs(d) <= st ? o.fadeTo : o.fade + Math.sign(d) * st; }
  o.flash = Math.max(0, o.flash - dt * 2.2);
  if (o.big) { o.big.t += dt; if (o.big.t > o.big.dur) o.big = null; }
  o.bubbles.forEach((b) => { b.t += dt; });
  o.bubbles = o.bubbles.filter((b) => b.t < b.dur);
}

function l3Overlay() {
  const o = L3.ov;
  if (L3.vig > 0) {   // pandangan kabur / kehilangan fokus
    const g = c2.createRadialGradient(450, 180, 120, 450, 180, 520);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,0,' + (0.75 * L3.vig) + ')');
    c2.fillStyle = g; c2.fillRect(0, 0, 900, 360);
  }
  o.bubbles.forEach(drawBubble);
  if (L3.jamHint) drawJamHint();
  if (o.big) drawBig(o.big);
  if (o.flash > 0) { c2.fillStyle = 'rgba(255,255,255,' + Math.min(1, o.flash) + ')'; c2.fillRect(0, 0, 900, 360); }
  if (o.fade > 0) { c2.fillStyle = 'rgba(0,0,0,' + o.fade + ')'; c2.fillRect(0, 0, 900, 360); }
}

function fadeCanvas(to, sec, done) {
  L3.ov.fadeTo = to; L3.ov.fadeSp = sec || 1;
  if (done) wait(sec || 1, done);
}

// Pindah adegan perlahan (layar meredup, adegan baru, lalu terang lagi)
function slowCut(sec, setup) {
  fadeCanvas(1, sec, () => { setup(); fadeCanvas(0, sec); });
}

function bubble(text, pos, dur, o) {
  L3.ov.bubbles.push(Object.assign({ text, pos, t: 0, dur: dur || 2.6 }, o || {}));
}

function drawBubble(b) {
  const p = b.pos(); if (!p) return;
  const a = Math.min(1, b.t * 5, (b.dur - b.t) * 3);
  c2.save(); c2.globalAlpha = Math.max(0, a);
  c2.font = (b.think ? 'italic ' : '') + 'bold 13px sans-serif';
  const w = c2.measureText(b.text).width + 20, h = 26;
  const x = clampN(p[0] - w / 2, 6, 894 - w), y = clampN(p[1] - h - 10, 40, 320);
  c2.fillStyle = b.dark ? 'rgba(20,24,30,.88)' : '#fffdf6'; c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 2.5;
  c2.beginPath(); c2.rect(x, y, w, h); c2.fill(); c2.stroke();
  const tx = clampN(p[0], x + 10, x + w - 10);
  if (b.think) { c2.beginPath(); c2.arc(tx, y + h + 6, 3.5, 0, 7); c2.fill(); c2.stroke(); c2.beginPath(); c2.arc(tx + 4, y + h + 13, 2, 0, 7); c2.fill(); c2.stroke(); }
  else { c2.beginPath(); c2.moveTo(tx - 6, y + h); c2.lineTo(tx, y + h + 9); c2.lineTo(tx + 6, y + h); c2.closePath(); c2.fill(); c2.stroke(); c2.fillStyle = b.dark ? 'rgba(20,24,30,.88)' : '#fffdf6'; c2.fillRect(tx - 5, y + h - 2, 10, 3); }
  c2.fillStyle = b.dark ? '#fff' : '#1f2a1f'; c2.textAlign = 'center'; c2.fillText(b.text, x + w / 2, y + 18);
  c2.restore(); c2.textAlign = 'left';
}

function drawBig(b) {
  const a = Math.min(1, b.t * 1.4, b.dur === Infinity ? 1 : (b.dur - b.t) * 2);
  c2.save(); c2.globalAlpha = Math.max(0, a); c2.textAlign = 'center';
  if (b.style === 'conseq') {
    c2.fillStyle = 'rgba(0,0,0,.55)'; c2.fillRect(0, 96, 900, 92);
    c2.font = 'bold 30px sans-serif'; c2.fillStyle = '#fff'; c2.shadowColor = '#000'; c2.shadowBlur = 8;
    c2.fillText('THIS ACTION WILL HAVE CONSEQUENCES', 450, 140);
    c2.font = 'bold 14px sans-serif'; c2.fillStyle = '#ffd2d2'; c2.fillText('Tindakan ini akan membawa akibat', 450, 168);
  } else if (b.style === 'quest') {
    const s = 1 + Math.max(0, 0.25 - b.t) * 1.2;
    c2.translate(450, 150); c2.scale(s, s);
    c2.fillStyle = 'rgba(14,22,16,.85)'; c2.fillRect(-230, -44, 460, 90);
    c2.strokeStyle = '#ffd75e'; c2.lineWidth = 4; c2.strokeRect(-230, -44, 460, 90);
    c2.font = 'bold 30px sans-serif'; c2.fillStyle = '#ffd75e'; c2.fillText('QUEST COMPLETED', 0, -2);
    c2.font = 'bold 16px sans-serif'; c2.fillStyle = '#fff'; c2.fillText(b.p, 0, 28);
  } else {   // judul tengah (POV, keterangan tempat)
    c2.font = 'bold ' + (b.size || 26) + 'px sans-serif'; c2.fillStyle = '#fff'; c2.shadowColor = '#000'; c2.shadowBlur = 10;
    c2.fillText(b.h, 450, b.y || 160);
    if (b.p) { c2.font = 'bold 14px sans-serif'; c2.fillText(b.p, 450, (b.y || 160) + 28); }
  }
  c2.restore(); c2.textAlign = 'left';
}

/* Potret di kotak dialog untuk tokoh Level 3 (diambil dari bagian kepala sprite) */
const PORTRAIT3 = { Teman: 'p2Idle', Penjual: 'v1', Budi: 'pmTalk', Warga: 'p1Idle', Petugas: 'petIdle', 'Penjual Sayur': 'v1', 'Penjual Telur': 'vPak', 'Penjual Sembako': 'v2' };
function drawPortrait3(c, l) {
  let key = PORTRAIT3[l.w];
  if (l.w === 'Budi' && L3.helmOff) key = 'pkTalk';
  const a = key && SPR3[key];
  if (!a || !a.img) return false;
  const fw = a.img.width / a.frames, fh = a.img.height;
  if (a.type === 'pm') c.drawImage(a.img, 0, 0, fw * 0.92, fh * 0.52, 2, 2, 60, 62);
  else if (/^v/.test(key)) c.drawImage(a.img, fw * 0.18, 0, fw * 0.64, fh * 0.42, 3, 2, 58, 62);
  else if (a.type === 'ibu') c.drawImage(a.img, fw * 0.12, 0, fw * 0.72, fh * 0.5, 2, 0, 60, 64);
  else c.drawImage(a.img, fw * 0.16, 0, fw * 0.66, fh * 0.62, 2, 2, 60, 62);
  return true;
}

function snapCanvas() {
  const cv = document.createElement('canvas'); cv.width = 900; cv.height = 360;
  cv.getContext('2d').drawImage($('#camp-canvas'), 0, 0);
  return cv;
}

function worldToScreen(w, wx, wy) {
  const x = wx - w.camX, y = wy - w.dy;
  return [(w.cx != null ? w.cx : w.zx) + (x - w.zx) * w.zoom, (w.cy != null ? w.cy : w.zy) + (y - w.zy) * w.zoom];
}
// kamera mendekat ke satu titik dunia dan memusatkannya di layar
function focusCam(w, wx, wy, zoom, k) {
  const T = { zx: wx - w.camX, zy: wy - w.dy };
  if (w.cx == null) { w.cx = T.zx; w.cy = T.zy; }
  w.zx = T.zx; w.zy = T.zy;
  w.zoom += (zoom - w.zoom) * k; w.cx += (450 - w.cx) * k; w.cy += (205 - w.cy) * k;
}
const above = (w, a, h) => () => worldToScreen(w, a.wx, a.wy - (h || 95) * DEPTH(a.wy));

let SKY_MASK = null;
function skyMask() {
  if (SKY_MASK || !IMG.bgKompleks) return SKY_MASK;
  const img = IMG.bgKompleks, w = Math.round(img.width * 360 / img.height);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = 360;
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, 360);
  let d;
  try { d = g.getImageData(0, 0, w, 360); } catch (e) {
    // dibuka langsung dari file (file://): browser melarang membaca piksel, pakai batas langit kira-kira
    g.clearRect(0, 0, w, 360); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 95);
    return (SKY_MASK = cv);
  }
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const y = (i / 4) / w | 0, r = p[i], gg = p[i + 1], b = p[i + 2];
    const sky = y < 230 && b > 150 && b > r + 40 && b > gg + 10;
    p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = sky ? 255 : 0;
  }
  g.putImageData(d, 0, 0);
  return (SKY_MASK = cv);
}
const STARS = Array.from({ length: 140 }, () => ({ x: Math.random() * 1500, y: Math.random() * 200, s: Math.random() < 0.15 ? 2 : 1, p: Math.random() * 6 }));
const SKY_LAYER = document.createElement('canvas'); SKY_LAYER.width = 900; SKY_LAYER.height = 360;

function drawSkyFx(night, dawn) {
  const m = skyMask(); if (!m) return;
  const g = SKY_LAYER.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 900, 360);
  if (night > 0) {
    STARS.forEach((s) => { g.fillStyle = 'rgba(255,255,240,' + night * (0.55 + 0.45 * Math.sin(C.t * 2 + s.p)) + ')'; g.fillRect(s.x - C.cam * 0.6, s.y, s.s, s.s); });
    g.fillStyle = 'rgba(255,250,220,' + night + ')'; g.beginPath(); g.arc(720 - C.cam * 0.3, 52, 16, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,40,90,' + night + ')'; g.beginPath(); g.arc(712 - C.cam * 0.3, 47, 14, 0, 7); g.fill();
  }
  if (dawn > 0) {
    const gr = g.createLinearGradient(0, 230, 0, 0);
    gr.addColorStop(0, 'rgba(255,170,90,' + dawn * 0.9 + ')'); gr.addColorStop(0.6, 'rgba(255,120,140,' + dawn * 0.35 + ')'); gr.addColorStop(1, 'rgba(255,120,140,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 900, 360);
  }
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(m, -C.cam, 0);
  c2.save(); c2.globalCompositeOperation = 'screen'; c2.drawImage(SKY_LAYER, 0, 0); c2.restore();
}

function setupMalam() {
  setScene('kompleks', { x: CS.kompleks.home, light: 'malam' });
  C.mc.vis = false; C.mode = 'cine'; C.barsTo = 1;
  C.camFix = CS.kompleks.home - 90; C.cam = clampN(C.camFix - 330, 0, C.worldW - 900);
  $('#camp-title').textContent = 'Rumah Alek';
  L3.tl = 0; L3.tlOn = false;
  MUS.play('malam', 1.5); MUS.amb('crickets', true, 1);
  C.hk.update = (dt) => {
    if (!L3.tlOn) return;
    L3.tl = Math.min(1, L3.tl + dt / 10);
    const k = L3.tl;
    C.lightMix = k < 0.5 ? mixLight('malam', 'subuh', k * 2) : mixLight('subuh', 'pagi', (k - 0.5) * 2);
    C.camFix = CS.kompleks.home - 90 + k * 140;
    if (k > 0.55 && !L3.birds) { L3.birds = true; MUS.amb('crickets', false); MUS.amb('birds', true, 1); MUS.play('pagi', 3.5); }
  };
  C.hk.post = () => {
    const k = L3.tl;
    drawSkyFx(Math.max(0, 1 - k * 2.2), Math.max(0, Math.sin(Math.min(1, Math.max(0, (k - 0.3) / 0.6)) * Math.PI)));
    // jam bergerak cepat (permainan waktu)
    const mins = (21 * 60 + 30 + Math.pow(k, 1.15) * 540) % 1440;
    const hh = String(Math.floor(mins / 60)).padStart(2, '0'), mm = String(Math.floor(mins % 60)).padStart(2, '0');
    c2.save(); c2.font = 'bold 26px monospace'; c2.textAlign = 'right';
    c2.fillStyle = 'rgba(0,0,0,.5)'; c2.fillText(hh + '.' + mm, 882, 76);
    c2.fillStyle = k < 0.5 ? '#bcd0ff' : '#ffe7b0'; c2.fillText(hh + '.' + mm, 880, 74);
    c2.restore(); c2.textAlign = 'left';
  };
}

function timelapse() {
  L3.birds = false; L3.tl = 0;
  wait(0.8, () => { L3.tlOn = true; });
  wait(11.6, () => {
    cards([{ h: 'KEESOKAN HARINYA...', clear: true, ms: 3000 }], () => go(l3Kamar));
  });
}

/* Gambar Alek di tempat tidur (dipakai pagi hari Bab 2 dan malam hari Bab 1). Mengembalikan false kalau Alek berdiri biasa. */
function bedPoseDraw(K, s, H, pivot) {
    const [px, py] = pivot();
    if (typeof bedPoseNS === 'function' && bedPoseNS(K, s)) return true;   // sprite baru: tidur / bangun / duduk di kasur
    if (K.pose === 'sleep' || K.pose === 'stir') {
      const wig = K.pose === 'stir' ? Math.sin(K.t * 16) * 0.05 : Math.sin(K.t * 1.6) * 0.01;
      drawAnimFrame('idle', 0, K.feetX, K.bedY + 2, s, false, -Math.PI / 2 + wig);
    } else if (K.pose === 'situp' || K.pose === 'laydown') {
      // kaki tetap lurus di kasur, badan atas diputar (bangkit / berbaring)
      const k = Math.min(1, K.t / 0.9), e = k * k * (3 - 2 * k);
      const th = -Math.PI / 2 * (K.pose === 'situp' ? 1 - e : e);
      drawSit('bedLegs', px, py + 12, s, false, { frame: 0 });
      c2.save(); c2.translate(px, py); c2.rotate(th);
      const hip = 0.3 * H - 33 * H / 146;   // garis pinggul (koordinat badan): hanya badan atas yang ikut berputar
      c2.beginPath(); c2.rect(-H, -2 * H, 2 * H, 2 * H + hip); c2.clip();
      drawAnimFrame('idle', 0, 0, 0.3 * H, s, false); c2.restore();
    } else if (K.pose === 'hopin') {
      const k = Math.min(1, K.t / 0.7), y0 = CS.kamar.ground, y1 = py + 0.3 * H, x = C.mc.x + (px - C.mc.x) * k;
      drawMC(x, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 34, true, 'idle', { s });
    } else if (K.pose === 'sit') {
      drawSit('bed', px, py + 12, s, false);   // duduk di kasur, kaki lurus ke depan (tanpa selimut)
    } else if (K.pose === 'hop') {
      const k = Math.min(1, K.t / 0.55), x = px + (C.mc.x - px) * k, y0 = py + 0.3 * H, y1 = CS.kamar.ground;
      drawMC(x, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 34, false, 'idle', { s });
      if (k >= 1) { K.pose = 'stand'; C.mc.vis = true; }
    } else return false;   // berdiri: Alek digambar seperti biasa
    return true;
}

// Saat keluar ke menu: matikan musik Level 3
(function () {
  const orig = showScreen;
  showScreen = function (id) {   // eslint-disable-line no-global-assign
    orig(id);
    if (id !== 'camp') { MUS.allOff(); questHud(false); showChoice(false); L3.jamHint = false; L3.ov.bubbles = []; L3.ov.big = null; L3.ov.fade = L3.ov.fadeTo = 0; if (RIDE.st) RIDE.stop(); }
  };
})();


function ambAdd(list) {
  C.amb = list.map((d) => Object.assign({ s: 1, y: GROUND, v: 30, dir: Math.random() < 0.5 ? -1 : 1, pause: Math.random() * 2.5, still: false, flip: false, moving: false, x0: d.x - 100, x1: d.x + 100 }, d));
  C.amb.forEach((n) => { if (!n.still) n.flip = n.dir < 0; });
}

function ambUpdate(dt) {
  if (!C.amb) return;
  C.amb.forEach((n) => {
    if (n.still) return;
    if (n.pause > 0) { n.pause -= dt; n.moving = false; return; }
    n.moving = true;
    n.x += n.dir * n.v * dt;
    if (n.x < n.x0) { n.x = n.x0; n.dir = 1; n.pause = 1 + Math.random() * 3; }
    if (n.x > n.x1) { n.x = n.x1; n.dir = -1; n.pause = 1 + Math.random() * 3; }
    n.flip = n.dir < 0;
    if (Math.random() < dt * 0.1) n.pause = 1.2 + Math.random() * 2.5;
  });
}

function ambDraw() {
  if (!C.amb || !C.amb.length) return;
  C.amb.slice().sort((a, b) => a.y - b.y).forEach((n) => {
    const x = n.x - C.cam;
    if (x < -80 || x > 980) return;
    drawSpr(n.still ? n.idle : (n.moving ? n.walk : n.idle), x, n.y, n.s, n.flip);
  });
}

/* =====================================================================
   GAMBAR PENUH (still): Alek tidur di kamar, Alek di atas tandu di depan rumah sakit
   ===================================================================== */
const STILL_IMG = {};
['tidur', 'tandu'].forEach((k) => { const im = new Image(); im.src = 'assets/still-' + k + '.png'; STILL_IMG[k] = im; });
// potongan 2.5:1 dari gambar 16:9 (kanvas 900x360): sy = baris awal
const STILL_CROP = { tidur: { sy: 190 }, tandu: { sy: 140 } };

// target: nama gambar atau null (menghilang). warm = true untuk pagi hari (digelapkan -> dicerahkan)
function stillSet(key, opt) {
  const s = C.still || (C.still = { key: null, a: 0, to: 0, t: C.t });
  if (key) { s.key = key; s.to = 1; s.warm = !!(opt && opt.warm); s.t0 = s.t0 || C.t; s.zoom = (opt && opt.zoom) || 0.05; }
  else s.to = 0;
  s.speed = (opt && opt.speed) || 3;
}
function stillDraw() {
  const s = C.still;
  if (!s) return;
  const dt = Math.min(0.1, Math.max(0, C.t - s.t)); s.t = C.t;
  s.a += (s.to - s.a) * Math.min(1, dt * s.speed);
  if (s.to === 0 && s.a < 0.02) { C.still = null; return; }
  const im = STILL_IMG[s.key];
  if (!im || !im.complete || !im.naturalWidth) return;
  const k = Math.min(1, (C.t - (s.t0 || C.t)) / 6), z = 1 + s.zoom * k;   // zoom pelan
  const sw = im.naturalWidth, sh = sw * 360 / 900, sy = Math.min(im.naturalHeight - sh, STILL_CROP[s.key].sy);
  const vw = sw / z, vh = sh / z;
  c2.save();
  c2.globalAlpha = Math.min(1, s.a);
  c2.drawImage(im, (sw - vw) / 2, sy + (sh - vh) / 2, vw, vh, 0, 0, 900, 360);
  if (s.warm) { c2.globalCompositeOperation = 'screen'; c2.fillStyle = 'rgba(120,96,56,.75)'; c2.fillRect(0, 0, 900, 360); }
  c2.restore();
}
function stillOn() { return !!(C.still && C.still.a > 0.5 && C.still.to > 0); }

// Percakapan di ponsel: pesan muncul satu per satu, pemain menekan LANJUT
// o (opsional) = { title: judul ponsel, me: suara pengirim, them: suara lawan bicara }
function phoneChat(msgs, done, o) {
  o = o || {};
  const box = $('#phone'), body = $('#ph-body'), btn = $('#ph-next');
  $('#phone .ph-head').textContent = o.title || '💬 Teman Kampus';
  body.innerHTML = '';
  box.classList.add('on');
  setControls(false);
  let i = 0, busy = false;
  const showNext = () => {
    if (i >= msgs.length) { box.classList.remove('on'); return done(); }
    const m = msgs[i++];
    busy = true; btn.disabled = true;
    const el = document.createElement('div');
    el.className = 'ph-msg ' + (m.me ? 'me' : 'them') + ' typing';
    el.textContent = '• • •';
    body.appendChild(el); body.scrollTop = body.scrollHeight;
    setTimeout(() => {
      el.className = 'ph-msg ' + (m.me ? 'me' : 'them');
      el.textContent = m.t;
      SND.blip(m.me ? (o.me || 'Alek') : (o.them || 'Teman'));
      body.scrollTop = body.scrollHeight;
      busy = false; btn.disabled = false;
      btn.textContent = i >= msgs.length ? 'TUTUP PONSEL ▶' : 'LANJUT ▶';
    }, m.me ? 650 : 1000);
  };
  btn.onclick = () => { if (!busy) showNext(); };
  showNext();
}
