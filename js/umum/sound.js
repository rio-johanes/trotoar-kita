/* ===== SUARA PIXEL (WebAudio, tanpa file suara) =====
   Dipakai untuk dialog cerita utama: tiap huruf yang muncul = 1 "blip" ala game 8-bit.
   Tiap penutur punya suara sendiri (bentuk gelombang + nada dasar). Ubah di VOICE. */

const VOICE = {
  //          duty = lebar pulsa (0.125 tipis/nyaring ... 0.5 kotak/tumpul)   f = nada dasar (Hz)
  //          steps = pilihan nada (setengah nada di atas f), vol = keras suara, every = blip tiap berapa huruf
  Alek:     { duty: 0.25,  f: 560, steps: [0, 2, 4, 7, 9],     vol: 0.10, every: 2, len: 0.050 },
  Ibu:    { duty: 0.5,   f: 400, steps: [0, 3, 5, 7],        vol: 0.09, every: 2, len: 0.055 },
  Dosen:  { duty: 0.125, f: 250, steps: [0, 2, 3, 5],        vol: 0.09, every: 2, len: 0.060 },
  Narasi: { duty: 0.5,   f: 880, steps: [0],                 vol: 0.04, every: 3, len: 0.025 },
  // Level 3
  Teman:  { duty: 0.25, f: 520, steps: [0, 2, 5, 7],     vol: 0.09, every: 2, len: 0.05 },
  Budi: { duty: 0.25, f: 300, steps: [0, 2, 3, 5],     vol: 0.09, every: 2, len: 0.055 },
  Warga:      { duty: 0.5,  f: 340, steps: [0, 3, 5, 7],     vol: 0.09, every: 2, len: 0.05 },
  Petugas:    { duty: 0.25, f: 440, steps: [0, 2, 4],        vol: 0.08, every: 2, len: 0.05 },
  Penjual:    { duty: 0.5,  f: 470, steps: [0, 2, 4, 7, 9],  vol: 0.08, every: 2, len: 0.05 },
  PenjualPak: { duty: 0.125, f: 270, steps: [0, 3, 5],       vol: 0.09, every: 2, len: 0.055 },
};
// Nama penutur yang tidak ada di VOICE memakai suara yang paling mirip
function voiceOf(who) {
  if (VOICE[who]) return VOICE[who];
  if (/Telur|Bapak|Pak\b/.test(who)) return VOICE.PenjualPak;
  if (/Penjual/.test(who)) return VOICE.Penjual;
  if (/Warga/.test(who)) return VOICE.Warga;
  return VOICE.Narasi;
}

const SND = {
  ctx: null,
  waves: {},
  on: true,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },

  // Gelombang pulsa dengan lebar tertentu (seperti chip NES)
  wave(duty) {
    if (this.waves[duty]) return this.waves[duty];
    const N = 24, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
    for (let n = 1; n <= N; n++) {
      re[n] = Math.sin(2 * Math.PI * n * duty) / (n * Math.PI);
      im[n] = (1 - Math.cos(2 * Math.PI * n * duty)) / (n * Math.PI);
    }
    return (this.waves[duty] = this.ctx.createPeriodicWave(re, im));
  },

  // Satu blip suara untuk penutur `who`
  blip(who) {
    if (!this.on || !this.init()) return;
    const v = voiceOf(who);
    const t = this.ctx.currentTime;
    const semi = v.steps[Math.floor(Math.random() * v.steps.length)];
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.setPeriodicWave(this.wave(v.duty));
    osc.frequency.setValueAtTime(v.f * Math.pow(2, semi / 12), t);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(v.vol, t + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + v.len);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + v.len + 0.01);
  },

  setOn(on) {
    this.on = on;
    try { localStorage.setItem('tk_sound', on ? '1' : '0'); } catch (e) { /* abaikan */ }
    const b = document.getElementById('btn-snd');
    if (b) b.textContent = on ? '🔊' : '🔇';
    if (on) this.blip('Alek');
  },
};

try { SND.on = localStorage.getItem('tk_sound') !== '0'; } catch (e) { /* abaikan */ }

// Browser baru mengizinkan suara setelah pemain menyentuh layar / menekan tombol
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => SND.init(), { once: true }));

// Ikon tombol suara mengikuti pengaturan tersimpan
(function () { const b = document.getElementById('btn-snd'); if (b) b.textContent = SND.on ? '🔊' : '🔇'; })();
