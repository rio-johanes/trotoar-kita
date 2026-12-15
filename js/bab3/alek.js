/* =====================================================================
   BAB 3 · ALEK (keesokan hari): KE PASAR
   Kamar (bangun pagi) -> ruang tengah (Ibu minta tolong) -> pasar (belanja sayur, telur, minyak).
   Penjual & pembeli pasar ada di bagian PASAR. Dialog di DLG3.
   ===================================================================== */

/* ---------- Dialog Level 3 ---------- */
const DLG3 = {
  ibu: [
    { w: 'Ibu', t: 'Eh, kamu udah bangun? Sini sebentar, Ibu mau minta tolong.' },
    { w: 'Alek',  t: 'Ada apa, Bu?' },
    { w: 'Ibu', t: 'Bisa tolong beliin beberapa kebutuhan di pasar? Ibu lagi ada yang harus dikerjain.' },
    { w: 'Alek',  t: 'Boleh, Bu. Emang mau beli apa aja?' },
    { w: 'Ibu', t: 'Ibu mau kamu beliin sayur, telur, sama minyak goreng, ya.' },
    { w: 'Alek',  t: 'Oke, Bu. Ada lagi?' },
    { w: 'Ibu', t: 'Udah itu aja. Jangan sampai ada yang lupa.' },
    { w: 'Alek',  t: 'Siap, Bu. Aku berangkat sekarang.', f: 1 },
  ],
  sayur: [
    { w: 'Penjual Sayur', t: 'Cari apa, Dek?' },
    { w: 'Alek', t: 'Mau beli sayuran, Bu.' },
    { w: 'Penjual Sayur', t: 'Mau sayur yang mana? Ada bayam sama kangkung.' },
    { w: 'Alek', t: 'Bayam aja, Bu.' },
    { w: 'Penjual Sayur', t: 'Oke, ini ya.' },
  ],
  telur: [
    { w: 'Penjual Telur', t: 'Mau beli apa?' },
    { w: 'Alek', t: 'Telur satu kilo, Pak.' },
    { w: 'Penjual Telur', t: 'Oke, tunggu sebentar.' },
  ],
  minyak: [
    { w: 'Alek', t: 'Bu, minyak gorengnya ada?' },
    { w: 'Penjual Sembako', t: 'Ada. Mau yang ukuran berapa?' },
    { w: 'Alek', t: 'Yang satu liter aja.' },
    { w: 'Penjual Sembako', t: 'Oke, ini ya.' },
  ],
  sabar: [
    { w: 'Budi', t: 'Kalau naik trotoar memang lebih cepat, tapi itu bukan tempat kendaraan.' },
    { w: 'Budi', t: 'Mending sabar sedikit daripada membahayakan orang lain.' },
  ],
};

/* ---------- Pasar: kios & penjual (koordinat kanvas di dalam 1 potongan gambar pasar) ----------
   Gambar pasar = 3 potongan sama yang disambung (lebar tiap potongan PASAR_TILE). */
const PASAR_TILE = 1557 * 360 / 511;
const STALLS = [   // x penjual, clip = tinggi meja kios (badan bawah penjual tertutup meja)
  { x: 128, clip: 241 }, { x: 292, clip: 229 }, { x: 478, clip: 238 },
  { x: 566, clip: 229 }, { x: 812, clip: 239 }, { x: 952, clip: 236 },
];
// semua penjual menghadap depan (ke arah pembeli / kamera)
// desain penjual baru (assets/pasar2): ibu & bapak pedagang, penjual sayur, jajanan, makanan, remaja penjaga kios
const VENDOR_KEYS = ['ibuDagang', 'bapakDagang', 'jajanan', 'remajaJual', 'makanan', 'sayur', 'bapakDagang', 'ibuDagang', 'remajaJual', 'jajanan', 'sayur', 'makanan', 'ibuDagang', 'remajaJual', 'bapakDagang', 'makanan', 'jajanan', 'sayur'];
const QUEST = {
  sayur:  { tile: 0, stall: 5, label: 'Kios Sayuran', sign: 'SAYUR', icon: '🥬', vendor: 'sayur', who: 'Penjual Sayur', dlg: 'sayur', name: 'Sayuran' },
  telur:  { tile: 1, stall: 3, label: 'Kios Telur', sign: 'TELUR', icon: '🥚', vendor: 'bapakDagang', who: 'Penjual Telur', dlg: 'telur', name: 'Telur' },
  minyak: { tile: 2, stall: 4, label: 'Kios Sembako', sign: 'SEMBAKO', icon: '🛢️', vendor: 'ibuDagang', who: 'Penjual Sembako', dlg: 'minyak', name: 'Minyak goreng' },
};
const VENDOR_CALLS = ['Sayur segar, Bu!', 'Mampir, Kak!', 'Murah, murah!', 'Ayo dipilih!', 'Baru datang, nih!', 'Mari, Dek!', 'Silakan, silakan!'];

/* =====================================================================
   B. PEMBUKA: LEVEL 3 -> malam berganti pagi -> THE NEXT DAY...
   ===================================================================== */
function startLevel3(fromCampaign) {
  if (!fromCampaign) storyReset();
  Object.assign(L3, { on: true, chosen: null, quest: {}, snaps: [], jamHint: false, vig: 0 });
  Object.assign(L3.ov, { fade: 0, fadeTo: 0, flash: 0, big: null, bubbles: [] });
  questHud(false); showChoice(false);
  if (typeof RIDE !== 'undefined') RIDE.stop();
  MUS.allOff();
  const begin = () => {
    setupMalam();
    cards([{ h: 'BAB 3', p: 'Pergi ke Pasar', ms: 3000 }], timelapse);
  };
  if (fromCampaign) go(begin);
  else { C.runs = []; go(begin); }
}

/* =====================================================================
   B6-B9. KAMAR Alek: matahari masuk lewat jendela, Alek bangun, keluar kamar
   ===================================================================== */
function l3Kamar() {
  setScene('kamar', { x: 300, flip: false, light: 'pagi' });
  C.light = 'pagi'; C.mode = 'cine'; C.barsTo = 1;
  showBanner('☀️ Pagi hari · Kamar Alek', 3);
  MUS.play('pagi', 1); MUS.amb('birds', true, 0.6);
  const s = CS.kamar.scale, H = SIZE.player.h * s;
  const K = L3.K = { pose: 'sleep', t: 0, ray: 0, feetX: 246, bedY: 213 };
  const pivot = () => [K.feetX - 0.3 * H, K.bedY];
  const dust = Array.from({ length: 26 }, () => ({ x: 250 + Math.random() * 300, y: 60 + Math.random() * 280, p: Math.random() * 7 }));

  C.hk.update = (dt) => {
    K.t += dt;
    if (K.rayOn) K.ray = Math.min(1, K.ray + dt / 4);
  };
  C.hk.mc = () => { bedPoseDraw(K, s, H, pivot); stillSet(K.pose === 'sleep' || K.pose === 'stir' ? 'tidur' : null, { warm: true, zoom: 0.05, speed: 2 }); };
  C.hk.post = () => {
    // berkas sinar matahari dari jendela
    if (K.ray > 0) {
      c2.save(); c2.globalCompositeOperation = 'lighter';
      [[0, 1], [40, 0.6], [95, 0.45]].forEach(([off, a]) => {
        const g = c2.createLinearGradient(450, 60, 300, 360);
        g.addColorStop(0, 'rgba(255,226,150,' + 0.32 * a * K.ray + ')'); g.addColorStop(1, 'rgba(255,226,150,0)');
        c2.fillStyle = g; c2.beginPath();
        c2.moveTo(380 + off, 52); c2.lineTo(430 + off, 52); c2.lineTo(260 + off * 1.6, 360); c2.lineTo(140 + off * 1.6, 360); c2.closePath(); c2.fill();
      });
      dust.forEach((d) => { const y = (d.y + K.t * 6) % 300 + 60; c2.fillStyle = 'rgba(255,240,200,' + 0.5 * K.ray * (0.5 + 0.5 * Math.sin(K.t * 2 + d.p)) + ')'; c2.fillRect(d.x - (y - 60) * 0.45, y, 2, 2); });
      c2.restore();
    }
    if (K.pose === 'sleep' && !stillOn() && !NS.alek.bangun.img) {   // Zzz
      c2.save(); c2.font = 'bold 16px sans-serif'; c2.fillStyle = '#fff'; c2.strokeStyle = '#1f2a1f'; c2.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const k = (K.t * 0.45 + i / 3) % 1, x = 100 + k * 30, y = 175 - k * 60; c2.globalAlpha = Math.sin(k * Math.PI); c2.strokeText('z', x, y); c2.fillText('z', x, y); }
      c2.restore();
    }
  };
  C.mc.vis = false; C.mc.x = 300;

  wait(0.8, () => { K.rayOn = true; });
  wait(5.0, () => { K.pose = 'stir'; K.t = 0; });
  wait(6.0, () => { K.pose = 'situp'; K.t = 0; });
  wait(7.0, () => { K.pose = 'sit'; K.rub = true; wait(2.0, () => { K.rub = false; }); bubble('Hoaam... udah pagi.', () => [pivot()[0] + 10, pivot()[1] - 1.0 * H], 2.2, { think: true }); });
  wait(9.4, () => { K.pose = 'hop'; K.t = 0; });
  wait(10.6, () => { C.barsTo = 0; walkTo(C.mc, CS.kamar.door, () => go(l3Rumah)); });
}

/* =====================================================================
   B9 + C. RUANG TENGAH: Alek menemui Ibu, Ibu minta tolong belanja
   ===================================================================== */
function l3Rumah() {
  setScene('rumah', { x: 1050, flip: true, light: 'pagi' });
  C.mode = 'cine'; C.barsTo = 1;
  showBanner('🏠 Ruang tengah', 2.6);
  MUS.play('pagi'); MUS.amb('birds', true, 0.35);
  Object.assign(C.ibu, { vis: true, x: 560, flip: true, lock: null, sp: 120 });   // Ibu sedang merapikan ruangan
  walkTo(C.mc, 720, () => {
    C.ibu.lock = 'turn';
    wait(1.0, () => {
      C.ibu.lock = null; C.ibu.flip = false; C.barsTo = 0;
      wait(0.3, () => say(DLG3.ibu, () => {
        // Ibu kembali mengerjakan pekerjaannya, pemain mengendalikan Alek
        walkTo(C.ibu, 1130, () => { C.ibu.vis = false; });
        startWalk({
          obj: 'Keluar rumah lewat pintu depan (kiri), lalu tekan INTERAKSI',
          interact: { x: CS.rumah.door, r: 62, label: 'Keluar rumah', use: () => walkTo(C.mc, CS.rumah.door, () => keBudi('Di pagi yang sama...', 'Budi bangun untuk berangkat kerja lagi.', b2Kamar)) },
        });
      }));
    });
  });
}

/* =====================================================================
   D. PASAR + QUEST BELANJA
   ===================================================================== */
function questHud(on) {
  const el = $('#quest-hud');
  el.classList.toggle('on', !!on);
  if (!on) return;
  ['sayur', 'telur', 'minyak'].forEach((k) => el.querySelector('[data-k="' + k + '"]').classList.toggle('done', !!L3.quest[k]));
  const n = ['sayur', 'telur', 'minyak'].filter((k) => L3.quest[k]).length;
  $('#q-prog').textContent = n + '/3';
  el.classList.toggle('complete', n === 3);
}

function l3Pasar() {
  setScene('pasar', { x: 120, flip: false, light: 'pagi' });
  showBanner('🧺 Pasar Pagi', 2.6);
  MUS.play('pasar', 1.5); MUS.amb('birds', true, 0.4); MUS.amb('crowd', true, 1);
  L3.quest = {}; C.mc.bag = false;
  questHud(true);
  const P = L3.P = { npcs: [], callT: 1.5, warnT: 0 };
  // pembeli yang lalu-lalang
  [['w1Walk', 'w1Idle'], ['p2Walk', 'p2Idle'], ['w3Walk', 'w3Idle'], ['bpkWalk', 'bpkIdle']].forEach(([wk, ik], i) => {
    P.npcs.push({ wk, ik, x: 400 + i * 800 + Math.random() * 200, dir: Math.random() < 0.5 ? -1 : 1, sp: 32 + Math.random() * 22, pause: Math.random() * 3, y: 283 + (i % 2) * 3 });
  });
  const vendors = [];
  for (let t = 0; t < 3; t++) STALLS.forEach((s, i) => vendors.push({ x: t * PASAR_TILE + s.x, clip: s.clip, key: VENDOR_KEYS[(t * 6 + i) % VENDOR_KEYS.length], ph: Math.random() * 6 }));
  Object.entries(QUEST).forEach(([k, q]) => {
    const v = vendors[q.tile * 6 + q.stall]; v.key = q.vendor; v.quest = k; v.who = q.who;
    q.x = v.x; q.sx = q.tile * PASAR_TILE + (k === 'telur' ? 588 : k === 'sayur' ? 907 : 745);
  });
  P.vendors = vendors;

  C.hk.update = (dt) => {
    P.npcs.forEach((n) => {
      if (n.pause > 0) { n.pause -= dt; return; }
      n.x += n.dir * n.sp * dt;
      if (n.x < 60 || n.x > C.worldW - 60) n.dir *= -1;
      if (Math.random() < dt * 0.12) n.pause = 1.5 + Math.random() * 3;
    });
    P.callT -= dt;
    if (P.callT <= 0) {   // penjual menawarkan dagangan
      P.callT = 2.6 + Math.random() * 3;
      const vis = P.vendors.filter((v) => v.x - C.cam > 40 && v.x - C.cam < 860 && !v.quest);
      if (vis.length) { const v = vis[Math.floor(Math.random() * vis.length)]; v.talkT = C.t + 1.6; bubble(VENDOR_CALLS[Math.floor(Math.random() * VENDOR_CALLS.length)], () => [v.x - C.cam, v.clip - 40], 2.2); SND.blip('Penjual'); }
    }
    P.warnT -= dt;
    if (C.mode === 'walk' && !C.mc.bag && C.mc.x > C.worldW - 110 && P.warnT <= 0) { P.warnT = 4; showBanner('🧺 Belanjaannya belum lengkap!', 2.2); }
  };
  C.hk.under = () => {
    // papan batas pasar (papan "ARAH PULANG" di ujung kanan sudah dihapus)
    drawSignpost(58 - C.cam, 'PASAR PAGI', '▶');
    // penjual di balik meja kios
    P.vendors.forEach((v) => {
      const x = v.x - C.cam; if (x < -60 || x > 960) return;
      if (NS.pasar[v.key]) { drawVendorNS(v, x, 272 + Math.sin(C.t * 1.6 + v.ph) * 0.8); return; }   // bernapas pelan, badan bawah di balik meja
      c2.save(); c2.beginPath(); c2.rect(x - 60, 0, 120, v.clip); c2.clip();
      drawSpr(v.key, x, 270 + Math.sin(C.t * 1.6 + v.ph) * 0.8, 0.98, false, 0);
      c2.restore();
    });
    // nampan telur di gerobak kios telur
    const tx = QUEST.telur.sx - C.cam;
    if (tx > -100 && tx < 1000) for (let t = 0; t < 2; t++) {
      const bx = tx - 52 + t * 34;
      c2.fillStyle = '#b9875a'; c2.fillRect(bx, 222, 30, 6);
      for (let r = 0; r < 2; r++) for (let e = 0; e < 5; e++) { c2.fillStyle = r ? '#f1dcc0' : '#fbefdc'; c2.beginPath(); c2.ellipse(bx + 3 + e * 6, 220 - r * 3, 2.8, 3.4, 0, 0, 7); c2.fill(); }
    }
    // papan nama kios tujuan
    Object.entries(QUEST).forEach(([k, q]) => {
      const x = q.sx - C.cam; if (x < -80 || x > 980) return;
      c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 46, 152, 92, 24);
      c2.fillStyle = L3.quest[k] ? '#2f7d4a' : '#c8281e'; c2.fillRect(x - 44, 154, 88, 20);
      c2.font = 'bold 12px sans-serif'; c2.textAlign = 'center'; c2.fillStyle = '#fff';
      c2.fillText((L3.quest[k] ? '✓ ' : q.icon + ' ') + q.sign, x, 169); c2.textAlign = 'left';
    });
    // pembeli yang berdiri memilih barang (desain baru) dan yang lalu-lalang
    drawShoppers();
    P.npcs.forEach((n) => { const x = n.x - C.cam; if (x > -60 && x < 960) drawSpr(n.pause > 0 ? n.ik : n.wk, x, n.y, 1.0, n.dir < 0); });
  };
  C.hk.mc = () => {
    if (!C.mc.bag) return false;
    drawMCWithBag(C.mc.x - C.cam, C.cfg.ground, C.cfg.scale, C.mc.flip, C.mc.moving);
    return true;
  };
  C.hk.post = () => {
    // penunjuk arah kios yang belum dikunjungi (di luar layar)
    if (C.mode !== 'walk') return;
    Object.entries(QUEST).forEach(([k, q], i) => {
      if (L3.quest[k]) return;
      const x = q.sx - C.cam; if (x > 0 && x < 900) return;
      const left = x < 0, label = (left ? '◀ ' : '') + q.name + (left ? '' : ' ▶');
      c2.font = 'bold 12px sans-serif'; const w = c2.measureText(label).width + 16;
      const bx = left ? 8 : 892 - w, by = 70 + i * 26;
      c2.fillStyle = 'rgba(255,215,94,.92)'; c2.fillRect(bx, by, w, 20);
      c2.fillStyle = '#1f2a1f'; c2.fillText(label, bx + 8, by + 14);
    });
  };
  pasarWalk();
}

function drawSignpost(x, text, arrow) {
  if (x < -120 || x > 1020) return;
  c2.fillStyle = '#3d2a17'; c2.fillRect(x - 3, 150, 6, 138);
  c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 52, 138, 104, 30);
  c2.fillStyle = '#2f7d4a'; c2.fillRect(x - 50, 140, 100, 26);
  c2.font = 'bold 12px sans-serif'; c2.textAlign = 'center'; c2.fillStyle = '#ffd75e';
  c2.fillText(text + ' ' + arrow, x, 158); c2.textAlign = 'left';
}

function pasarWalk() {
  const list = Object.entries(QUEST).filter(([k]) => !L3.quest[k]).map(([k, q]) => ({
    x: q.sx, r: 70, label: 'Beli di ' + q.label, use: () => buy(k),
  }));
  if (!list.length) {
    startWalk({ obj: 'Belanjaan lengkap! Pulang lewat trotoar (jalan ke kanan)', goal: { x: C.worldW - 90, label: 'JALAN PULANG →', done: () => keBudi('Di ujung pasar...', 'Budi sedang mengeluarkan motor pelanggan dari bengkel.', b2Pertemuan) } });
    return;
  }
  startWalk({ obj: 'Datangi kios: ' + list.length + ' barang lagi · tekan INTERAKSI di depan kios', interact: list });
}

function buy(k) {
  const q = QUEST[k];
  walkTo(C.mc, q.sx - 18, () => {
    C.mc.flip = false;
    say(DLG3[q.dlg], () => {
      L3.quest[k] = true;
      MUS.sfx.item();
      showBanner('✅ ' + q.name + ' sudah dibeli', 2);
      questHud(true);
      const n = Object.keys(L3.quest).length;
      if (n === 3) questDone(); else pasarWalk();
    });
  });
}

function questDone() {
  C.mode = 'idle';
  MUS.sfx.done();
  C.mc.bag = true;
  L3.ov.big = { style: 'quest', p: 'Belanjaan ibu sudah lengkap!', t: 0, dur: 3.4 };
  wait(3.4, pasarWalk);
  // monolog ringan Alek sambil berjalan keluar pasar membawa belanjaan
  [[3.9, 'Akhirnya selesai juga belanjanya.'], [6.6, 'Semoga nggak ada yang ketinggalan.']].forEach(([t, txt]) => wait(t, () => {
    if (C.cfg !== CS.pasar) return;
    bubble(txt, () => [C.mc.x - C.cam, 287 - 105], 2.4, { think: true }); SND.blip('Alek');
  }));
}

/* =====================================================================
   E. PERGANTIAN POV: dari Alek ke pengendara motor
   ===================================================================== */
function l3Pov(skipIntro) {
  L3.reachedRide = true; L3.chosen = null; L3.snaps = []; L3.jamHint = false; L3.vig = 0; L3.helmOff = false; L3.camTarget = null;
  questHud(false); showChoice(false);
  setScene('jalan', { x: 0, light: 'pagi' });
  C.mc.vis = false;
  MUS.amb('crowd', false); MUS.amb('birds', true, 0.3);
  $('#camp-title').textContent = skipIntro ? 'Budi · Pengendara Motor' : 'Trotoar';
  if (!skipIntro) { C.barsTo = 1; MUS.play('pagi', 1); showBanner('🛍️ Alek berjalan pulang lewat trotoar', 2.6); }
  else MUS.play('ride', 1);
  RIDE.start({
    kind: 'normal', intro: !skipIntro,
    onIntroDone: () => {
      C.barsTo = 0; MUS.play('ride', 1.2); MUS.sfx.whoosh();
      RIDE.st.hold = true;
      $('#camp-title').textContent = 'Budi · Pengendara Motor';
      $('#camp-obj').textContent = '🎯 Hindari mobil & motor · W / S pindah jalur';
      cards([{ h: 'POV · BUDI', p: 'Sekarang kamu mengendalikan Budi, si pengendara motor. W = jalur atas, S = jalur bawah. Hindari kendaraan!', ms: 4200, clear: true }], () => { RIDE.st.hold = false; });
    },
    onJam: jamStart,
    onTrotoar: chooseTrotoar,
    onTrotoar2: () => bubble('Nah, lancar!', above(RIDE.w, RIDE.st.r, 105), 1.8),
    onImpact: crash,
    onPatience: endingSabar,
    onFail: () => rideFail(() => l3Pov(true)),
  });
  if (skipIntro) { $('#camp-obj').textContent = '🎯 Hindari mobil & motor · W / S pindah jalur'; }
  else {
    [[0.5, 'Ibu pasti lagi nunggu di rumah.'], [2.5, 'Lumayan juga bawa belanjaan sebanyak ini.'], [4.4, 'Untung tadi semua barangnya masih ada.']].forEach(([t, txt]) => wait(t, () => {
      if (RIDE.st && RIDE.st.mc && RIDE.st.phase === 'intro') { bubble(txt, above(RIDE.w, RIDE.st.mc, 100), 2.0, { think: true }); SND.blip('Alek'); }
    }));
  }
}

/* =====================================================================
   PASAR: penjual & pembeli baru
   ===================================================================== */
const PASAR_K = 0.57;
const VENDOR_TALK = { ibuDagang: 3, bapakDagang: 3, sayur: 2, makanan: 1, jajanan: 2, remajaJual: 3 };
function drawVendorNS(v, x, y) {
  const talking = (v.talkT && C.t < v.talkT) || (C.dlg && C.type && !C.type.done && v.who && C.type.who === v.who);
  const f = talking ? VENDOR_TALK[v.key] : (v.key === 'remajaJual' ? nsSeq([0, 0, 1, 2, 1], 0.9, v.ph) : nsSeq([0, 0, 0, 1, 0], 0.7, v.ph));
  return drawNS('pasar', v.key, f, x, y, PASAR_K, false, { clip: v.clip });
}
// pembeli yang berdiri memilih barang di depan kios
const PASAR_SHOPPERS = [
  { n: 'ibuBeli', x: 690, seq: [0, 1, 2, 1], flip: false }, { n: 'remajaCewek', x: 1380, seq: [1, 2, 2, 1], flip: true },
  { n: 'bapakBeli', x: 1960, seq: [0, 2, 0, 3], flip: false }, { n: 'ibuBeli', x: 2620, seq: [2, 1, 2], flip: true },
  { n: 'remajaCewek', x: 3150, seq: [2, 1, 2], flip: false },
];
function drawShoppers() {
  PASAR_SHOPPERS.forEach((p, i) => {
    const x = p.x - C.cam; if (x < -80 || x > 980) return;
    drawNS('pasar', p.n, nsSeq(p.seq, 0.7, i * 1.7), x, 282, PASAR_K, p.flip);
  });
}
