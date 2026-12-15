/* =====================================================================
   BAB 3 · KEJADIAN DI JALAN & ENDING (Alek dan Budi)
   Macet -> pilihan naik trotoar / tetap di jalan -> tabrakan -> KABUR atau BANTU Alek
   -> ENDING 01 (melarikan diri), ENDING 02 (bertanggung jawab), ENDING 03 (bersabar).
   Teks ending ada di ENDINGS / ENDINGS_BUDI. Layar akhir: finishEnding().
   ===================================================================== */

// Teks ending versi cerita Budi (nomor ending & penyimpanannya sama)
const ENDINGS_BUDI = {
  1: { h: 'ENDING 01 — MELARIKAN DIRI', p: '"Satu keputusan untuk melarikan diri justru membawanya pada konsekuensi yang lebih besar."' },
};
const ENDINGS = {
  1: { h: 'ENDING 01 — MELARIKAN DIRI', p: '"Kecelakaan mungkin terjadi dalam sekejap, tetapi tanggung jawab tidak bisa ditinggalkan begitu saja."' },
  2: { h: 'ENDING 02 — BERTANGGUNG JAWAB', p: '"Kesalahan tidak bisa dihapus begitu saja, tetapi kita selalu punya kesempatan untuk bertanggung jawab."' },
  3: { h: 'ENDING 03 — MEMILIH UNTUK BERSABAR', p: '"Keselamatan orang lain lebih penting daripada sampai lebih cepat."' },
};

function drawJamHint() {
  const st = RIDE.st; if (!st) return;
  const k = Math.min(1, st.phaseT / JAM_DECIDE_SEC);
  c2.save();
  c2.fillStyle = 'rgba(14,22,16,.78)'; c2.fillRect(150, 300, 600, 46);
  c2.font = 'bold 14px sans-serif'; c2.textAlign = 'center'; c2.fillStyle = '#ffd75e';
  c2.fillText('▲ W : naik ke trotoar lewat celah kanstin', 450, 318);
  c2.fillStyle = '#fff'; c2.fillText('atau jangan tekan apa-apa: tetap menunggu di jalan', 450, 337);
  c2.fillStyle = 'rgba(255,255,255,.25)'; c2.fillRect(150, 343, 600, 3);
  c2.fillStyle = '#fff'; c2.fillRect(150, 343, 600 * k, 3);
  c2.restore();
}

function l3RideCheckpoint() { go(() => l3Pov(false)); }

function rideFail(retry) {
  MUS.stop(0.6);
  wait(0.6, () => {
    C.paused = true;
    openOverlay('HATI-HATI DI JALAN!', '<p>Terlalu sering tersenggol kendaraan lain. Atur posisi motor dengan <b>W</b> (jalur atas) dan <b>S</b> (jalur bawah).</p>',
      [['↻ COBA LAGI', () => { C.paused = false; C.last = performance.now(); go(retry); }, 'y'], ['🏠 KEMBALI KE MENU', () => { C.paused = false; showScreen('menu'); }, 'r']]);
  });
}

/* =====================================================================
   F. KEMACETAN: pilihan pemain
   ===================================================================== */
function jamStart() {
  const w = RIDE.w, r = RIDE.st.r;
  $('#camp-obj').textContent = '🚦 Macet total. Apa yang akan kamu lakukan?';
  const st = RIDE.st;
  const look = (a, sec) => { if (L3.chosen) return; st.forceAnim = a; r.frame = 0; wait(sec, () => { if (st.forceAnim === a) { st.forceAnim = null; r.frame = undefined; } }); };
  bubble('Aduh... macet total.', above(w, r, 105), 2.6, { think: true });
  wait(0.6, () => look('nolehKanan', 1.8));            // melihat antrean kendaraan
  wait(3.4, () => { if (!L3.chosen) bubble('Bisa telat nih kalau nunggu begini.', above(w, r, 105), 2.8, { think: true }); });
  wait(7.0, () => { if (!L3.chosen) { bubble('Trotoarnya kosong, tuh...', above(w, r, 105), 3, { think: true }); look('nolehKiri', 2.6); } });   // melirik trotoar
  wait(1.2, () => { if (!L3.chosen) L3.jamHint = true; });
  L3.snaps[2] = null;
}

function chooseTrotoar() {
  L3.chosen = 'trotoar'; L3.jamHint = false;
  L3.ov.bubbles = [];
  const st = RIDE.st, w = RIDE.w;
  st.forceAnim = null; st.r.frame = undefined;
  st.chose = true;
  $('#camp-obj').textContent = '';
  if (budiMode()) return budiTrotoar(st, w);
  const mc = { kind: 'mc', wx: st.r.wx + 760, wy: LANE_Y[0], bag: true, moving: true, v: 46, walker: true, z: 1 };
  w.actors.push(mc);
  bubble('Lewat trotoar aja, biar cepat.', above(w, st.r, 105), 2);
  wait(0.6, () => { L3.snaps[2] = snapCanvas(); });
  RIDE.climb(mc);
  setRideControls(false);
}

/* Cerita Budi, pilihan A: THIS ACTION WILL HAVE CONSEQUENCES, pejalan kaki menepi, Alek tidak terlihat oleh Budi */
function budiTrotoar(st, w) {
  if (L3.jamChoice || L3.choiceOpen) { L3.jamChoice = false; L3.choiceOpen = false; showChoice(false); resetChoiceLabels(); }
  setRideControls(false);
  MUS.sfx.stinger();
  L3.ov.big = { style: 'conseq', t: 0, dur: 3.2 };
  st.hold = true;
  wait(3.4, () => {
    const mc = { kind: 'mc', wx: st.r.wx + 1500, wy: LANE_Y[0], bag: true, moving: true, v: 46, walker: true, z: 1 };
    w.actors.push(mc);
    const peds = budiTrotoarPeds(w, st.r);
    const base = C.hk.update;
    C.hk.update = (dt) => { base(dt); budiPedsUpdate(peds); };
    bubble('Permisi, permisi!', above(w, st.r, 105), 1.8); SND.blip('Budi');
    [[2.0, 'Aduh, sempit banget.'], [3.8, 'Sebentar lagi juga sampai.'], [5.5, 'Yang penting bisa lewat dulu.']].forEach(([t, txt]) => wait(t, () => {
      if (st.phase === 'trotoar' || st.phase === 'climb') { bubble(txt, above(w, st.r, 105), 1.6, { think: true }); SND.blip('Budi'); }
    }));
    wait(0.6, () => { L3.snaps[2] = snapCanvas(); });
    RIDE.climb(mc);
  });
}

/* ---------- Tabrakan ---------- */
function crash() {
  const st = RIDE.st;
  st.quiet = true;
  L3.snaps[0] = snapCanvas();
  L3.ov.flash = 0.9;
  MUS.cut(); MUS.sfx.impact(); MUS.amb('traffic', false); MUS.amb('birds', false);
  C.barsTo = 1;
  wait(1.1, () => { L3.ov.fade = 1; L3.ov.fadeTo = 1; MUS.sfx.ring(); });   // layar gelap sesaat
  wait(3.4, () => {
    MUS.amb('traffic', true, 0.3); MUS.amb('wind', true, 0.6);
    fadeCanvas(0, 1.6);
  });
  wait(5.4, () => { L3.snaps[1] = snapCanvas(); });
  wait(6.0, () => {   // G. hentikan semua, tampilkan pilihan
    if (budiMode()) { L3.ov.big = { h: 'Apa yang akan Budi lakukan?', size: 24, y: 150, t: 0, dur: Infinity }; return; }
    L3.ov.big = { style: 'conseq', t: 0, dur: Infinity };
    MUS.sfx.stinger();
  });
  wait(budiMode() ? 7.0 : 8.2, () => { resetChoiceLabelsSafe(); showChoice(true); });
}

function resetChoiceLabelsSafe() { if (typeof resetChoiceLabels === 'function') resetChoiceLabels(); }
function showChoice(on) {
  const el = $('#camp-choice');
  el.classList.toggle('on', !!on);
  if (on) { L3.choiceOpen = true; $('#ch-kabur').disabled = false; $('#ch-bantu').disabled = false; }
  // putar ulang ending dari menu: pilihan diambil otomatis sesuai ending yang dipilih
  if (on && typeof PILIH !== 'undefined' && PILIH.path && PILIH.path.length) {
    const c = PILIH.path.shift();
    wait(1.6, () => choose(c));
  }
}
function choose(c) {
  if (!L3.choiceOpen || C.paused) return;   // pilihan hanya diproses satu kali
  L3.choiceOpen = false;
  $('#ch-kabur').disabled = true; $('#ch-bantu').disabled = true;
  showChoice(false);
  if (L3.jamChoice) {   // cerita Budi: pilihan saat macet (1 = naik trotoar, 2 = tetap di jalan)
    L3.jamChoice = false; resetChoiceLabels();
    if (RIDE.st) RIDE.st.chose = true;
    if (c === 'kabur') chooseTrotoar(); else endingSabar();
    return;
  }
  L3.ov.big = null;
  L3.chosen = c;
  MUS.amb('wind', false);
  if (c === 'kabur') endingKabur(); else endingBantu();
}
$('#ch-kabur').onclick = () => choose('kabur');
$('#ch-bantu').onclick = () => choose('bantu');
addEventListener('keydown', (e) => {
  if (!L3.choiceOpen) return;
  if (e.code === 'Digit1' || e.code === 'Numpad1') choose('kabur');
  if (e.code === 'Digit2' || e.code === 'Numpad2') choose('bantu');
});


/* Pemotor turun dari motor: animasi 'turun' (3 frame), lalu motor diparkir dan pemotor berjalan kaki.
   done(foot) menerima aktor pemotor yang berjalan kaki. */
function dismount(st, w, wy, done, o) {
  o = o || {};
  const r = st.r;
  st.forceAnim = 'turun'; r.frame = 0;
  wait(0.4, () => { r.frame = 1; });
  wait(0.8, () => { r.frame = 2; });
  wait(1.25, () => {
    r.hidden = true; st.forceAnim = null;
    const s = DEPTH(r.wy);
    const motor = { kind: 'motorKosong', wx: r.wx, wy: r.wy, z: 0 };
    const helm = !o.noHelm;
    const foot = { kind: 'spr', key: helm ? 'pmIdle' : 'pkIdle', walkKey: helm ? 'pmWalk' : 'pkWalk', talkKey: helm ? 'pmTalk' : 'pkTalk',
      wx: r.wx + 16 * s, wy: (wy || r.wy) + 2, z: 4, flip: !!o.flip };
    w.actors.push(motor, foot);
    done(foot, motor);
  });
}
// ganti pose aktor; anim sekali jalan (menoleh, kaget) dimulai dari frame pertama
function pose(a, key) { a.key = key; a.t0 = C.t; }

/* =====================================================================
   H. ENDING 01 — KABUR
   ===================================================================== */
function endingKabur() {
  const st = RIDE.st, w = RIDE.w, r = st.r, mc = st.mcA;
  const warga = { kind: 'spr', key: 'p1Idle', walkKey: 'p1Walk', wx: r.wx - 560, wy: LANE_Y[0] + 2, v: 0, walker: true, z: 2 };
  w.actors.push(warga);
  say([{ w: 'Budi', t: 'Astaga... apa yang baru saja aku lakukan?' }], () => {
    warga.moving = true; warga.v = 190;
    wait(0.8, () => say([{ w: 'Warga', t: 'WOI! BERHENTI! ADA ORANG KECELAKAAN!' }], () => {
      say([{ w: 'Budi', t: 'Aku harus pergi dari sini...' }], () => {
        st.forceAnim = 'nolehKiri'; r.frame = 0;   // menoleh ke belakang, ke arah Alek
        wait(1.6, () => {
          MUS.sfx.revUp(); st.engineOff = false; MUS.engine(true, 0.8);
          st.camLock = true; st.forceAnim = 'akselerasi'; r.frame = undefined; st.quiet = true;
          st.phase = 'flee'; st.speed = 0;
          C.hk.update = (dt) => { RIDE.update(dt); st.speed = Math.min(380, st.speed + 260 * dt); if (r.wx - w.camX > 1000 && !r.hidden) { r.hidden = true; st.engineOff = true; MUS.engine(false); } };
          wait(1.2, () => { MUS.play('kabur', 2); MUS.setIntensity(0.1); });
          // warga berdatangan menolong Alek
          const kneel = () => { warga.moving = false; warga.v = 0; warga.key = 'p1Kneel'; warga.flip = false; bubble('Dek! Dek, bisa dengar?', above(w, warga, 80), 2.6); };
          const stopAt = mc.wx - 60;
          const iv = setInterval(() => { if (warga.wx >= stopAt) { warga.wx = stopAt; clearInterval(iv); kneel(); } }, 30);
          const ibuW = { kind: 'spr', key: 'w2Idle', walkKey: 'w2Walk', wx: w.camX - 60, wy: LANE_Y[0] - 4, v: 120, walker: true, moving: true, z: 1 };
          const p2 = { kind: 'spr', key: 'p2Idle', walkKey: 'p2Walk', wx: w.camX + 980, wy: LANE_Y[0] + 4, v: -140, walker: true, moving: true, flip: true, z: 3 };
          wait(1.6, () => { w.actors.push(ibuW, p2); });
          wait(4.0, () => { ibuW.moving = false; ibuW.v = 0; ibuW.phone = true; bubble('Halo, ambulans? Ada kecelakaan di trotoar!', above(w, ibuW, 90), 3); MUS.amb('siren', true, 0.5); });
          wait(3.6, () => { p2.moving = false; p2.v = 0; bubble('Tolong! Panggil bantuan!', above(w, p2, 95), 2.4); });
          wait(7.4, () => { L3.snaps[3] = snapCanvas(); L3.siteActors = { mcX: mc.wx, wargaX: warga.wx, ibuWX: ibuW.wx, p2X: p2.wx, camX: w.camX }; });
          wait(9.0, () => slowCut(1.0, kaburRide));
        });
      });
    }));
  });
}

/* Gameplay setelah melarikan diri: rintangan + kilas balik */
function kaburRide() {
  setScene('jalan', { x: 0, light: 'muram' });
  C.mc.vis = false;
  MUS.play('kabur', 1); MUS.amb('siren', false); MUS.setIntensity(0.3);
  $('#camp-title').textContent = 'Budi · Pengendara Motor';
  $('#camp-obj').textContent = '🎯 Hindari kendaraan · W / S pindah jalur';
  L3.vig = 0;
  RIDE.start({
    kind: 'kabur', flash: true,
    onFail: () => rideFail(kaburRide),
    onEnd: () => kaburStop(),
  });
  const base = C.hk.update;
  C.hk.update = (dt) => {   // makin lama makin kehilangan fokus
    base(dt);
    const st = RIDE.st; if (!st) return;
    const k = st.prog / st.progMax;
    L3.vig = Math.max(0, (k - 0.55) / 0.45) * 0.8;
    if (budiMode() && !st.budiCrash && (k > 0.72 || st.phase === 'end' || st.phase === 'park')) budiKaburCrash();   // cerita Budi: tidak fokus -> kecelakaan
  };
  if (budiMode()) {   // monolog rasa bersalah
    [[4, 'Seharusnya aku berhenti.'], [11, 'Apa keadaan dia baik-baik aja?'], [18, 'Kenapa bayangan itu terus muncul?'], [25, 'Fokus, Bud. Fokus dulu.'], [31, 'Gimana kalau dia kenapa-kenapa?']].forEach(([t, txt]) => wait(t, () => {
      const st = RIDE.st; if (!st || st.budiCrash || st.phase === 'fail') return;
      bubble(txt, above(RIDE.w, st.r, 105), 2.6, { think: true, dark: true }); SND.blip('Budi');
    }));
  }
}

/* Pengendara berhenti di pinggir jalan */
function kaburStop() {
  const st = RIDE.st, w = RIDE.w, r = st.r;
  L3.camTarget = null;
  MUS.stop(4); MUS.amb('traffic', true, 0.35); MUS.amb('wind', true, 0.8);
  $('#camp-obj').textContent = '';
  setRideControls(false);
  C.barsTo = 1;
  wait(1.4, () => dismount(st, w, LANE_Y[1] - 4, (foot) => {
    // berdiri sebentar dengan kepala tertunduk, melepas helm, lalu duduk di tepi trotoar
    pose(foot, 'pmSad'); foot.talkKey = null;
    wait(1.6, () => {
      foot.hidden = true;
      L3.helmOff = true;
      st.sitA = { kind: 'spr', key: 'pkSit', frame: 1, wx: foot.wx - 40, wy: 300, z: 1, noShadow: true };
      w.actors.push(st.sitA, { kind: 'helm', wx: foot.wx, wy: 298, z: 1, noShadow: true });
      L3.camTarget = { wx: st.sitA.wx + 10, wy: 300 - 45, zoom: 1.7 };
    });
  }));
  C.hk.update = (dt) => {
    RIDE.update(dt);
    L3.vig = Math.max(0, L3.vig - dt * 0.3);
    if (L3.camTarget) focusCam(w, L3.camTarget.wx, L3.camTarget.wy, L3.camTarget.zoom, Math.min(1, dt * 0.8));
    if (st.sitA) st.sitA.frame = Math.sin(C.t * 0.7) > 0.85 ? 0 : 1;   // gelisah: sesekali mengangkat kepala
  };
  const P = (t) => [{ w: 'Budi', t }];
  wait(5.0, () => say(P('Kenapa tadi aku malah pergi?'), () =>
    wait(1.8, () => say(P('Aku seharusnya berhenti...'), () =>
      wait(2.0, () => say(P('Apa keadaan dia sekarang baik-baik saja?'), () =>
        wait(2.2, () => parallelScenes())))))));
}

/* ---------- Adegan paralel: pengendara · Alek & warga · Ibu ---------- */
function sceneRider(final) {
  const st = RIDE.st, w = RIDE.w;
  setScene('jalan', { x: 0, light: 'muram' });
  C.mc.vis = false; C.barsTo = 1; C.mode = 'cine';
  MUS.amb('wind', true, 0.9); MUS.amb('traffic', true, 0.25); MUS.amb('siren', false); MUS.amb('crowd', false);
  $('#camp-title').textContent = 'Di pinggir jalan';
  C.hk = { draw: () => drawWorld(w), noCam: true, update: (dt) => {
    if (st.sitA) st.sitA.frame = Math.sin(C.t * 0.6) > 0.9 ? 0 : 1;
    if (final && st.sitA) focusCam(w, st.sitA.wx + 10, 255, 1.25, dt * 0.25);
  } };
}

function sceneSite(late) {
  const s = L3.siteActors || { mcX: 1000, wargaX: 940, ibuWX: 860, p2X: 1100, camX: 700 };
  setScene('jalan', { x: 0, light: 'muram' });
  C.mc.vis = false; C.barsTo = 1; C.mode = 'cine';
  $('#camp-title').textContent = 'Di trotoar tempat kejadian';
  const w = newWorld({ camX: s.camX });
  const mcA = { kind: 'mc', pose: 'lie', wx: s.mcX, wy: LANE_Y[0] };
  const wg = { kind: 'spr', key: 'p1Kneel', wx: s.wargaX, wy: LANE_Y[0] + 2 };
  const w2 = { kind: 'spr', key: 'w2Idle', wx: s.ibuWX, wy: LANE_Y[0] - 4, phone: !late };
  const p2 = { kind: 'spr', key: 'p2Idle', wx: s.p2X, wy: LANE_Y[0] + 4, flip: true };
  w.actors.push(mcA, wg, w2, p2);
  RIDE.w && RIDE.w.fx.filter((f) => f.item).forEach((f) => w.fx.push(f));
  // kendaraan lewat pelan di jalan
  const cars = [];
  for (let i = 0; i < 5; i++) cars.push({ kind: i % 2 ? 'motor' : 'car', key: CAR_KEYS[(i * 3) % 8], skin: MOTOR_SKINS[1 + i % 4], anim: 'jalan', wx: s.camX - 200 + i * 300, wy: LANE_Y[1 + i % 2], v: 40 + i * 6, len: 100 });
  w.actors.push(...cars);
  MUS.amb('wind', true, 0.4); MUS.amb('crowd', true, 0.35); MUS.amb('siren', true, late ? 1.4 : 0.7);
  let ibu = null;
  if (late) {   // Ibu datang berlari
    ibu = { kind: 'spr', key: IBU_ANIM.walk, wx: s.camX - 60, wy: LANE_Y[0] - 2, v: 210, walker: true };
    w.actors.push(ibu);
  }
  C.hk = { draw: () => drawWorld(w), noCam: true, update: (dt) => {
    cars.forEach((c) => { c.wx += c.v * dt; });
    if (ibu && ibu.v) { ibu.wx += ibu.v * dt; if (ibu.wx > s.mcX - 70) { ibu.v = 0; ibu.key = IBU_ANIM.sad; bubble('Nak...!', above(w, ibu, 92), 3); } }
  } };
  return { w, mcA, wg, w2, p2 };
}

function sceneIbu() {
  setScene('rumah', { x: 1200, light: 'pagi' });
  C.mc.vis = false; C.mode = 'cine'; C.barsTo = 1;
  $('#camp-title').textContent = 'Di rumah';
  MUS.amb('wind', false); MUS.amb('siren', false); MUS.amb('crowd', false); MUS.amb('traffic', false); MUS.amb('birds', true, 0.25);
  C.camFix = 600;
  Object.assign(C.ibu, { vis: true, x: 640, flip: true, lock: null, sp: 220 });
  let phone = false;
  C.hk.over = () => { if (phone && C.ibu.vis) { const x = C.ibu.x - C.cam + (C.ibu.flip ? -8 : 8), y = CS.rumah.ground - IBU_H * CS.rumah.scale * 0.8; c2.fillStyle = '#1f2a1f'; c2.fillRect(x - 4, y, 8, 14); c2.fillStyle = '#7fd0ff'; c2.fillRect(x - 3, y + 2, 6, 8); } };
  const ip = () => [C.ibu.x - C.cam, CS.rumah.ground - IBU_H * CS.rumah.scale - 10];
  wait(1.0, () => MUS.sfx.phone());
  wait(2.4, () => MUS.sfx.phone());
  wait(3.6, () => { phone = true; C.ibu.flip = false; bubble('Halo?', ip, 1.8); });
  wait(5.6, () => { C.ibu.lock = 'shock'; bubble('Apa?! Anak saya...?', ip, 2.4); });
  wait(8.4, () => { phone = false; C.ibu.lock = null; walkTo(C.ibu, CS.rumah.door, () => { C.ibu.vis = false; }); });
}

function parallelScenes() {
  const seq = [
    [() => sceneSite(false), 6.5],
    [() => sceneIbu(), 10.5],
    [() => sceneRider(false), 5.5],
    [() => sceneSite(true), 7],
    [() => sceneRider(true), 0],
  ];
  let i = 0;
  const next = () => {
    if (i >= seq.length) return;
    const [fn, dur] = seq[i++];
    // pewaktu dipasang SETELAH adegan baru dibuat (setScene menghapus pewaktu lama)
    slowCut(1.1, () => {
      fn();
      if (dur) wait(dur, next);
      else wait(5.5, () => { MUS.stop(4); fadeCanvas(1, 3.5, () => finishEnding(1)); });
    });
  };
  next();
}

/* =====================================================================
   I. ENDING 02 — BANTU Alek
   ===================================================================== */
function endingBantu() {
  const st = RIDE.st, w = RIDE.w, r = st.r, mc = st.mcA;
  MUS.play('rs', 3); MUS.setIntensity(0);
  L3.helmOff = false;
  const walkA = (a, x, sp, done) => { a.moving = true; a.flip = x < a.wx; const dir = Math.sign(x - a.wx); a.v = dir * sp; a.walker = true; const iv = setInterval(() => { if ((dir > 0 && a.wx >= x) || (dir < 0 && a.wx <= x)) { clearInterval(iv); a.wx = x; a.v = 0; a.moving = false; if (done) done(); } }, 20); };
  // pengendara turun dari motor lalu menghampiri Alek
  dismount(st, w, LANE_Y[0] + 3, (rd, motor) => {
    walkA(rd, mc.wx + 44, 150, () => {
      rd.flip = true; pose(rd, 'pmShock');
      wait(0.7, () => {
        pose(rd, 'pmIdle');
        say([{ w: 'Budi', t: 'Dek! Kamu dengar saya?' }, { w: 'Budi', t: 'Tolong! Ada yang bisa bantu?' }], () => {
          pose(rd, 'pmSad');   // panik & merasa bersalah
          bubble('Ya ampun... ini salahku...', above(w, rd, 95), 2.4, { think: true });
          const wg = { kind: 'spr', key: 'p2Idle', walkKey: 'p2Walk', wx: w.camX - 60, wy: LANE_Y[0] + 1, z: 2 };
          w.actors.push(wg);
          walkA(wg, mc.wx - 44, 200, () => {
            wg.key = 'p2Kneel'; wg.flip = false;
            pose(rd, 'pmIdle');
            if (budiMode()) {
              say([
                { w: 'Warga', t: 'Saya bantu. Ayo, kita panggil bantuan!' },
                { w: 'Budi', t: 'Saya yang nabrak dia. Tolong bantu dia.' },
                { w: 'Warga', t: 'Jangan diangkat sembarangan dulu, Mas. Dek, bisa gerakin badan? Ada yang sakit banget?' },
                { w: 'Alek', t: 'Bisa, Bang... cuma kaki saya sakit.', f: 2 },
                { w: 'Warga', t: 'Ya udah, pelan-pelan. Rumah sakitnya dekat, bawa pakai motor aja. Saya bantu pegangin.' },
              ], () => helpUp(st, w, mc, rd, wg, motor, walkA));
              return;
            }
            say([{ w: 'Warga', t: 'Saya bantu. Ayo kita bawa ke rumah sakit!' }], () => helpUp(st, w, mc, rd, wg, motor, walkA));
          });
        });
      });
    });
  });
}

function helpUp(st, w, mc, rd, wg, motor, walkA) {
  // Alek dibantu bangun pelan-pelan
  mc.pose = 'kneel';
  wg.key = 'p2Idle';
  wait(1.3, () => {
    mc.pose = null; mc.bag = false; mc.flip = false; mc.hurt = true;   // berdiri sambil menahan sakit
    rd.wx = mc.wx + 30; wg.wx = mc.wx - 30;
    bubble('Pelan-pelan, Dek...', above(w, wg, 95), 2);
    wait(1.0, () => {
      // berjalan bersama menuju motor (pelan)
      const tx = motor.wx - 30;
      [mc, rd, wg].forEach((a, i) => walkA(a, tx + (i === 0 ? 0 : i === 1 ? 34 : -34), 38));
      mc.moving = true;
      const iv = setInterval(() => {
        if (!mc.moving && !rd.moving) {
          clearInterval(iv);
          // naik motor: Alek dibonceng
          mc.hidden = true; rd.hidden = true; motor.hidden = true;
          Object.assign(st.r, { hidden: false, passenger: true, wx: motor.wx + 10 * DEPTH(motor.wy), wy: LANE_Y[0], flip: false, rot: 0, frame: undefined });
          st.forceAnim = null; st.engineOff = false;
          MUS.sfx.revUp(); MUS.engine(true, 0.3);
          wg.flip = false;
          bubble('Hati-hati di jalan!', above(w, wg, 95), 2.2);
          wait(2.4, () => slowCut(1.0, bantuRide));
        }
      }, 50);
    });
  });
}

function bantuRide() {
  setScene('jalan', { x: 0, light: 'pagi' });
  C.mc.vis = false;
  MUS.play('bantu', 1); MUS.amb('wind', false); MUS.amb('traffic', true, 0.8);
  $('#camp-title').textContent = 'Menuju Rumah Sakit';
  $('#camp-obj').textContent = '🎯 Bawa Alek ke rumah sakit · W / S pindah jalur';
  RIDE.start({ kind: 'bantu', passenger: true, onFail: () => rideFail(bantuRide), onEnd: hospital });
  if (budiMode()) {
    [[3, 'Bertahan ya, Dek.'], [11, 'Sebentar lagi sampai.'], [20, 'Aku harus pastiin kamu dapat pertolongan.'], [29, 'Tolong jangan sampai terjadi apa-apa.']].forEach(([t, txt]) => wait(t, () => {
      const st = RIDE.st; if (!st || st.phase === 'fail') return;
      bubble(txt, above(RIDE.w, st.r, 110), 2.6); SND.blip('Budi');
    }));
  }
}

/* ---------- Cutscene rumah sakit ---------- */
function hospital() {
  const st = RIDE.st, w = RIDE.w, r = st.r;
  setRideControls(false);
  $('#camp-obj').textContent = '';
  C.barsTo = 1;
  MUS.play('rs', 2.5); MUS.amb('traffic', true, 0.3);
  const door = w.hospTile * TILE_W + 555;
  const p1 = { kind: 'spr', key: 'petIdle', walkKey: 'petWalk', wx: door - 30, wy: 268, alpha: 0, z: 1 };
  const p2 = { kind: 'spr', key: 'petIdle', walkKey: 'petWalk', wx: door + 60, wy: 268, alpha: 0, z: 1 };
  const tandu = { kind: 'stretcher', wx: door + 15, wy: 272, z: 5, hidden: true };
  const move = (list, dx, dy, sec, done) => {
    const from = list.map((a) => [a.wx, a.wy]); let t = 0;
    list.forEach((a) => { a.moving = true; if (dx) a.flip = dx < 0; });
    const iv = setInterval(() => {
      t += 0.02; const k = Math.min(1, t / sec);
      list.forEach((a, i) => { a.wx = from[i][0] + dx * k; a.wy = from[i][1] + dy * k; });
      if (k >= 1) { clearInterval(iv); list.forEach((a) => { a.moving = false; }); if (done) done(); }
    }, 20);
  };
  wait(0.6, () => dismount(st, w, LANE_Y[1] - 4, (rd) => {
    r.passenger = false;
    const mcA = { kind: 'mc', wx: r.wx - 34, wy: LANE_Y[1] - 6, z: 2, flip: false, hurt: true };
    w.actors.push(mcA);
    // pengendara memapah Alek naik ke trotoar
    wait(0.5, () => move([rd, mcA], -10, -(LANE_Y[1] - 4 - 284), 1.4, () => { rd.flip = true; }));
    // petugas keluar membawa tandu dorong
    wait(1.2, () => {
      w.actors.push(p1, p2, tandu); tandu.hidden = false;
      let a = 0; const iv = setInterval(() => { a = Math.min(1, a + 0.05); p1.alpha = p2.alpha = a; if (a >= 1) clearInterval(iv); }, 30);
      move([p1, p2, tandu], (mcA.wx - 20) - door, 14, 2.4, () => {
        p1.flip = false; p2.flip = true;
        say([{ w: 'Budi', t: budiMode() ? 'Tolong bantu dia. Saya yang menabrak dia.' : 'Tolong bantu dia, saya yang menabraknya.' }, { w: 'Petugas', t: 'Baik, kami akan segera menanganinya.' }], () => {
          mcA.hidden = true; tandu.withMC = true; MUS.sfx.thud();
          stillSet('tandu', { zoom: 0.07, speed: 2.4 }); showBanner('🏥 Alek dibawa masuk ke IGD...', 3.4);
          wait(3.7, () => stillSet(null, { speed: 2.2 }));
          wait(0.8, () => {
            move([p1, p2, tandu], door - tandu.wx, -14, 2.6, () => {
              let al = 1; const iv2 = setInterval(() => { al = Math.max(0, al - 0.05); p1.alpha = p2.alpha = al; tandu.hidden = al <= 0; if (al <= 0) clearInterval(iv2); }, 30);
            });
            // pengendara menoleh ke arah pintu IGD, lalu menunggu dengan cemas menghadap depan
            wait(0.6, () => { rd.flip = false; pose(rd, 'pmTurn'); });
            wait(3.6, () => {
              pose(rd, 'pmDepan'); rd.talkKey = null;
              L3.camTarget = { wx: rd.wx, wy: rd.wy - 50, zoom: 1.55 };
              C.hk.update = (dt) => { RIDE.update(dt); const T = L3.camTarget; focusCam(w, T.wx, T.wy, T.zoom, Math.min(1, dt * 0.9)); };
              wait(1.8, () => say([{ w: 'Budi', t: 'Semoga dia baik-baik saja...' }], () => { pose(rd, 'pmSad'); wait(1.6, () => slowCut(1.3, waitingRoom)); }));
            });
          });
        });
      });
    });
  }));
}

function waitingRoom() {
  L3.helmOff = true;
  setScene('rsDalam', { x: 0, light: 'rs' });
  C.mc.vis = false; C.mode = 'cine'; C.barsTo = 1;
  C.camFix = 330 + 40;
  $('#camp-title').textContent = 'Ruang Tunggu IGD';
  MUS.play('rs'); MUS.amb('traffic', false); MUS.amb('monitor', true, 1);
  const seatX = 389, seatY = 230;
  C.hk.under = () => {
    const x = seatX - C.cam;
    if (budiMode() && typeof drawBS === 'function' && BS.dudukTunggu && BS.dudukTunggu.img) drawBS(BUDI.callPhone && BS.hpDuduk && BS.hpDuduk.img ? 'hpDuduk' : BUDI.callPhone ? 'duduk' : 'dudukTunggu', BUDI.callPhone ? [0, 1, 2, 1][Math.floor(C.t * 1.5) % 4] : Math.floor(C.t * 0.8) % 4, x, 0, 1.35, false, { seat: seatY + 4 });
    else drawSpr('pkSit', x, seatY + 25, 1.35, false, Math.sin(C.t * 0.5) > 0.8 ? 0 : 1);
    // helm diletakkan di kursi sebelah
    const hx = seatX + 46 - C.cam, hy = seatY + 2;
    c2.fillStyle = '#16161c'; c2.beginPath(); c2.ellipse(hx, hy - 10, 14, 12, 0, Math.PI, 0); c2.fill();
    c2.fillStyle = '#3a3c46'; c2.beginPath(); c2.ellipse(hx, hy - 10, 12.5, 10.5, 0, Math.PI, 0); c2.fill();
    c2.fillStyle = '#0e0e12'; c2.fillRect(hx + 2, hy - 14, 11, 4);
  };
  if (budiMode()) {   // cerita Budi: menelepon Ibu, lalu kabar dari petugas
    C.ibu.skin = 'budi';
    const pet = budiWaitingCall();
    const base = C.hk.under;
    C.hk.under = () => {
      base();
      if (BUDI.callPhone && !(BS.hpDuduk && BS.hpDuduk.img)) drawPhone(seatX - C.cam + 16, seatY - 46, 1.3);
      if (pet.vis) drawSpr('petIdle', 520 - C.cam, CS.rsDalam.ground, CS.rsDalam.scale, true);
    };
    return;
  }
  wait(5.5, () => { MUS.stop(5); fadeCanvas(1, 4, () => finishEnding(2)); });
}

/* =====================================================================
   F (kemungkinan pertama). ENDING 03 — MEMILIH UNTUK BERSABAR
   ===================================================================== */
function endingSabar() {
  L3.chosen = 'sabar'; L3.jamHint = false;
  setRideControls(false);
  $('#camp-obj').textContent = '';
  const st = RIDE.st, w = RIDE.w;
  if (L3.jamChoice || L3.choiceOpen) { L3.jamChoice = false; L3.choiceOpen = false; showChoice(false); resetChoiceLabelsSafe(); }
  const lines = budiMode() ? [
    { w: 'Budi', t: 'Aduh, lama banget.' },
    { w: 'Budi', t: 'Tapi trotoar bukan buat kendaraan.' },
    { w: 'Budi', t: 'Kasihan orang yang lagi jalan kaki kalau aku lewat sana.' },
    { w: 'Budi', t: 'Mending sabar sedikit daripada bikin masalah.' },
  ] : DLG3.sabar;
  say(lines, () => {
    MUS.play('sabar', 3); MUS.amb('traffic', true, 0.6); st.quiet = true;
    RIDE.release();
    showBanner('🚦 Kemacetan mulai terurai', 2.6);
    // Alek tetap aman berjalan di trotoar
    const mc = { kind: 'mc', wx: st.r.wx + 980, wy: LANE_Y[0], bag: true, moving: true, v: 46, walker: true, z: 1 };
    w.actors.push(mc);
    wait(7.5, () => bubble('Hati-hati, Dek.', above(w, st.r, 105), 2.2));
    wait(13, () => { MUS.stop(4); fadeCanvas(1, 3.2, () => finishEnding(3)); });
  });
}

/* =====================================================================
   Layar akhir ending
   ===================================================================== */
function finishEnding(n) {
  PILIH.path = null;
  L3.found[n] = true;
  try { localStorage.setItem('tk_endings', JSON.stringify(L3.found)); } catch (e) { /* abaikan */ }
  if (RIDE.st) RIDE.stop();
  MUS.allOff();
  const E = (budiMode() && ENDINGS_BUDI[n]) || ENDINGS[n];
  if (budiMode()) {
    cards([{ h: E.h, p: E.p, ms: 8000 }], () => {
      const count = [1, 2, 3].filter((k) => L3.found[k]).length;
      const list = [1, 2, 3].map((k) => '<div>' + (L3.found[k] ? '✅ ' + ((ENDINGS_BUDI[k] || ENDINGS[k]).h) : '🔒 ENDING 0' + k + ' — ???') + '</div>').join('');
      L3.ov.fade = 0; L3.ov.fadeTo = 0;
      openOverlay('BAB 3 SELESAI',
        '<p class="res-end"><b>' + E.h + '</b></p><p class="note">' + E.p + '</p>' +
        '<div class="endings">' + list + '</div>' +
        '<p class="res-note">Ending ditemukan: <b>' + count + '/3</b>' + (count < 3 ? ' · Coba pilihan lain saat macet atau setelah kecelakaan.' : ' · Semua ending sudah kamu temukan!') + '</p>',
        [['KEMBALI KE MENU', () => { L3.on = false; showScreen('menu'); }, 'y', 'home'],
         ['PILIH ENDING LAIN', openPilihEnding, 'g', 'flag'],
         ['ULANGI DARI PERJALANAN PULANG BUDI', budiCheckpoint, 'g', 'restart'],
         ['ULANGI BAB 3 DARI AWAL', () => startLevel3(false), 'r', 'restart']],
        { kind: 'done', icon: 'flag', sub: 'Cerita Alek dan Budi selesai!' });
    });
    return;
  }
  cards([{ h: E.h, p: E.p, ms: 8000 }], () => {
    const count = [1, 2, 3].filter((k) => L3.found[k]).length;
    const list = [1, 2, 3].map((k) => '<div>' + (L3.found[k] ? '✅ ' + ENDINGS[k].h : '🔒 ENDING 0' + k + ' — ???') + '</div>').join('');
    L3.ov.fade = 0; L3.ov.fadeTo = 0;
    openOverlay('BAB 3 SELESAI',
      '<p class="res-end"><b>' + E.h + '</b></p><p class="note">' + E.p + '</p>' +
      '<div class="endings">' + list + '</div>' +
      '<p class="res-note">Ending ditemukan: <b>' + count + '/3</b>' + (count < 3 ? ' · Coba pilihan lain saat kemacetan atau setelah kecelakaan.' : ' · Semua ending sudah kamu temukan!') + '</p>',
      [['KEMBALI KE MENU', () => { L3.on = false; showScreen('menu'); }, 'y', 'home'],
       ['ULANGI DARI SUDUT PANDANG BUDI', l3RideCheckpoint, 'g', 'restart'],
       ['ULANGI BAB 3 DARI AWAL', () => startLevel3(false), 'r', 'restart']],
      { kind: 'done', icon: 'flag', sub: 'Kamu berhasil menyelesaikan bab ini!' });
  });
}

// Mulai Level 3 langsung dari menu
function startLevel3Menu() {
  showScreen('camp');
  startLoop();
  startLevel3(false);
}
