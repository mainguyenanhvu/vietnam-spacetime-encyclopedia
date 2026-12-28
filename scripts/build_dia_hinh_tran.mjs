// Dựng nền địa hình thật cho phim sa bàn: độ cao, mặt nước, rừng quanh mỗi trận.
//
//   node scripts/build_dia_hinh_tran.mjs [<id trận> …] [--kho <thư mục giữ mảnh đã tải>]
//
// Vào: scripts/dia-hinh-tran-neo.json (khung nhìn và các neo địa danh của từng trận).
// Ra: public/data/battles-dia-hinh/<id>.png + _index.json. Chạy lại thì dùng mảnh đã
// tải trong kho, nên bị ngắt giữa chừng cứ chạy lại cùng lệnh.
//
// Nguồn: độ cao từ Terrain Tiles (Mapzen/AWS: SRTM, GMTED, ETOPO1); nước và rừng từ
// OpenStreetMap qua OpenFreeMap. Đó là địa hình ngày nay: hồ thuỷ điện chưa có vào năm
// diễn ra trận thì bỏ, còn sông đổi dòng và bờ biển bồi lở thì không dựng lại được.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { docPng, taiManh } from "./manh_do_cao.mjs";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DL = path.join(GOC, "public/data");
const RA = path.join(DL, "battles-dia-hinh");
const ts = process.argv.slice(2);
const kKho = ts.indexOf("--kho");
const KHO = kKho >= 0 ? ts[kKho + 1] : path.join(os.tmpdir(), "dia-hinh-tran");
const chon = ts.filter((x, i) => !x.startsWith("--") && (kKho < 0 || i !== kKho + 1));

/** Phạm vi thế giới của phim, đơn vị sa đồ; phải khớp `TG` trong src/phim/nen.ts. */
const TG = { x: -240, y: -240, w: 1480, h: 1080 };
/** Ảnh ra: trên là lớp phủ 740×540, dưới bên trái là độ cao 370×270. */
const LW = 740;
const LH = 540;
const CW = 370;
const CH = 270;
const LOP = { dat: 0, rung: 90, duong: 145, nuoc: 200 };
/** Hồ tự nhiên nằm cao hơn 12 m; hồ khác ở độ cao đó coi là hồ đắp đập. */
const HO_TU_NHIEN = [[105.617, 22.407], [108.0, 14.05], [108.185, 12.415], [107.18, 12.0]];

const docJson = (f) => JSON.parse(readFileSync(path.join(DL, f), "utf8"));
const ghi = (f, d) => {
  writeFileSync(`${f}.tam`, d);
  renameSync(`${f}.tam`, f);
};
const kep = (v, a, b) => (v < a ? a : v > b ? b : v);

const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function ghiPng(w, h, px) {
  const khoi = (t, d) => {
    const b = Buffer.alloc(12 + d.length);
    b.writeUInt32BE(d.length, 0);
    b.write(t, 4, "latin1");
    d.copy(b, 8);
    let c = 0xffffffff;
    for (let i = 4; i < 8 + d.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
    b.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + d.length);
    return b;
  };
  const tho = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    // Hiệu theo dòng trên và theo điểm bên trái: chọn cách có tổng nhỏ hơn.
    let s1 = 0;
    let s2 = 0;
    for (let x = 0; x < w; x++) {
      const v = px[y * w + x];
      s1 += Math.abs(((v - (x ? px[y * w + x - 1] : 0)) << 24) >> 24);
      s2 += Math.abs(((v - (y ? px[(y - 1) * w + x] : 0)) << 24) >> 24);
    }
    const loc = s2 <= s1 ? 2 : 1;
    tho[y * (w + 1)] = loc;
    for (let x = 0; x < w; x++) tho[y * (w + 1) + 1 + x] = px[y * w + x] - (loc === 2 ? (y ? px[(y - 1) * w + x] : 0) : x ? px[y * w + x - 1] : 0);
  }
  const dau = Buffer.alloc(13);
  dau.writeUInt32BE(w, 0);
  dau.writeUInt32BE(h, 4);
  dau[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), khoi("IHDR", dau), khoi("IDAT", deflateSync(tho, { level: 9 })), khoi("IEND", Buffer.alloc(0))]);
}

// ── Toạ độ ──

const mercX = (lon) => (lon + 180) / 360;
const mercY = (lat) => (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;

/** Phép đổi đơn vị sa đồ ↔ toạ độ Mercator chuẩn hoá quanh tâm khung (500, 300). */
function khung(lon, lat, km) {
  const kmMerc = 40075.017 * Math.cos((lat * Math.PI) / 180);
  const k = km / 1000 / kmMerc;
  const x0 = mercX(lon);
  const y0 = mercY(lat);
  return { k, mx: (x) => x0 + (x - 500) * k, my: (y) => y0 + (y - 300) * k, x: (m) => (m - x0) / k + 500, y: (m) => (m - y0) / k + 300 };
}

const nacZ = (k, dvMoiManh, toiDa) => kep(Math.round(Math.log2(1 / (k * dvMoiManh))), 5, toiDa);
function* manhCua(kh, z) {
  const n = 2 ** z;
  const x1 = Math.floor(kh.mx(TG.x + TG.w) * n);
  const y1 = Math.floor(kh.my(TG.y + TG.h) * n);
  for (let y = Math.floor(kh.my(TG.y) * n); y <= y1; y++) for (let x = Math.floor(kh.mx(TG.x) * n); x <= x1; x++) yield [x, y];
}

// ── Tô lớp phủ ──

/** Tô đa giác nhiều vòng (chẵn lẻ) lên lưới LW×LH. */
function to(lop, vong, giaTri) {
  let y0 = LH;
  let y1 = 0;
  for (const v of vong) for (const p of v) (y0 = Math.min(y0, p[1])), (y1 = Math.max(y1, p[1]));
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(LH - 1, Math.ceil(y1)); y++) {
    const c = y + 0.5;
    const cat = [];
    for (const v of vong)
      for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
        const a = v[i];
        const b = v[j];
        if (a[1] > c !== b[1] > c) cat.push(a[0] + ((c - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
    cat.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cat.length; i += 2)
      for (let x = Math.max(0, Math.round(cat[i])); x < Math.min(LW, Math.round(cat[i + 1])); x++) lop[y * LW + x] = giaTri;
  }
}
function net(lop, ds, rong, giaTri) {
  const r = rong / 2;
  for (let i = 1; i < ds.length; i++) {
    const [ax, ay] = ds[i - 1];
    const [bx, by] = ds[i];
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1e-9;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(LH - 1, Math.ceil(Math.max(ay, by) + r)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(LW - 1, Math.ceil(Math.max(ax, bx) + r)); x++) {
        const px = x + 0.5 - ax;
        const py = y + 0.5 - ay;
        const t = kep((px * (bx - ax) + py * (by - ay)) / l2, 0, 1);
        if ((px - t * (bx - ax)) ** 2 + (py - t * (by - ay)) ** 2 <= r * r) lop[y * LW + x] = giaTri;
      }
  }
}

const dienTich = (v) => Math.abs(v.reduce((s, p, i) => s + p[0] * v[(i + 1) % v.length][1] - v[(i + 1) % v.length][0] * p[1], 0)) / 2;

// ── Một trận ──

let mauManh = "";

async function dung(id, neo, tran) {
  const kh = khung(neo.lon, neo.lat, neo.km);
  // Độ cao: mỗi ô lưới 4 đơn vị; chọn mức mảnh có điểm ảnh gần bằng cỡ ô.
  const zc = nacZ(kh.k, 256 * 3, 13);
  const nc = 2 ** zc;
  const manh = new Map();
  await Promise.all([...manhCua(kh, zc)].map(async ([x, y]) => {
    const b = await taiManh(KHO, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zc}/${x}/${y}.png`, `cao-${zc}-${x}-${y}.png`);
    if (b.length) manh.set(`${x},${y}`, docPng(b));
  }));
  const doCao = (u, v) => {
    const gx = u * nc * 256 - 0.5;
    const gy = v * nc * 256 - 0.5;
    const o = (i, j) => {
      const m = manh.get(`${i >> 8},${j >> 8}`);
      if (!m) return 0;
      const q = ((j & 255) * m.w + (i & 255)) * m.kenh;
      return m.px[q] * 256 + m.px[q + 1] + m.px[q + 2] / 256 - 32768;
    };
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const a = gx - i;
    const b = gy - j;
    return (o(i, j) * (1 - a) + o(i + 1, j) * a) * (1 - b) + (o(i, j + 1) * (1 - a) + o(i + 1, j + 1) * a) * b;
  };
  const cao = new Float32Array(CW * CH);
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) cao[j * CW + i] = doCao(kh.mx(TG.x + (i + 0.5) * 4), kh.my(TG.y + (j + 0.5) * 4));

  const lop = new Uint8Array(LW * LH);
  const zv = nacZ(kh.k, 420, 14);
  const nv = 2 ** zv;
  const nuoc = [];
  const dong = [];
  const lo = [];
  let boHo = 0;
  await Promise.all([...manhCua(kh, zv)].map(async ([tx, ty]) => {
    const b = await taiManh(KHO, mauManh.replace("{z}", zv).replace("{x}", tx).replace("{y}", ty), `phu-${zv}-${tx}-${ty}.pbf`);
    if (!b.length) return;
    const vt = new VectorTile(new Pbf(b));
    const doi = (l, g) => g.map((v) => v.map((p) => [(kh.x((tx + p.x / l.extent) / nv) - TG.x) / 2, (kh.y((ty + p.y / l.extent) / nv) - TG.y) / 2]));
    const lay = (ten, f) => {
      const l = vt.layers[ten];
      for (let i = 0; l && i < l.length; i++) f(l.feature(i), l);
    };
    lay("landcover", (d, l) => {
      if (d.properties.class === "wood" || d.properties.class === "wetland" && d.properties.subclass === "mangrove") nuoc.push([0, doi(l, d.loadGeometry()), LOP.rung]);
    });
    lay("water", (d, l) => {
      const c = d.properties.class;
      if (c === "swimming_pool" || c === "dock" || d.properties.brunnel === "tunnel") return;
      const g = doi(l, d.loadGeometry());
      if (c === "lake" && tran.nam < 1970) {
        const q = g[0][g[0].length >> 1];
        const h = cao[kep(q[1] >> 1, 0, CH - 1) * CW + kep(q[0] >> 1, 0, CW - 1)];
        const lon = kh.mx(q[0] * 2 + TG.x) * 360 - 180;
        const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * kh.my(q[1] * 2 + TG.y)))) * 180) / Math.PI;
        if (h > 12 && !HO_TU_NHIEN.some((t) => Math.hypot(t[0] - lon, t[1] - lat) < 0.09)) {
          if (dienTich(g[0]) > 150) boHo++;
          return;
        }
      }
      nuoc.push([1, g, LOP.nuoc]);
    });
    // Đường cái ngày nay phần lớn chạy theo quốc lộ cũ; trước 1900 thì không vẽ.
    lay("transportation", (d, l) => {
      const c = d.properties.class;
      if (tran.nam < 1900 || (c !== "trunk" && c !== "primary" && !(c === "secondary" && neo.km < 12))) return;
      lo.push([doi(l, d.loadGeometry()), 1.7]);
    });
    lay("waterway", (d, l) => {
      const c = d.properties.class;
      if (d.properties.brunnel === "tunnel" || (c !== "river" && c !== "canal" && !(c === "stream" && neo.km < 12))) return;
      dong.push([doi(l, d.loadGeometry()), c === "river" ? 4 : c === "canal" ? 2.2 : 1.3]);
    });
  }));
  for (const [k, g, v] of nuoc) if (!k) to(lop, g, v);
  for (const [g, r] of lo) for (const v of g) net(lop, v, r, LOP.duong);
  for (const [k, g, v] of nuoc) if (k) to(lop, g, v);
  for (const [g, r] of dong) for (const v of g) net(lop, v, r, LOP.nuoc);

  for (let i = 0; i < cao.length; i++) {
    const x = (i % CW) * 2;
    const y = Math.floor(i / CW) * 2;
    if (lop[y * LW + x] === LOP.nuoc && cao[i] < 0) cao[i] = 0;
  }
  // Bỏ 0,3% ô thấp nhất và 0,02% ô cao nhất: đó là điểm nhiễu của ảnh ra-đa.
  const xep = Float32Array.from(cao).sort();
  const min = xep[Math.floor(xep.length * 0.003)];
  const max = Math.max(xep[Math.floor(xep.length * 0.9998) - 1], min + 1);
  const px = new Uint8Array(LW * (LH + CH));
  px.set(lop);
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) px[(LH + j) * LW + i] = Math.round((kep(cao[j * CW + i], min, max) - min) / (max - min) * 255);
  ghi(path.join(RA, `${id}.png`), ghiPng(LW, LH + CH, px));

  const coNuoc = lop.reduce((s, v) => s + (v === LOP.nuoc ? 1 : 0), 0) / lop.length;
  const vong = (v) => Math.round(v * 10) / 10;
  return {
    lon: Math.round(neo.lon * 1e5) / 1e5,
    lat: Math.round(neo.lat * 1e5) / 1e5,
    km: neo.km,
    cao: [Math.round(min), Math.round(max)],
    neo: neo.neo.map(([p, lon, lat]) => [p, vong(kh.x(mercX(lon))), vong(kh.y(mercY(lat)))]),
    ...(neo.ngoai?.length ? { ngoai: neo.ngoai } : {}),
    ...(boHo ? { bo_ho: true } : {}),
    _nuoc: coNuoc,
  };
}

mkdirSync(RA, { recursive: true });
mkdirSync(KHO, { recursive: true });
const neoTep = JSON.parse(readFileSync(path.join(GOC, "scripts/dia-hinh-tran-neo.json"), "utf8")).tran;
const phienBan = path.join(KHO, "manh.txt");
if (!existsSync(phienBan)) {
  const r = await fetch("https://tiles.openfreemap.org/planet");
  if (!r.ok) throw new Error(`OpenFreeMap: HTTP ${r.status}`);
  ghi(phienBan, (await r.json()).tiles[0]);
}
mauManh = readFileSync(phienBan, "utf8");

const fChi = path.join(RA, "_index.json");
const cu = chon.length && existsSync(fChi) ? JSON.parse(readFileSync(fChi, "utf8")).tran : {};
const ids = chon.length ? chon : docJson("battles/_index.json").ids;
const ra = { ...cu };
const canhBao = [];
const viec = ids.slice();
const loi = [];
// Nhiều trận thì chia cho các tiến trình con; mỗi con ghi phần chỉ mục riêng vào kho.
const laCon = ts.includes("--phan");
if (!laCon && ids.length > 24) {
  const so = Math.max(1, Math.min(6, os.cpus().length >> 1));
  const kq = await Promise.all(Array.from({ length: so }, (_, k) => new Promise((xong) => {
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...ids.filter((_, i) => i % so === k), "--phan", "--kho", KHO], { stdio: ["ignore", "pipe", "inherit"] });
    let chu = "";
    c.stdout.on("data", (d) => (chu += d));
    c.on("close", () => xong(chu));
  })));
  for (const chu of kq) {
    if (!chu.trim()) {
      loi.push("một tiến trình con dừng giữa chừng");
      continue;
    }
    const p = JSON.parse(chu);
    Object.assign(ra, p.ra);
    canhBao.push(...p.canhBao);
    loi.push(...p.loi);
  }
  viec.length = 0;
}
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let id = viec.shift(); id; id = viec.shift()) {
    if (!neoTep[id]) {
      loi.push(`${id}: thiếu trong dia-hinh-tran-neo.json`);
      continue;
    }
    const tran = docJson(`battles/${id}.json`);
    try {
      const { _nuoc, ...m } = await dung(id, neoTep[id], tran);
      ra[id] = m;
      if (_nuoc < 0.004 && tran.phan_tu.some((p) => p.kieu === "thuyen")) canhBao.push(`${id}: có thuyền mà khung gần như không có nước`);
    } catch (e) {
      loi.push(`${id}: ${e.message}`);
    }
  }
}));
if (laCon) {
  // Ống dẫn trên Windows ghi bất đồng bộ: thoát trước khi ghi xong là mất dữ liệu.
  const chu = JSON.stringify({ ra: Object.fromEntries(ids.filter((i) => ra[i]).map((i) => [i, ra[i]])), canhBao, loi });
  await new Promise((xong) => process.stdout.write(chu, xong));
  process.exit(0);
}
const sapXep = Object.fromEntries(Object.keys(ra).sort().map((k) => [k, ra[k]]));
ghi(fChi, `${JSON.stringify({
  ghi_chu: "SINH TỰ ĐỘNG bởi scripts/build_dia_hinh_tran.mjs. Địa hình ngày nay quanh mỗi trận cho phim sa bàn: km là bề ngang của 1000 đơn vị sa đồ, cao là độ cao thấp nhất và cao nhất (m), neo là [id phần tử, x, y] đã đặt theo địa danh thật.",
  nguon: [
    "Độ cao: Terrain Tiles (Mapzen, AWS Open Data; SRTM – NASA/USGS, GMTED2010, ETOPO1 – NOAA) — https://registry.opendata.aws/terrain-tiles/",
    "Mặt nước, rừng, đường cái: © OpenStreetMap contributors (ODbL), mảnh bản đồ của OpenFreeMap/OpenMapTiles — https://openfreemap.org/",
    "Địa danh neo: GeoNames (CC BY 4.0) — https://www.geonames.org/ và toạ độ có nguồn trong kho dữ liệu của trang",
  ],
  tran: sapXep,
}).replace(/"tran":\{/, '"tran":{\n').replace(/\},"/g, '},\n"')}\n`);
for (const c of canhBao) console.warn(`⚠️ ${c}`);
for (const l of loi) console.error(`❌ ${l}`);
console.log(`${Object.keys(ra).length} trận có nền địa hình; lượt này ${ids.length - loi.length}/${ids.length}`);
process.exit(loi.length ? 1 : 0);
