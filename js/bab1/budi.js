/* =====================================================================
   BAB 1 · BUDI (pagi-siang): BERANGKAT & KERJA DI BENGKEL
   Kamar -> ruang tamu (Ibu, kunci, helm) -> depan rumah (naik motor) -> berkendara ke bengkel
   -> bengkel (kerja, Joko, pelanggan) -> istirahat siang (pesan Ibu) -> kembali ke Alek (Bab 2).
   ===================================================================== */

/* =====================================================================
   HARI 1 · 1. PAGI DI KAMAR
   ===================================================================== */
function b1Kamar() {
  budiScene('budiKamar', { x: BUDI.bed.x, light: 'pagi' });
  BUDI.helm = false; BUDI.bagTaken = false;
  budiPose('sleep');
  C.mode = 'cine';
  MUS.play('pagi', 2); MUS.amb('birds', true, 0.4);
  BUDI.under = () => { if (!BUDI.bagTaken) drawBackpack(CS.budiKamar.desk - 34 - C.cam, 238, 1.1); };
  wait(0.6, () => {
    showBanner('☀️ Pagi hari · Rumah Budi', 3);
    Object.assign(C.ibu, { vis: false, x: CS.budiKamar.door + 40, flip: true });
    wait(1.0, () => say([{ w: 'Ibu', t: 'Budi, udah bangun belum?' }], () => {
      BUDI.stir = true;
      wait(0.9, () => say([{ w: 'Budi', t: 'Iya, Bu. Udah...' }], () => {
        BUDI.stir = false; budiPose('getup');
        wait(1.0, () => {
          C.ibu.vis = true;
          walkTo(C.ibu, 730, () => say([
            { w: 'Ibu', t: 'Cepat mandi dulu. Nanti kamu telat lagi.' },
            { w: 'Budi', t: 'Iya, ini juga mau siap-siap.' },
          ], () => {
            C.ibu.flip = false;
            walkTo(C.ibu, CS.budiKamar.door + 40, () => { C.ibu.vis = false; });
            wait(0.6, kamarTugas);
          }));
        });
      }));
    }));
  });
}

function kamarTugas() {
  taskWalk('Ambil tas di meja, lalu keluar kamar', [
    { x: CS.budiKamar.desk - 30, label: 'Ambil tas', at: CS.budiKamar.desk - 70, face: false, use: (next) => {
      BUDI.bagTaken = true; MUS.sfx.item(); showBanner('🎒 Tas sudah diambil', 2); next();
    } },
  ], () => startWalk({ obj: 'Keluar kamar', goal: { x: CS.budiKamar.door - 20, label: 'KELUAR →', done: () => go(BUDI.bab === 2 ? b2Tamu : b1Tamu) } }));
}

function b1Tamu() {
  tamuBase('pagi');
  BUDI.meal = { budi: false, ibu: false };
  showBanner('🚿 Selesai mandi, Budi bersiap berangkat', 2.6);
  Object.assign(C.ibu, { vis: true, x: 450, flip: false });
  C.mode = 'cine';
  walkTo(C.mc, 770, () => say([
    { w: 'Ibu', t: 'Sarapan dulu, Nak. Jangan berangkat buru-buru terus.' },
    { w: 'Budi', t: 'Nanti aja, Bu. Takut keburu telat.' },
    { w: 'Ibu', t: 'Ya udah, tapi hati-hati di jalan. Jangan ngebut.', f: 1, a: 'sad' },
  ], () => tamuSiap([
    { w: 'Budi', t: 'Iya, Bu. Aku berangkat dulu.' },
    { w: 'Ibu', t: 'Iya, hati-hati.' },
  ], () => go(b1Luar))));
}

// ambil kunci & helm (bebas urutan), lalu berpamitan ke Ibu dan keluar lewat pintu depan (kiri)
function tamuSiap(pamit, next) {
  taskWalk('Ambil kunci motor dan helm', [
    { x: 700, label: 'Ambil kunci motor', at: 712, face: true, use: (d) => { BUDI.items.kunci = false; MUS.sfx.item(); showBanner('🔑 Kunci motor diambil', 1.8); d(); } },
    { x: 176, label: 'Ambil helm', at: 200, face: true, use: (d) => { BUDI.items.helm = false; BUDI.carry = 'helm'; MUS.sfx.item(); showBanner('⛑️ Helm diambil', 1.8); d(); } },
  ], () => taskWalk('Pamit ke Ibu sebelum berangkat', [
    { x: C.ibu.x, label: 'Pamit ke Ibu', at: C.ibu.x + (C.ibu.flip ? -70 : 70), use: (d) => {
      C.mc.flip = C.mc.x > C.ibu.x; C.ibu.flip = C.ibu.x > C.mc.x;
      say(pamit, () => { budiAnim(null); d(); });
    } },
  ], () => startWalk({ obj: 'Keluar lewat pintu depan (kiri)', interact: { x: CS.budiTamu.doorL + 20, r: 70, label: 'Keluar rumah', use: next } })));
}

function b1Luar() {
  luarBase('pagi', CS.budiLuar.door);
  BUDI.carry = 'helm';
  ambAdd([
    { walk: 'w1Walk', idle: 'w1Idle', x: 220, x0: 120, x1: 380, v: 26, y: 318, s: 0.95 },
    { walk: 'p3Walk', idle: 'p3Idle', x: 960, x0: 880, x1: 1040, v: 40, y: 320, s: 0.62 },
  ]);
  showBanner('🏘️ Depan rumah · gang kecil', 2.4);
  Object.assign(C.ibu, { vis: true, x: CS.budiLuar.door + 10, flip: true });
  C.mode = 'cine';
  wait(0.6, () => naikMotor(() => { ibuBubble('Hati-hati, Nak!', 2.2); }, () => go(() => budiRide(RIDE_PERGI))));
}

/* =====================================================================
   BERKENDARA KE BENGKEL (mesin jalan raya: js/umum/motor.js)
   ===================================================================== */
const RIDE_PERGI = {
  kind: 'budiPergi', light: 'pagi', title: 'Berangkat Kerja', hud: 'Ke bengkel', obj: 'Berangkat ke bengkel',
  from: TILE_RUMAH, dest: { key: 'bgBengkelLuar', oy: TILE_BENGKEL.oy, stop: 690, banner: '🔧 Bengkel sudah terlihat!' },
  intro: true,
  mono: [[3.5, 'Waduh, udah agak siang.'], [11, 'Semoga hari ini kerjaannya nggak terlalu banyak.'], [19, 'Bulan ini pengeluaran lumayan juga.'], [27, 'Harus tetap semangat.']],
  next: () => b1BengkelDatang(),
};

function b1BengkelDatang() {
  bengkelLuarBase('pagi', 700);
  BUDI.helm = true;
  ambAdd(AMB_PASAR_B);
  MUS.play('pasar', 2);
  showBanner('🔧 Bengkel kecil di area pasar', 2.6);
  const joko = addNpc({ x: 880, flip: true, who: 'Joko', key: 'p3Idle', walkKey: 'p3Walk', s: 1.05 });
  C.mode = 'cine';
  wait(0.8, () => {
    BUDI.helm = false; MUS.sfx.item();
    budiAct('helm', [4, 3, 2, 1], 3, () => { BUDI.carry = 'helm'; });
    wait(1.6, () => say([
      { w: 'Joko', t: 'Pagi, Bud! Tumben agak siang.' },
      { w: 'Budi', t: 'Pagi, Jok. Iya nih, tadi kesiangan dikit.' },
      { w: 'Joko', t: 'Santai, baru buka juga. Ada motor nunggu di dalam, tuh.' },
      { w: 'Budi', t: 'Oke, aku langsung kerjain.' },
    ], () => {
      npcWalk(joko, 1000, () => { joko.vis = false; });
      startWalk({ obj: 'Masuk ke bengkel', goal: { x: 905, label: 'MASUK BENGKEL →', done: () => go(b1BengkelKerja) } });
    }));
  });
}

function b1BengkelKerja() {
  bengkelDalamBase('pagi');
  MUS.play('pasar', 1);
  showBanner('🛠️ Mulai bekerja', 2.2);
  const joko = addNpc({ x: 560, flip: true, who: 'Joko', key: 'p3Idle', walkKey: 'p3Walk' });
  taskWalk('Ambil kunci pas di papan perkakas', [
    { x: 400, label: 'Ambil kunci pas', at: 410, face: true, use: (d) => { BUDI.tools.kunci = false; BUDI.tool = 'kunci'; MUS.sfx.item(); showBanner('🔧 Kunci pas diambil', 1.8); d(); } },
  ], () => taskWalk('Periksa mesin motor pelanggan', [
    { x: 200, label: 'Periksa mesin', at: 182, face: false, use: (d) => workOn(3.2, d, 'Busi-nya kotor, nih.') },
  ], () => {
    C.mode = 'cine';
    walkTo(joko, 360, () => {
      joko.flip = true;
      say([
        { w: 'Joko', t: 'Bud, motor yang ini udah selesai?' },
        { w: 'Budi', t: 'Dikit lagi. Tinggal beresin bagian mesinnya.' },
        { w: 'Joko', t: 'Oke, nanti kalau udah selesai kabarin.' },
        { w: 'Budi', t: 'Siap.' },
      ], () => {
        npcWalk(joko, 560, () => { joko.flip = true; });
        taskWalk('Beresin bagian mesin', [
          { x: 200, label: 'Beresin mesin', at: 182, face: false, use: (d) => workOn(3.4, d, 'Dikit lagi beres...') },
        ], pelangganDatang);
      });
    });
  }));
}

function pelangganDatang() {
  C.mode = 'cine';
  showBanner('✅ Motor pelanggan selesai diperbaiki', 2.4);
  MUS.sfx.done();
  const p = addNpc({ x: 1010, flip: true, who: 'Pelanggan', key: 'bpkIdle', walkKey: 'bpkWalk', sp: 80 });
  wait(1.4, () => walkTo(C.mc, 300, () => { C.mc.flip = false; }));
  walkTo(p, 380, () => {
    p.flip = true; C.mc.flip = false;
    say([
      { w: 'Pelanggan', t: 'Mas, motor saya udah beres?' },
      { w: 'Budi', t: 'Udah, Pak. Busi sama karburatornya tadi saya bersihin.' },
      { w: 'Pelanggan', t: 'Wah, makasih ya, Mas. Sekarang pasti enak lagi.' },
      { w: 'Budi', t: 'Sama-sama, Pak. Hati-hati di jalan.' },
    ], () => {
      BUDI.tool = null;
      // pelanggan mendorong motornya keluar
      npcWalk(p, 230, () => {
        p.flip = false; BUDI.motor.tx = 1100; BUDI.motor.sp = 70; p.sp = 70;
        npcWalk(p, 1050, () => { p.vis = false; });
        wait(4.5, () => cards([{ h: 'Siang hari...', clear: true, ms: 2400 }], () => go(b1Istirahat)));
      });
    });
  });
}

/* =====================================================================
   HARI 1 · 4. ISTIRAHAT SIANG: beli makan, pesan dari Ibu
   ===================================================================== */
const MSG_IBU = [
  { t: 'Udah makan belum?' },
  { t: 'Belum, Bu. Ini mau makan.', me: true },
  { t: 'Jangan sampai telat makan terus.' },
  { t: 'Iya, Bu. Ibu juga jangan lupa makan.', me: true },
];

function b1Istirahat() {
  bengkelLuarBase('siang', 900);
  BUDI.motor.x = 742;
  ambAdd(AMB_PASAR_B);
  MUS.play('pasar', 1.5);
  showBanner('☀️ Istirahat siang', 2.4);
  const pj = addNpc({ x: 548, flip: true, who: 'Penjual Nasi', key: 'w3Idle', walkKey: 'w3Walk', talkKey: 'w3Talk', y: 254,
    // penjual nasi (desain pedagang pasar baru); saat berjalan tetap memakai animasi lama
    draw: (n, x) => {
      const talking = C.dlg && C.type && !C.type.done && C.type.who === n.who;
      if (n.moving || !drawNS('pasar', 'makanan', talking ? 1 : nsSeq([0, 0, 0, 1], 0.6), x, n.y, PASAR_K * (C.cfg.scale || 1), n.flip))
        drawSpr(n.moving ? n.walkKey : n.key, x, n.y, C.cfg.scale || 1, n.flip);
    } });
  taskWalk('Beli makan siang di warung nasi', [
    { x: 520, label: 'Beli nasi bungkus', at: 600, face: true, use: (d) => say([
      { w: 'Budi', t: 'Bu, nasi bungkusnya satu, ya.' },
      { w: 'Penjual Nasi', t: 'Lauknya apa, Mas?' },
      { w: 'Budi', t: 'Tempe sama sayur aja, Bu.' },
      { w: 'Penjual Nasi', t: 'Ini, Mas. Sepuluh ribu, ya.' },
      { w: 'Budi', t: 'Makasih, Bu.' },
    ], () => { MUS.sfx.item(); showBanner('🍛 Nasi bungkus dibeli', 1.8); d(); }) },
  ], () => {
    C.mode = 'cine';
    // duduk di bangku kecil depan kios, lalu ponsel berbunyi
    walkTo(C.mc, 640, () => {
      C.mc.flip = false;
      BUDI.sitY = 238; BUDI.sitAnim = null; budiPose('sit');
      BUDI.over = () => { if (BUDI.pose === 'sit') { const x = 640 - C.cam; c2.fillStyle = '#2f6fb0'; c2.fillRect(x - 30, 236, 34, 5); c2.fillRect(x - 28, 240, 4, 18); c2.fillRect(x - 2, 240, 4, 18); } };
      wait(0.8, () => { MUS.sfx.phone(); wait(1.2, () => MUS.sfx.phone()); });
      wait(2.0, () => {
        BUDI.phone = true;
        phoneChat(MSG_IBU, () => {
          BUDI.phone = false;
          BUDI.eat = true;
          showBanner('🍛 Budi makan siang', 2.4);
          wait(3.2, () => {
            BUDI.eat = false; BUDI.sitAnim = 'dudukSantai';
            think('Kenyang. Balik kerja, ah.', 2.2);
            wait(2.4, () => { budiPose(null); go(alekKelasSore); });   // BAB 1 selesai, kembali ke Alek
          });
        }, { title: '💬 Ibu', me: 'Budi', them: 'Ibu' });
      });
    });
  });
}
