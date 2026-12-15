/* =====================================================================
   UMUM · SPRITE BARU (dimuat sekali, dipakai semua bab)
   Pose Alek baru, mahasiswa di kelas, dosen, pedagang & pembeli pasar, Budi (helm, HP).
   Gambar ada di assets/alek2, assets/kelas, assets/dosen, assets/pasar2, assets/budi/pose.
   Ukuran sel, titik jangkar (ax) dan baris dudukan/kasur (seat) ada di NS_META.
   ===================================================================== */

const NS_META = {"alek":{"hp":{"frames":4,"w":73,"h":141,"ax":34,"seat":null},"esteh":{"frames":4,"w":73,"h":141,"ax":34,"seat":null},"sampah":{"frames":4,"w":81,"h":151,"ax":39,"seat":null},"bangun":{"frames":4,"w":119,"h":116,"ax":57,"seat":97},"tidur":{"frames":1,"w":82,"h":74,"ax":41,"seat":66},"sakit":{"frames":3,"w":74,"h":128,"ax":30,"seat":null}},"kelas":{"belajar":{"frames":4,"w":163,"h":284,"ax":4,"seat":null},"cowok":{"frames":6,"w":162,"h":247,"ax":4,"seat":null},"cewek":{"frames":6,"w":190,"h":292,"ax":4,"seat":null},"hijab":{"frames":6,"w":189,"h":302,"ax":4,"seat":null}},"dosen":{"idle":{"frames":4,"w":88,"h":191,"ax":46,"seat":null},"jalan":{"frames":5,"w":106,"h":179,"ax":53,"seat":null},"bicara":{"frames":5,"w":108,"h":174,"ax":45,"seat":null},"tunjuk":{"frames":4,"w":128,"h":172,"ax":47,"seat":null},"laptop":{"frames":5,"w":97,"h":188,"ax":49,"seat":null},"duduk":{"frames":5,"w":109,"h":173,"ax":4,"seat":null},"pusing":{"frames":3,"w":169,"h":184,"ax":87,"seat":null},"sakit":{"frames":4,"w":108,"h":177,"ax":44,"seat":null}},"pasar":{"ibuDagang":{"frames":5,"w":130,"h":157,"ax":61,"seat":null},"bapakDagang":{"frames":6,"w":125,"h":154,"ax":62,"seat":null},"remajaJual":{"frames":5,"w":98,"h":159,"ax":40,"seat":null},"ibuBeli":{"frames":6,"w":127,"h":146,"ax":63,"seat":null},"bapakBeli":{"frames":5,"w":124,"h":170,"ax":58,"seat":null},"remajaCewek":{"frames":5,"w":128,"h":168,"ax":65,"seat":null},"sayur":{"frames":4,"w":113,"h":168,"ax":56,"seat":null},"makanan":{"frames":4,"w":109,"h":164,"ax":54,"seat":null},"jajanan":{"frames":4,"w":77,"h":168,"ax":38,"seat":null}}};
const NS_DIR = { alek: 'assets/alek2/alek-', kelas: 'assets/kelas/kelas-', dosen: 'assets/dosen/dosen-', pasar: 'assets/pasar2/pasar-' };
const NS = {};
Object.entries(NS_META).forEach(([g, list]) => {
  NS[g] = {};
  Object.entries(list).forEach(([n, mt]) => {
    const a = NS[g][n] = Object.assign({}, mt);
    const im = new Image(); im.onload = () => { a.img = im; }; im.src = NS_DIR[g] + n + '.png';
  });
});
// teman sebangku Alek: sprite yang sama dengan Alek (duduk di kursi belajar), jaket diwarnai biru
NS.kelas.belajarTeman = Object.assign({}, NS_META.kelas.belajar);
(() => { const im = new Image(); im.onload = () => { NS.kelas.belajarTeman.img = im; }; im.src = 'assets/kelas/kelas-belajar-teman.png'; })();
// Budi: berjalan sambil memegang helm, memegang HP (berdiri & duduk)
Object.entries({"helmJalan":{"frames":6,"w":91,"h":186,"ax":45,"seat":null},"hpBerdiri":{"frames":6,"w":97,"h":189,"ax":48,"seat":null},"hpDuduk":{"frames":6,"w":110,"h":163,"ax":53,"seat":122}}).forEach(([k, mt]) => {
  BS[k] = Object.assign({}, mt);
  const im = new Image(); im.onload = () => { BS[k].img = im; }; im.src = 'assets/budi/pose/budi-' + k + '.png';
});

/* Gambar satu frame. k = skala piksel -> kanvas. footY = dasar sel. o.seat = taruh baris dudukan di y itu */
function drawNS(g, n, frame, x, footY, k, flip, o) {
  const a = NS[g] && NS[g][n];
  if (!a || !a.img) return false;
  o = o || {};
  const f = Math.max(0, Math.min(a.frames - 1, frame | 0));
  if (o.seat != null && a.seat != null) footY = o.seat + (a.h - a.seat) * k;
  c2.save(); c2.translate(x, footY); if (flip) c2.scale(-1, 1);
  if (o.alpha != null) c2.globalAlpha = o.alpha;
  if (o.clip != null) { c2.beginPath(); c2.rect(-500, o.clip - footY, 1000, -2000); c2.clip(); }
  c2.drawImage(a.img, a.w * f, 0, a.w, a.h, -(o.ax != null ? o.ax : a.ax) * k, -a.h * k, a.w * k, a.h * k);
  c2.restore();
  return true;
}
const nsSeq = (seq, fps, ph) => seq[Math.floor(C.t * fps + (ph || 0)) % seq.length];
const ALEK_K = (s) => 90 * s / 146;   // skala sprite Alek baru = skala sprite Alek lama

/* ---------- Potret dialog dari sprite baru ---------- */
const PORTRAIT_NS = {
  Dosen: ['dosen', 'idle', 0], 'Penjual Sayur': ['pasar', 'sayur', 0], 'Penjual Telur': ['pasar', 'bapakDagang', 0],
  'Penjual Sembako': ['pasar', 'ibuDagang', 0], Penjual: ['pasar', 'ibuDagang', 0], 'Penjual Nasi': ['pasar', 'makanan', 0],
};
function drawPortraitNS(c, who) {
  const p = PORTRAIT_NS[who]; if (!p) return false;
  const a = NS[p[0]][p[1]]; if (!a || !a.img) return false;
  const hw = a.w * 0.82;   // kotak kepala di bagian atas sel
  c.drawImage(a.img, a.w * p[2] + a.ax - hw / 2, 0, hw, hw, 0, 0, 64, 64);
  return true;
}

/* =====================================================================
   ALEK DI KASUR: tidur, bangun pelan-pelan, duduk, berbaring lagi (sprite 'bangun')
   frame 0 = tidur, 1 = bangkit mengucek mata, 2 = duduk mengucek mata, 3 = duduk
   ===================================================================== */
const BED2 = { dx: -64, dy: 22 };   // titik tengah sprite relatif ke kaki Alek di kasur
function bedPoseNS(K, s) {
  const a = NS.alek.bangun; if (!a || !a.img) return false;
  const k = ALEK_K(s), x = K.feetX + BED2.dx, seat = K.bedY + BED2.dy;
  let f;
  if (K.pose === 'sleep') f = 0;
  else if (K.pose === 'stir') f = Math.floor(K.t * 6) % 2 ? 0 : 1;
  else if (K.pose === 'situp') f = K.t < 0.45 ? 1 : 2;
  else if (K.pose === 'laydown') f = K.t < 0.5 ? 1 : 0;
  else if (K.pose === 'sit') f = K.rub ? 2 : 3;
  else return false;
  const wob = K.pose === 'sleep' ? Math.sin(K.t * 1.6) * 0.6 : 0;
  return drawNS('alek', 'bangun', f, x, 0, k, false, { seat: seat + wob });
}
