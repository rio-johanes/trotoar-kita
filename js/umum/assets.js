/* ===== ASET GAMBAR =====
   Taruh gambarmu di folder assets/ dengan nama di bawah ini.
   Kalau file tidak ada, game otomatis memakai gambar bawaan (kotak-kotak). */

const ASSETS = {
  menuBg: 'assets/menu-bg.png',   // background menu utama (layar penuh)
  gameBg: 'assets/game-bg.jpg',   // background saat main (diulang ke samping)
  player: 'assets/mc.png',        // karakter utama (menghadap KANAN)
  motor:  'assets/motor.png',     // pemotor (menghadap KIRI)
  cart:   'assets/gerobak.png',   // gerobak pedagang (opsional)
  cone:    'assets/kerucut.png',  // kerucut lalu lintas (dilompati)
  barrier: 'assets/barikade.png', // barikade beton merah-putih (dilompati)
  rambu:   'assets/rambu.png',    // tiang rambu "dilarang masuk motor" (dilompati)
  fxPuff1: 'assets/fx/asap1.png', // asap knalpot / debu
  fxPuff2: 'assets/fx/asap2.png',
  fxPuff3: 'assets/fx/asap3.png',
  fxBurst: 'assets/fx/burst.png', // ledakan kecil saat motor menabrak
  fxLines: 'assets/fx/garis.png', // garis kecepatan di belakang motor ngebut
  fxDust:  'assets/fx/debu.png',  // debu rem di aspal
  // Background cerita utama (satu file per lokasi; suasana pagi/sore diatur lewat pencahayaan di js/scenes.js)
  bgKamar:    'assets/bg-kamar.png',      // kamar Alek (1 layar)
  bgKompleks: 'assets/bg-kompleks.jpg',   // kompleks rumah (panjang, bisa digulir)
  bgKampus:   'assets/bg-kampus.jpg',     // wilayah kampus (panjang: papan nama + gerbang, digulir)
  bgKelas:    'assets/bg-kelas.png',      // ruang kelas (1 layar)
  // Level 3
  bgRumah:    'assets/bg-rumah.png',      // ruang tengah rumah Alek (bertemu Ibu)
  bgPasar:    'assets/bg-pasar.jpg',      // pasar: gambar pasar diulang 3x, sambungannya di batang pohon (panjang, ada batas kiri-kanan)
  bgRsDepan:  'assets/bg-rs-depan.jpg',   // depan rumah sakit (lebar & trotoarnya sama dengan game-bg.jpg)
  bgRsDalam:  'assets/bg-rs-dalam.png',   // ruang tunggu IGD
  fajar:  'assets/fajar.png',     // potret Fajar di Mode Cerita (opsional)
  sari:   'assets/sari.png',      // potret Sari di Mode Cerita (opsional)
};

/* ANIMASI KARAKTER UTAMA.
   Tiap animasi = 1 file sprite sheet: semua frame berjajar ke samping dalam 1 baris,
   ukuran tiap frame sama. frames = jumlah frame, fps = kecepatan putar (untuk idle/jalan).
   idle = diam (intro/jeda), walk = jalan (saat main), jump = lompat,
   slide = menunduk/slide, hit = terkena rintangan. */
const ANIM = {
  idle:  { src: 'assets/mc-idle.png',  frames: 4, fps: 5 },
  walk:  { src: 'assets/mc-walk.png',  frames: 4, fps: 8 },
  jump:  { src: 'assets/mc-jump.png',  frames: 3 },
  slide: { src: 'assets/mc-slide.png', frames: 3 },
  hit:   { src: 'assets/mc-hit.png',   frames: 4 },
};

/* POSE DUDUK (dibuat dari mc-idle / pria2-idle, menghadap KANAN, lebar sel 141 seperti sprite idle).
   row = baris gambar yang diletakkan tepat di permukaan duduk:
   - mc / friend : duduk di kursi atau sofa, lutut ditekuk, kaki menapak ke bawah (row = bagian bawah paha)
   - bed / bedLegs : duduk di kasur dengan kaki lurus ke depan (row = garis pinggul). bedLegs = kakinya saja,
     dipakai saat Alek bangkit / berbaring (badan atas diputar terpisah). */
const SIT = {
  mc:      { src: 'assets/mc-sit.png',          frames: 2, fps: 0.9, row: 124 },
  friend:  { src: 'assets/warga/pria2-sit.png', frames: 2, fps: 0.7, row: 124 },
  bed:     { src: 'assets/mc-sitbed.png',       frames: 2, fps: 0.6, row: 114 },
  bedLegs: { src: 'assets/mc-sitbed-legs.png',  frames: 1, row: 114 },
};

/* Ekspresi wajah (kotak): 0 = biasa, 1 = senang, 2 = kaget */
const FACES = { src: 'assets/mc-faces.png', frames: 3 };

/* ANIMASI IBU (sprite sheet baru, tiap file = 1 baris frame berukuran sama, menghadap KANAN).
   idle = diam, walk = jalan, talk = berbicara, turn = menoleh (diputar sekali),
   sad = sedih, shock = kaget. once = diputar sekali lalu berhenti di frame terakhir. */
const IBU_ANIM = {
  idle:  { src: 'assets/ibu/ibu-idle.png',  frames: 5, fps: 4 },
  walk:  { src: 'assets/ibu/ibu-walk.png',  frames: 5, fps: 8 },
  talk:  { src: 'assets/ibu/ibu-talk.png',  frames: 3, fps: 7 },
  turn:  { src: 'assets/ibu/ibu-turn.png',  frames: 4, fps: 5, once: true },
  sad:   { src: 'assets/ibu/ibu-sad.png',   frames: 3, fps: 3 },
  shock: { src: 'assets/ibu/ibu-shock.png', frames: 4, fps: 6 },
};
const IBU_H = 88;   // tinggi Ibu di layar (piksel kanvas, sebelum diperbesar oleh scale lokasi)
/* Wajah Ibu di kotak dialog: 0 = biasa, 1 = sedih, 2 = kaget */
const IBU_FACES = { src: 'assets/ibu/ibu-faces.png', frames: 3 };

/* Ukuran GAMBAR di layar game (piksel, kanvas 900 x 360).
   Gambar menempel di tanah, titik tengah-bawah = kaki. */
const SIZE = {
  player: { w: 89, h: 90 },   // 1 frame animasi (sel penuh)
  motor:  { w: 100, h: 75 },  // hanya dipakai kalau gambar pemotor gagal dimuat
  cart:   { w: 70, h: 60 },
  cone:    { w: 38, h: 46 },
  barrier: { w: 60, h: 48 },
  rambu:   { w: 34, h: 74 },
};

/* Ukuran KOTAK TABRAKAN (terpisah dari gambar, biar adil buat pemain).
   Kecilkan = lebih mudah, besarkan = lebih sulit. */
const HITBOX = {
  player: { w: 30, h: 66, slideH: 34 },   // slideH = tinggi saat menunduk
  motor:  { w: 56, h: 50 },               // badan motor (kepala pengendara tidak dihitung)
  fallen: { w: 56, h: 14 },               // pengendara yang tergeletak (rendah, mudah dilompati)
  cart:   { w: 48, h: 44 },
  cone:    { w: 22, h: 38 },
  barrier: { w: 46, h: 40 },
  rambu:   { w: 14, h: 66 },
};

/* ---------- PEMOTOR ----------
   Tiap skin = 1 gambar atlas (assets/pemotor/motor_<skin>.png), isinya 6 baris animasi
   (idle, jalan, akselerasi, berhenti, jatuh, kembali jalan) yang disusun ke bawah.
   y = posisi baris di atlas, fw/fh = ukuran 1 frame, fps = kecepatan putar (kalau berulang).
   Semua frame menghadap KANAN; di game digambar dibalik karena motor bergerak ke kiri. */
const MOTOR_SKINS = ['hitam', 'hijau', 'putih', 'kuning', 'merah'];
const MOTOR_SKIN_WEIGHT = { hitam: 30, hijau: 20, putih: 17, kuning: 17, merah: 16 };   // peluang muncul
const MOTOR_SCALE = 0.5;   // skala gambar pemotor di layar
const MOTOR_ANIM = {
  idle:       { y: 0,   fw: 156, fh: 183, frames: 4, fps: 5 },
  jalan:      { y: 183, fw: 159, fh: 180, frames: 4, fps: 8 },
  akselerasi: { y: 363, fw: 165, fh: 183, frames: 5, fps: 9 },
  berhenti:   { y: 546, fw: 150, fh: 174, frames: 3, fps: 6 },
  jatuh:      { y: 720, fw: 222, fh: 201, frames: 4, fps: 6 },
  kembali:    { y: 921, fw: 177, fh: 180, frames: 3, fps: 6 },
};
const MOTOR_IMG = {};

/* Kecepatan geser background saat main: 1 = sama dengan trotoar */
const BG_SCROLL = 1;

/* ---------- Pemuat gambar (tidak perlu diubah) ---------- */
const IMG = {};

function loadAssets() {
  Object.entries(ASSETS).forEach(([key, src]) => {
    const img = new Image();
    img.onload = () => {
      IMG[key] = img;
      if (key === 'menuBg') {
        $('#menu').style.background = 'url(' + src + ') center / cover no-repeat';
      }
    };
    img.src = src;   // kalau file tidak ada, diabaikan
  });

  MOTOR_SKINS.forEach((skin) => {
    const img = new Image();
    img.onload = () => { MOTOR_IMG[skin] = img; };
    img.src = 'assets/pemotor/motor_' + skin + '.png';
  });

  [...Object.values(ANIM), FACES, ...Object.values(IBU_ANIM), IBU_FACES, ...Object.values(SIT)].forEach((anim) => {
    const img = new Image();
    img.onload = () => { anim.img = img; };
    img.src = anim.src;
  });
}

loadAssets();
