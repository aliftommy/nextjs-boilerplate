// Membuat gambar latar slide Big Order (Beranda section 1) dari mockup "foto beranda/section1.jpg".
// Teks di mockup (judul, badge paket, ajakan + nomor), panah slider, dan tombol chat dihapus dari gambar,
// karena semuanya dibuat ulang sebagai HTML di atas gambar (components/home/HeroSlider.js).
// Jalankan dari folder nextjs:  node scripts/buat-gambar-big-order.mjs
// Hasil: public/img/beranda/big-order-{800,1200,1600,2076}.webp
// Koordinat di bawah mengikuti mockup 2253 × 1407 px; kalau tata letak mockup berubah, koordinatnya perlu disesuaikan.
import sharp from 'sharp';

const SRC = '../foto beranda/section1.jpg';
const OUT = 'public/img/beranda/big-order';

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const idx = (x, y) => (y * W + x) * 3;
const get = (x, y) => { const i = idx(x, y); return [data[i], data[i + 1], data[i + 2]]; };
const set = (x, y, p) => { const i = idx(x, y); data[i] = p[0]; data[i + 1] = p[1]; data[i + 2] = p[2]; };
const lum = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
const D = (v) => Math.round(v * 1.1265); // measured on a 2000 px wide preview -> original pixels

// card edges: the card is pure white, the page around it is #fff9ef
let top = -1;
for (let y = 560; y < 700; y++) if (get(1126, y)[2] >= 252) { top = y; break; }
const L = 90, R = 2165, B = H - 1;

// bounding box of dark pixels (text, badges, arrows) inside a search window
function bbox(x0, y0, x1, y1) {
  const a = [1e9, 1e9, -1, -1];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (lum(get(x, y)) < 215) {
    a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y);
  }
  return a;
}
const grow = (b, m) => [b[0] - m, b[1] - m, b[2] + m, b[3] + m];
const avgRows = (x, ys) => ys.map((y) => get(x, y)).reduce((s, p) => s.map((v, k) => v + p[k] / ys.length), [0, 0, 0]);

// fill a box column by column, blending the colour just above it into the colour just below it
function fillV(x0, y0, x1, y1) {
  for (let x = x0; x <= x1; x++) {
    const a = avgRows(x, [y0 - 3, y0 - 2, y0 - 1]);
    const b = avgRows(x, [y1 + 1, y1 + 2, y1 + 3]);
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0 + 1) / (y1 - y0 + 2);
      set(x, y, a.map((v, k) => Math.round(v + (b[k] - v) * t)));
    }
  }
}

const boxes = [
  grow(bbox(D(290), D(585), D(1710), D(705)), 7), // title
  grow(bbox(D(600), D(790), D(752), D(985)), 8), // Padu GO! + caption
  grow(bbox(D(905), D(770), D(1132), D(985)), 8), // Padu Prime + caption
  grow(bbox(D(1245), D(795), D(1405), D(985)), 8), // Padu Big + caption
  grow(bbox(D(100), D(840), D(158), D(930)), 6), // left arrow
  grow(bbox(D(1843), D(840), D(1900), D(930)), 6), // right arrow
  [D(770), D(1060), D(1230), D(1218)], // "Pesan Sekarang" + phone number
];
for (const b of boxes) fillV(...b);

// chat bubble (bottom right): rebuild city (above) and hill (below) along the hill edge.
// The hill is symmetric, so its edge there is measured on the left side of the card and mirrored.
const edgeAt = (x) => { for (let y = 1100; y < 1330; y++) { const p = get(x, y); if (lum(p) < 150 && p[0] - p[2] > 25) return y; } return -1; };
const pts = [];
for (let x = 96; x <= 206; x += 2) { const y = edgeAt(x); if (y > 0) pts.push([L + R - x, y]); }
let sx = 0, sy = 0, sxx = 0, sxy = 0;
for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
const slope = (pts.length * sxy - sx * sy) / (pts.length * sxx - sx * sx);
const icept = (sy - slope * sx) / pts.length;
const bx0 = 2029, by0 = 1178, by1 = 1350;
for (let x = bx0; x <= R; x++) {
  const a = avgRows(x, [by0 - 3, by0 - 2, by0 - 1]);
  const b = avgRows(x, [by1 + 1, by1 + 2, by1 + 3]);
  const e = slope * x + icept;
  for (let y = by0; y <= by1; y++) {
    const t = Math.max(0, Math.min(1, y - e + 0.5));
    set(x, y, a.map((v, k) => Math.round(v + (b[k] - v) * t)));
  }
}

// rounded corners: paint the page colour outside them with the card colour next to it
const pageBg = (p) => p[0] >= 250 && p[1] >= 245 && p[2] >= 232 && p[2] <= 245;
for (const [cx, cy, dx, dy] of [[L, top, 1, 1], [R, top, -1, 1], [L, B, 1, -1], [R, B, -1, -1]]) {
  for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) {
    const x = cx + dx * i, y = cy + dy * j;
    if (pageBg(get(x, y))) set(x, y, get(cx + dx * 45, y));
  }
}

const card = await sharp(data, { raw: { width: W, height: H, channels: 3 } })
  .extract({ left: L, top, width: R - L + 1, height: B - top + 1 }).png().toBuffer();
for (const w of [800, 1200, 1600, R - L + 1]) {
  const r = await sharp(card).resize(w).webp({ quality: 82, effort: 6 }).toFile(`${OUT}-${w}.webp`);
  console.log(`${OUT}-${w}.webp`, `${r.width}x${r.height}`, Math.round(r.size / 1024) + ' KB');
}
