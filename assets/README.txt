TARUH GAMBARMU DI FOLDER INI (format PNG, boleh JPG kalau namanya diubah di js/umum/assets.js)

menu-bg.png   Background menu utama. Bebas ukuran, layar penuh. Rasio HP tegak (mis. 1080x1920) atau lebar (1920x1080).
game-bg.jpg   Background saat main (sudah terisi: gabungan 2 gambar jalan kota, ujungnya sudah disambung mulus).
             Kalau mengganti, pakai nama .jpg atau ubah nama file di js/umum/assets.js.  Tinggi bebas, rasio sekitar 5:1 (mis. 1800x360).
              - Harus nyambung ujung kiri dan kanan (seamless) karena diulang.
              - Garis kaki karakter (tepi trotoar) ada di sekitar 78% dari atas (280 dari 360), di atas trotoar. Posisi ini diatur lewat GROUND_Y di js/umum/game.js.
mc.png        Karakter utama, MENGHADAP KANAN, latar transparan, potong rapat di sekitar badan.
motor.png     Pemotor, MENGHADAP KIRI, latar transparan.
gerobak.png   (opsional) Gerobak pedagang, latar transparan.
fajar.png     (opsional) Potret Fajar untuk Mode Cerita, latar transparan.
sari.png      (opsional) Potret Sari untuk Mode Cerita, latar transparan.

Ukuran tampil di game bisa diatur di js/umum/assets.js (SIZE). Ukuran kotak tabrakan di HITBOX.
Kalau file tidak ada, game memakai gambar bawaan.

ANIMASI KARAKTER UTAMA (sudah terisi dari gambar yang kamu kirim)
mc-idle.png   diam (saat intro level dan jeda)         4 frame
mc-walk.png   jalan (saat main)                        4 frame
mc-jump.png   lompat                                   3 frame
mc-slide.png  menunduk / slide                         3 frame
mc-hit.png    terkena rintangan (kaget, jatuh, pusing) 4 frame
mc-faces.png  ekspresi wajah: biasa, senang, kaget     3 frame (kotak)

Tiap file = SPRITE SHEET: semua frame berjajar ke samping dalam 1 baris, ukuran tiap frame sama,
menghadap kanan, latar transparan. Jumlah frame dan kecepatan diatur di js/umum/assets.js (ANIM, FACES).
Mengganti gambar: timpa file dengan nama sama. Kalau jumlah frame berubah, ubah angka frames di assets.js.


PEMOTOR & ASET TAMBAHAN (v1.1, dipotong dari gambar sprite sheet "Trotoar Kita")
pemotor/motor_<skin>.png   Atlas animasi pemotor, 5 skin: hitam (utama), hijau (ojol), putih, kuning, merah.
                           6 baris: idle (4), jalan (4), akselerasi (5), berhenti (3), jatuh (4), kembali jalan (3).
                           Ukuran dan posisi baris diatur di MOTOR_ANIM (js/umum/assets.js). Menghadap KANAN, dibalik di game.
pemotor/sprite-sheet-asli.jpeg   Gambar asli (arsip).
kerucut.png, barikade.png, rambu.png   Rintangan yang dilompati. Ukuran tampil di SIZE, kotak tabrakan di HITBOX.
fx/asap1-3.png, burst.png, garis.png, debu.png   Efek: asap knalpot, ledakan tabrakan, garis kecepatan, debu rem.
Perilaku pemotor dan keseimbangan level diatur di LEVELS (js/umum/game.js).


CERITA UTAMA: PERJALANAN KULIAH (v1.2)
bg-kamar.png     Kamar Alek (1 layar), gambar buatanmu (dipotong ke 1600x640). Karakter diperbesar lewat scale di CS (js/umum/cerita.js).
bg-kompleks.jpg  Kompleks rumah (panjang, digulir). Gabungan 2 gambar kiriman kamu. Pintu rumah Alek di x = 543, pintu keluar di ujung kanan.
bg-kampus.jpg    Wilayah kampus (panjang, 3937x720): gabungan 2 gambarmu (papan nama di kiri, gerbang USU di kanan), disambung dengan multi-band blending. Gerbang di x = 1145.
bg-kelas.png     Ruang kelas (1 layar), gambar buatanmu (dipotong ke 1600x640). Alek masuk dari kanan dan duduk di bangku baris depan, menghadap papan tulis.
ibu/             Karakter Ibu (dipotong dari sprite sheet kirimanmu, latar sudah transparan, menghadap kanan):
                 ibu-idle (5 frame), ibu-walk (5), ibu-talk (3), ibu-turn / menoleh (4, diputar sekali), ibu-sad (3), ibu-shock / kaget (4),
                 ibu-faces (wajah di kotak dialog: biasa, sedih, kaget). Jumlah frame dan kecepatan diatur di IBU_ANIM (js/umum/assets.js).
                 Di dialog: Ibu otomatis berbicara saat teksnya diketik. Tambahkan  a: 'sad'  di baris dialog Ibu (js/umum/cerita.js) untuk pose setelah selesai bicara,
                 dan  f: 1 (sedih) / f: 2 (kaget)  untuk wajah di kotak dialog.
Suasana pagi / siang / sore / senja TIDAK perlu gambar terpisah: diatur lewat pencahayaan di js/umum/scenes.js (LIGHT).
Kalau mengganti background, sesuaikan titik penting (pintu, kursi, gerbang, meja) di js/umum/cerita.js, objek CS.
Alur, dialog, dan pengaturan level perjalanan ada di js/umum/cerita.js (DLG_..., CAMP_RUN).


SUARA DIALOG (v1.3)
Suara blip ala pixel dibuat langsung oleh browser (js/umum/sound.js), tidak ada file suara. Nada tiap penutur (Alek, Ibu, Dosen, Narasi) diatur di VOICE.
Tombol 🔊 di bar atas cerita utama = nyalakan / matikan suara. Kecepatan ketik diatur di TYPE_SEC (js/umum/cerita.js).


LAYAR PENUH & CUTSCENE (v1.5)
Layar game kini memenuhi lebar jendela (CSS: --sw di css/umum/cerita.css). Tombol ⛶ di bar atas = layar penuh browser; layar penuh juga dicoba otomatis saat menekan Mulai.
Cutscene lari: setelah Level 1 selesai (Alek berlari cepat ke gerbang kampus, FAST_RUN_SPEED) dan setelah Level 2 selesai (Alek berlari pulang, RUN_SPEED).

v1.6: menu baru (assets/menu-bg.jpg, karakter idle animasi), Mode 02 dihapus, Alek lanjut berlari setelah "Tujuan tercapai" di level obstacle.


LEVEL 3 · THE NEXT DAY (v1.7)
Alur: LEVEL 3 -> malam berganti pagi (jam bergerak cepat) -> THE NEXT DAY... -> Alek bangun (sinar matahari masuk jendela)
      -> ruang tengah, Ibu minta tolong belanja -> Pasar (quest: sayuran, telur, minyak goreng)
      -> POV pindah ke pengendara motor -> gameplay 3 jalur (W / S) -> kemacetan -> pilihan pemain -> 3 ending.
File kode:  js/bab3/ (alek.js, kejadian.js) (alur, dialog DLG3, ending)   js/umum/motor.js (jalan raya, motor, kendaraan, gelombang RIDE_WAVES)
            js/umum/music.js (musik & efek suara buatan browser, suasana diatur di MOODS)
Background baru:
  bg-rumah.png      Ruang tengah rumah Alek (gambar kirimanmu, 1600x533). Pintu depan di x = 176 (CS.rumah di js/umum/cerita.js).
  bg-kelas.png      DIGANTI dengan gambar kelas baru (1600x533): pintu di KIRI (x = 62), papan tulis di kanan,
                    Alek duduk di bangku paling depan (x = 790). Titiknya di CS.kelas (js/umum/cerita.js).
  bg-pasar.jpg      Gambar pasar kirimanmu diulang 3x (4714x511). Sambungan dipotong tepat di batang pohon di kedua ujung,
                    jadi kedua pohon menyatu dan sambungannya tidak terlihat. Dunia pasar punya batas kiri ("PASAR PAGI")
                    dan kanan ("ARAH PULANG"); Alek tidak bisa keluar sebelum belanjaan lengkap.
                    Kios tujuan: SAYUR (potongan 1), TELUR (potongan 2, gerobak kuning), SEMBAKO (potongan 3). Atur di QUEST (js/bab3/ (alek.js, kejadian.js)).
  bg-rs-depan.jpg   Depan rumah sakit (pixel art buatan, trotoar & jalan diambil dari game-bg.jpg supaya nyambung).
  bg-rs-dalam.png   Ruang tunggu IGD (pixel art buatan).
PEMOTOR (v1.8, dipotong dari 3 sprite sheet "PEMOTOR" kirimanmu, latar sudah transparan, menghadap kanan):
  pemotor/baru/motor-idle (3), motor-jalan (4), motor-belok-kiri (3), motor-belok-kanan (3), motor-rem (4),
               motor-turun (4: duduk, mengangkat kaki, berdiri di samping motor, berdiri menghadap depan),
               motor-noleh-kanan, motor-noleh-kiri, motor-kaget (masing-masing 1)
  pemotor/baru/helm-*.png   berjalan kaki memakai helm: idle (5), jalan (5), bicara (3), menoleh (4), sedih (3), kaget (4)
  pemotor/baru/kaki-*.png   sama, tanpa helm (helm dilepas di pinggir jalan dan di ruang tunggu IGD)
  pemotor/baru/duduk.png    duduk (0) dan duduk menunduk (1), dibuat dari idle & sedih tanpa helm
  pemotor/baru/motor-kosong.png   motor hitam yang ditinggal/diparkir
  Baris bicara/menoleh/sedih/kaget di gambar asli lebih besar dari idle, jadi ukurannya sudah disamakan.
  Skala di layar: PM_K (js/umum/motor.js) untuk jalan kaki, k: 0.55 di tiap sprite motor.
  Dipakai di: belok kiri/kanan = saat pindah jalur (W/S), rem = mendekati macet/rumah sakit/tabrakan,
  noleh kanan = melihat antrean macet, noleh kiri = melirik trotoar & menoleh ke Alek saat kabur, kaget = setelah tabrakan,
  turun = turun dari motor (bantu Alek, rumah sakit, berhenti di pinggir jalan), bicara = otomatis saat dialog Pengendara,
  menoleh = melihat pintu IGD, berdiri menghadap depan = menunggu cemas di depan IGD, sedih = merasa bersalah.
Penjual pasar (warga/penjual-1..4, penjual-bapak, penjual-bapak-2) MENGHADAP DEPAN, dibuat dari frame tampak depan Ibu
  (animasi menoleh), diberi warna baju dan celemek berbeda; penjual laki-laki dengan rambut pendek (salah satunya berpeci).
Sprite lain (warga/pria*, wanita*, bapak, petugas) = sprite Alek/Ibu yang diwarnai ulang.
  kendaraan/mobil1-8.png   Mobil tampak samping (sedan, MPV, angkot, pikap), menghadap kanan
Kontrol motor: W / ↑ = jalur atas, S / ↓ = jalur bawah, atau tombol ▲ ▼ / geser layar di HP.
  Trotoar dibatasi kanstin tinggi (motor tidak bisa naik), KECUALI di celah kanstin saat kemacetan: di situlah pemain memilih.
  Saat macet: tekan W = naik trotoar (tabrakan -> pilihan KABUR / BANTU Alek). Tidak menekan apa-apa selama 14 detik = tetap
  di jalan (ENDING 03). Lama kesempatan memilih: JAM_DECIDE_SEC (js/umum/motor.js).
  Tersenggol 3x = coba lagi dari awal bagian perjalanan itu (tidak perlu mengulang pasar).
Ending yang sudah ditemukan disimpan di browser (localStorage 'tk_endings'). Menu ☰ di Level 3 punya
"ULANGI DARI SUDUT PANDANG PENGENDARA" untuk mencoba ending lain tanpa mengulang pagi & pasar.
Menu Pilih Mode punya tombol "LANGSUNG KE LEVEL 3".


v1.9 (pembaruan aset)
Nama karakter utama: Alek (semua dialog, judul, dan tombol sudah diganti).
mc-bag.png            Alek membawa belanjaan, 12 frame: 0-2 diam, 3-5 jalan, 6 bicara, 7 diam, 8 membelakangi, 9 sedih, 10 kaget, 11 diam. Dipakai di pasar (setelah belanjaan lengkap) dan saat berjalan pulang. Atur di SPR3.alekBag (js/umum/motor.js).
pemotor/baru/motor-boncengan.png   Pengendara membonceng Alek ke rumah sakit (satu gambar, menghadap kanan). Skala: SPR3.motorBonc.k.
kendaraan/mobil1-13.png            Kendaraan baru (sedan, MPV, taksi Bluebird, bus x2, truk box, pikap, angkot, hatchback, polisi, ambulans, truk hijau), menghadap kanan.
                                   Lebar tampil (wk), panjang kotak tabrak (len), dan peluang muncul (wt) di CAR_INFO (js/umum/motor.js). Bus dan truk panjang lebih jarang muncul.
bg-rs-depan.jpg       Depan rumah sakit baru, ditempel di tengah game-bg dengan tepi memudar supaya nyambung dengan jalan.
bg-rs-dalam.png       Ruang tunggu IGD baru (1568x588). Posisi kursi Alek: seatX / seatY di waitingRoom() (js/bab3/ (alek.js, kejadian.js)).


v2.0 (cerita Alek lengkap: Bab 1 dan Bab 2)
js/bab2/alek.js (BARU)  Adegan tambahan Bab 1: warga latar, teman di kelas, warung (beli es teh), ruang tengah sore (angkat jemuran), kamar malam (chat teman, tidur), "BAB 1 SELESAI".
                   Dialog ada di DLG_* dan MSG_MALAM di file ini.
js/umum/game.js (akhir file)  Monolog Alek saat berjalan (MONO_SETS: 'berangkat' dan 'pulang') + pejalan kaki latar yang minggir saat motor lewat (PED_TYPES).
                   Tiap rangkaian monolog hanya muncul sekali per level, saat kejadiannya terlihat. Jarak level: CAMP_RUN di js/umum/cerita.js (naik sedikit supaya monolog sempat tampil).
js/bab3/ (alek.js, kejadian.js)       Judul sekarang BAB 2 + KEESOKAN HARINYA...; monolog ringan saat pulang dari pasar.


v2.1 (menu & perbaikan NPC)
Menu GAME PAUSED dan LEVEL SELESAI memakai kartu hijau tua dengan tombol berikon (css/umum/overlay.css, bagian bawah; daftar ending di css/bab3.css; ikon di js/umum/ui.js: ICON).
openOverlay(judul, isi, tombol, opsi): tombol = [label, fungsi, warna 'y'|'g'|'r', ikon]; opsi = { kind: 'pause'|'done', icon, sub }.
Tombol PENGATURAN membuka openSettings(): suara & musik nyala/mati, layar penuh.
Skor di LEVEL SELESAI: 1000 dikurangi 150 tiap tersenggol, ditambah 25 tiap nyaris tersenggol (game.js, levelComplete).
NPC pejalan kaki (game.js, pedsUpdate): kaki selalu di ubin trotoar (y 264-277), tidak lagi melompat/naik saat minggir.


v2.2 (gambar penuh & gerobak es teh)
still-tidur.png   Alek tidur di kamar (malam: akhir Bab 1, pagi: awal Bab 2). still-tandu.png  Alek di atas tandu di depan rumah sakit (ending Bantu Alek).
Keduanya ditampilkan lewat stillSet('tidur'|'tandu') / stillDraw() di js/bab2/alek.js (dipotong 2.5:1 sesuai kanvas, zoom pelan, memudar masuk dan keluar). Potongan: STILL_CROP.
Es teh sekarang berupa gerobak kecil di kampus (sore, setelah kuliah, opsional): WARUNG.x dan drawWarung() di js/bab2/alek.js. Kompleks rumah tidak lagi punya warung.


v2.3 (Budi, motor kosong, tanpa animasi belok)
Pengendara motor sekarang bernama Budi (dialog, judul, suara, potret, menu).
pemotor/baru/motor-kosong.png dibuat ulang dari model motor yang dipakai Budi (bukan lagi motor pespa), ukuran kanvas sama dengan sprite berkendara supaya tidak melompat saat turun.
Pindah jalur (W / S) tidak lagi memakai animasi belok: Budi tetap memakai gambar jalan lurus. File motor-belok-*.png masih ada tapi tidak dipakai.

CERITA BUDI (folder assets/budi/)
  bg-budi-kamar.png     kamar Budi (kasur lantai)
  bg-budi-tamu.png      ruang tamu rumah Budi
  bg-budi-rumah.png     depan rumah Budi (juga dipakai sebagai latar awal/akhir perjalanan)
  bg-bengkel-luar.png   deretan kios pasar + bengkel (juga dipakai di jalan raya)
  bg-bengkel-dalam.png  isi bengkel
  ibub-*.png            Ibu Budi: idle, walk, talk, turn, sad, shock (sel 150x204, menghadap kanan)
  pose/budi-*.png       pose Budi tanpa helm (idle, bicara, menoleh, kaget, pegang/bawa/taruh piring,
                        pakai helm, duduk, duduk makan, menunggu, tidur terlentang, bangun, pegang alat,
                        memperbaiki motor). Ukuran & titik jangkar ada di pose/budi-meta.json (bangku sudah dihapus)

--- Tambahan (versi 21) ---
assets/alek2/   : pose Alek baru (es teh, kantong sampah, HP, bangun/tidur di kasur, kesakitan)
assets/kelas/   : mahasiswa duduk di bangku (cowok, cewek, hijab) + Alek & teman sebangku di kursi belajar
assets/dosen/   : dosen perempuan (diam, bicara, menunjuk, berjalan membawa laptop, dll.)
assets/pasar2/  : pedagang & pembeli pasar baru (ibu/bapak pedagang, penjual sayur, jajanan, makanan, remaja)
assets/budi/pose/budi-helmJalan.png, budi-hpBerdiri.png, budi-hpDuduk.png : Budi berjalan memegang helm, memegang HP
assets/pemotor/baru/motor-kosong.png : motor Budi saat diparkir (desain skuter baru)
Semua dimuat dan digambar oleh js/umum/sprite-baru.js.

--- Struktur CSS (versi 22) ---
css/umum/  : gaya yang dipakai semua bab (base, menu, modes, cerita = layar cerita & dialog, overlay = pop-up)
css/bab1.css : Bab 1 — level lari Alek, tombol jalur motor Budi
css/bab2.css : Bab 2 — layar ponsel (chat)
css/bab3.css : Bab 3 — daftar belanja pasar, tombol pilihan, daftar ending

--- Struktur JS (versi 23) ---
js/umum/   : mesin & bagian yang dipakai semua bab
             cerita.js (mesin adegan, dialog, Alek & Ibu, level lari)   motor.js (jalan raya & gameplay motor)
             efek.js (balon kata, layar gelap, langit malam, chat ponsel)  budi-dasar.js (pose & properti Budi, lokasi Budi)
             sprite-baru.js (sprite tambahan)  + ui, sound, music, assets, scenes, game
js/bab1/   : alek.js (pagi: kamar, kompleks, kampus, kelas pagi)   budi.js (pagi-siang: berangkat & kerja di bengkel)
js/bab2/   : alek.js (sore-malam: kelas sore, es teh, pulang, sampah, kamar malam)   budi.js (sore di bengkel, pulang, makan malam, tidur)
js/bab3/   : alek.js (bangun, Ibu minta tolong, pasar)   kejadian.js (macet, pilihan, tabrakan, 3 ending)   budi.js (hari kedua Budi, macet, ending versi Budi)
             pilih-ending.js (tombol PILIH ENDING di menu: tonton lagi ending yang sudah ditemukan)
Dialog tiap bab ada di file bab-nya (DLG_..., DLG3, MSG_...).
