/* ===== PENCAHAYAAN: suasana pagi / siang / sore / senja =====
   Warna dikalikan ke seluruh kanvas (multiply), lalu digelapkan sedikit (dark).
   Satu background bisa dipakai untuk semua waktu, tinggal ganti nama cahayanya. */
const LIGHT = {
  pagi:  { c: [255, 246, 228], dark: 0 },
  siang: { c: [255, 255, 255], dark: 0 },
  sore:  { c: [255, 188, 130], dark: 0.05 },
  senja: { c: [214, 146, 152], dark: 0.30 },
  // Level 3
  malam: { c: [96, 112, 190],  dark: 0.42 },   // tengah malam
  subuh: { c: [190, 150, 190], dark: 0.18 },   // menjelang fajar (ungu-jingga)
  muram: { c: [200, 206, 222], dark: 0.16 },   // suasana berat (ending kabur)
  rs:    { c: [236, 248, 255], dark: 0.02 },   // lampu rumah sakit
};

function lightOf(l) { return typeof l === 'string' ? LIGHT[l] : l; }

// Campuran dua cahaya (k = 0..1), dipakai untuk transisi siang -> sore
function mixLight(a, b, k) {
  const A = lightOf(a), B = lightOf(b);
  return { c: A.c.map((v, i) => v + (B.c[i] - v) * k), dark: A.dark + (B.dark - A.dark) * k };
}

function applyLight(c, light) {
  const L = lightOf(light);
  if (!L) return;
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgb(' + L.c.map(Math.round).join(',') + ')';
  c.fillRect(0, 0, 900, 360);
  if (L.dark > 0) {
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(18,12,60,' + L.dark + ')';
    c.fillRect(0, 0, 900, 360);
  }
  c.restore();
}
