// Thành luỹ, đồn, cầu, nhà của phim sa bàn. Đơn vị là đơn vị sa đồ (khung 1000×600);
// bề ngang vẽ rộng hơn tỉ lệ bản đồ để nhìn thấy được. +y là phía nam của sa đồ.
// Nguồn của từng hình: public/data/phim/hinh-dung.json.
import { Luoi } from "./khoi-luoi";
import { mayBay } from "./hinh-khi-tai";

type P = [number, number];
const GO = 0x6d4b2f;
const DAT = 0x9b7f55;
const DAT_SAM = 0x7f6743;
const GACH = 0xa9583c;
const DA_XANH = 0x8b9091;
const DA_ONG = 0x9c5f40;
const NGOI = 0x8d4630;
const TRANH = 0xb6965a;
const TRE = 0x6f8a3c;

const chuNhat = (w: number, d: number, x = 0, y = 0): P[] => [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]];

function nha(o: Luoi, x: number, y: number, w: number, d: number, h: number, tuong: number, mai: number, xoay = 0): void {
  o.hop(x, y, -2, h, w, d, tuong, w, d, xoay).mai(x, y, h, w * 1.22, d * 1.4, d * 0.6, mai, xoay, w * 0.12);
}
/** Cung điện, vọng lâu: hai tầng mái trên nền cao. */
function dien(o: Luoi, x: number, y: number, w: number, d: number, mai = NGOI, nen = 1.6): void {
  o.hop(x, y, -2, nen, w * 1.35, d * 1.4, 0xb5a88c).hop(x, y, nen, nen + 3.4, w, d, 0x8c3f2a);
  o.mai(x, y, nen + 3.2, w * 1.3, d * 1.45, d * 0.4, mai, 0, d * 0.35).hop(x, y, nen + 3.6, nen + 6, w * 0.66, d * 0.6, 0x8c3f2a).mai(x, y, nen + 5.8, w * 0.92, d * 0.95, d * 0.42, mai, 0, d * 0.25);
}
function cong(o: Luoi, x: number, y: number, h: number, mau: number, xoay = 0, lau = true): void {
  o.hop(x, y, -2, h, 9, 5.5, mau, 8.2, 5, xoay).hop(x, y, -2, h * 0.62, 3, 5.8, 0x2a2018, 3, 5.8, xoay);
  if (lau) o.hop(x, y, h, h + 2.6, 6, 3.6, 0x8c3f2a, 6, 3.6, xoay).mai(x, y, h + 2.4, 8.6, 5.8, 2.4, NGOI, xoay, 1.4);
}
function rangCua(o: Luoi, ds: P[], z: number, mau: number): void {
  for (let i = 0; i < ds.length; i++) {
    const [ax, ay] = ds[i];
    const [bx, by] = ds[(i + 1) % ds.length];
    const l = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.round(l / 5));
    for (let k = 0; k < n; k++) o.hop(ax + ((bx - ax) * (k + 0.5)) / n, ay + ((by - ay) * (k + 0.5)) / n, z, z + 1, 2, 2, mau);
  }
}
function buiTre(o: Luoi, x: number, y: number, k = 1): void {
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + x;
    o.ong([x, y, -1], [x + Math.cos(a) * 1.6 * k, y + Math.sin(a) * 1.4 * k, 8 * k], 0.35 * k, 0x8b9450, 0.15 * k, 4);
    o.cau(x + Math.cos(a) * 1.8 * k, y + Math.sin(a) * 1.5 * k, 8.4 * k, 1.7 * k, 1.6 * k, 2.6 * k, i % 2 ? TRE : 0x587330, 5);
  }
}
function leu(o: Luoi, x: number, y: number, k = 1, mau = 0xd8cba4): void {
  o.mai(x, y, -0.2, 6 * k, 5 * k, 4 * k, mau, (x * 7) % 1.2, 0.2);
}
function rao(o: Luoi, ds: P[], h: number, mau: number, kin = true): void {
  for (let i = 0; i < (kin ? ds.length : ds.length - 1); i++) {
    const [ax, ay] = ds[i];
    const [bx, by] = ds[(i + 1) % ds.length];
    const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 1.7));
    for (let k = 0; k < n; k++) o.ong([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, -1], [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, h + (k % 3) * 0.25], 0.42, mau, 0.12, 4);
  }
}
/** Pháo đài góc nhọn kiểu Vauban trên đa giác `n` cạnh. */
function saoVauban(n: number, r: number, nho: number, quay = Math.PI / n): P[] {
  const ra: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = quay + (i * 6.28319) / n;
    const t = Math.PI / n;
    const canh = r * Math.cos(t);
    const g = (k: number, q: number): P => [Math.cos(q) * k, Math.sin(q) * k];
    ra.push(g((canh / Math.cos(t * 0.52)) * 1, a - t * 0.48), g(r * (1 + nho * 0.75), a - t * 0.3), g(r * (1 + nho * 1.35), a), g(r * (1 + nho * 0.75), a + t * 0.3), g((canh / Math.cos(t * 0.52)) * 1, a + t * 0.48));
  }
  return ra;
}
function caoCao(o: Luoi, x: number, y: number, h: number, co: number): void {
  o.ong([x, y, 0], [x, y, h], 0.28, GO, 0.18, 5).tu([x, y, h - 3.4], [x + 5.4, y + 0.6, h - 3.2], [x + 5.4, y + 0.6, h], [x, y, h], co);
}
function baoCat(o: Luoi, x: number, y: number, r: number, z = 0): void {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283;
    o.cau(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.7, 1.15, 1.15, 0.9, i % 2 ? 0xa89468 : 0x978459, 5);
  }
}
function loCot(o: Luoi, x: number, y: number, k = 1): void {
  o.ong([x, y, -2], [x, y, 3 * k], 3.6 * k, 0x9b9a8f, 3.2 * k, 8).hop(x, y, 1.5 * k, 2.1 * k, 7.1 * k, 1.5 * k, 0x1f1f1c).hop(x, y, 1.5 * k, 2.1 * k, 1.5 * k, 7.1 * k, 0x1f1f1c).ong([x, y, 3 * k], [x, y, 3.7 * k], 4 * k, 0x8a897e, 3.5 * k, 8);
}
function daiThep(o: Luoi, ds: P[]): void {
  for (let i = 0; i < ds.length; i++) {
    const [ax, ay] = ds[i];
    const [bx, by] = ds[(i + 1) % ds.length];
    const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 5));
    for (let k = 0; k < n; k++) {
      const [x, y] = [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n];
      const [u, v] = [ax + ((bx - ax) * (k + 1)) / n, ay + ((by - ay) * (k + 1)) / n];
      o.ong([x, y, -1], [x, y, 2.1], 0.16, 0x4a4037, 0.14, 3);
      for (const z of [0.8, 1.8]) o.ong([x, y, z], [u, v, z], 0.09, 0x55585a, 0.09, 3);
    }
  }
}
function nhaTang(o: Luoi, x: number, y: number, w: number, d: number, tang: number, mau: number): void {
  o.hop(x, y, -2, tang * 3.2, w, d, mau, w, d);
  for (let t = 0; t < tang; t++) for (const s of [-1, 1]) o.hop(x, y + (s * d) / 2, t * 3.2 + 1, t * 3.2 + 2.3, w * 0.88, 0.25, 0x4a4c49);
}

export interface CongTrinh {
  /** Bán kính vùng không trồng cây quanh công trình. */
  r: number;
  /** Màu nền đất dưới công trình; bỏ trống thì giữ mặt ruộng. */
  nen?: string;
  /** Hào nước quanh thành: bán kính ngoài so với `r`. */
  hao?: boolean;
  /** Xoay theo dòng sông (cầu) hay giữ hướng bắc. */
  ve: (tran: string) => Luoi;
}

function thanhChuNhat(mau: number, cao: number, coRang: boolean, lau: boolean): Luoi {
  const o = new Luoi();
  const ds = chuNhat(72, 54);
  o.tuong(ds, 3.6, -2, cao, mau, true, 6);
  if (coRang) rangCua(o, ds, cao, mau);
  for (const [x, y, q] of [[0, 27, 0], [0, -27, 0], [36, 0, 1.5708], [-36, 0, 1.5708]] as const) cong(o, x, y, cao + 1.2, mau, q, lau);
  dien(o, 0, -6, 15, 8);
  for (const [x, y] of [[-20, 8], [20, 8], [-20, -12], [20, -12], [-8, 14], [9, 14]]) nha(o, x, y, 9, 5, 3, 0x8a6a45, TRANH);
  return o;
}

function vauban(tran: string): Luoi {
  const o = new Luoi();
  const canh = /dien-khanh/.test(tran) ? 6 : /tuyen-quang|dien-hai|da-nang/.test(tran) ? 4 : 4;
  const datDap = /dien-khanh/.test(tran);
  const r = canh === 4 ? 52 : 45;
  const ds = saoVauban(canh, r, 0.13);
  const mau = datDap ? DAT : /gia-dinh|bien-hoa/.test(tran) ? DA_ONG : GACH;
  o.tuong(ds, 3, -2, 5, mau, true, 6);
  rangCua(o, ds, 5, mau);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 2;
    const k = r * Math.cos(Math.PI / canh) * (canh === 4 ? 1 : 1.02);
    cong(o, Math.cos(a) * k, Math.sin(a) * k, 6.4, mau, a + Math.PI / 2);
  }
  dien(o, 0, -7, 16, 8);
  for (const [x, y] of [[-16, 7], [16, 7], [-15, -14], [15, -14], [-7, 17], [8, 17]]) nha(o, x, y, 9, 4.6, 3, 0xcbb890, NGOI);
  // Cột cờ dựng trước điện.
  o.hop(0, 9, -1, 3.4, 7, 7, mau, 6, 6).hop(0, 9, 3.4, 6, 4.4, 4.4, mau, 4, 4).ong([0, 9, 6], [0, 9, 15], 1.2, mau, 0.8, 8);
  return o;
}

function batGiac(): Luoi {
  const o = new Luoi();
  const ds = saoVauban(8, 41, 0.17);
  o.tuong(ds, 3, -2, 5.4, DA_ONG, true, 6);
  rangCua(o, ds, 5.4, DA_ONG);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const k = 41 * Math.cos(Math.PI / 8);
    cong(o, Math.cos(a) * k, Math.sin(a) * k, 6.6, DA_ONG, a + Math.PI / 2);
  }
  dien(o, 0, -4, 18, 9);
  for (let i = 0; i < 8; i++) nha(o, Math.cos(i * 0.785 + 0.39) * 24, Math.sin(i * 0.785 + 0.39) * 22, 9, 4.6, 3, 0x8a6a45, TRANH, i * 0.785);
  caoCao(o, 0, 9, 17, 0xb23a26);
  return o;
}

function coLoa(): Luoi {
  const o = new Luoi();
  const vong = (r: number, meo: number, h: number): void => {
    const ds = Array.from({ length: 18 }, (_, i): P => {
      const a = (i / 18) * 6.283;
      const k = r * (1 + meo * Math.sin(a * 3 + 1) * 0.12 + meo * Math.cos(a * 2) * 0.1);
      return [Math.cos(a) * k * 1.15, Math.sin(a) * k * 0.92];
    });
    o.tuong(ds, 3, -2, h, DAT, true, 7.5);
  };
  vong(44, 1, 4.4);
  vong(29, 0.8, 5.2);
  o.tuong(chuNhat(25, 16), 2.4, -2, 4.4, DAT, true, 5);
  for (const [x, y] of [[-5, 0], [5, 1], [0, -4]]) nhaSan(o, x, y, 1);
  for (let i = 0; i < 7; i++) nhaSan(o, Math.cos(i * 0.9) * 36, Math.sin(i * 0.9) * 28, 0.9);
  return o;
}

function nhaSan(o: Luoi, x: number, y: number, k: number): void {
  for (const [u, v] of [[-2.8, -1.6], [2.8, -1.6], [2.8, 1.6], [-2.8, 1.6]]) o.ong([x + u * k, y + v * k, -1], [x + u * k, y + v * k, 2 * k], 0.28 * k, GO, 0.28 * k, 4);
  o.hop(x, y, 2 * k, 3.7 * k, 7 * k, 4 * k, 0x8c6a42).mai(x, y, 3.6 * k, 9.6 * k, 6 * k, 3.4 * k, TRANH, 0, -0.9 * k);
}

function donDat(tran: string): Luoi {
  const o = new Luoi();
  const ds = chuNhat(46, 34);
  o.tuong(ds, 3.2, -2, 3.8, DAT, true, 6);
  rao(o, chuNhat(46, 34), 6.4, 0x8d7a45);
  rao(o, chuNhat(58, 45), 2.2, 0x6b5232);
  for (const [x, y] of ds) {
    for (const [u, v] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) o.ong([x + u, y + v, 0], [x + u * 0.8, y + v * 0.8, 8.6], 0.32, GO, 0.28, 4);
    o.hop(x, y, 8.4, 9.4, 5, 5, GO).mai(x, y, 10.6, 6.2, 5.6, 2.4, TRANH);
  }
  for (const [x, y] of [[-12, -6], [11, -7], [-10, 7], [12, 6]]) nha(o, x, y, 9, 5, 2.8, 0x8a6a45, TRANH);
  caoCao(o, 0, 0, 15, tran.includes("ngoc-hoi") || tran.includes("chi-hoa") ? 0xb23a26 : 0xb23a26);
  return o;
}

function luyDai(tran: string): Luoi {
  const o = new Luoi();
  const da = /truong-luy|quang-ngai/.test(tran);
  const ds: P[] = [[-86, 10], [-58, 2], [-28, 6], [2, -2], [32, 3], [60, -4], [88, 2]];
  o.tuong(ds, 3.4, -2, 6, da ? 0x857f70 : DAT, false, 9);
  // Mặt ngoài đóng cọc gỗ lim; mặt trong có bậc đất.
  rao(o, ds.map(([x, y]): P => [x, y - 4.2]), 6.4, GO, false);
  o.tuong(ds.map(([x, y]): P => [x, y + 6]), 3.4, -2, 2.6, DAT_SAM, false, 6);
  for (const [x, y] of [[-58, 2], [2, -2], [60, -4]]) o.hop(x, y, 5, 8.6, 6, 5, GO).mai(x, y, 8.5, 8.4, 7, 2.6, TRANH);
  return o;
}

function luyTre(): Luoi {
  const o = new Luoi();
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    if (i === 5) continue;
    buiTre(o, Math.cos(a) * 34, Math.sin(a) * 25, 0.95);
  }
  o.hop(6, 25, -1, 6, 7, 3, 0xa98a63).hop(6, 25, -1, 4, 3, 3.3, 0x2a2018).mai(6, 25, 6, 9, 5, 2.2, NGOI);
  for (const [x, y] of [[-16, -8], [0, -10], [15, -8], [-13, 5], [4, 4], [18, 6], [-3, 14]]) nha(o, x, y, 8, 4.6, 2.8, 0x8a6a45, TRANH, (x % 3) * 0.2);
  return o;
}

function lang(): Luoi {
  const o = new Luoi();
  for (const [x, y, q] of [[-15, -8, 0], [0, -11, 0.2], [15, -7, -0.2], [-12, 6, 0.15], [3, 4, 0], [17, 8, 0.3]] as const) nha(o, x, y, 8.4, 4.8, 2.8, 0x8a6a45, TRANH, q);
  for (const [x, y] of [[-25, 0], [-22, 12], [26, 2], [9, 15], [-7, 16]]) buiTre(o, x, y, 0.8);
  return o;
}

function chienHao(): Luoi {
  const o = new Luoi();
  const ds: P[] = [[-46, 14], [-34, 4], [-22, 11], [-9, 1], [4, 8], [17, -2], [30, 5], [45, -7]];
  for (const l of [-2.1, 2.1]) o.tuong(ds.map(([x, y]): P => [x + l * 0.3, y + l]), 1.4, -1, 1.7, DAT_SAM, false, 2.6);
  o.tuong(ds, 2.4, -1, 0.25, 0x3d3021, false, 2.4);
  const nhanh: P[] = [[4, 8], [9, 18], [1, 27]];
  for (const l of [-2.1, 2.1]) o.tuong(nhanh.map(([x, y]): P => [x + l, y + l * 0.3]), 1.4, -1, 1.7, DAT_SAM, false, 2.6);
  for (const [x, y] of [[-22, 11], [17, -2]]) o.hop(x, y, 1.2, 2.6, 7, 5, 0x6b5737, 5, 3.4);
  return o;
}

function cuDiem(): Luoi {
  const o = new Luoi();
  daiThep(o, chuNhat(56, 42));
  daiThep(o, chuNhat(48, 35));
  const hao = Array.from({ length: 12 }, (_, i): P => [Math.cos(i * 0.5236) * (i % 2 ? 18 : 15), Math.sin(i * 0.5236) * (i % 2 ? 13 : 10.5)]);
  o.tuong(hao, 1.5, -1, 1.7, DAT_SAM, true, 2.8);
  o.tuong(hao.map(([x, y]): P => [x * 0.82, y * 0.82]), 1.5, -1, 1.5, DAT_SAM, true, 2.6);
  for (const [x, y] of [[-13, -7], [13, -6], [0, 11]]) loCot(o, x, y, 0.9);
  o.hop(0, -1, -1, 2.4, 9, 6.5, 0x80704a, 6.5, 4.4);
  baoCat(o, -5, 4, 2.6);
  o.ong([4, -3, 1], [4, -3, 13], 0.12, 0x4a4037, 0.08, 4);
  return o;
}

function hamChiHuy(): Luoi {
  const o = new Luoi();
  daiThep(o, chuNhat(44, 32));
  // Vòm tôn dày phủ đất và bao cát.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI;
    const b = ((i + 1) / 7) * Math.PI;
    o.tu([-9, -Math.cos(a) * 4.4, Math.sin(a) * 3.8], [9, -Math.cos(a) * 4.4, Math.sin(a) * 3.8], [9, -Math.cos(b) * 4.4, Math.sin(b) * 3.8], [-9, -Math.cos(b) * 4.4, Math.sin(b) * 3.8], i % 2 ? 0x8a8c80 : 0x787a6f);
  }
  for (const s of [-1, 1]) o.hop(s * 9, 0, -1, 2.9, 0.6, 8, 0x6b5737).hop(s * 9.2, 0, -1, 2, 0.8, 2.4, 0x1e1a15);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) o.cau(-8 + i * 2.3, s * 5.2, 0.8, 1.3, 1.2, 1, i % 2 ? 0xa89468 : 0x978459, 5);
  o.ong([-14, 6, 0], [-14, 6, 14], 0.14, 0x4a4037, 0.08, 4);
  loCot(o, 15, -8, 0.8);
  return o;
}

function diaDao(): Luoi {
  const o = new Luoi();
  for (const [x, y] of [[-14, 3], [4, -6], [16, 6]]) {
    o.cau(x, y, 0, 6, 5, 2.4, DAT_SAM, 8).hop(x, y + 3.4, -0.5, 1.9, 2.6, 3, 0x1b1611).hop(x, y + 4.4, 1.6, 2.1, 3.6, 1.2, GO);
    for (const s of [-1, 1]) o.ong([x + s * 1.5, y + 4.8, -0.5], [x + s * 1.5, y + 4.8, 1.9], 0.25, GO, 0.25, 4);
  }
  for (const [x, y] of [[-24, -7], [-4, 10], [25, -3]]) buiTre(o, x, y, 0.8);
  return o;
}

function cauDai(kieu: string): Luoi {
  const o = new Luoi();
  const l = kieu === "cau-long-bien" ? 150 : kieu === "cau-ham-rong" ? 84 : 96;
  if (kieu === "cau-phao") {
    for (let i = 0; i < 11; i++) o.hop(-45 + i * 9, 0, -0.4, 1.4, 3.4, 12, 0x5d4128, 4, 13.5);
    return o.hop(0, 0, 1.4, 2, 100, 5, 0xa98a5c);
  }
  if (kieu === "cau-go") {
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) o.ong([-32 + i * 8, s * 2.6, -5], [-32 + i * 8, s * 2.2, 4], 0.45, GO, 0.4, 5);
    return o.hop(0, 0, 3.8, 4.5, 70, 5.6, 0x9a7a4e);
  }
  const z = 7;
  const nhip = kieu === "cau-long-bien" ? 19 : kieu === "cau-ham-rong" ? 2 : 4;
  const m = kieu === "cau-long-bien" ? 0x6f5a4c : 0x5e6664;
  o.hop(0, 0, z, z + 0.9, l, 7, 0x53514b);
  for (let i = 0; i <= nhip; i++) o.hop(-l / 2 + (l * i) / nhip, 0, -8, z, 4, 8, 0xb0a792, 3, 7);
  for (let i = 0; i < nhip; i++) {
    const a = -l / 2 + (l * i) / nhip;
    const w = l / nhip;
    const q = Math.max(4, Math.round(w / 5));
    // Cầu Long Biên: giàn cao ở đỉnh trụ, võng xuống giữa nhịp; Hàm Rồng: hai nhịp dầm thẳng trên một trụ giữa sông.
    const cao = (t: number): number => (kieu === "cau-long-bien" ? 5 + 7 * Math.abs(Math.cos(Math.PI * t)) ** 1.4 : kieu === "cau-ham-rong" ? 8.6 : 7.5);
    for (const s of [-3.3, 3.3])
      for (let k = 0; k < q; k++) {
        const [t1, t2] = [k / q, (k + 1) / q];
        const [x1, x2] = [a + w * t1, a + w * t2];
        o.ong([x1, s, z + cao(t1)], [x2, s, z + cao(t2)], 0.42, m, 0.42, 4).ong([x1, s, z + 0.6], [x1, s, z + cao(t1)], 0.3, m, 0.3, 4);
        o.ong(k % 2 ? [x1, s, z + cao(t1)] : [x1, s, z + 0.6], k % 2 ? [x2, s, z + 0.6] : [x2, s, z + cao(t2)], 0.26, m, 0.26, 3);
      }
  }
  return o;
}

function sanBay(): Luoi {
  const o = new Luoi();
  // Đường băng lát tấm ghi sắt, nhà điều hành và máy bay đỗ.
  o.hop(0, 0, -1, 0.3, 84, 9, 0x8b8877);
  for (let i = 0; i < 9; i++) o.hop(-38 + i * 9.5, 0, 0.3, 0.36, 4, 0.5, 0xd9d5c4);
  o.hop(-22, 14, -1, 3.4, 14, 6, 0xb9ad8c).mai(-22, 14, 3.4, 16, 8, 2, 0x7a7c6b).hop(-10, 14, -1, 7.5, 3.4, 3.4, 0xb9ad8c).hop(-10, 14, 7.5, 9.6, 4.6, 4.6, 0x5b7076);
  for (const x of [10, 24]) o.them(mayBay("van-tai", 1, 0x7a7c6b), x, 14, 0.2, 0.5, 0.5);
  baoCat(o, 34, 13, 4);
  return o;
}

function dinhDocLap(): Luoi {
  const o = new Luoi();
  o.hop(0, 0, -1, 0.8, 66, 34, 0x7f9a52);
  o.hop(0, -6, 0.8, 3, 44, 17, 0xd9d6ca);
  for (const [z, w] of [[3, 42], [7, 42], [11, 42]] as const) o.hop(0, -6, z, z + 2.6, w - 2, 13, 0x6d7473).hop(0, -6, z + 2.6, z + 3.6, w, 16, 0xe8e6dc);
  // Rèm hoa đá hình đốt trúc ở mặt tiền, lầu Tứ phương trên nóc.
  for (let i = 0; i < 15; i++) o.hop(-17.5 + i * 2.5, 2.2, 7.2, 14, 1, 0.7, 0xf1efe6);
  o.hop(0, -6, 14.6, 18, 13, 9, 0x7f8786).hop(0, -6, 18, 19, 17, 12, 0xe8e6dc).ong([0, -6, 19], [0, -6, 28], 0.25, 0xd8d8d4, 0.16, 4);
  o.ong([0, 11, 0.8], [0, 11, 1], 6.5, 0x5fa0b0, 6.5, 14);
  rao(o, [[-33, 17], [-5, 17]], 3.2, 0x4d5a50, false);
  rao(o, [[5, 17], [33, 17]], 3.2, 0x4d5a50, false);
  for (const s of [-1, 1]) o.hop(s * 5, 17, -1, 4.4, 1.6, 1.6, 0xe8e6dc);
  return o;
}

function dinhThuPhap(): Luoi {
  const o = new Luoi();
  o.hop(0, 0, -2, 1.4, 34, 15, 0xb7ab8f).hop(0, 0, 1.4, 9.4, 30, 11, 0xe2cd92);
  for (let t = 0; t < 2; t++) for (let i = 0; i < 9; i++) o.hop(-13 + i * 3.25, 5.6, 2.4 + t * 4, 5 + t * 4, 1.6, 0.3, 0x476050);
  o.mai(0, 0, 9.4, 32, 13, 4, 0x5d6468, 0, 4).hop(0, 4.4, 1.4, 11, 8, 4.4, 0xecdba8).mai(0, 4.4, 11, 9.4, 5.6, 3, 0x5d6468, 0, 1);
  return o;
}

function daiSuQuan(): Luoi {
  const o = new Luoi();
  nhaTang(o, 0, -3, 28, 11, 6, 0xd9d8d0);
  for (let i = 0; i < 12; i++) o.hop(-12.6 + i * 2.3, 3, 1, 19, 0.5, 0.5, 0xeeece4);
  o.hop(0, -3, 19.2, 20.2, 14, 8, 0x9b9c96);
  o.tuong(chuNhat(44, 30), 0.9, -1, 3.2, 0xc9c6b9, true, 1);
  return o;
}

function phoXa(kieu: string): Luoi {
  const o = new Luoi();
  for (let i = 0; i < 12; i++) {
    const [x, y] = [-27 + (i % 6) * 10.8, i < 6 ? -7 : 8];
    if (kieu === "khach-san" && i > 1 && i < 4) continue;
    o.hop(x, y, -1, 4 + (i % 3) * 1.6, 9.6, 8, [0xd9c79a, 0xc9b98f, 0xd2b27c][i % 3]).mai(x, y, 4 + (i % 3) * 1.6, 10, 9, 2.4, NGOI);
  }
  if (kieu === "khach-san") nhaTang(o, -0.5, -7, 18, 9, 10, 0xe2d8bd);
  if (kieu === "nha-tho") {
    o.hop(0, 24, -1, 9, 9, 20, 0xb8654a).mai(0, 24, 9, 21, 10.5, 6, 0x6d5a50, 1.5708);
    o.hop(0, 35, -1, 18, 5, 5, 0xb8654a).ong([0, 35, 18], [0, 35, 26], 3.4, 0x7a7f7c, 0, 4);
  }
  return o;
}

function cang(): Luoi {
  const o = new Luoi();
  o.hop(0, 0, -4, 1.4, 60, 9, 0xa9a08a);
  for (let i = 0; i < 9; i++) o.ong([-28 + i * 7, 5, -5], [-28 + i * 7, 5, 1.6], 0.6, GO, 0.6, 5);
  for (const x of [-19, 0, 19]) nha(o, x, -2, 15, 6, 4, 0xc9b98f, 0x7a5a48);
  for (const x of [-9, 11]) o.ong([x, 3.6, 1.4], [x, 3.6, 13], 0.5, 0x5b6468, 0.4, 4).ong([x, 3.6, 12], [x + 2, 14, 15], 0.4, 0x5b6468, 0.25, 4);
  return o;
}

function baiDa(): Luoi {
  const o = new Luoi();
  // Rạn san hô ngập dưới mặt nước, viền san hô trắng. Năm 1988 chưa có công trình trên bãi.
  o.cau(0, 0, -0.9, 41, 26, 1.3, 0xd9dcc2, 16).cau(0, 0, -0.6, 35, 21, 1.5, 0x8f7f58, 14).cau(-13, 6, -0.1, 9, 6, 1.2, 0xa8976a, 8);
  quocKy(o, 0, 0, 0, 13);
  return o;
}

/** Cờ đỏ sao vàng, tỉ lệ 2:3; `haiMau`: cờ Mặt trận Giải phóng, nửa trên đỏ, nửa dưới xanh. */
export function quocKy(o: Luoi, x: number, y: number, z: number, cao: number, ngang = 5.4, haiMau = false): void {
  o.ong([x, y, z], [x, y, z + cao], 0.17, 0xd8d5c8, 0.13, 5);
  const [w, h] = [ngang, (ngang * 2) / 3];
  const t = z + cao - 0.2;
  o.tu([x, y, t - h / 2], [x + w, y, t - h / 2], [x + w, y, t], [x, y, t], 0xda251d).tu([x, y, t - h], [x + w, y, t - h], [x + w, y, t - h / 2], [x, y, t - h / 2], haiMau ? 0x1f77c0 : 0xda251d);
  const tam: P = [x + w / 2, t - h / 2];
  const sao = Array.from({ length: 10 }, (_, i): P => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = (w / 5) * (i % 2 ? 0.382 : 1);
    return [tam[0] + Math.cos(a) * r, tam[1] + Math.sin(a) * r];
  });
  for (const d of [-0.06, 0.06]) for (let i = 0; i < 10; i++) o.tam([tam[0], y + d, tam[1]], [sao[i][0], y + d, sao[i][1]], [sao[(i + 1) % 10][0], y + d, sao[(i + 1) % 10][1]], 0xffde00);
}

function thapCham(): Luoi {
  const o = new Luoi();
  const thap = (x: number, y: number, k: number): void => {
    let z = -1;
    for (const [w, h] of [[9, 9], [7, 4.4], [5.2, 3.6], [3.4, 2.8]]) {
      o.hop(x, y, z * k, (z + h) * k, w * k, w * k, GACH, w * 0.92 * k, w * 0.92 * k).hop(x, y, (z + h) * k, (z + h + 0.7) * k, w * 1.08 * k, w * 1.08 * k, 0xb8684a);
      z += h + 0.7;
    }
    o.ong([x, y, z * k], [x, y, (z + 2.6) * k], 1.2 * k, 0xb8684a, 0, 6).hop(x, y + 4.8 * k, -1, 5 * k, 3 * k, 2 * k, 0x7e3f2b).hop(x, y + 5.7 * k, -1, 3.6 * k, 1.6 * k, 0.5, 0x2a1a13);
  };
  thap(0, -4, 1);
  thap(-17, 2, 0.62);
  thap(17, 2, 0.62);
  o.tuong(chuNhat(58, 40), 2.4, -2, 3, DA_ONG, true, 3.6);
  return o;
}

function traiQuan(): Luoi {
  const o = new Luoi();
  rao(o, chuNhat(44, 32), 3.4, 0x7a6038);
  for (const [x, y] of [[-14, -8], [-4, -9], [7, -8], [16, -6], [-13, 3], [-2, 4], [9, 4]]) leu(o, x, y, 1.1);
  nha(o, 1, -1, 9, 5, 3, 0x8a6a45, TRANH);
  caoCao(o, 17, 8, 14, 0xb23a26);
  return o;
}

function cungDien(): Luoi {
  const o = new Luoi();
  dien(o, 0, -6, 24, 11, NGOI, 2.4);
  for (const s of [-1, 1]) dien(o, s * 22, 5, 11, 7);
  o.tuong(chuNhat(66, 44), 1.8, -2, 3.6, GACH, true, 2.4);
  cong(o, 0, 22, 5, GACH);
  return o;
}

function hangDong(): Luoi {
  const o = new Luoi();
  const da = (x: number, y: number, r: number, h: number): void => {
    for (let k = 0; k < 4; k++) o.cau(x + Math.sin(k * 2.1 + x) * r * 0.25, y + Math.cos(k * 1.7 + y) * r * 0.2, (h * k) / 5, r * (1 - k * 0.17), r * (0.85 - k * 0.14), h * 0.34, k > 1 ? 0x7f8d62 : 0x8e8f86, 8);
  };
  da(-11, -3, 12, 19);
  da(9, -5, 14, 25);
  da(23, 2, 8, 12);
  o.cau(5, 8.2, 3, 4, 2, 4.4, 0x16130f, 8);
  return o;
}

function doiCuDiem(): Luoi {
  const o = new Luoi();
  // Quả đồi hai đỉnh, có lô cốt, hào vòng và hàng rào dây thép gai (theo đồi A1).
  o.cau(-9, 0, -3, 24, 17, 9, 0x8c7c4c, 12).cau(11, -2, -3, 20, 15, 11.5, 0x94834f, 12);
  daiThep(o, chuNhat(64, 46));
  for (const [x, y, z, r] of [[-9, 0, 5.2, 9], [11, -2, 7.6, 8]] as const) {
    const hao = Array.from({ length: 10 }, (_, i): P => [x + Math.cos(i * 0.628) * r, y + Math.sin(i * 0.628) * r * 0.66]);
    o.tuong(hao, 1.2, z - 4, z - 0.6, DAT_SAM, true, 2.2);
    const l = new Luoi();
    loCot(l, 0, 0, 0.7);
    o.them(l, x, y, z);
  }
  return o;
}

function donLinh(): Luoi {
  const o = new Luoi();
  o.tuong(chuNhat(44, 32), 1.4, -2, 3.4, 0xcdbf98, true, 1.6);
  cong(o, 0, 16, 5.4, 0xb8654a, 0, false);
  nhaTang(o, 0, -7, 24, 8, 2, 0xe0cc94);
  o.mai(0, -7, 6.4, 26, 10, 3.4, NGOI, 0, 3);
  for (const s of [-1, 1]) nha(o, s * 14, 4, 9, 5, 3.2, 0xd2c08e, NGOI, 1.5708);
  for (const [x, y] of [[-21, -15], [21, 15]]) o.hop(x, y, -2, 7, 3.4, 3.4, 0xcdbf98).mai(x, y, 7, 5, 4.4, 1.8, NGOI);
  return o;
}

function apChienLuoc(): Luoi {
  const o = new Luoi();
  rao(o, chuNhat(60, 44), 3.6, 0x8d7a45);
  daiThep(o, chuNhat(67, 50));
  for (let i = 0; i < 10; i++) nha(o, -20 + (i % 5) * 10, i < 5 ? -8 : 7, 7, 4.4, 2.6, 0x8a6a45, TRANH);
  for (const [u, v] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) o.ong([25 + u, 17 + v, 0], [25 + u * 0.8, 17 + v * 0.8, 10], 0.3, GO, 0.26, 4);
  return o.hop(25, 17, 9.8, 10.6, 5, 5, GO).mai(25, 17, 12, 6, 5.4, 2.2, TRANH);
}

function dayNha(rao2: boolean, mau: number, mai: number, dau?: "thap"): Luoi {
  const o = new Luoi();
  for (let i = 0; i < 4; i++) nha(o, 0, -21 + i * 14, 40, 5.4, 3.4, mau, mai);
  if (rao2) {
    daiThep(o, chuNhat(56, 58));
    daiThep(o, chuNhat(63, 65));
    for (const [x, y] of [[-28, -29], [28, 29]]) o.ong([x, y, 0], [x, y, 10], 0.7, GO, 0.6, 4).hop(x, y, 10, 12.6, 4.4, 4.4, 0x7a7c6b).mai(x, y, 12.6, 5.6, 5.4, 1.8, 0x6b6d5e);
  }
  if (dau === "thap") o.hop(0, 24.9, 3.4, 7.4, 1.2, 0.4, 0xc22f25).hop(0, 24.9, 4.8, 6, 4, 0.4, 0xc22f25);
  return o;
}

function hoBom(): Luoi {
  const o = new Luoi();
  for (const [x, y, r] of [[-20, 3, 9], [-4, -6, 11], [13, 4, 10], [27, -5, 7], [2, 12, 6]]) {
    const vong = Array.from({ length: 11 }, (_, i): P => [x + Math.cos(i * 0.571) * r, y + Math.sin(i * 0.571) * r * 0.8]);
    o.tuong(vong, 1, -1, 1.6, 0x9c5a35, true, 4.4).cau(x, y, -0.4, r * 0.86, r * 0.68, 0.7, 0x5f3421, 10);
  }
  return o;
}

function ghenhDa(): Luoi {
  const o = new Luoi();
  for (let i = 0; i < 17; i++) o.cau(-30 + i * 3.7, Math.sin(i * 1.3) * 4, 0, 2.6 + (i % 3), 2, 1.3 + ((i * 5) % 4) * 0.6, i % 2 ? 0x6d6c62 : 0x837f70, 6);
  return o;
}

function cuaThanh(): Luoi {
  const o = new Luoi();
  o.tuong([[-34, 0], [34, 0]], 4, -2, 6.4, GACH, false, 7);
  rangCua(o, [[-34, 0], [34, 0]], 6.4, GACH);
  cong(o, 0, 0, 8.4, GACH);
  // Luỹ bán nguyệt trước cổng và cầu bắc qua hào.
  o.tuong(Array.from({ length: 9 }, (_, i): P => [Math.cos((i / 8) * Math.PI) * 17, 8 + Math.sin((i / 8) * Math.PI) * 13]), 2, -2, 3.6, GACH, false, 3.6);
  return o.hop(0, 24, 0.4, 1.2, 5, 14, 0x9a7a4e);
}

const MAT_DAT = "#a48f66";
export const CONG_TRINH: Record<string, CongTrinh> = {
  "thanh-dat": { r: 46, nen: MAT_DAT, hao: true, ve: () => thanhChuNhat(DAT, 6, false, true) },
  "thanh-da": { r: 46, nen: MAT_DAT, hao: true, ve: (t) => thanhChuNhat(/do-ban|vijaya|chiem/.test(t) ? DA_ONG : DA_XANH, /do-ban|vijaya|chiem/.test(t) ? 4 : 7, true, true) },
  "thanh-bat-giac": { r: 52, nen: MAT_DAT, hao: true, ve: batGiac },
  "thanh-vauban": { r: 54, nen: MAT_DAT, hao: true, ve: vauban },
  "co-loa": { r: 54, nen: "#97a05e", ve: coLoa },
  "don-dat": { r: 34, nen: "#9a8458", ve: donDat },
  "luy-dai": { r: 30, ve: luyDai },
  "luy-tre": { r: 40, nen: "#8f9a58", ve: luyTre },
  "chien-hao": { r: 34, nen: "#8d7a4e", ve: chienHao },
  "lo-cot": { r: 20, nen: "#8d7a4e", ve: () => { const o = new Luoi(); loCot(o, 0, 0, 1.4); daiThep(o, chuNhat(30, 22)); baoCat(o, 9, 5, 2.4); return o; } },
  "cu-diem": { r: 36, nen: "#8d7a4e", ve: cuDiem },
  "dia-dao": { r: 26, ve: diaDao },
  "ham-chi-huy": { r: 30, nen: "#8d7a4e", ve: hamChiHuy },
  "cau-phao": { r: 0, ve: () => cauDai("cau-phao") },
  "cau-thep": { r: 0, ve: () => cauDai("cau-thep") },
  "cau-ham-rong": { r: 0, ve: () => cauDai("cau-ham-rong") },
  "cau-long-bien": { r: 0, ve: () => cauDai("cau-long-bien") },
  "cau-go": { r: 0, ve: () => cauDai("cau-go") },
  "cung-dien": { r: 40, nen: "#b0a27c", ve: cungDien },
  "dinh-thu-phap": { r: 26, nen: "#9aa064", ve: dinhThuPhap },
  "dinh-doc-lap": { r: 40, nen: "#8f9a58", ve: dinhDocLap },
  "dai-su-quan": { r: 28, nen: "#a9a28c", ve: daiSuQuan },
  "khach-san": { r: 38, nen: "#a9a28c", ve: () => phoXa("khach-san") },
  "nha-tho": { r: 40, nen: "#a9a28c", ve: () => phoXa("nha-tho") },
  "cho-pho": { r: 38, nen: "#a9a28c", ve: () => phoXa("cho-pho") },
  "nha-tranh": { r: 32, nen: "#97a05e", ve: lang },
  "nha-san": { r: 30, ve: () => { const o = new Luoi(); for (const [x, y] of [[-14, -5], [1, -8], [15, -3], [-6, 7], [10, 8]]) nhaSan(o, x, y, 1.15); return o; } },
  "san-bay": { r: 46, nen: "#9b9a78", ve: sanBay },
  cang: { r: 30, ve: cang },
  "bai-da": { r: 0, ve: baiDa },
  "thap-cham": { r: 38, nen: "#a48f66", ve: thapCham },
  "nui-cu-diem": { r: 36, nen: "#8d7a4e", ve: doiCuDiem },
  "hang-dong": { r: 30, ve: hangDong },
  "don-linh-phap": { r: 30, nen: "#a9a28c", ve: donLinh },
  "ap-chien-luoc": { r: 38, nen: "#97a05e", ve: apChienLuoc },
  "kho-quan-su": { r: 34, nen: "#a9a28c", ve: () => dayNha(false, 0x9a9c8a, 0x7a7c6b) },
  "nha-tu": { r: 38, nen: "#a9a28c", ve: () => dayNha(true, 0xb9b6a2, 0x7a7c6b) },
  "benh-vien": { r: 34, nen: "#a9a28c", ve: () => dayNha(false, 0xe2cd92, NGOI, "thap") },
  "truong-hoc": { r: 30, nen: "#a9a28c", ve: () => { const o = new Luoi(); nhaTang(o, 0, -8, 42, 9, 2, 0xe0cc94); o.mai(0, -8, 6.4, 45, 11, 3.6, NGOI, 0, 3); nha(o, -18, 8, 8, 14, 4, 0xe0cc94, NGOI); return o; } },
  "nha-cong-so": { r: 30, nen: "#a9a28c", ve: () => { const o = new Luoi(); nhaTang(o, 0, -4, 32, 12, 4, 0xdcd8c8); o.tuong(chuNhat(46, 34), 0.8, -1, 2.8, 0xc9c6b9, true, 1); return o; } },
  "ho-bom": { r: 36, nen: "#a0683f", ve: hoBom },
  "ham-tru-an": { r: 22, ve: diaDao },
  "dap-go": { r: 0, ve: () => { const o = new Luoi(); for (let i = 0; i < 12; i++) o.ong([-22, -3 + (i % 3) * 1.6, 0.6 + Math.floor(i / 3) * 1.7], [22, -3 + (i % 3) * 1.6, 0.6 + Math.floor(i / 3) * 1.7], 0.9, i % 2 ? GO : 0x7d5a38, 0.9, 6); for (let i = 0; i < 9; i++) o.ong([-18 + i * 4.4, -8 - (i % 3) * 3, 0.5], [-15 + i * 4.4, -14 - (i % 3) * 3, 0.5], 0.8, 0x7d5a38, 0.8, 5); return o; } },
  "dao-san-ho": { r: 0, ve: () => { const o = new Luoi(); o.cau(0, 0, -1, 40, 25, 1.6, 0xb7cbb0, 16).cau(0, 0, -0.6, 27, 16, 2.6, 0xe9e0c0, 14); for (let i = 0; i < 9; i++) o.cau(-15 + i * 3.7, Math.sin(i * 2.1) * 6, 2.2, 2.4, 2, 1.5, 0x6f8a3c, 6); quocKy(o, 8, -3, 1.5, 13); baoCat(o, -6, 2, 3, 1.4); return o; } },
  "cong-thanh": { r: 36, nen: MAT_DAT, ve: cuaThanh },
  "trai-quan": { r: 32, nen: "#9a8458", ve: traiQuan },
  "ghenh-da": { r: 0, ve: ghenhDa },
  "cua-thanh": { r: 36, nen: MAT_DAT, ve: cuaThanh },
};
