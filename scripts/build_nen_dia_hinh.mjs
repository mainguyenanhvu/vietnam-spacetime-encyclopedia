// Dựng nền địa hình của bản đồ giản lược (trình duyệt không có WebGL).
//
//   node scripts/build_nen_dia_hinh.mjs [--kho <thư mục giữ mảnh đã tải>]
//
// Ra: public/images/nen-dia-hinh/khu-vuc.webp (toàn khung nhìn) và viet-nam.webp (nét
// hơn, dùng khi phóng to). Phép chiếu là kinh vĩ độ đều, trùng với X(), Y() trong
// src/ban-do-thay-the.ts. Ảnh chỉ có độ cao và độ sâu: không chữ, không đường biên giới;
// ranh giới và nhãn chủ quyền do trang vẽ lên trên. Cần ffmpeg có libwebp.
//
// Nguồn: Terrain Tiles (Mapzen/AWS: SRTM, GMTED, ETOPO1).
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPng, taiManh } from "./manh_do_cao.mjs";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RA = path.join(GOC, "public/images/nen-dia-hinh");
const k = process.argv.indexOf("--kho");
const KHO = k > 0 ? process.argv[k + 1] : path.join(os.tmpdir(), "dia-hinh-tran");

/** Phạm vi phải khớp NEN trong src/ban-do-thay-the.ts. */
const ANH = [
  { ten: "khu-vuc", tay: 80, dong: 148, nam: -4, bac: 34, z: 6, w: 3100, dam: 26 },
  { ten: "viet-nam", tay: 101.5, dong: 110, nam: 8, bac: 23.7, z: 8, w: 1530, dam: 8 },
];

// [độ cao m, r, g, b]
const DAT = [[0, 232, 233, 211], [80, 226, 226, 196], [300, 216, 209, 172], [800, 204, 188, 150], [1600, 188, 166, 132], [3000, 214, 202, 186]];
const BIEN = [[0, 214, 232, 238], [40, 200, 224, 234], [200, 180, 211, 226], [1500, 155, 194, 215], [4500, 132, 176, 203]];
const mau = (bang, v) => {
  let i = 1;
  while (i < bang.length - 1 && v > bang[i][0]) i++;
  const [a, b] = [bang[i - 1], bang[i]];
  const t = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * t);
};

async function dung({ ten, tay, dong, nam, bac, z, w, dam }) {
  const h = Math.round((w * (bac - nam)) / (dong - tay));
  const n = 256 * 2 ** z;
  const px = (lon) => ((lon + 180) / 360) * n;
  const py = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  const manh = new Map();
  const viec = [];
  for (let x = Math.floor(px(tay) / 256); x <= Math.floor(px(dong) / 256); x++)
    for (let y = Math.floor(py(bac) / 256); y <= Math.floor(py(nam) / 256); y++)
      viec.push(taiManh(KHO, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, `cao-${z}-${x}-${y}.png`).then((b) => {
        if (!b.length) throw new Error(`thiếu mảnh ${z}/${x}/${y}`);
        manh.set(`${x},${y}`, docPng(b));
      }));
  await Promise.all(viec);
  const diem = (x, y) => {
    const m = manh.get(`${x >> 8},${y >> 8}`);
    if (!m) return 0;
    const o = ((y & 255) * m.w + (x & 255)) * m.kenh;
    return m.px[o] * 256 + m.px[o + 1] + m.px[o + 2] / 256 - 32768;
  };
  const cao = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    const v = py(bac - ((j + 0.5) / h) * (bac - nam)) - 0.5;
    const y0 = Math.floor(v);
    for (let i = 0; i < w; i++) {
      const u = px(tay + ((i + 0.5) / w) * (dong - tay)) - 0.5;
      const x0 = Math.floor(u);
      const fx = u - x0;
      const fy = v - y0;
      cao[j * w + i] = (diem(x0, y0) * (1 - fx) + diem(x0 + 1, y0) * fx) * (1 - fy) + (diem(x0, y0 + 1) * (1 - fx) + diem(x0 + 1, y0 + 1) * fx) * fy;
    }
  }
  const ra = Buffer.alloc(w * h * 3);
  const mpx = ((dong - tay) / w) * 107000;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = j * w + i;
      const c = cao[o];
      const dx = cao[j * w + Math.min(w - 1, i + 1)] - cao[j * w + Math.max(0, i - 1)];
      const dy = cao[Math.min(h - 1, j + 1) * w + i] - cao[Math.max(0, j - 1) * w + i];
      const dat = c > 0;
      const he = (dat ? dam : dam * 0.25) / (2 * mpx);
      const nx = -dx * he;
      const ny = -dy * he;
      // Ánh sáng từ tây bắc, cao 45°.
      const sang = (-nx * 0.5 - ny * 0.5 + 0.7071) / Math.hypot(nx, ny, 1);
      const he2 = 1 + (sang - 0.7071) * (dat ? 0.62 : 0.3);
      const m = mau(dat ? DAT : BIEN, Math.abs(c));
      for (let q = 0; q < 3; q++) ra[o * 3 + q] = Math.min(255, Math.max(0, m[q] * he2));
    }
  const f = path.join(RA, `${ten}.webp`);
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${w}x${h}`, "-i", "-", "-c:v", "libwebp", "-quality", "74", f], { input: ra, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  console.log(`${ten}.webp ${w}×${h}`);
}

mkdirSync(KHO, { recursive: true });
mkdirSync(RA, { recursive: true });
await Promise.all(ANH.map(dung));
