// Pháo, xe, máy bay, thuyền và tàu của phim sa bàn. Số đo tính bằng mét; mũi xe, mũi
// thuyền hướng về +y. Nguồn của từng hình: public/data/phim/hinh-dung.json.
import { Luoi, type V3 } from "./khoi-luoi";

const GO = 0x6d4b2f;
const GO_SANG = 0x94704a;
const DONG = 0x9a7434;
const THEP = 0x4a4f4a;
const XANH = 0x5a6644;
const XANH_DAM = 0x434d33;
const NUOC_BOT = 0xdfe9e8;
const DA = 0xb98560;

function banh(o: Luoi, x: number, y: number, z: number, r: number, day: number, mau: number, tam = 0x8d7144): void {
  o.ong([x - day / 2, y, z], [x + day / 2, y, z], r, mau, r, 10);
  o.ong([x - day * 0.6, y, z], [x + day * 0.6, y, z], r * 0.55, tam, r * 0.55, 8);
}
const nguoi = (o: Luoi, x: number, y: number, z: number, ao: number, mu: number, k = 1): void => {
  o.hop(x, y, z, z + 0.62 * k, 0.4 * k, 0.28 * k, ao, 0.42 * k, 0.26 * k).cau(x, y, z + 0.78 * k, 0.12 * k, 0.12 * k, 0.14 * k, DA, 5);
  o.ong([x, y, z + 0.84 * k], [x, y, z + 0.98 * k], 0.2 * k, mu, 0.03, 7);
};

export function thanCong(): Luoi {
  const o = new Luoi();
  o.ong([0, -1, 0.95], [0, 1.5, 1.2], 0.2, DONG, 0.14, 9).ong([0, 1.5, 1.2], [0, 1.62, 1.21], 0.18, DONG, 0.18, 9).cau(0, -1.08, 0.94, 0.1, 0.12, 0.1, DONG);
  for (const s of [-1, 1]) {
    o.hop(s * 0.26, -0.35, 0.45, 0.95, 0.13, 1.9, GO);
    banh(o, s * 0.55, 0.15, 0.55, 0.55, 0.12, 0x47331f);
  }
  return o.hop(0, -1.6, 0.05, 0.45, 0.2, 1.5, GO);
}

export function phaoNongDai(nong: number, dai: number, chan: number, mau = XANH): Luoi {
  const o = new Luoi();
  o.ong([0, -0.5, 1.1], [0, dai, 1.1 + dai * 0.32], nong * 1.4, mau, nong, 8);
  o.hop(0, -0.4, 0.85, 1.35, 0.42, 1, mau);
  o.tu([-chan, 0.35, 0.35], [chan, 0.35, 0.35], [chan, 0.2, 1.65], [-chan, 0.2, 1.65], mau);
  for (const s of [-1, 1]) {
    banh(o, s * chan, 0, 0.5, 0.5, 0.2, 0x26261f, mau);
    o.ong([s * 0.25, -0.3, 0.7], [s * 0.9, -3, 0.12], 0.09, mau, 0.07, 5);
  }
  return o;
}

export function caoXa(so: 1 | 2, dai: number, lon: number): Luoi {
  const o = new Luoi();
  o.hop(0, 0, 0.25, 0.6, 2.2 * lon, 2.6 * lon, XANH_DAM, 1.8 * lon, 2.2 * lon);
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) banh(o, x * 1.1 * lon, y * 1.1 * lon, 0.38, 0.38, 0.2, 0x26261f, XANH);
  o.ong([0, 0, 0.6], [0, 0, 1.3 * lon], 0.45 * lon, XANH, 0.35 * lon, 8).hop(0, -0.2, 1.1 * lon, 1.8 * lon, 1.3 * lon, 1.1 * lon, XANH);
  for (const x of so === 2 ? [-0.22, 0.22] : [0]) o.ong([x, 0, 1.6 * lon], [x, dai * 0.62, 1.6 * lon + dai * 0.78], 0.1 * lon, 0x3c4232, 0.06 * lon, 6);
  for (const s of [-1, 1]) nguoi(o, s * 0.75 * lon, -0.3, 0.8 * lon, 0x5c6a3e, 0x5b6a3c);
  // Bờ đất tròn của trận địa.
  for (let i = 0; i < 12; i++) o.hop(Math.cos(i * 0.5236) * 3.6 * lon, Math.sin(i * 0.5236) * 3.6 * lon, 0, 0.75, 1.1, 2 * lon, 0x8d7a4e, 0.5, 1.9 * lon, i * 0.5236);
  return o;
}

export function sungMayPk(): Luoi {
  const o = new Luoi();
  for (const a of [0.5, 2.6, 4.7]) o.ong([0, 0, 0.95], [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.05], 0.05, THEP, 0.04, 4);
  o.hop(0, -0.05, 0.9, 1.15, 0.2, 0.7, THEP).ong([0, 0.2, 1.05], [0, 1.35, 1.95], 0.045, 0x33363a, 0.035, 5);
  nguoi(o, 0, -0.75, 0.35, 0x5c6a3e, 0x5b6a3c);
  return o;
}

export function sam2(): Luoi {
  const o = new Luoi();
  o.ong([0, 0, 0], [0, 0, 0.7], 1.9, XANH_DAM, 1.5, 10).hop(0, -0.6, 0.7, 1.7, 1.1, 2.2, XANH);
  const a: V3 = [0, -3.4, 1.5];
  const h: V3 = [0, 0.72, 0.69];
  const p = (t: number, x = 0, len = 0): V3 => [x, a[1] + h[1] * t - h[2] * len, a[2] + h[2] * t + h[1] * len];
  o.ong(p(0), p(2.6), 0.36, 0xd9dcd6, 0.36, 8).ong(p(2.6), p(9.6), 0.27, 0xe6e8e2, 0.25, 8).ong(p(9.6), p(10.9), 0.25, 0xe6e8e2, 0.02, 8);
  for (const [t, c] of [[0.6, 1.25], [4.6, 0.95], [9, 0.45]] as const)
    for (const s of [-1, 1]) {
      o.tam(p(t - 0.4), p(t + 1.3), p(t - 0.4, s * c), 0xc7cbc4);
      o.tam(p(t - 0.4), p(t + 1.3), p(t - 0.4, 0, s * c), 0xc7cbc4);
    }
  return o;
}

export function hoaTien(): Luoi {
  const o = new Luoi();
  for (const s of [-1, 1]) {
    banh(o, s * 0.75, 0, 0.42, 0.42, 0.18, 0x26261f, XANH);
    o.ong([s * 0.3, -0.2, 0.6], [s * 0.7, -1.9, 0.1], 0.06, XANH, 0.05, 4);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) o.ong([-0.42 + i * 0.28, -0.5, 0.85 + j * 0.28], [-0.42 + i * 0.28, 0.6, 1.3 + j * 0.28], 0.12, 0x4b553a, 0.12, 6);
  return o;
}

/** Máy bắn đá, nỏ lớn đặt trên giá gỗ. */
export function noLon(): Luoi {
  const o = new Luoi();
  for (const s of [-1, 1]) o.hop(s * 0.7, 0, 0, 0.25, 0.22, 3, GO).ong([s * 0.7, -0.9, 0.2], [s * 0.35, 0, 2.2], 0.1, GO, 0.08, 5).ong([s * 0.7, 0.9, 0.2], [s * 0.35, 0, 2.2], 0.1, GO, 0.08, 5);
  o.ong([-0.5, 0, 2.2], [0.5, 0, 2.2], 0.09, GO, 0.09, 5).ong([0, -2.2, 1], [0, 1.6, 3.4], 0.1, GO_SANG, 0.06, 5).hop(0, 1.1, 2.2, 2.9, 0.7, 0.7, 0x7c7a72);
  return o;
}

interface XeTang {
  dai: number;
  rong: number;
  cao: number;
  thap: "tron" | "goc" | "khong";
  phao: number;
  mau: number;
  banh: number;
}
const XE: Record<string, XeTang> = {
  t54: { dai: 6.2, rong: 3.3, cao: 2.4, thap: "tron", phao: 5.4, mau: 0x59663f, banh: 5 },
  pt76: { dai: 6.9, rong: 3.1, cao: 2.2, thap: "tron", phao: 3.4, mau: 0x59663f, banh: 6 },
  m48: { dai: 6.4, rong: 3.6, cao: 3.1, thap: "tron", phao: 4.6, mau: 0x5b6042, banh: 6 },
  m113: { dai: 4.9, rong: 2.7, cao: 2.4, thap: "khong", phao: 0, mau: 0x5b6042, banh: 5 },
  "xe-tang-phap": { dai: 5, rong: 2.9, cao: 2.7, thap: "goc", phao: 2.6, mau: 0x6a6a48, banh: 5 },
};
export function xeTang(khoa: string, de: number): Luoi {
  const c = XE[khoa] ?? XE.t54;
  const o = new Luoi();
  const l = c.dai / 2;
  const r = c.rong / 2;
  const hop = c.thap === "khong";
  for (const s of [-1, 1]) {
    const x = s * (r - 0.28);
    o.dun([[x - 0.28, -l], [x + 0.28, -l], [x + 0.28, l], [x - 0.28, l]], 0.12, 0.86, 0x2c2d26, 0x3a3b30);
    for (let i = 0; i < c.banh; i++) o.ong([s * (r - 0.02), -l + 0.55 + (i * (c.dai - 1.1)) / (c.banh - 1), 0.45], [s * (r + 0.05), -l + 0.55 + (i * (c.dai - 1.1)) / (c.banh - 1), 0.45], 0.4, 0x4d5140, 0.38, 8);
  }
  const tr = hop ? c.cao * 0.92 : c.cao * 0.56;
  const w = r - (hop ? 0.05 : 0.02);
  // Thân: mũi vát, đuôi đứng.
  o.tu([-w, -l, 0.8], [w, -l, 0.8], [w, -l, tr], [-w, -l, tr], c.mau);
  o.tu([-w, l, 0.8], [-w, l - (hop ? 0.9 : 1.5), tr], [w, l - (hop ? 0.9 : 1.5), tr], [w, l, 0.8], c.mau);
  o.tu([-w, -l, tr], [w, -l, tr], [w, l - (hop ? 0.9 : 1.5), tr], [-w, l - (hop ? 0.9 : 1.5), tr], c.mau);
  for (const s of [-1, 1]) o.tu([s * w, -l, 0.8], [s * w, l, 0.8], [s * w, l - (hop ? 0.9 : 1.5), tr], [s * w, -l, tr], c.mau);
  if (c.thap === "tron") o.cau(0, 0.1, tr, c.rong * 0.34, c.rong * 0.4, (c.cao - tr) * 1.02, c.mau, 9);
  else if (c.thap === "goc") o.hop(0, -0.1, tr, c.cao, 1.7, 2, c.mau, 1.4, 1.6);
  else o.hop(0, 0, tr, tr + 0.35, 0.7, 0.7, c.mau).ong([0, 0.2, tr + 0.45], [0, 1.4, tr + 0.5], 0.05, THEP, 0.04, 5);
  if (c.phao) o.ong([0, 0.7, (tr + c.cao) / 2 - 0.05], [0, 0.7 + c.phao, (tr + c.cao) / 2 + 0.12], 0.11, c.mau, 0.08, 6);
  // Vải nhận phe trên nóc, vì hai bên có thể dùng xe cùng kiểu.
  o.hop(0, -l * 0.62, tr, tr + 0.05, c.rong * 0.55, 0.9, de);
  return o;
}

export function xeTai(de: number): Luoi {
  const o = new Luoi();
  for (const s of [-1, 1]) for (const y of [-1.9, -1, 2]) banh(o, s * 0.95, y, 0.48, 0.48, 0.28, 0x232320, XANH);
  o.hop(0, 0, 0.6, 0.8, 1.9, 6, XANH_DAM).hop(0, 2.6, 0.8, 1.5, 1.7, 1.1, XANH).hop(0, 1.5, 0.8, 2.2, 1.95, 1.2, XANH, 1.8, 1);
  o.dun([[-1, -3], [1, -3], [1, 0.8], [-1, 0.8]], 0.8, 1.7, 0x6b6b45, 0x7d7a54);
  o.mai(0, -1.1, 1.7, 3.8, 2, 0.75, 0x7d7a54, Math.PI / 2);
  return o.hop(0, 2.6, 1.5, 1.54, 0.8, 0.7, de);
}

/** CH-21 dùng ở Ấp Bắc năm 1963: hai cánh quạt, thân cong. */
export function trucThangHaiQuat(pha: number, de: number): Luoi {
  const o = new Luoi();
  const m = 0x5b6146;
  o.ong([0, -7, 3.6], [0, -1, 1.9], 0.75, m, 1.05, 8).ong([0, -1, 1.9], [0, 6, 1.9], 1.05, m, 0.95, 8).cau(0, 6.1, 1.9, 0.95, 1, 0.95, 0x9fb4b8, 7);
  for (const [y, z] of [[4.6, 3.6], [-6.8, 5.2]]) {
    o.ong([0, y, z - 1.4], [0, y, z], 0.4, m, 0.2, 5);
    for (let k = 0; k < 3; k++) {
      const g = pha * 0.7 + k * 2.094 + y;
      o.tu([0, y, z], [Math.cos(g) * 6.6, y + Math.sin(g) * 6.6, z], [Math.cos(g + 0.05) * 6.6, y + Math.sin(g + 0.05) * 6.6, z], [Math.cos(g + 1.57) * 0.25, y + Math.sin(g + 1.57) * 0.25, z], 0x33363a);
    }
  }
  for (const s of [-1, 1]) o.ong([s * 1.5, -2, 0.35], [s * 0.7, -2, 1.5], 0.12, THEP, 0.1, 4);
  return o.hop(0, -3.4, 2.9, 3.2, 1, 0.8, de);
}

export function trucThang(pha: number, de: number): Luoi {
  const o = new Luoi();
  o.cau(0, 0.7, 1.6, 1.15, 2.6, 1.15, 0x55603f, 9).ong([0, -1.4, 1.9], [0, -8.2, 2.3], 0.45, 0x55603f, 0.17, 6);
  o.cau(0, 2.3, 1.75, 0.85, 1, 0.75, 0x9fb4b8, 7);
  o.tam([0, -8.2, 2], [0, -9.1, 4], [0, -7.6, 2.5], 0x55603f).ong([0, 0.2, 2.6], [0, 0.2, 3.5], 0.14, THEP, 0.12, 5);
  const a = pha * 0.8;
  for (const g of [a, a + Math.PI]) o.tu([Math.cos(g + 1.57) * 0.25, 0.2 + Math.sin(g + 1.57) * 0.25, 3.5], [Math.cos(g - 1.57) * 0.25, 0.2 + Math.sin(g - 1.57) * 0.25, 3.5], [Math.cos(g) * 7, 0.2 + Math.sin(g) * 7, 3.5], [Math.cos(g + 0.05) * 7, 0.2 + Math.sin(g + 0.05) * 7, 3.5], 0x33363a);
  for (const s of [-1, 1]) o.ong([s * 1.1, -1.5, 0.2], [s * 1.1, 2.6, 0.2], 0.08, THEP, 0.08, 4).ong([s * 1.1, 0, 0.2], [s * 0.7, 0, 0.9], 0.06, THEP, 0.06, 4);
  return o.hop(0, -5, 2.1, 2.5, 0.62, 0.7, de);
}

interface MayBay {
  dai: number;
  sai: number;
  than: number;
  xuoi: number;
  day: number;
  mau: number;
  dongCo: "duoi" | "treo" | "canh-quat" | "canh-quat-2" | "mui";
}
const BAY: Record<string, MayBay> = {
  b52: { dai: 48, sai: 56, than: 2.1, xuoi: 17, day: 7, mau: 0x4c5348, dongCo: "treo" },
  "phan-luc": { dai: 17.8, sai: 11.7, than: 1.15, xuoi: 5, day: 5, mau: 0x68705a, dongCo: "duoi" },
  "canh-quat": { dai: 12, sai: 16, than: 0.9, xuoi: 0, day: 2.8, mau: 0x7c8076, dongCo: "canh-quat" },
  "van-tai": { dai: 20, sai: 29, than: 1.4, xuoi: 1.5, day: 4, mau: 0x8d9290, dongCo: "canh-quat-2" },
  mig17: { dai: 11.3, sai: 9.6, than: 0.8, xuoi: 5, day: 3.2, mau: 0xb9bec0, dongCo: "mui" },
  mig21: { dai: 14, sai: 7.2, than: 0.75, xuoi: 5.4, day: 5.8, mau: 0xc3c7c9, dongCo: "mui" },
};
export function mayBay(khoa: string, pha: number, de: number): Luoi {
  const c = BAY[khoa] ?? BAY["phan-luc"];
  const o = new Luoi();
  const l = c.dai / 2;
  const z = c.than * 1.6;
  o.ong([0, -l * 0.95, z + c.than * 0.2], [0, l * 0.62, z], c.than * 0.55, c.mau, c.than, 8);
  if (c.dongCo === "mui") o.ong([0, l * 0.62, z], [0, l * 0.95, z], c.than, c.mau, c.than * 0.62, 8).ong([0, l * 0.95, z], [0, l * 0.96, z], c.than * 0.5, 0x222426, c.than * 0.5, 8);
  else o.ong([0, l * 0.62, z], [0, l, z - c.than * 0.15], c.than, c.mau, 0.05, 8);
  o.cau(0, l * (khoa === "b52" ? 0.86 : 0.45), z + c.than * 0.75, c.than * 0.5, c.dai * 0.07, c.than * 0.5, 0x2f3c46, 6);
  const y0 = khoa === "b52" ? l * 0.35 : l * 0.22;
  for (const s of [-1, 1]) {
    const goc: V3 = [s * c.than * 0.6, y0, z];
    const mut: V3 = [(s * c.sai) / 2, y0 - c.xuoi, z];
    o.tu(goc, mut, [(s * c.sai) / 2, y0 - c.xuoi - c.day * 0.32, z], [s * c.than * 0.6, y0 - c.day, z], c.mau);
    // Cánh đuôi.
    o.tu([s * 0.2, -l * 0.7, z + c.than * 0.3], [s * c.sai * 0.2, -l * 0.7 - c.xuoi * 0.35, z + c.than * 0.3], [s * c.sai * 0.2, -l * 0.7 - c.xuoi * 0.35 - c.day * 0.25, z + c.than * 0.3], [s * 0.2, -l * 0.98, z + c.than * 0.3], c.mau);
    if (c.dongCo === "treo") for (const k of [0.36, 0.64]) o.ong([(s * c.sai * k) / 2 - 0.7, y0 - c.xuoi * k + 1.5, z - 1.5], [(s * c.sai * k) / 2 - 0.7, y0 - c.xuoi * k - 2.6, z - 1.5], 0.75, 0x3b403c, 0.6, 6).ong([(s * c.sai * k) / 2 + 0.7, y0 - c.xuoi * k + 1.5, z - 1.5], [(s * c.sai * k) / 2 + 0.7, y0 - c.xuoi * k - 2.6, z - 1.5], 0.75, 0x3b403c, 0.6, 6);
    if (c.dongCo === "canh-quat-2") o.ong([s * 3.4, y0 + 1.6, z], [s * 3.4, y0 - 3, z], 0.8, c.mau, 0.4, 7);
    // Dải màu nhận phe trên cánh.
    o.tu([s * c.sai * 0.3, y0 - c.xuoi * 0.6 - 0.1, z + 0.08], [s * c.sai * 0.37, y0 - c.xuoi * 0.74 - 0.1, z + 0.08], [s * c.sai * 0.37, y0 - c.xuoi * 0.74 - c.day * 0.42, z + 0.08], [s * c.sai * 0.3, y0 - c.xuoi * 0.6 - c.day * 0.52, z + 0.08], de);
  }
  o.tam([0, -l * 0.55, z + c.than * 0.6], [0, -l * 0.98, z + c.than * 0.4], [0, -l * 1.02, z + c.than + c.sai * (khoa === "b52" ? 0.17 : 0.26)], c.mau);
  const quat = (x: number, y: number): void => {
    for (const g of [pha * 0.9, pha * 0.9 + 1.57, pha * 0.9 + 3.14, pha * 0.9 + 4.71]) o.ong([x, y, z], [x + Math.cos(g) * c.than * 1.5, y, z + Math.sin(g) * c.than * 1.5], 0.09, 0x2e3032, 0.05, 3);
  };
  if (c.dongCo === "canh-quat") quat(0, l * 1.01);
  if (c.dongCo === "canh-quat-2") [-3.4, 3.4].forEach((x) => quat(x, y0 + 1.7));
  return o;
}

// ── Thuyền, tàu ──

/** Vỏ thuyền: các mặt cắt dọc thân, [y, nửa rộng ở mạn, độ cao mạn, độ cao đáy]. */
function vo(o: Luoi, ds: [number, number, number, number][], mau: number, sap: number, zSap: number, vien = mau): void {
  for (let i = 0; i < ds.length - 1; i++) {
    const [y1, r1, m1, d1] = ds[i];
    const [y2, r2, m2, d2] = ds[i + 1];
    for (const s of [-1, 1]) {
      o.tu([s * r1 * 0.55, y1, d1], [s * r2 * 0.55, y2, d2], [s * r2, y2, m2], [s * r1, y1, m1], mau);
      o.tu([s * r1, y1, m1], [s * r2, y2, m2], [s * r2 * 0.96, y2, m2 + 0.16], [s * r1 * 0.96, y1, m1 + 0.16], vien);
    }
    const z1 = Math.min(zSap, m1);
    const z2 = Math.min(zSap, m2);
    o.tu([-r1 * 0.95, y1, z1], [r1 * 0.95, y1, z1], [r2 * 0.95, y2, z2], [-r2 * 0.95, y2, z2], sap);
  }
  const [ya, ra, ma, da] = ds[0];
  const [yb, rb, mb, db] = ds[ds.length - 1];
  o.tu([-ra * 0.55, ya, da], [ra * 0.55, ya, da], [ra, ya, ma], [-ra, ya, ma], mau);
  o.tu([rb * 0.55, yb, db], [-rb * 0.55, yb, db], [-rb, yb, mb], [rb, yb, mb], mau);
}
function song(o: Luoi, dai: number, rong: number): void {
  for (const s of [-1, 1]) o.tu([s * rong * 0.5, dai * 0.42, 0.04], [s * rong * 0.95, -dai * 0.1, 0.04], [s * rong * 1.05, -dai * 0.55, 0.04], [s * rong * 0.6, -dai * 0.4, 0.04], NUOC_BOT);
}
function cheo(o: Luoi, so: number, y0: number, y1: number, r: number, z: number, pha: number, dai: number, mau: number): void {
  const g = Math.sin((pha * Math.PI) / 2) * 0.5;
  for (let i = 0; i < so; i++) {
    const y = y0 + ((y1 - y0) * i) / Math.max(1, so - 1);
    for (const s of [-1, 1]) o.ong([s * r * 0.8, y, z], [s * (r + dai), y - g * dai * 0.6, 0.05], 0.05, mau, 0.09, 3);
  }
}
/** Buồm cánh dơi có nan ngang; cánh thấp phồng về trước. */
function buomNan(o: Luoi, y: number, z: number, cao: number, rong: number, mau: number): void {
  o.ong([0, y, 0.5], [0, y, z + cao * 1.08], 0.13, GO, 0.07, 5);
  const n = 5;
  const canh = (k: number): number => rong * (0.62 + 0.38 * Math.sin((k / n) * 2.4 + 0.35));
  for (let k = 0; k < n; k++) {
    const [z1, z2] = [z + (cao * k) / n, z + (cao * (k + 1)) / n];
    o.tu([-canh(k) * 0.35, y + 0.25, z1], [canh(k) * 0.65, y + 0.35, z1], [canh(k + 1) * 0.65, y + 0.35, z2], [-canh(k + 1) * 0.35, y + 0.25, z2], k % 2 ? mau : (mau & 0xfefefe) - 0x101010);
    o.ong([-canh(k) * 0.36, y + 0.33, z1], [canh(k) * 0.66, y + 0.42, z1], 0.05, GO, 0.05, 3);
  }
}
function buomVuong(o: Luoi, y: number, z: number, cao: number, rong: number): void {
  o.tu([-rong / 2, y + 0.3, z], [rong / 2, y + 0.3, z], [rong * 0.44, y + 0.3, z + cao], [-rong * 0.44, y + 0.3, z + cao], 0xded5bd).ong([-rong * 0.48, y + 0.2, z + cao], [rong * 0.48, y + 0.2, z + cao], 0.12, GO, 0.12, 4);
}
function coDuoi(o: Luoi, y: number, z: number, mau: number, k = 1): void {
  o.ong([0, y, z], [0, y, z + 3 * k], 0.06, GO, 0.05, 4).tu([0, y, z + 2 * k], [0, y - 1.8 * k, z + 2.1 * k], [0, y - 1.7 * k, z + 2.9 * k], [0, y, z + 3 * k], mau);
}

export interface TuyThuyen {
  ao: number;
  mu: number;
  de: number;
}

export function thuyen(khoa: string, pha: number, t: TuyThuyen): Luoi {
  const o = new Luoi();
  const hang = (so: number, y0: number, y1: number, x: number, z: number): void => {
    for (let i = 0; i < so; i++) for (const s of x ? [-1, 1] : [1]) nguoi(o, s * x, y0 + ((y1 - y0) * i) / Math.max(1, so - 1), z, t.ao, t.mu, 1.15);
  };
  switch (khoa) {
    case "thuyen-nhe":
      vo(o, [[-4, 0.25, 1, 0.45], [-2.6, 0.62, 0.62, 0.1], [2.4, 0.62, 0.62, 0.1], [4, 0.2, 1.05, 0.5]], GO, GO_SANG, 0.3);
      cheo(o, 2, -1.8, 1.4, 0.62, 0.7, pha, 1.3, GO_SANG);
      hang(4, -2.4, 2.2, 0, 0.3);
      coDuoi(o, -3.2, 0.6, t.de, 0.7);
      break;
    case "thuyen-dong-son":
      vo(o, [[-5, 0.15, 2.9, 2.4], [-4, 0.45, 1.5, 0.8], [-2.4, 0.8, 0.8, 0.1], [2.4, 0.8, 0.8, 0.1], [4, 0.45, 1.5, 0.8], [5, 0.15, 3, 2.5]], 0x5d4128, GO_SANG, 0.4, 0xb08a4a);
      cheo(o, 5, -2, 2.4, 0.8, 0.9, pha, 1.3, GO_SANG);
      hang(5, -1.6, 2.6, 0, 0.4);
      o.hop(0, -2.7, 0.8, 1.9, 1.2, 1.3, 0x7a5a36);
      nguoi(o, 0, -2.7, 1.9, t.ao, 0xefe7d2, 1.2);
      coDuoi(o, -3.5, 1.2, t.de, 0.9);
      break;
    case "thuyen-cham":
      vo(o, [[-8, 0.3, 2.6, 1.9], [-6, 0.9, 1.5, 0.4], [5.5, 0.95, 1.4, 0.3], [7.5, 0.4, 2.4, 1.5], [8.6, 0.15, 3.7, 3.1]], 0x74472b, GO_SANG, 0.9, 0xc09a4c);
      cheo(o, 9, -5, 5, 0.95, 1.3, pha, 1.7, GO_SANG);
      hang(6, -4.5, 5, 0, 0.9);
      coDuoi(o, -6.6, 1.6, t.de);
      break;
    case "thuyen-xiem":
      vo(o, [[-9, 0.3, 3, 2.3], [-6.5, 1.1, 1.6, 0.4], [6, 1.1, 1.5, 0.3], [8.6, 0.35, 3.1, 2.3]], 0x7a3a24, GO_SANG, 0.9, 0xc9a24e);
      cheo(o, 9, -5.5, 5.5, 1.1, 1.4, pha, 1.9, GO_SANG);
      hang(5, 1, 6, 0.45, 0.9);
      o.dun([[-1, -4], [1, -4], [1, -0.6], [-1, -0.6]], 1, 2.3, 0x8a6a40).mai(0, -2.3, 2.3, 4, 2.4, 0.8, 0xb98d3e, Math.PI / 2);
      coDuoi(o, -6.8, 1.8, t.de);
      break;
    case "thuyen-chien":
    case "thuyen-tuong-go":
      // Dài 18 m, rộng 3 m, một cột buồm: cỡ giữa của thuyền Đàng Ngoài thế kỷ XVII.
      vo(o, [[-9, 0.45, 2.9, 2], [-7.2, 1.1, 1.8, 0.6], [-4, 1.5, 1.3, 0.05], [4.5, 1.5, 1.3, 0.05], [7.4, 1, 1.8, 0.6], [9, 0.3, 2.9, 2.1]], 0x2b231e, 0x8f3524, 0.8, 0xa93a26);
      if (khoa === "thuyen-chien") cheo(o, 10, -5.6, 5.6, 1.5, 1.35, pha, 2.1, 0xc8a24a);
      hang(5, -4.6, 4.8, 0.7, 0.8);
      buomNan(o, 0.6, 2.6, 6, 4.6, 0xc9b283);
      coDuoi(o, -7.6, 2, t.de, 1.1);
      break;
    case "lau-thuyen":
    case "thuyen-dinh-quoc": {
      // Theo xác tàu Tuyền Châu: dài 24,2 m, rộng 9,15 m, mũi nhọn, đuôi vuông.
      const phao = khoa === "thuyen-dinh-quoc";
      vo(o, [[-12, 3, 4.8, 1.6], [-8, 4.2, 3.4, 0.2], [5, 4.3, 3, 0.05], [9.4, 2.6, 3.7, 0.7], [12, 0.6, 4.9, 2.4]], 0x5e4029, GO_SANG, 2.6, 0x7b5434);
      o.dun([[-3.2, -10.5], [3.2, -10.5], [3.2, -2.5], [-3.2, -2.5]], 2.6, 5.2, 0x8c6540, GO_SANG).dun([[-2.4, -9.6], [2.4, -9.6], [2.4, -4.5], [-2.4, -4.5]], 5.2, 7.4, 0x9a7146, GO_SANG);
      o.mai(0, -7, 7.4, 6, 6, 1.5, 0x6d5a46, Math.PI / 2, 1);
      if (phao) for (const s of [-1, 1]) for (let i = 0; i < 8; i++) o.ong([s * 3.6, -7.5 + i * 2, 1.9], [s * 5.2, -7.5 + i * 2, 1.95], 0.2, 0x3b3a36, 0.17, 5);
      hang(5, -1.6, 7, 2, 2.6);
      hang(3, -9, -5, 1.4, 5.2);
      buomNan(o, 0.5, 4.6, 11, 9, 0xbfa676);
      buomNan(o, 7.4, 4.4, 7.5, 6, 0xbfa676);
      coDuoi(o, -11, 5, t.de, 1.7);
      break;
    }
    case "thuyen-luong":
    case "thuyen-buom":
      vo(o, [[-9, 1.7, 3.6, 1.2], [-6, 2.7, 2.4, 0.2], [4, 2.7, 2.1, 0.05], [7.4, 1.8, 2.7, 0.6], [9, 0.9, 3.4, 1.5]], khoa === "thuyen-buom" ? 0x453729 : 0x74512f, GO_SANG, 1.7);
      if (khoa === "thuyen-luong") for (let i = 0; i < 4; i++) for (const s of [-1, 1]) o.cau(s * 1, -3.4 + i * 1.9, 2.1, 1, 0.95, 0.7, 0xc6ae76, 6);
      else hang(4, -3, 5, 1.2, 1.7);
      o.dun([[-1.7, -8], [1.7, -8], [1.7, -4.8], [-1.7, -4.8]], 1.7, 3.8, 0x8c6540, 0xa98d58);
      buomNan(o, 0.4, 3.6, 8.5, 6.6, khoa === "thuyen-buom" ? 0x8a5a3c : 0xc9b283);
      buomNan(o, 5.8, 3.4, 5.8, 4.4, khoa === "thuyen-buom" ? 0x8a5a3c : 0xc9b283);
      coDuoi(o, -8.4, 3.6, t.de, 1.2);
      break;
    case "tau-buom-au":
      vo(o, [[-16, 3, 7.6, 3], [-12, 4.3, 6, 0.6], [6, 4.4, 4.4, 0.05], [12, 3, 5.2, 0.6], [16, 0.7, 6.4, 3]], 0x4d3626, GO_SANG, 4, 0xb8903f);
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) o.hop(s * 4.25, -10 + i * 2.4, 2.6, 3.4, 0.5, 0.8, 0x1f1a17);
      for (const [y, h] of [[-9, 15], [0, 20], [9, 17]]) {
        o.ong([0, y, 3], [0, y, h], 0.3, GO, 0.15, 5);
        buomVuong(o, y, h * 0.38, h * 0.26, 10.5);
        buomVuong(o, y, h * 0.68, h * 0.22, 8);
      }
      o.ong([0, 15, 6], [0, 22, 9], 0.2, GO, 0.1, 5);
      coDuoi(o, -15.5, 7.5, t.de, 1.8);
      break;
    case "tau-hoi-nuoc":
      vo(o, [[-15, 2.4, 4.4, 1.6], [-11, 3.6, 3.6, 0.2], [7, 3.6, 3.4, 0.05], [12.5, 2, 4, 0.6], [15.5, 0.4, 4.8, 2]], 0x2a2a2d, 0xa08a66, 3, 0xd8d2c0);
      o.dun([[-2, -8], [2, -8], [2, -2], [-2, -2]], 3, 5.2, 0xd8d2c0, 0xa08a66).ong([0, 0.6, 3], [0, 0.4, 10], 0.85, 0x2c2c2e, 0.8, 8);
      for (const s of [-1, 1]) o.ong([s * 3.5, 0, 2.6], [s * 4.8, 0, 2.6], 2.6, 0x3a3a3c, 2.6, 12);
      for (const y of [-6, 7]) o.ong([0, y, 3], [0, y, 15], 0.22, GO, 0.1, 5).ong([-3, y, 10.5], [3, y, 10.5], 0.12, GO, 0.12, 4);
      o.ong([0, 9.5, 4], [0, 12.4, 4.4], 0.32, 0x3b3a36, 0.24, 6);
      coDuoi(o, -14.4, 4.4, t.de, 1.6);
      break;
    case "khu-truc-ham":
    case "tau-van-tai":
    case "tau-phong-loi": {
      const [l, r, m] = khoa === "khu-truc-ham" ? [22, 2.5, 0x7e888d] : khoa === "tau-van-tai" ? [15, 3, 0x5f6a63] : [9, 1.9, 0x71808a];
      vo(o, [[-l, r * 0.8, 2.4, 0.3], [-l * 0.5, r, 2.2, 0.05], [l * 0.4, r, 2.5, 0.05], [l * 0.78, r * 0.6, 3.1, 0.3], [l, 0.15, 3.9, 1.6]], m, 0x5c6468, 2.2);
      if (khoa === "tau-van-tai") {
        o.dun([[-r * 0.8, -l * 0.9], [r * 0.8, -l * 0.9], [r * 0.8, -l * 0.45], [-r * 0.8, -l * 0.45]], 2.2, 6, 0xd9dad2, 0xb8bbb2).ong([0, -l * 0.78, 6], [0, -l * 0.78, 7.6], 0.6, 0x3b4245, 0.55, 7);
        o.ong([0, l * 0.12, 2.2], [0, l * 0.12, 7.5], 0.2, THEP, 0.12, 5).ong([0, l * 0.12, 4], [0, l * 0.5, 6.5], 0.12, THEP, 0.08, 4).hop(0, l * 0.28, 2.2, 2.9, r * 1.2, l * 0.32, 0x6b5b45);
      } else {
        o.hop(0, l * 0.12, 2.2, 5.2, r * 1.4, l * 0.26, 0x929ba0, r * 1.1, l * 0.18).hop(0, -l * 0.25, 2.2, 3.7, r * 1.3, l * 0.38, 0x8b9499);
        o.ong([0, l * 0.06, 5.2], [0, l * 0.06, 9.8], 0.22, THEP, 0.12, 5).hop(0, l * 0.06, 8, 8.7, 1.7, 0.3, THEP);
        if (khoa === "khu-truc-ham") {
          for (const y of [-0.12, -0.34]) o.ong([0, l * y, 3.7], [0, l * y - 0.3, 6.4], 0.75, 0x5f686d, 0.65, 7);
          for (const y of [0.6, -0.62, -0.8]) o.hop(0, l * y, 2.3, 3.9, 1.9, 2.4, 0x89939a).ong([0, l * y, 3.4], [0, l * y + (y > 0 ? 3.6 : -3.6), 3.7], 0.17, THEP, 0.13, 5);
        } else for (const s of [-1, 1]) o.ong([s * 1.55, -l * 0.55, 2.6], [s * 1.75, l * 0.18, 2.9], 0.4, 0x4c575e, 0.36, 7);
      }
      coDuoi(o, -l * 0.95, 2.4, t.de, 1.3);
      break;
    }
    case "tau-do-bo":
      vo(o, [[-24, 3.6, 3.4, 0.4], [-14, 4, 3.4, 0.05], [18, 4, 3.6, 0.05], [23, 3.2, 4.6, 1.2]], 0x7e888d, 0x5c6468, 3.2);
      o.hop(0, -17, 3.2, 9, 6.6, 8, 0x929ba0, 5, 6).ong([0, -17, 9], [0, -17, 14], 0.25, THEP, 0.14, 5);
      for (const s of [-1, 1]) o.hop(s * 2.6, 19, 3.6, 5, 1.4, 2, 0x89939a);
      coDuoi(o, -23, 3.4, t.de, 1.6);
      break;
    case "tau-go":
      vo(o, [[-8, 1.7, 2.7, 0.9], [-5, 2.2, 1.9, 0.1], [4, 2.1, 1.9, 0.1], [7, 1.1, 2.6, 0.7], [8.6, 0.25, 3.5, 1.9]], 0x3f6f78, GO_SANG, 1.4, 0xb8432f);
      o.dun([[-1.3, -6.4], [1.3, -6.4], [1.3, -2.6], [-1.3, -2.6]], 1.4, 3.8, 0xc9b98f, 0x7a5a3a).ong([0, 1.6, 1.4], [0, 1.6, 6.2], 0.12, GO, 0.08, 5).ong([0, 1.6, 3], [0, 4.6, 5.4], 0.08, GO, 0.06, 4);
      hang(2, 0, 4, 0.7, 1.4);
      coDuoi(o, -7.4, 2.6, t.de);
      break;
    case "ca-no-do-bo":
      vo(o, [[-7, 1.9, 2.1, 0.3], [5.4, 1.9, 2.1, 0.2], [7, 1.8, 2.5, 1]], 0x5b6551, 0x4b5344, 0.7);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) nguoi(o, s * 0.75, -3.4 + i * 1.9, 0.7, t.ao, t.mu, 1.2);
      o.hop(0, -5.7, 0.7, 2.9, 1.6, 1.4, 0x5b6551);
      coDuoi(o, -6.7, 2, t.de);
      break;
    case "be-go":
    case "be-lua":
      for (let i = 0; i < 9; i++) o.ong([-2.8 + i * 0.7, -4.6, 0.28], [-2.8 + i * 0.7, 4.6, 0.28], 0.34, i % 2 ? 0x8a6a40 : 0x79592f, 0.34, 6);
      if (khoa === "be-lua") {
        for (let i = 0; i < 5; i++) o.cau(-1.8 + (i % 3) * 1.8, -2.6 + i * 1.3, 0.9, 1.2, 1.1, 0.7, 0xb99a55, 6);
        for (let i = 0; i < 7; i++) {
          const h = 1.6 + ((i * 7 + pha * 3) % 5) * 0.4;
          o.ong([-2 + (i % 4) * 1.3, -3 + i, 1.1], [-2 + (i % 4) * 1.3 + 0.3, -3 + i, 1.1 + h], 0.7, i % 2 ? 0xf0801f : 0xffc545, 0, 5);
        }
      } else {
        hang(5, -3.4, 3.6, 1.5, 0.55);
        o.ong([2.9, -3.6, 0.6], [3.6, -5.6, 3.4], 0.07, 0xd2b879, 0.05, 4);
        coDuoi(o, -4, 0.6, t.de, 0.9);
      }
      break;
    default:
      return thuyen("thuyen-chien", pha, t);
  }
  if (!khoa.startsWith("be-")) {
    const dai = o.d.reduce((s, v, i) => (i % 3 === 1 ? Math.max(s, v) : s), 0) * 2;
    song(o, dai, dai * (dai > 28 ? 0.13 : 0.14));
  }
  return o;
}

/** Khinh khí cầu có dây giữ, quân viễn chinh Pháp dùng để quan sát đại đồn Chí Hoà. */
export function khiCau(): Luoi {
  const o = new Luoi();
  o.cau(0, 0, 14, 4.6, 4.6, 5.2, 0xd9cba4, 10).hop(0, 0, 5.6, 6.9, 1.5, 1.5, 0x8a6a40);
  for (const [x, y] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) o.ong([x, y, 6.9], [x * 4, y * 4, 11], 0.05, GO, 0.05, 3);
  return o.ong([0, 0, 0], [0, 0, 5.6], 0.06, GO, 0.06, 3);
}

export function trauLua(pha: number): Luoi {
  const o = new Luoi();
  const m = 0x4b4540;
  const c = Math.sin((pha * Math.PI) / 2) * 0.22;
  for (const [x, y, d] of [[-0.25, 0.6, c], [0.25, 0.6, -c], [-0.25, -0.6, -c], [0.25, -0.6, c]]) o.ong([x, y, 0.75], [x, y + d, 0.05], 0.12, m, 0.09, 5);
  o.cau(0, 0, 1, 0.42, 0.98, 0.42, m, 7).cau(0, 1.15, 1.05, 0.2, 0.36, 0.22, m, 6);
  for (const s of [-1, 1]) o.ong([s * 0.14, 1.05, 1.22], [s * 0.6, 0.85, 1.45], 0.055, 0x2b2724, 0.02, 4).ong([s * 0.42, -0.4, 1.15], [s * 0.42, 2.1, 1.15], 0.03, GO, 0.02, 4);
  o.ong([0, -0.95, 1.1], [0, -1.35, 0.7], 0.05, m, 0.03, 4).cau(0, -1.5, 0.85, 0.22, 0.26, 0.35, 0xf0801f, 6).cau(0, -1.55, 1.05, 0.13, 0.16, 0.24, 0xffcf52, 5);
  return o;
}

/** Ba tấm ván ghép, ngoài phủ rơm dấp nước, quân khiêng đi trước đội hình (Ngọc Hồi, 1789). */
export function vanRom(pha: number, ao: number, mu: number): Luoi {
  const o = new Luoi();
  o.hop(0, 0.7, 0.15, 2.1, 4.2, 0.14, 0x7a5a36).hop(0, 0.86, 0.2, 2.05, 4.1, 0.2, 0xb79a55);
  for (let i = 0; i < 9; i++) o.hop(-1.8 + i * 0.45, 0.98, 0.25 + (i % 2) * 0.2, 1.8 + (i % 3) * 0.12, 0.2, 0.07, i % 2 ? 0xa3863f : 0xc9ad66);
  const c = Math.sin((pha * Math.PI) / 2) * 0.2;
  for (let i = 0; i < 5; i++) {
    const x = -1.7 + i * 0.85;
    for (const s of [-1, 1]) o.ong([x + s * 0.09, 0, 0.84], [x + s * 0.1, c * s, 0.05], 0.08, 0x5d4632, 0.05, 4);
    nguoi(o, x, 0, 0.84, ao, mu);
  }
  return o;
}
