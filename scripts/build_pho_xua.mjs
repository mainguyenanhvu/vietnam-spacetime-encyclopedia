// Dựng dữ liệu màn «Phố xưa»: tờ bản đồ thành phố đã nắn, đường phố ngày nay, tiểu sử địa điểm.
//
//   node scripts/build_pho_xua.mjs [--kho <thư mục giữ mảnh đã tải>]
//
// Vào: scripts/pho-xua-chot.json (tờ nào, lấy điểm khống chế ở đâu),
//      docs/research/pho-xua/dia-diem.json (địa điểm, từng mốc có nguồn).
// Ra: public/data/pho-xua/<thành phố>.json và nen-<thành phố>.json.
//
// Mỗi tờ được nắn bằng một phép affine khớp bình phương tối thiểu với các điểm khống chế
// của Vietnam Map Archive (CC BY 4.0). Sai số ghi trong tệp là sai số còn lại ở các điểm đó.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { taiManh } from "./manh_do_cao.mjs";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RA = path.join(GOC, "public/data/pho-xua");
const k = process.argv.indexOf("--kho");
const KHO = k > 0 ? process.argv[k + 1] : path.join(os.tmpdir(), "pho-xua");
mkdirSync(KHO, { recursive: true });
mkdirSync(RA, { recursive: true });
const doc = (f) => JSON.parse(readFileSync(path.join(GOC, f), "utf8"));
const chot = doc("scripts/pho-xua-chot.json").thanh_pho;
const kho = new Map(doc("public/data/media/kho-ban-do-xua.json").items.map((x) => [x.id, x]));
const diaDiem = doc("docs/research/pho-xua/dia-diem.json").dia_diem;

const R = 6378137;
const mx = (lon) => ((lon * Math.PI) / 180) * R;
const my = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * R;
/** Mặt phẳng mét quanh tâm thành phố: x sang đông, y xuống nam. */
const matPhang = ([lon0, lat0]) => {
  const c = Math.cos((lat0 * Math.PI) / 180);
  return (lon, lat) => [(mx(lon) - mx(lon0)) * c, (my(lat0) - my(lat)) * c];
};
const vong = (v, n = 0) => Math.round(v * 10 ** n) / 10 ** n;

/** Nghiệm bình phương tối thiểu của A·x = b (phương trình chuẩn, khử Gauss). */
function giai(A, b) {
  const n = A[0].length;
  const M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => A.reduce((s, r) => s + r[i] * r[j], 0)), A.reduce((s, r, q) => s + r[i] * b[q], 0)]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
    [M[i], M[p]] = [M[p], M[i]];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const f = M[j][i] / M[i][i];
      for (let q = i; q <= n; q++) M[j][q] -= f * M[i][q];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}
const ap = (m, [u, v]) => [m[0][0] * u + m[0][1] * v + m[0][2], m[1][0] * u + m[1][1] * v + m[1][2]];
const ghep = (a, b) => [0, 1].map((i) => [a[i][0] * b[0][0] + a[i][1] * b[1][0], a[i][0] * b[0][1] + a[i][1] * b[1][1], a[i][0] * b[0][2] + a[i][1] * b[1][2] + a[i][2]]);
const DONG_NHAT = [[1, 0, 0], [0, 1, 0]];

async function diemKhongChe(vma) {
  const f = path.join(KHO, `vma-${vma}.json`);
  if (!existsSync(f)) {
    const r = await fetch(`https://maparchive.vn/api/maps/${vma}/annotation/`, { signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`Điểm khống chế ${vma}: HTTP ${r.status}`);
    writeFileSync(f, await r.text());
  }
  const a = JSON.parse(readFileSync(f, "utf8"));
  const it = a.items?.[0] ?? a;
  const { width: w, height: h } = it.target.source;
  const mat = String(it.target.selector?.value ?? "").match(/points="([^"]+)"/)?.[1];
  return {
    diem: it.body.features.map((d) => {
      const p = d.properties.resourceCoords ?? d.properties.pixelCoords;
      return [[p[0] / w, p[1] / w], d.geometry.coordinates];
    }),
    vien: mat ? mat.trim().split(/\s+/).map((p) => p.split(",").map(Number)).map(([x, y]) => [x / w, y / w]) : null,
  };
}

/** Thông tin ảnh trên Commons, hỏi một lượt cho cả danh sách: API chặn khi hỏi từng tệp. */
const khoAnh = new Map();
async function napCommons(ds, rong) {
  const f = path.join(KHO, `commons-${rong}.json`);
  const cu = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  const thieu = [...new Set(ds)].filter((t) => !cu[t]);
  for (let i = 0; i < thieu.length; i += 40) {
    const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|size", iiurlwidth: String(rong), titles: thieu.slice(i, i + 40).join("|") });
    for (let lan = 0; ; lan++) {
      const r = await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { headers: { "user-agent": "vietnam-encyclopedia-build/1.0" }, signal: AbortSignal.timeout(30000) });
      if (r.ok) {
        for (const p of Object.values((await r.json()).query.pages)) if (p.imageinfo) cu[p.title] = p.imageinfo[0];
        break;
      }
      if (lan > 3) throw new Error(`Commons API: HTTP ${r.status}`);
      await new Promise((x) => setTimeout(x, 3000 * 2 ** lan));
    }
  }
  writeFileSync(f, JSON.stringify(cu));
  for (const t of ds) khoAnh.set(`${t}|${rong}`, cu[t]);
}
function anhCommons(tep, rong) {
  const i = khoAnh.get(`${tep}|${rong}`);
  if (!i) throw new Error(`Commons không có tệp ${tep}`);
  return i;
}
/** API trả địa chỉ ở thumb.wikimedia.org kèm tham số theo dõi; trang chỉ cho tải từ upload.wikimedia.org. */
const sachAnh = (u) => u.replace("//thumb.wikimedia.org/", "//upload.wikimedia.org/").replace(/\?.*$/, "");
const tepCua = (m) => decodeURIComponent(m.trang_commons.split("/wiki/")[1]).replace(/_/g, " ");

async function dungTo(t, phang, daCo) {
  const m = t.to ?? kho.get(t.kbx);
  if (!m) throw new Error(`${t.kbx}: không có trong kho bản đồ xưa`);
  let ma;
  const tep = tepCua(m);
  const i = anhCommons(tep, 1920);
  const cao = i.height / i.width;
  // Bảng tay ghi viền theo phần trăm mỗi chiều; mọi toạ độ ảnh khác đều chia cho bề RỘNG.
  let vien = t.vien?.map(([x, y]) => [x, y * cao]);
  let sai = null;
  if (t.qua) {
    const goc = daCo.get(t.qua);
    if (!goc) throw new Error(`${t.kbx}: tờ «qua» ${t.qua} phải đứng trước trong danh sách`);
    ma = ghep(goc.ma, t.khop);
    sai = { met: t.sai_so_m, cach: "khop-to", qua: goc.nam };
  } else {
    const kc = await diemKhongChe(t.vma);
    const sang = t.khop ?? DONG_NHAT;
    const A = kc.diem.map(([p]) => [...ap(sang, p), 1]);
    const B = kc.diem.map(([, q]) => phang(...q));
    ma = [giai(A, B.map((b) => b[0])), giai(A, B.map((b) => b[1]))];
    const e = Math.sqrt(A.reduce((s, p, i) => s + (ap(ma, p)[0] - B[i][0]) ** 2 + (ap(ma, p)[1] - B[i][1]) ** 2, 0) / A.length);
    // Điểm khống chế trùng khít phép affine là điểm sinh ngược từ một tờ đã nắn sẵn: sai số
    // còn lại bằng 0 không nói gì về độ chính xác của tờ.
    sai = A.length > 3 && e >= 1 ? { met: vong(e), cach: "diem-khong-che", so: A.length } : { met: t.sai_so_m ?? null, cach: "doi-chieu-tay" };
    vien ??= kc.vien?.map((p) => ap(sang, p));
  }
  vien = (vien ?? [[0, 0], [1, 0], [1, cao], [0, cao]]).map(([x, y]) => [Math.min(1, Math.max(0, x)), Math.min(cao, Math.max(0, y))]);
  const lon = i.width > 3840 ? sachAnh(anhCommons(tep, 3840).thumburl) : null;
  const ra = {
    id: m.id,
    ten: m.ten,
    nam: m.nam,
    nam_hien_thi: m.nam_hien_thi,
    tac_gia: m.tac_gia,
    noi_luu_giu: m.noi_luu_giu,
    trang_commons: m.trang_commons,
    giay_phep: m.anh_giay_phep,
    ...(t.kbx ? { trong_kho: true } : {}),
    ...(t.vma ? { vma: t.vma } : {}),
    ...(t.ghi_chu ? { ghi_chu: t.ghi_chu } : {}),
    anh: sachAnh(i.thumburl ?? i.url),
    ...(lon ? { anh_lon: lon } : {}),
    ti_le: vong(i.width / i.height, 4),
    ma: ma.map((d) => d.map((v) => vong(v, 2))),
    vien: vien.map((p) => p.map((v) => vong(v, 4))),
    sai_so: sai,
    nguon: m.nguon,
  };
  daCo.set(t.kbx ?? m.id, { ma, nam: m.nam_hien_thi });
  return ra;
}

// ── Đường phố và mặt nước ngày nay ──

const LOAI = { motorway: 0, trunk: 0, primary: 0, secondary: 1, tertiary: 1, minor: 2 };
/** Rút bớt điểm (Douglas–Peucker) với sai lệch tối đa `e` mét. */
function rutGon(ds, e) {
  if (ds.length < 3) return ds;
  const [a, b] = [ds[0], ds[ds.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  let xa = 0;
  let cat = 0;
  for (let i = 1; i < ds.length - 1; i++) {
    const d = l ? Math.abs((ds[i][0] - a[0]) * dy - (ds[i][1] - a[1]) * dx) / l : Math.hypot(ds[i][0] - a[0], ds[i][1] - a[1]);
    if (d > xa) [xa, cat] = [d, i];
  }
  return xa <= e ? [a, b] : [...rutGon(ds.slice(0, cat + 1), e).slice(0, -1), ...rutGon(ds.slice(cat), e)];
}

async function dungNen(c, phang) {
  const mau = (await fetch("https://tiles.openfreemap.org/planet").then((r) => r.json())).tiles[0];
  const n = 2 ** 14;
  const ox = (lon) => ((lon + 180) / 360) * n;
  const oy = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  const [w, s, e, b] = c.khung;
  const nuoc = [];
  const duong = [];
  const ten = new Map();
  const viec = [];
  for (let x = Math.floor(ox(w)); x <= ox(e); x++) for (let y = Math.floor(oy(b)); y <= oy(s); y++) viec.push([x, y]);
  const manh = await Promise.all(viec.map(([x, y]) => taiManh(KHO, mau.replace("{z}", 14).replace("{x}", x).replace("{y}", y), `phu-14-${x}-${y}.pbf`)));
  viec.forEach(([x, y], q) => {
    if (!manh[q].length) return;
    const vt = new VectorTile(new Pbf(manh[q]));
    const lay = (lop, f) => {
      const l = vt.layers[lop];
      for (let i = 0; l && i < l.length; i++) {
        const d = l.feature(i);
        f(d.properties, () =>
          d.loadGeometry().map((v) => v.map((p) => {
            const lon = ((x + p.x / l.extent) / n) * 360 - 180;
            const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + p.y / l.extent)) / n))) * 180) / Math.PI;
            return phang(lon, lat);
          })), d);
      }
    };
    const tron = (v, sai) => rutGon(v, sai).map((p) => p.map((z) => Math.round(z)));
    lay("water", (p, g) => {
      if (p.class === "swimming_pool" || p.brunnel === "tunnel") return;
      nuoc.push(...g().filter((v) => v.length > 3).map((v) => tron([...v, v[0]].slice(0, -1), 1.2).flat()).filter((v) => v.length >= 6));
    });
    lay("transportation", (p, g) => {
      const l = LOAI[p.class];
      if (l === undefined) return;
      for (const v of g()) {
        const r = tron(v, 1.2);
        if (r.length > 1 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) > (l === 2 ? 25 : 4)) duong.push([l, ...r.flat()]);
      }
    });
    lay("transportation_name", (p, g) => {
      const t = p["name:vi"] ?? p.name;
      const l = LOAI[p.class];
      if (!t || l === undefined || l > 1) return;
      for (const v of g())
        for (let i = 1; i < v.length; i++) {
          const dai = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]);
          if (dai <= (ten.get(t)?.dai ?? 40)) continue;
          let goc = Math.atan2(v[i][1] - v[i - 1][1], v[i][0] - v[i - 1][0]);
          if (goc > Math.PI / 2) goc -= Math.PI;
          if (goc < -Math.PI / 2) goc += Math.PI;
          ten.set(t, { dai, l, x: Math.round((v[i][0] + v[i - 1][0]) / 2), y: Math.round((v[i][1] + v[i - 1][1]) / 2), goc: vong(goc, 2) });
        }
    });
  });
  return { nuoc, duong, ten: [...ten].map(([t, d]) => [t.replace(/^Đường /, ""), d.l, d.x, d.y, d.goc]) };
}

const tepTo = Object.values(chot).flatMap((c) => c.to.map((t) => tepCua(t.to ?? kho.get(t.kbx))));
await napCommons(tepTo, 1920);
await napCommons(tepTo, 3840);
await napCommons(diaDiem.filter((d) => d.anh).map((d) => d.anh.tep), 960);

for (const [id, c] of Object.entries(chot)) {
  const phang = matPhang(c.tam);
  const daCo = new Map();
  const to = [];
  for (const t of c.to) to.push(await dungTo(t, phang, daCo));
  to.sort((a, b) => a.nam - b.nam);
  const [x0, y0] = phang(c.khung[0], c.khung[3]);
  const [x1, y1] = phang(c.khung[2], c.khung[1]);
  const dd = [];
  for (const d of diaDiem.filter((q) => q.thanh_pho === id)) {
    const [x, y] = phang(d.lon, d.lat);
    const { thanh_pho: _, lon, lat, anh, ...con } = d;
    const i = anh ? anhCommons(anh.tep, 960) : null;
    dd.push({ ...con, lon, lat, x: Math.round(x), y: Math.round(y), ...(i ? { anh: { url: sachAnh(i.thumburl ?? i.url), trang: i.descriptionurl, nam: anh.nam, giay_phep: anh.giay_phep, tac_gia: anh.tac_gia } } : {}) });
  }
  writeFileSync(path.join(RA, `${id}.json`), `${JSON.stringify({ ghi_chu: "SINH TỰ ĐỘNG bởi scripts/build_pho_xua.mjs — sửa ở scripts/pho-xua-chot.json hoặc docs/research/pho-xua/dia-diem.json.", ten: c.ten, tam: c.tam, khung: [x0, y0, x1, y1].map(Math.round), to, dia_diem: dd, nguon: ["Vietnam Map Archive (maparchive.vn) — điểm khống chế của các tờ bản đồ, CC BY 4.0 — https://maparchive.vn", "Thư viện Quốc gia Pháp (BnF), Wikimedia Commons — ảnh quét bản đồ — https://commons.wikimedia.org", "OpenStreetMap — đường phố, mặt nước ngày nay, ODbL — https://www.openstreetmap.org/copyright"] }, null, 1)}\n`);
  const nen = await dungNen(c, phang);
  writeFileSync(path.join(RA, `nen-${id}.json`), `${JSON.stringify({ ghi_chu: "SINH TỰ ĐỘNG bởi scripts/build_pho_xua.mjs. Đường phố, mặt nước ngày nay từ OpenStreetMap (ODbL) qua OpenFreeMap; toạ độ mét quanh tâm thành phố.", nguon: "OpenStreetMap — https://www.openstreetmap.org/copyright", ...nen })}\n`);
  console.log(`${id}: ${to.length} tờ, ${dd.length} địa điểm, ${nen.duong.length} đoạn đường, ${nen.nuoc.length} vùng nước, ${nen.ten.length} tên đường`);
  for (const t of to) console.log(`  ${t.nam_hien_thi} ${t.id} ${JSON.stringify(t.sai_so)} ${Math.round(Math.hypot(t.ma[0][0], t.ma[1][0]))} m bề ngang`);
}
