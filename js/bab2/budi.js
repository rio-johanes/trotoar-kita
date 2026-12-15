/* =====================================================================
   BAB 2 · BUDI (sore-malam): PULANG KERJA
   Sore di bengkel (beres-beres) -> berkendara pulang -> disambut Ibu -> makan malam
   -> tidur -> BAB 2 SELESAI -> Bab 3.
   ===================================================================== */

const RIDE_PULANG = {
  kind: 'budiPulang', light: 'senja', title: 'Pulang Kerja', hud: 'Pulang', obj: 'Pulang ke rumah',
  from: TILE_BENGKEL, fromTile: -1, dest: { key: 'bgBudiRumah', oy: TILE_RUMAH.oy, stop: 560, banner: '🏠 Hampir sampai rumah' },
  mono: [[3.5, 'Akhirnya pulang juga.'], [13, 'Jalanan sore gini pasti ramai.'], [24, 'Pelan-pelan aja, yang penting selamat.'], [36, 'Ibu pasti udah nunggu di rumah.']],
  next: () => b1Pulang(),
};

/* =====================================================================
   HARI 1 · 5. SORE DI BENGKEL: beres-beres, pamit ke Joko
   ===================================================================== */
function b1Sore() {
  bengkelDalamBase('sore');
  BUDI.motor = null;
  Object.assign(BUDI.tools, { kunci: false, ban: true, kotak: true });
  MUS.play('pagi', 1.5);
  showBanner('🌇 Bengkel mulai sepi', 2.4);
  const joko = addNpc({ x: 700, flip: true, who: 'Joko', key: 'p3Idle', walkKey: 'p3Walk' });
  taskWalk('Bereskan perkakas sebelum pulang', [
    { x: 400, label: 'Gantung kunci pas', at: 400, face: true, use: (d) => { BUDI.tools.kunci = true; MUS.sfx.item(); d(); } },
    { x: 820, label: 'Tumpuk ban bekas', at: 790, face: false, use: (d) => { BUDI.tools.ban = false; MUS.sfx.thud(); d(); } },
    { x: 480, label: 'Ambil kotak perkakas', at: 470, face: true, use: (d) => { BUDI.tools.kotak = false; BUDI.tool = 'kotak'; MUS.sfx.item();
      taskWalk('Simpan kotak perkakas ke lemari merah (kiri)', [
        { x: 95, label: 'Simpan kotak perkakas', at: 140, face: true, use: (d2) => { BUDI.tool = null; MUS.sfx.thud(); d2(); } },
      ], d);
    } },
  ], () => {
    C.mode = 'cine';
    showBanner('🧰 Bengkel sudah rapi', 2);
    walkTo(joko, Math.min(C.mc.x + 90, 900), () => {
      joko.flip = true; C.mc.flip = false;
      say([
        { w: 'Joko', t: 'Bud, udah mau pulang?' },
        { w: 'Budi', t: 'Iya, kerjaan hari ini udah selesai.' },
        { w: 'Joko', t: 'Hati-hati di jalan.' },
        { w: 'Budi', t: 'Siap. Besok ketemu lagi.' },
      ], () => startWalk({ obj: 'Keluar ke motor', goal: { x: 920, label: 'PULANG →', done: () => go(() => budiRide(RIDE_PULANG)) } }));
    });
  });
}

/* =====================================================================
   HARI 1 · 7. MALAM DI RUMAH: disambut Ibu, makan malam, beres-beres, tidur
   ===================================================================== */
function b1Pulang() {
  luarBase('malam', 470);
  BUDI.helm = true;
  BUDI.motor.x = 520;
  C.mc.flip = false;
  MUS.play('malam', 2); MUS.amb('crickets', true, 0.6);
  showBanner('🌙 Malam hari · Sampai di rumah', 2.6);
  C.mode = 'cine';
  wait(0.8, () => {
    BUDI.helm = false; MUS.sfx.item();
    budiAct('helm', [4, 3, 2, 1], 3, () => { BUDI.carry = 'helm'; });
    wait(1.5, () => walkTo(C.mc, CS.budiLuar.door - 70, () => {
      C.ibu.vis = true; C.ibu.x = CS.budiLuar.door + 10; C.ibu.flip = true;
      C.mc.flip = false;
      wait(0.5, () => say([
        { w: 'Ibu', t: 'Eh, udah pulang, Nak?' },
        { w: 'Budi', t: 'Iya, Bu. Baru selesai kerja.' },
        { w: 'Ibu', t: 'Capek?' },
        { w: 'Budi', t: 'Lumayan. Hari ini lumayan banyak kerjaan.' },
        { w: 'Ibu', t: 'Ya udah, sana mandi dulu. Nanti kita makan.' },
        { w: 'Budi', t: 'Iya, Bu.' },
      ], () => {
        C.ibu.flip = false; walkTo(C.ibu, CS.budiLuar.door + 60, () => { C.ibu.vis = false; });
        walkTo(C.mc, CS.budiLuar.door, () => go(b1Makan));
      }));
    }));
  });
}

function b1Makan() {
  tamuBase('malam');
  BUDI.items = { kunci: false, helm: false };
  BUDI.meal = { budi: false, ibu: false };
  MUS.play('malam', 1.5); MUS.amb('crickets', true, 0.4);
  showBanner('🍽️ Setelah mandi · makan malam bersama Ibu', 3);
  sitAtTable();
  C.mode = 'cine';
  BUDI.eat = true;
  wait(1.4, () => say([
    { w: 'Ibu', t: 'Gimana kerjaan hari ini?' },
    { w: 'Budi', t: 'Lumayan, Bu. Ada beberapa motor yang servis.' },
    { w: 'Ibu', t: 'Alhamdulillah. Yang penting kamu sehat.' },
    { w: 'Budi', t: 'Masakan Ibu enak, Bu. Pas banget habis kerja.' },
  ], () => {
    BUDI.meal.budi = true; BUDI.meal.ibu = true;
    wait(1.0, () => {
      standFromTable();
      C.ibu.flip = true;
      taskWalk('Bantu Ibu membereskan meja', [
        { x: 570, label: 'Kumpulkan piring', at: 470, face: false, use: (d) => { BUDI.meal.clean = true; BUDI.carry = 'piring'; MUS.sfx.item(); d(); } },
      ], () => taskWalk('Bawa piring ke dapur', [
        { x: 70, label: 'Taruh di dapur', at: 110, face: true, use: (d) => { BUDI.carry = null; budiAct('piringTaruh', [0, 1, 2, 3], 2.5, () => { MUS.sfx.item(); showBanner('🧽 Meja sudah bersih', 1.8); d(); }); BUDI.act.o = { ax: 48 }; } },
      ], () => {
        C.mode = 'cine';
        walkTo(C.ibu, 300, () => {
          C.ibu.flip = true; C.mc.flip = false;
          say([
            { w: 'Ibu', t: 'Makasih, Nak. Sana istirahat, besok kerja lagi.' },
            { w: 'Budi', t: 'Iya, Bu. Selamat malam.' },
          ], () => startWalk({ obj: 'Masuk ke kamar', goal: { x: CS.budiTamu.doorR - 10, label: 'KAMAR →', done: () => keAlek('Malam harinya...', 'Di kamar Alek.', sceneKamarMalam) } }));
        });
      }));
    });
  }));
}

function b1Tidur() {
  budiScene('budiKamar', { x: CS.budiKamar.door - 40, flip: true, light: 'malam' });
  BUDI.bagTaken = true;
  MUS.play('malam', 1); MUS.amb('crickets', true, 0.8);
  showBanner('🌙 Kamar Budi', 2);
  taskWalk('Istirahat di kasur', [
    { x: BUDI.bed.x - 40, label: 'Tidur', at: BUDI.bed.x, face: false, use: () => {
      C.mode = 'cine';
      budiPose('liedown');
      wait(1.6, () => {
        think('Besok kerja lagi... semangat.', 2.4);
        wait(3.0, () => fadeCanvas(1, 2.2, () => cards([{ h: 'BAB 2 SELESAI', p: 'Alek dan Budi beristirahat setelah hari yang panjang.', ms: 4200 }], () => { L3.ov.fade = 0; L3.ov.fadeTo = 0; startLevel3(true); })));
      });
    } },
  ], () => {});
}
