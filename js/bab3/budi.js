/* =====================================================================
   BAB 3 · BUDI (keesokan hari): PULANG LEWAT JALAN MACET
   Bangun -> sarapan -> bengkel -> berpapasan dengan Alek di depan bengkel -> pulang
   -> macet -> pilihan (naik trotoar / tetap di jalan) -> ending versi Budi.
   ===================================================================== */

/* =====================================================================
   HARI 2 · 1. PAGI HARI (bangun, sarapan, berangkat)
   ===================================================================== */
function b2Kamar() {
  BUDI.bab = 2;
  budiScene('budiKamar', { x: BUDI.bed.x, light: 'pagi' });
  MUS.play('pagi', 1.5); MUS.amb('birds', true, 0.6);
  budiPose('sleep');
  BUDI.bagTaken = false; BUDI.helm = false;
  BUDI.under = () => { if (!BUDI.bagTaken) drawBackpack(CS.budiKamar.desk - 34 - C.cam, 238, 1.1); };
  C.mode = 'cine'; C.barsTo = 0;
  const go2 = () => {
    showBanner('☀️ Hari kedua · Pagi hari', 3);
    Object.assign(C.ibu, { vis: false, x: CS.budiKamar.door + 40, flip: true });
    wait(1.0, () => say([{ w: 'Ibu', t: 'Budi, udah bangun?' }], () => {
      BUDI.stir = true;
      wait(0.7, () => say([{ w: 'Budi', t: 'Udah, Bu.' }], () => {
        BUDI.stir = false; budiPose('getup');
        wait(1.0, () => {
          C.ibu.vis = true;
          walkTo(C.ibu, 730, () => say([
            { w: 'Ibu', t: 'Hari ini kerja lagi?' },
            { w: 'Budi', t: 'Iya. Nanti berangkat setelah siap-siap.' },
            { w: 'Ibu', t: 'Jangan lupa sarapan kali ini.' },
            { w: 'Budi', t: 'Hehehe, iya, Bu.' },
          ], () => {
            C.ibu.flip = false;
            walkTo(C.ibu, CS.budiKamar.door + 40, () => { C.ibu.vis = false; });
            wait(0.6, kamarTugas);
          }));
        });
      }));
    }));
  };
  wait(0.6, go2);
}

function b2Tamu() {
  tamuBase('pagi');
  BUDI.meal = { budi: false, ibu: false };
  showBanner('🚿 Selesai mandi', 2);
  Object.assign(C.ibu, { vis: true, x: 450, flip: false });
  taskWalk('Kali ini sarapan dulu bareng Ibu', [
    { x: 560, label: 'Sarapan', at: 500, face: false, use: (d) => {
      C.mode = 'cine';
      sitAtTable(); BUDI.eat = true;
      wait(1.0, () => say([
        { w: 'Ibu', t: 'Nah, gitu dong. Sarapan dulu biar kuat kerjanya.' },
        { w: 'Budi', t: 'Enak, Bu. Makasih, ya.' },
        { w: 'Ibu', t: 'Habisin, terus berangkat. Jangan ngebut, ya.' },
      ], () => { BUDI.meal.budi = true; BUDI.meal.ibu = true; wait(1.2, () => { standFromTable(); C.ibu.flip = true; d(); }); }));
    } },
  ], () => tamuSiap([
    { w: 'Budi', t: 'Bu, aku berangkat dulu, ya.' },
    { w: 'Ibu', t: 'Iya, hati-hati di jalan, Nak.' },
  ], () => go(b2Luar)));
}

function b2Luar() {
  luarBase('pagi', CS.budiLuar.door);
  BUDI.carry = 'helm';
  showBanner('🏘️ Berangkat ke bengkel', 2.2);
  Object.assign(C.ibu, { vis: true, x: CS.budiLuar.door + 10, flip: true });
  C.mode = 'cine';
  wait(0.6, () => naikMotor(() => ibuBubble('Hati-hati!', 2), () => cards([{ h: 'Di bengkel...', clear: true, ms: 2200 }], () => go(b2Bengkel))));
}

/* =====================================================================
   HARI 2 · 2. BEKERJA DI BENGKEL (bersamaan dengan Alek belanja di pasar)
   ===================================================================== */
function b2Bengkel() {
  bengkelDalamBase('pagi');
  MUS.play('pasar', 1.2);
  showBanner('🛠️ Hari kedua di bengkel', 2.2);
  const joko = addNpc({ x: 560, flip: true, who: 'Joko', key: 'p3Idle', walkKey: 'p3Walk' });
  C.mode = 'cine';
  walkTo(C.mc, 640, () => {
    C.mc.flip = false;
    say([
      { w: 'Joko', t: 'Pagi, Bud. Hari ini kerjaan nggak banyak. Kalau udah beres, kamu boleh pulang duluan.' },
      { w: 'Budi', t: 'Wah, siap, Jok. Motor yang mana dulu?' },
      { w: 'Joko', t: 'Yang itu, tinggal ganti oli sama cek rem.' },
    ], () => taskWalk('Kerjakan motor pelanggan', [
      { x: 400, label: 'Ambil obeng', at: 410, face: true, use: (d) => { BUDI.tools.kunci = false; BUDI.tool = 'obeng'; MUS.sfx.item(); d(); } },
      { x: 200, label: 'Ganti oli & cek rem', at: 182, face: false, use: (d) => workOn(3.6, () => { BUDI.tool = null; d(); }, 'Olinya udah hitam banget.') },
    ], () => {
      C.mode = 'cine';
      MUS.sfx.done(); showBanner('✅ Motor pelanggan selesai', 2);
      say([
        { w: 'Joko', t: 'Bud, motor itu tolong keluarin ke depan, ya. Pemiliknya udah nunggu.' },
        { w: 'Budi', t: 'Oke.' },
      ], () => keAlek('Di saat yang sama...', 'Alek berbelanja di kios-kios pasar, tidak jauh dari bengkel Budi.', l3Pasar));
    }));
  });
}

/* =====================================================================
   HARI 2 · 3. BERPAPASAN DENGAN ALEK DI DEPAN BENGKEL
   ===================================================================== */
function b2Pertemuan() {
  bengkelLuarBase('pagi', 930);
  BUDI.helm = false;
  BUDI.motor.x = 1040;   // motor Budi sendiri (diparkir di samping bengkel)
  MUS.play('pasar', 1.5);
  ambAdd([AMB_PASAR_B[2], AMB_PASAR_B[0]]);
  // motor pelanggan di dalam bengkel (didorong keluar oleh Budi)
  const mp = { x: 960, y: 250, s: 0.92, flip: true, to: 960 };
  const pel = addNpc({ x: 470, flip: false, who: 'Pelanggan', key: 'bpkIdle', walkKey: 'bpkWalk', s: 1, sp: 70 });
  // Alek membawa belanjaan, berjalan menyusuri kios
  const alek = addNpc({ x: 120, sp: 52, who: 'Alek', draw: (n, x) => drawMCWithBag(x, CS.bengkelLuar.ground + 1, 0.98, n.flip, n.moving) });
  const base = BUDI.under;
  BUDI.under = () => { base(); drawSpr('motorKosong', mp.x - C.cam, mp.y + 2, mp.s * CS.bengkelLuar.scale, mp.flip, 0); };
  C.mode = 'cine';
  showBanner('🔧 Depan bengkel · area pasar', 2.4);
  C.mc.x = mp.x + 36; C.mc.flip = true;
  BUDI.metAlek = false;
  // Budi mendorong motor pelanggan keluar dari bengkel (ke kiri) sampai target mp.to
  BUDI.upd = (dt) => {
    if (mp.x > mp.to + 0.5) { mp.x = Math.max(mp.to, mp.x - 42 * dt); C.mc.x = mp.x + 36; C.mc.moving = true; C.mc.flip = true; }
    else if (BUDI.pushing) { BUDI.pushing = false; C.mc.moving = false; }
    if (!BUDI.metAlek && alek.x > 640) {   // Alek hampir lewat di depan motor yang mau keluar
      BUDI.metAlek = true;
      alek.tx = null; alek.moving = false; alek.flip = false;
      say([
        { w: 'Budi', t: 'Permisi, Dek. Hati-hati, ada motor mau keluar.' },
        { w: 'Alek', t: 'Oh, iya, Bang. Makasih.', f: 1 },
        { w: 'Budi', t: 'Iya, sama-sama.' },
      ], () => {
        npcWalk(alek, 1250, () => { alek.vis = false; });
        wait(2.6, () => { mp.to = 690; BUDI.pushing = true; });
        wait(9.2, serahkan);
      });
    }
  };
  wait(0.8, () => { mp.to = 830; BUDI.pushing = true; });
  npcWalk(alek, 1250);
  const serahkan = () => {
    C.mc.moving = false;
    npcWalk(pel, 600, () => {
      pel.flip = false;
      say([
        { w: 'Budi', t: 'Ini, Pak. Olinya udah diganti, remnya juga udah dicek.' },
        { w: 'Pelanggan', t: 'Makasih, Mas. Pas banget, saya lagi buru-buru.' },
      ], () => {
        pel.vis = false; MUS.sfx.revUp();
        mp.rider = true;
        // pelanggan turun dulu dari trotoar ke jalan raya, baru melaju (tidak lewat trotoar / menabrak pejalan kaki)
        const y0 = mp.y, yRoad = 306;
        const onRoad = () => mp.y > y0 + 14;
        const drawR = () => drawRider('putih', 'jalan', undefined, mp.x - C.cam, mp.y + 2, CS.bengkelLuar.scale * 1.06 * (1 + (mp.y - y0) / 500), true);
        BUDI.under = () => { base(); if (!onRoad()) drawR(); };
        BUDI.over = () => { if (onRoad()) drawR(); };   // di jalan: digambar di depan orang-orang di trotoar
        BUDI.leaveUpd = (dt2) => {
          if (mp.y < yRoad) { mp.x -= 34 * dt2; mp.y = Math.min(yRoad, mp.y + 46 * dt2); }   // menyerong pelan ke badan jalan
          else mp.x -= 190 * dt2;   // melaju di jalan raya
        };
        BUDI.upd = BUDI.leaveUpd;
        showBanner('🛵 Pelanggan pergi lewat jalan raya', 1.8);
        wait(2.6, b2Pamit);
      });
    });
  };
}

function b2Pamit() {
  BUDI.upd = BUDI.leaveUpd || null;   // motor pelanggan tetap melaju sampai keluar layar
  const joko = addNpc({ x: 1000, flip: true, who: 'Joko', key: 'p3Idle', walkKey: 'p3Walk' });
  think('Kerjaan hari ini beres. Pulang, ah.', 2.4);
  wait(2.6, () => walkTo(joko, 900, () => {
    C.mc.flip = false; joko.flip = true;
    say([
      { w: 'Budi', t: 'Jok, aku pulang duluan, ya. Perkakas udah aku beresin.' },
      { w: 'Joko', t: 'Oke, Bud. Hati-hati di jalan.' },
      { w: 'Budi', t: 'Siap. Duluan, ya.' },
    ], () => {
      BUDI.carry = 'helm';
      naikMotor(null, () => go(budiRideHome));
    });
  }));
}

/* =====================================================================
   HARI 2 · 5. PULANG LEWAT JALAN YANG SAMA DENGAN ALEK -> MACET -> PILIHAN
   ===================================================================== */
function budiCheckpoint() { go(budiRideHome); }

function budiRideHome(o) {
  o = o || {};   // o.quick = putar ulang ending dari menu: jalan pendek, langsung macet
  BUDI.reachedJam = true;
  Object.assign(L3, { reachedRide: true, chosen: null, snaps: [], jamHint: false, vig: 0, helmOff: false, camTarget: null, jamChoice: false });
  BUDI.helm = true;
  questHud(false); showChoice(false);
  setScene('jalan', { x: 0, light: 'pagi' });
  C.mc.vis = false;
  MUS.amb('crowd', false); MUS.amb('birds', true, 0.3); MUS.play('ride', 1);
  $('#camp-title').textContent = 'Budi · Pulang dari Bengkel';
  RIDE.start({
    kind: 'normal', tiles: { '-1': TILE_BENGKEL }, hud: 'Pulang', noAuto: true,
    onJam: budiJam,
    onTrotoar: chooseTrotoar,
    onTrotoar2: () => {},
    onImpact: crash,
    onPatience: endingSabar,
    onFail: () => rideFail(() => budiRideHome(o)),
    waves: o.quick ? [Object.assign({}, RIDE_WAVES.normal[0], { dur: 4, name: '' })] : undefined,
  });
  $('#camp-obj').textContent = '🎯 Pulang · W / S pindah jalur';
  [[3, 'Kerjaan beres lebih cepat hari ini.'], [14, 'Jalanan lumayan ramai, nih.'], [30, 'Kayaknya di depan mulai padat...']].forEach(([t, txt]) => wait(t, () => {
    if (RIDE.st && RIDE.st.r && RIDE.st.phase !== 'fail' && RIDE.st.phase !== 'jam') { bubble(txt, above(RIDE.w, RIDE.st.r, 105), 2.8, { think: true }); SND.blip('Budi'); }
  }));
}

// kemacetan: monolog Budi, lalu dua pilihan
function budiJam() {
  const w = RIDE.w, r = RIDE.st.r, st = RIDE.st;
  $('#camp-obj').textContent = '🚦 Macet total...';
  const look = (a, sec) => { if (L3.chosen) return; st.forceAnim = a; r.frame = 0; wait(sec, () => { if (st.forceAnim === a) { st.forceAnim = null; r.frame = undefined; } }); };
  const lines = [[0.3, 'Yah, macet lagi.'], [3.0, 'Kalau begini, lama banget sampainya.'], [5.8, 'Trotoar itu kelihatannya kosong...'], [8.6, 'Apa lewat situ aja, ya?'], [11.4, 'Tapi... itu kan tempat orang jalan kaki.']];
  lines.forEach(([t, txt]) => wait(t, () => { if (!L3.chosen) { bubble(txt, above(w, r, 105), 2.6, { think: true }); SND.blip('Budi'); } }));
  wait(0.8, () => look('nolehKanan', 1.8));
  wait(5.8, () => look('nolehKiri', 2.4));
  wait(14.2, () => {
    if (L3.chosen || st.chose) return;
    $('#camp-obj').textContent = '🚦 Apa yang akan Budi lakukan?';
    L3.jamChoice = true;
    $('#ch-kabur').textContent = '1 · NAIK KE TROTOAR';
    $('#ch-bantu').textContent = '2 · TETAP DI JALAN RAYA';
    showChoice(true);
  });
}
function resetChoiceLabels() {
  $('#ch-kabur').textContent = '1 · KABUR';
  $('#ch-bantu').textContent = '2 · BANTU ALEK';
}

/* Pilihan A: pejalan kaki di trotoar (orang tua, ibu membawa belanjaan, anak kecil) yang dilewati Budi */
function budiTrotoarPeds(w, r) {
  const peds = [
    { kind: 'spr', key: 'bpkIdle', walkKey: 'bpkWalk', wx: r.wx + 330, wy: LANE_Y[0] - 16, v: -26, walker: true, moving: true, flip: true, z: 0, shout: 'Astaghfirullah!' },
    { kind: 'spr', key: 'w1Idle', walkKey: 'w1Walk', wx: r.wx + 560, wy: LANE_Y[0] - 18, v: -30, walker: true, moving: true, flip: true, z: 0, shout: 'Hei! Ini trotoar!' },
    { kind: 'spr', key: 'p3Idle', walkKey: 'p3Walk', s: 0.62, wx: r.wx + 760, wy: LANE_Y[0] - 14, v: -40, walker: true, moving: true, flip: true, z: 0, shout: 'Ibuuu!' },
  ];
  w.actors.push(...peds);
  return peds;
}
function budiPedsUpdate(peds) {
  const st = RIDE.st, w = RIDE.w;
  if (!st) return;
  peds.forEach((p) => {
    if (!p.reacted && p.wx - st.r.wx < 150) {   // menepi kaget saat motor lewat
      p.reacted = true; p.moving = false; p.v = 0; p.wy -= 10; p.flip = true;
      bubble(p.shout, above(w, p, 92), 1.6);
    }
  });
}

/* ===== ENDING 01 (cerita Budi): pikiran tidak fokus -> kecelakaan dengan kendaraan lain ===== */
function budiKaburCrash() {
  const st = RIDE.st, w = RIDE.w, r = st.r;
  st.budiCrash = true; st.ctrl = false; st.flashCd = 99;
  setRideControls(false);
  L3.vig = 1;
  st.phase = 'budiCrash';   // gelombang lalu lintas berhenti diatur
  st.speed = Math.max(st.speed, 320); st.braking = false; st.engineOff = false;
  const truck = { kind: 'car', key: 'car13', len: CAR_INFO.car13.len, wx: r.wx + 420, wy: LANE_Y[st.lane], lane: st.lane, v: 60, veh: true, brake: true };
  w.actors.push(truck);
  bubble('Gimana kalau dia kenapa-kenapa...?', above(w, r, 105), 1.8, { think: true });
  MUS.sfx.horn(0, 0.8);
  const base = C.hk.update;
  let hit = false;
  C.hk.update = (dt) => {
    base(dt);
    if (!hit && truck.wx - truck.len / 2 - r.wx < 40) {
      hit = true;
      w.actors = w.actors.filter((a) => !a.veh || a === truck);
      st.speed = 0; truck.v = 0; w.shake = 1.2; st.engineOff = true; MUS.engine(false);
      MUS.cut(); MUS.sfx.brake(); MUS.sfx.impact(); L3.ov.flash = 1;
      r.hidden = true;
      w.actors.push({ kind: 'motorKosong', wx: r.wx + 10, wy: r.wy + 4, rot: 1.35, z: 6 });
      wait(0.25, () => { L3.ov.fade = 1; L3.ov.fadeTo = 1; MUS.sfx.ring(); });
      budiKaburAfter(w, r, truck);
    }
  };
}

function budiKaburAfter(w, r, truck) {
  // layar gelap: suara benturan, orang-orang minta tolong
  const dark = (txt, x, y, t) => wait(t, () => { bubble(txt, () => [x, y], 2.4, { dark: true }); MUS.sfx.voice(260 + Math.random() * 120); });
  wait(1.4, () => MUS.amb('crowd', true, 0.9));
  dark('Ya Allah! Ada tabrakan!', 260, 150, 1.6);
  dark('Tolong! Tolong!', 620, 120, 3.2);
  dark('Cepat panggil ambulans!', 450, 230, 4.8);
  wait(6.4, () => {
    MUS.amb('siren', true, 1.3);
    // warga berkerumun, ambulans datang (tanpa menampilkan korban)
    const cx = r.wx;
    const crowd = [
      { kind: 'spr', key: 'p1Idle', wx: cx - 70, wy: r.wy - 30, z: 7 }, { kind: 'spr', key: 'w2Idle', wx: cx + 60, wy: r.wy - 26, flip: true, z: 7, phone: true },
      { kind: 'spr', key: 'p2Kneel', wx: cx - 10, wy: r.wy + 22, z: 8 }, { kind: 'spr', key: 'bpkIdle', wx: cx + 120, wy: r.wy + 14, flip: true, z: 8 },
      { kind: 'spr', key: 'w3Idle', wx: cx - 120, wy: r.wy + 18, z: 8 },
    ];
    w.actors.push(...crowd);
    const amb = { kind: 'car', key: 'car12', len: CAR_INFO.car12.len, wx: w.camX - 200, wy: LANE_Y[1] === r.wy ? LANE_Y[2] : LANE_Y[1], v: 220, veh: true };
    w.actors.push(amb);
    C.hk.update = (dt) => {
      RIDE.update(dt);
      if (amb.v > 0 && amb.wx > cx - 60) { amb.v = Math.max(0, amb.v - 400 * dt); }
      amb.siren = (amb.siren || 0) + dt;
    };
    C.hk.post = () => { RIDE.drawHud(); if (amb.v >= 0) { const x = amb.wx - w.camX, y = amb.wy - w.dy - 62; c2.fillStyle = Math.floor(C.t * 6) % 2 ? 'rgba(255,40,40,.75)' : 'rgba(60,120,255,.75)'; c2.beginPath(); c2.arc(x + 10, y, 7, 0, 7); c2.fill(); } };
    C.light = 'muram';
    fadeCanvas(0.35, 2.2);
    wait(3.0, () => bubble('Ambulans datang! Minggir, minggir!', above(w, crowd[0], 95), 2.4));
    wait(7.5, () => slowCut(1.3, budiIbuKabar));
  });
}

// ibu Budi mendapat kabar
function budiIbuKabar() {
  L3.vig = 0;
  if (RIDE.st) RIDE.stop();
  tamuBase('siang');
  BUDI.items = { kunci: true, helm: false };
  C.mc.vis = false;
  MUS.allOff(); MUS.amb('birds', true, 0.2);
  $('#camp-title').textContent = 'Rumah Budi';
  showBanner('🏠 Di rumah Budi', 2.2);
  Object.assign(C.ibu, { vis: true, x: 380, flip: false, sp: 120 });
  let phone = false;
  const base = BUDI.over;
  BUDI.over = () => { base(); if (phone && C.ibu.vis) drawPhone(C.ibu.x - C.cam + (C.ibu.flip ? -9 : 9), CS.budiTamu.ground - IBU_H * CS.budiTamu.scale * 0.8, CS.budiTamu.scale); };
  C.mode = 'cine';
  wait(1.2, () => MUS.sfx.phone());
  wait(2.6, () => MUS.sfx.phone());
  wait(3.8, () => {
    phone = true;
    say([
      { w: 'Ibu', t: 'Halo, assalamualaikum?' },
      { w: 'Petugas', t: 'Waalaikumsalam. Maaf, Bu, apa benar ini ibunya Budi?' },
      { w: 'Ibu', t: 'Iya, benar. Ada apa, Pak?' },
      { w: 'Petugas', t: 'Anak Ibu mengalami kecelakaan di jalan raya. Sekarang sedang dibawa ke rumah sakit.' },
    ], () => {
      C.ibu.lock = 'shock';
      say([
        { w: 'Ibu', t: 'Ya Allah... Budi?! Gimana keadaannya, Pak? Dia nggak apa-apa, kan?!', f: 2 },
        { w: 'Petugas', t: 'Masih ditangani dokter, Bu. Sebaiknya Ibu segera ke rumah sakit.' },
        { w: 'Ibu', t: 'Iya, iya... saya ke sana sekarang!', f: 2 },
      ], () => {
        phone = false; C.ibu.lock = null; C.ibu.sp = 230; C.ibu.flip = true;
        ibuBubble('Budi... ya Allah, Nak...', 2.4);
        walkTo(C.ibu, CS.budiTamu.doorL - 30, () => { C.ibu.vis = false; });
        wait(3.4, () => { MUS.stop(3); fadeCanvas(1, 3, () => finishEnding(1)); });
      });
    });
  });
}

/* ===== ENDING 02 (cerita Budi): menelepon Ibu dari ruang tunggu, kabar tentang Alek ===== */
function budiWaitingCall() {
  const pet = { x: 900, vis: false };
  wait(3.2, () => {
    MUS.sfx.phone();
    BUDI.callPhone = true;
    say([
      { w: 'Narasi', t: 'Dengan tangan gemetar, Budi menelepon ibunya.' },
      { w: 'Ibu', t: 'Budi, kenapa, Nak? Kamu kenapa?' },
      { w: 'Budi', t: 'Bu... aku habis kecelakaan.' },
      { w: 'Ibu', t: 'Ya Allah, kamu nggak apa-apa?', f: 2 },
      { w: 'Budi', t: 'Aku nggak apa-apa, Bu. Tapi ada orang yang aku tabrak. Sekarang lagi dibawa ke rumah sakit.' },
      { w: 'Ibu', t: 'Ya udah, Nak. Yang penting kamu juga hati-hati. Kamu harus bertanggung jawab.', f: 1 },
      { w: 'Budi', t: 'Iya, Bu. Aku tunggu di sini sampai ada kabar.' },
    ], () => {
      BUDI.callPhone = false;
      wait(2.0, () => {
        pet.vis = true;
        say([
          { w: 'Petugas', t: 'Keluarga pasien yang tadi?' },
          { w: 'Budi', t: 'Saya yang bawa dia, Pak. Gimana keadaannya?' },
          { w: 'Petugas', t: 'Sudah kami tangani. Lukanya tidak parah, tapi dia perlu istirahat.' },
          { w: 'Budi', t: 'Alhamdulillah... Saya akan tetap di sini sampai keluarganya datang.' },
        ], () => { MUS.stop(5); fadeCanvas(1, 4, () => finishEnding(2)); });
      });
    });
  });
  return pet;
}
