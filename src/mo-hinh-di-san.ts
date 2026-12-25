// 29 mô hình công trình, hiện vật và cảnh trong truyện, dựng từ khối cơ bản.
//
// Hình giản lược: giữ dáng, số tầng, số cửa và các chi tiết để nhận ra; không
// theo tỉ lệ khảo sát. Lời giới thiệu và nguồn của từng mô hình nằm ở
// public/data/_index/mo-hinh.json (sinh bởi scripts/build_mo_hinh.mjs).
import * as THREE from "three";
import type { MoHinh } from "./khung-3d";
import {
  cau, cay, chuSo, dat, dun, gom, hop, luoi, maiDao, maiDoc, nuoc, ong, quocKy, sao, ten, thanh, tru, vong, xoay, xoayTron,
  type Diem,
} from "./khoi-3d";

const GACH = 0xa9512f;
const GACH_NHAT = 0xc27a4e;
const GACH_TOI = 0x7d3a22;
const DA = 0x9a9a92;
const DA_SANG = 0xc4c0b2;
const DA_TOI = 0x6b6c68;
const VOI = 0xf0e6cf;
const NGOI = 0xa8432f;
const NGOI_CU = 0x7a5146;
const HOANG_LUU_LY = 0xdba21f;
const THANH_LUU_LY = 0x3d8a5f;
const SON = 0x9c2b20;
const GO = 0x7a4a28;
const GO_SANG = 0xa9743f;
const TRE = 0xc9a75a;
const RANH = 0xb8924e;
const DONG = 0xa07a35;
const DONG_TOI = 0x6d5324;
const VANG = 0xe6b422;
const THEP = 0x8d959c;
const THEP_TOI = 0x4c5359;
const O_LIU = 0x56663f;
const CO = 0x6ea04e;
const CO_TOI = 0x4f8240;
const DAT = 0x9a6b41;
const DEN = 0x23211f;
const LA = 0x3f8a4a;
const CAT = 0xe6cf9a;

const lap = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const HAI = [-1, 1] as const;
const nghi = (o: THREE.Object3D): { py: number; rx: number; rz: number; sy: number } => o.userData.rest;
/** Chạy `f` cho mọi bộ phận mang tên `t`. */
function voi(g: THREE.Object3D, t: string, f: (o: THREE.Object3D, i: number) => void): void {
  let i = 0;
  g.traverse((o) => {
    if (o.name === t) f(o, i++);
  });
}
const phatCo = (g: THREE.Object3D, t: number): void =>
  voi(g, "co", (o) => {
    o.rotation.y = Math.sin(t * 1.8) * 0.13;
  });
const nhapNho = (g: THREE.Object3D, t: number): void =>
  voi(g, "thuyen", (o) => {
    o.position.y = nghi(o).py + Math.sin(t * 1.3) * 0.05;
    o.rotation.z = nghi(o).rz + Math.sin(t * 1.1) * 0.03;
    o.rotation.x = nghi(o).rx + Math.sin(t * 0.9) * 0.02;
  });

// ── Công trình ───────────────────────────────────────────────────────────

function chuaMotCot(): THREE.Group {
  const g = gom(hop(6, 0.3, 6, DA_SANG, 0, -0.15, 0), hop(4.6, 0.1, 4.6, 0x4f8a86, 0, 0.02, 0));
  for (const s of HAI) {
    for (const ngang of [true, false]) {
      // Lan can phía trước để trống lối lên cầu thang.
      const doan: [number, number][] = ngang && s > 0 ? [[-1.55, 1.7], [1.55, 1.7]] : [[0, 4.8]];
      for (const [c, dai] of doan) {
        g.add(ngang ? hop(dai, 0.42, 0.14, GACH, c, 0.21, s * 2.4) : hop(0.14, 0.42, dai, GACH, s * 2.4, 0.21, c));
        g.add(ngang ? hop(dai, 0.07, 0.22, GACH_NHAT, c, 0.45, s * 2.4) : hop(0.22, 0.07, dai, GACH_NHAT, s * 2.4, 0.45, c));
      }
    }
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const r = 1.1 + (i % 4) * 0.27;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 0.1;
    if (Math.abs(x) < 0.6 && z > 0) continue;
    g.add(tru(0.24, 0.24, 0.03, i % 2 ? LA : 0x5aa05a, x, 0.1, z, 9));
    if (i % 3 === 0) g.add(tru(0.015, 0.015, 0.35, LA, x, 0.25, z, 5), cau(0.11, 0xf09ab8, x, 0.47, z, [1, 1.2, 1], 1));
  }
  g.add(tru(0.36, 0.4, 2, DA, 0, 1, 0, 16));
  // Tám thanh chống cong đỡ sàn, tạo dáng đài sen.
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const xa = i % 2 ? 1.3 : 1;
    g.add(ong([[c * 0.36, 1.05, s * 0.36], [c * 0.75, 1.3, s * 0.75], [c * xa, 1.95, s * xa]], 0.07, GO, 8, 5));
  }
  g.add(hop(2.5, 0.16, 2.5, GO, 0, 2.03, 0), hop(1.7, 1.15, 1.7, SON, 0, 2.68, 0));
  for (const x of HAI) for (const z of HAI) g.add(tru(0.07, 0.07, 1.2, GO, x * 1.05, 2.7, z * 1.05, 8), tru(0.09, 0.09, 1.2, 0x7d2018, x * 0.85, 2.7, z * 0.85, 8));
  for (const x of HAI) g.add(hop(0.05, 0.06, 2.2, GO, x * 1.18, 2.4, 0), hop(0.05, 0.06, 2.2, GO, x * 1.18, 2.22, 0));
  g.add(hop(2.3, 0.06, 0.05, GO, 0, 2.4, -1.18), hop(0.7, 0.95, 0.04, 0x5a1a12, 0, 2.62, 0.87), hop(0.9, 0.22, 0.05, VANG, 0, 3.17, 0.88));
  g.add(maiDao(3.3, 3.3, 1.15, NGOI, 3.2, 1.3, 0.45));
  // Lưỡng long chầu nguyệt trên bờ nóc.
  g.add(dat(xoay(tru(0.14, 0.14, 0.05, VANG, 0, 0, 0, 16), Math.PI / 2, 0, 0), 0, 4.62, 0));
  for (const s of HAI) g.add(ong([[s * 0.75, 4.42, 0], [s * 0.55, 4.6, 0], [s * 0.42, 4.5, 0], [s * 0.26, 4.66, 0]], 0.045, HOANG_LUU_LY, 10, 5));
  for (let i = 0; i < 10; i++) g.add(hop(1.05, 0.2 * (i + 1), 0.24, i % 2 ? DA_SANG : 0xb4b0a2, 0, 0.1 * (i + 1), 3.5 - i * 0.24));
  for (const s of HAI) g.add(thanh([s * 0.6, 0.35, 3.6], [s * 0.6, 2.35, 1.3], 0.08, GACH, 6));
  return g;
}

function khueVanCac(): THREE.Group {
  const g = gom(hop(5, 0.2, 5, DA_SANG, 0, 0.1, 0), hop(4.2, 0.2, 4.2, GACH_NHAT, 0, 0.3, 0), hop(3.6, 0.16, 3.6, DA_SANG, 0, 0.48, 0));
  for (const x of HAI)
    for (const z of HAI) g.add(hop(0.62, 1.9, 0.62, VOI, x * 1.15, 1.5, z * 1.15), hop(0.72, 0.12, 0.72, DA_SANG, x * 1.15, 0.62, z * 1.15), hop(0.72, 0.1, 0.72, DA_SANG, x * 1.15, 2.42, z * 1.15));
  g.add(hop(3.2, 0.16, 3.2, GO, 0, 2.55, 0), hop(2, 1.35, 2, SON, 0, 3.3, 0));
  for (const x of HAI) for (const z of HAI) g.add(tru(0.09, 0.09, 1.5, 0x7d2018, x * 1.28, 3.35, z * 1.28, 8));
  // Bốn mặt gác có cửa sổ tròn với các nan toả ra: hình tượng sao Khuê.
  for (let k = 0; k < 4; k++) {
    const m = gom(xoay(tru(0.47, 0.47, 0.04, VOI, 0, 0, 0, 28), Math.PI / 2, 0, 0), vong(0.47, 0.055, HOANG_LUU_LY, 0, 0, 0.03, 28), cau(0.1, HOANG_LUU_LY, 0, 0, 0.04, [1, 1, 0.6], 1));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      m.add(thanh([Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.04], [Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.04], 0.018, SON, 4));
    }
    m.position.z = 1.02;
    const canh = gom(m, hop(2.56, 0.05, 0.05, 0x7d2018, 0, -0.45, 1.28), hop(2.56, 0.05, 0.05, 0x7d2018, 0, -0.6, 1.28), ...lap(9, (i) => hop(0.035, 0.24, 0.035, 0x7d2018, -1.12 + i * 0.28, -0.56, 1.28)));
    canh.position.y = 3.3;
    canh.rotation.y = (k * Math.PI) / 2;
    g.add(canh);
  }
  g.add(maiDao(3.5, 3.5, 0.75, NGOI, 4.02, 1.7, 0.32), hop(1.7, 0.4, 1.7, SON, 0, 4.85, 0), maiDao(2.6, 2.6, 0.95, NGOI, 5, 1.1, 0.34));
  for (let i = 0; i < 3; i++) for (const s of HAI) g.add(hop(1.3, 0.14 * (3 - i), 0.22, DA, 0, 0.07 * (3 - i), s * (2.6 + i * 0.22)));
  return g;
}

function cotCoHaNoi(): THREE.Group {
  const g = gom(hop(5.6, 0.12, 5.6, CO, 0, -0.06, 0));
  const tang: [number, number, number][] = [[4.25, 0.42, 0], [2.7, 0.46, 0.42], [1.5, 0.6, 0.88]];
  for (const [r, h, y] of tang) {
    g.add(hop(r, h, r, GACH, 0, y + h / 2, 0), hop(r + 0.1, 0.06, r + 0.1, GACH_NHAT, 0, y + h, 0));
    for (const s of HAI) g.add(hop(r + 0.06, 0.14, 0.06, GACH_TOI, 0, y + h + 0.08, s * (r / 2)), hop(0.06, 0.14, r + 0.06, GACH_TOI, s * (r / 2), y + h + 0.08, 0));
  }
  for (let k = 0; k < 4; k++) {
    const m = gom(hop(0.5, 0.42, 0.06, GACH_TOI, 0, 1.12, 0.76), hop(0.32, 0.32, 0.08, DEN, 0, 1.06, 0.77));
    m.rotation.y = (k * Math.PI) / 2;
    g.add(m);
  }
  for (const s of HAI) for (let i = 0; i < 5; i++) g.add(hop(0.6, 0.084 * (5 - i), 0.12, GACH_NHAT, s * 1.1, 0.042 * (5 - i), 2.2 + i * 0.12));
  g.add(tru(0.36, 0.5, 1.95, GACH, 0, 2.45, 0, 8), tru(0.46, 0.4, 0.14, GACH_NHAT, 0, 3.48, 0, 8));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (let j = 0; j < 4; j++) {
      if ((i + j) % 2) continue;
      const m = gom(hop(0.1, 0.1, 0.05, DEN, 0, 0, 0.42 - j * 0.03));
      m.rotation.y = a + Math.PI / 8;
      m.position.y = 1.85 + j * 0.42;
      g.add(m);
    }
    g.add(hop(0.07, 0.36, 0.07, GACH, Math.cos(a) * 0.3, 3.72, Math.sin(a) * 0.3));
  }
  g.add(tru(0.36, 0.4, 0.1, GACH_NHAT, 0, 3.94, 0, 8), luoi(new THREE.ConeGeometry(0.38, 0.22, 8), GACH_TOI));
  g.children[g.children.length - 1].position.y = 4.1;
  g.add(tru(0.03, 0.04, 1.5, THEP, 0, 4.85, 0, 8), dat(quocKy(0.72), 0.03, 5.55, 0));
  return g;
}

function ngoMon(): THREE.Group {
  const g = gom(hop(9, 0.14, 5.4, 0xb9a98c, 0, -0.07, 0.4));
  // Nền đài hình chữ U: thân giữa và hai cánh vươn ra phía trước.
  g.add(hop(7.6, 1.5, 1.9, 0x9d8f7a, 0, 0.75, -0.7));
  for (const s of HAI) g.add(hop(1.5, 1.5, 2.7, 0x9d8f7a, s * 3.05, 0.75, 1.2));
  g.add(hop(7.7, 0.1, 2, DA_SANG, 0, 1.52, -0.7));
  for (const s of HAI) g.add(hop(1.6, 0.1, 2.8, DA_SANG, s * 3.05, 1.52, 1.2));
  const cua = (w: number, h: number, vom: boolean): THREE.Group => {
    const m = gom(hop(w + 0.14, h + 0.1, 0.05, DA_SANG, 0, h / 2 + 0.05, 0), hop(w, h, 0.09, DEN, 0, h / 2, 0));
    if (vom) m.add(xoay(tru(w / 2 + 0.07, w / 2 + 0.07, 0.05, DA_SANG, 0, h, 0, 20), Math.PI / 2, 0, 0), xoay(tru(w / 2, w / 2, 0.09, DEN, 0, h, 0, 20), Math.PI / 2, 0, 0));
    return m;
  };
  // Ba cửa giữa hình chữ nhật, hai cửa vòm ở lòng hai cánh.
  g.add(dat(cua(0.62, 1.05, false), 0, 0, 0.27));
  for (const s of HAI) {
    g.add(dat(cua(0.5, 0.95, false), s * 1.05, 0, 0.27));
    const b = dat(cua(0.5, 0.7, true), s * 2.28, 0, 1.2);
    b.rotation.y = -s * (Math.PI / 2);
    g.add(b);
  }
  for (let i = 0; i < 17; i++) g.add(hop(0.06, 0.2, 0.06, THANH_LUU_LY, -2.2 + i * 0.275, 1.66, 0.22));
  g.add(hop(4.5, 0.05, 0.08, DA_SANG, 0, 1.78, 0.22));
  const lau = (w: number, d: number, mau: number, x: number, z: number, cao: number): THREE.Group => {
    const m = gom(hop(w * 0.72, cao, d * 0.6, SON, 0, cao / 2, 0));
    const n = Math.max(2, Math.round(w / 0.42));
    for (let i = 0; i <= n; i++) for (const s of HAI) m.add(tru(0.05, 0.05, cao, 0xb23a28, -w / 2 + 0.08 + (i * (w - 0.16)) / n, cao / 2, s * (d / 2 - 0.08), 7));
    m.add(maiDao(w + 0.4, d + 0.4, 0.36, mau, cao, w * 0.78, 0.13));
    m.add(hop(w * 0.62, 0.34, d * 0.46, SON, 0, cao + 0.44, 0), maiDao(w * 0.8, d * 0.86, 0.42, mau, cao + 0.58, w * 0.46, 0.15));
    return dat(m, x, 1.57, z);
  };
  g.add(lau(2.3, 1.5, HOANG_LUU_LY, 0, -0.7, 0.85));
  for (const s of HAI) {
    g.add(lau(1.3, 1.2, THANH_LUU_LY, s * 1.95, -0.7, 0.62), lau(1.15, 1.15, THANH_LUU_LY, s * 3.1, -0.5, 0.62), lau(1.1, 1.1, THANH_LUU_LY, s * 3.05, 1.95, 0.62));
    g.add(hop(0.9, 0.5, 1.4, SON, s * 3.05, 1.82, 0.75), maiDoc(1.5, 1.2, 0.3, THANH_LUU_LY, s * 3.05, 2.07, 0.75).rotateY(Math.PI / 2));
  }
  return g;
}

function chuaCau(): THREE.Group {
  const g = gom(hop(8, 0.12, 4.4, 0x5f8f86, 0, -0.06, 0));
  for (const s of HAI) g.add(hop(1.3, 0.9, 4.4, 0xb39a72, s * 3.85, 0.45, 0));
  const yCau = (x: number): number => 1 + 0.42 * (1 - (x / 3.6) ** 2);
  for (const x of [-1.8, -0.6, 0.6, 1.8]) g.add(hop(0.42, yCau(x) - 0.1, 1.7, DA, x, (yCau(x) - 0.1) / 2, 0), hop(0.58, 0.1, 1.85, DA_SANG, x, yCau(x) - 0.12, 0));
  const N = 14;
  for (let i = 0; i < N; i++) {
    const x = -3.4 + (i * 6.8) / (N - 1);
    const y = yCau(x);
    g.add(hop(0.53, 0.12, 1.8, GO, x, y, 0));
    for (const s of HAI) {
      g.add(hop(0.53, 0.4, 0.05, i % 2 ? SON : 0x872418, x, y + 0.26, s * 0.86));
      if (i % 2 === 0) g.add(tru(0.055, 0.055, 1.35, GO, x, y + 0.7, s * 0.86, 7));
    }
  }
  // Mái ngói âm dương lượn theo sống cầu.
  for (let i = 0; i < 12; i++) {
    const a = -3.3 + (i * 6.6) / 12;
    const b = a + 0.56;
    for (const s of HAI) {
      const d = dun([[0, 0], [1.25, -0.5], [1.25, -0.41], [0, 0.09]], 0.56, i % 2 ? NGOI_CU : 0x6a463c);
      d.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      d.position.set((a + b) / 2, yCau((a + b) / 2) + 1.85, 0);
      g.add(d);
    }
    g.add(hop(0.56, 0.12, 0.14, 0xd8cdb6, (a + b) / 2, yCau((a + b) / 2) + 1.92, 0));
  }
  g.add(hop(1.9, 1.45, 1.3, SON, 0, 2.1, -1.5), hop(1.95, 1.3, 1.2, DA, 0, 0.7, -1.5), hop(0.6, 0.85, 0.05, 0x5a1a12, 0, 1.9, -0.84));
  g.add(dat(maiDao(2.5, 1.9, 0.75, NGOI_CU, 0, 1.6, 0.25), 0, 2.85, -1.5));
  for (const s of HAI) g.add(hop(0.16, 1.7, 2.1, VOI, s * 3.45, 1.85, 0), hop(0.2, 1.15, 0.95, DEN, s * 3.46, 1.55, 0), dat(maiDao(1.1, 2.5, 0.55, NGOI_CU, 0, 0.3, 0.22), s * 3.45, 2.7, 0));
  return g;
}

function thapCham(): THREE.Group {
  const g = gom(hop(5.4, 0.2, 5.4, DAT, 0, -0.1, 0), hop(4, 0.3, 4, GACH_TOI, 0, 0.15, 0), hop(3.5, 0.24, 3.5, GACH, 0, 0.42, 0));
  const vom = (w: number, h: number, mau: number, day: number): THREE.Mesh =>
    dun([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.55], [w * 0.36, h * 0.76], [0, h], [-w * 0.36, h * 0.76], [-w / 2, h * 0.55]], day, mau);
  const tang = (r: number, h: number, y: number, gocThap: boolean): void => {
    g.add(hop(r, h, r, GACH, 0, y + h / 2, 0), hop(r + 0.26, 0.1, r + 0.26, GACH_NHAT, 0, y + h - 0.04, 0), hop(r + 0.14, 0.1, r + 0.14, GACH_TOI, 0, y + h - 0.14, 0), hop(r + 0.12, 0.1, r + 0.12, GACH_TOI, 0, y + 0.05, 0));
    for (let k = 0; k < 4; k++) {
      const m = gom(...[-0.42, -0.24, 0.24, 0.42].map((c) => hop(r * 0.09, h * 0.84, 0.07, GACH_NHAT, r * c, y + h * 0.47, r / 2 + 0.03)));
      const cua = gom(vom(r * 0.34, h * 0.86, GACH_NHAT, 0.24), dat(vom(r * 0.2, h * 0.62, GACH_TOI, 0.1), 0, 0, 0.1));
      cua.position.set(0, y + 0.05, r / 2 + 0.08);
      m.add(cua);
      m.rotation.y = (k * Math.PI) / 2;
      g.add(m);
    }
    if (gocThap)
      for (const x of HAI) for (const z of HAI) g.add(hop(r * 0.15, h * 0.3, r * 0.15, GACH, (x * r) / 2.15, y + h + h * 0.13, (z * r) / 2.15), dat(luoi(new THREE.ConeGeometry(r * 0.1, h * 0.36, 4), GACH_NHAT), (x * r) / 2.15, y + h + h * 0.45, (z * r) / 2.15));
  };
  tang(2.5, 2.3, 0.54, true);
  tang(1.8, 1.05, 2.86, true);
  tang(1.28, 0.8, 3.94, true);
  tang(0.86, 0.55, 4.78, true);
  g.add(tru(0.18, 0.36, 0.3, DA_TOI, 0, 5.5, 0, 8), xoayTron([[0.2, 5.6], [0.22, 5.8], [0.14, 6.05], [0, 6.2]], DA, 12));
  g.add(hop(1.15, 1.6, 0.85, GACH, 0, 1.34, 1.6), dat(vom(1.35, 2.2, GACH_NHAT, 0.16), 0, 0.54, 2.05), dat(vom(0.66, 1.35, DEN, 0.05), 0, 0.54, 2.14));
  for (let i = 0; i < 3; i++) g.add(hop(1.1, 0.18 * (3 - i), 0.2, DA_SANG, 0, 0.09 * (3 - i), 2.22 + i * 0.2));
  return g;
}

function thapPhoMinh(): THREE.Group {
  const g = gom(hop(4.4, 0.16, 4.4, 0xb98a66, 0, -0.08, 0), hop(3.3, 0.22, 3.3, DA, 0, 0.11, 0));
  for (const s of HAI) g.add(hop(3.3, 0.3, 0.12, GACH, 0, 0.36, s * 1.6), hop(0.12, 0.3, 3.3, GACH, s * 1.6, 0.36, 0));
  // Bệ đá hình đài sen, trên là 14 tầng mái thu nhỏ dần.
  for (let k = 0; k < 4; k++) {
    const m = gom(...lap(7, (i) => cau(0.13, DA_SANG, -0.66 + i * 0.22, 0.62, 0.86, [0.8, 1.1, 0.45], 1)));
    m.rotation.y = (k * Math.PI) / 2;
    g.add(m);
  }
  g.add(hop(1.7, 0.34, 1.7, DA, 0, 0.4, 0), hop(1.78, 0.1, 1.78, DA_SANG, 0, 0.8, 0), hop(1.35, 0.95, 1.35, GACH_NHAT, 0, 1.3, 0));
  for (let k = 0; k < 4; k++) {
    const m = gom(hop(0.5, 0.72, 0.05, DA_SANG, 0, 1.2, 0.68), hop(0.34, 0.6, 0.07, DEN, 0, 1.14, 0.68));
    m.rotation.y = (k * Math.PI) / 2;
    g.add(m);
  }
  let y = 1.78;
  for (let i = 0; i < 14; i++) {
    const r = 1.3 - i * 0.052;
    const h = 0.29 - i * 0.004;
    g.add(hop(r + 0.2, 0.05, r + 0.2, GACH_TOI, 0, y, 0), hop(r + 0.09, 0.05, r + 0.09, GACH, 0, y + 0.05, 0));
    if (i < 13) {
      g.add(hop(r - 0.08, h - 0.08, r - 0.08, GACH_NHAT, 0, y + 0.08 + (h - 0.08) / 2, 0));
      for (let k = 0; k < 4; k++) {
        const m = gom(hop(0.13, 0.12, 0.03, DEN, 0, y + 0.17, (r - 0.08) / 2 + 0.005));
        m.rotation.y = (k * Math.PI) / 2;
        g.add(m);
      }
    }
    y += h;
  }
  g.add(dat(xoayTron([[0.36, 0], [0.3, 0.14], [0.12, 0.22], [0.2, 0.36], [0.2, 0.48], [0.05, 0.72], [0, 0.95]], GACH_TOI, 12), 0, y - 0.24, 0));
  return g;
}

function nhaRong(): THREE.Group {
  const g = gom(tru(4, 4.1, 0.16, 0xb07a4a, 0, -0.08, 0, 32));
  for (let i = 0; i < 5; i++) for (const z of HAI) g.add(tru(0.09, 0.1, 1, GO, -1.5 + i * 0.75, 0.5, z * 0.75 - 0.8, 7));
  g.add(hop(3.6, 0.12, 1.9, GO_SANG, 0, 1.02, -0.8), hop(3.2, 0.85, 1.55, RANH, 0, 1.5, -0.8));
  for (let i = 0; i < 9; i++) g.add(hop(0.05, 0.85, 1.6, GO, -1.55 + i * 0.3875, 1.5, -0.8));
  g.add(hop(0.6, 0.72, 0.06, DEN, 0, 1.42, 0.0));
  // Mái cao, hai mặt hơi phồng như lưỡi rìu dựng ngược.
  const M = 10;
  const vi: number[] = [];
  const cs: number[] = [];
  for (const s of HAI)
    for (let j = 0; j <= M; j++) {
      const t = j / M;
      const nua = 2.05 - 0.42 * t + 0.16 * Math.sin(Math.PI * t);
      const z = s * (1.25 * (1 - t) ** 0.72 + 0.03);
      vi.push(-nua, 1.85 + t * 3.5 + 0.12 * (1 - t) ** 4, z - 0.8, nua, 1.85 + t * 3.5 + 0.12 * (1 - t) ** 4, z - 0.8);
    }
  for (const d of [0, (M + 1) * 2]) for (let j = 0; j < M; j++) cs.push(d + j * 2, d + j * 2 + 1, d + j * 2 + 3, d + j * 2, d + j * 2 + 3, d + j * 2 + 2);
  for (let j = 0; j < M; j++) for (const e of [0, 1]) {
    const a = j * 2 + e;
    const b = a + (M + 1) * 2;
    cs.push(a, b, b + 2, a, b + 2, a + 2);
  }
  const mai = new THREE.BufferGeometry();
  mai.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
  mai.setIndex(cs);
  g.add(luoi(mai, 0xb39455, true));
  for (let i = 0; i < 12; i++) g.add(thanh([-1.62 + i * 0.295, 5.3, -0.8], [-1.55 + i * 0.28, 5.66, -0.8 + (i % 2 ? 0.1 : -0.1)], 0.025, GO, 4));
  g.add(hop(3.35, 0.07, 0.1, GO, 0, 5.38, -0.8));
  g.add(thanh([0, 0, 1.35], [0, 1.08, 0.2], 0.1, GO, 7));
  for (let i = 0; i < 5; i++) g.add(hop(0.24, 0.05, 0.12, GO_SANG, 0, 0.18 + i * 0.2, 1.24 - i * 0.21));
  // Dàn chiêng treo trước sân và cây nêu.
  g.add(thanh([-3, 0, 1.6], [-3, 1.5, 1.6], 0.05, GO), thanh([-0.9, 0, 2.3], [-0.9, 1.5, 2.3], 0.05, GO), thanh([-3.1, 1.45, 1.57], [-0.8, 1.45, 2.33], 0.05, GO));
  for (let i = 0; i < 5; i++) {
    const r = 0.27 - i * 0.032;
    const k = 0.12 + i * 0.19;
    const c = gom(tru(0.012, 0.012, 0.22, DEN, 0, -0.1, 0, 4), xoay(tru(r, r, 0.08, DONG, 0, 0, 0, 20), Math.PI / 2, 0, 0), cau(r * 0.3, DONG_TOI, 0, -0.2 - r, 0.05, [1, 1, 0.6], 1));
    c.children[1].position.y = -0.2 - r;
    c.position.set(-3 + 2.1 * k, 1.45, 1.6 + 0.7 * k);
    c.rotation.y = -0.32;
    g.add(ten(c, "chieng"));
  }
  g.add(tru(0.045, 0.07, 4, TRE, 2.2, 2, 1.5, 7), ong([[2.2, 3.9, 1.5], [2.3, 4.4, 1.55], [2.65, 4.5, 1.7], [2.8, 4.15, 1.8]], 0.03, TRE, 10, 5));
  for (let i = 0; i < 4; i++) g.add(tru(0.13, 0.13, 0.07, [SON, VOI, DEN, HOANG_LUU_LY][i], 2.2, 1.1 + i * 0.65, 1.5, 10), hop(0.5 - i * 0.06, 0.05, 0.05, SON, 2.2, 1.35 + i * 0.65, 1.5));
  return g;
}

function choBenThanh(): THREE.Group {
  const TUONG = 0xe9d3a0;
  const g = gom(hop(9, 0.12, 6.4, 0xb8b4aa, 0, -0.06, -0.6), hop(7.4, 1, 4, TUONG, 0, 0.5, -1.3));
  for (const z of [-2.6, -1.3, 0]) g.add(maiDoc(7.7, 1.4, 0.55, NGOI, 0, 1, z));
  g.add(hop(7.2, 0.35, 1, VOI, 0, 1.45, -1.3), maiDoc(7.5, 1.4, 0.45, NGOI, 0, 1.62, -1.3));
  for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) g.add(hop(0.55, 0.62, 0.06, 0x6d4a34, -3.2 + i * 0.914, 0.36, 0.71), hop(0.62, 0.07, 0.35, NGOI, -3.2 + i * 0.914, 0.76, 0.86));
  // Tháp đồng hồ ở cổng Nam.
  g.add(hop(2.5, 1.35, 0.9, TUONG, 0, 0.68, 0.95), hop(2.65, 0.1, 1.05, VOI, 0, 1.38, 0.95));
  for (const x of [-0.78, 0, 0.78]) g.add(hop(0.5, 0.75, 0.06, DEN, x, 0.38, 1.41), xoay(tru(0.25, 0.25, 0.06, DEN, x, 0.75, 1.41, 18), Math.PI / 2, 0, 0));
  g.add(hop(1.3, 1.6, 0.85, TUONG, 0, 2.2, 0.95), hop(1.42, 0.09, 0.97, VOI, 0, 1.75, 0.95), hop(1.5, 0.12, 1.05, VOI, 0, 3, 0.95));
  for (const x of HAI) g.add(hop(0.12, 1.6, 0.92, VOI, x * 0.6, 2.2, 0.95), hop(0.3, 0.55, 0.3, TUONG, x * 1.08, 1.65, 0.95), dat(luoi(new THREE.ConeGeometry(0.22, 0.25, 4), NGOI), x * 1.08, 2.05, 0.95));
  const dongHo = (): THREE.Group => {
    const m = gom(xoay(tru(0.4, 0.4, 0.05, 0xffffff, 0, 0, 0, 28), Math.PI / 2, 0, 0), vong(0.4, 0.045, 0x5b4632, 0, 0, 0.03, 28), thanh([0, 0, 0.05], [0, 0.29, 0.05], 0.018, DEN, 4), thanh([0, 0, 0.05], [0.18, 0.1, 0.05], 0.024, DEN, 4));
    for (let i = 0; i < 12; i++) m.add(hop(0.03, 0.03, 0.03, DEN, Math.cos((i * Math.PI) / 6) * 0.33, Math.sin((i * Math.PI) / 6) * 0.33, 0.03));
    return m;
  };
  g.add(dat(dongHo(), 0, 2.4, 1.4));
  for (const s of HAI) g.add(dat(xoay(dongHo(), 0, (s * Math.PI) / 2, 0), s * 0.68, 2.4, 0.95));
  g.add(dat(maiDao(1.65, 1.2, 0.6, NGOI, 0, 0.5, 0.06), 0, 3.05, 0.95), tru(0.02, 0.03, 0.5, THEP, 0, 3.95, 0.95, 5));
  for (const x of [-3.9, 3.9]) g.add(cay(1.3, x, 1.7));
  return g;
}

function cauLongBien(): THREE.Group {
  const T = 0x8a5340;
  const g = gom(hop(13, 0.12, 4, 0xa8705a, 0, -0.06, 0));
  for (let i = 0; i < 16; i++) g.add(hop(0.9, 0.012, 0.05, 0xc48f78, -5.8 + ((i * 2.9) % 11.6), 0.01, -1.7 + ((i * 1.3) % 3.4)));
  const san = 1.25;
  for (const x of [-4.4, 0, 4.4]) g.add(hop(0.5, 1.1, 1.5, DA, x, 0.5, 0), hop(0.66, 0.14, 1.7, DA_SANG, x, 1.08, 0), hop(0.7, 0.24, 1.8, DA_TOI, x, 0.06, 0));
  g.add(hop(12.6, 0.08, 1.7, T, 0, san, 0), hop(12.6, 0.03, 0.42, DEN, 0, san + 0.05, 0));
  for (const z of [-0.13, 0.13]) g.add(hop(12.6, 0.04, 0.03, THEP, 0, san + 0.09, z));
  // Dàn thép: đỉnh cao ở trên trụ, thấp ở giữa nhịp.
  const cao = (x: number): number => {
    const k = Math.min(...[-4.4, 0, 4.4].map((p) => Math.abs(x - p))) / 2.2;
    return san + 0.55 + 1.35 * (1 - Math.min(1, k)) ** 1.25;
  };
  const N = 28;
  for (const z of [-0.62, 0.62])
    for (let i = 0; i < N; i++) {
      const a = -6.16 + (i * 12.32) / N;
      const b = a + 12.32 / N;
      g.add(thanh([a, cao(a), z], [b, cao(b), z], 0.05, T, 4), thanh([a, san, z], [a, cao(a), z], 0.028, T, 4));
      g.add(i % 2 ? thanh([a, san, z], [b, cao(b), z], 0.022, T, 4) : thanh([a, cao(a), z], [b, san, z], 0.022, T, 4));
      if (z > 0 && i % 2 === 0) g.add(thanh([a, cao(a), -0.62], [a, cao(a), 0.62], 0.025, T, 4));
    }
  const tau = gom(...lap(4, (i) => gom(hop(0.95, 0.36, 0.34, i ? 0x2f5d8a : SON, -i * 1.02, 0.28, 0), hop(0.8, 0.12, 0.36, i ? 0xdfe8ee : 0x9fc4d8, -i * 1.02, 0.34, 0), hop(0.95, 0.05, 0.3, THEP_TOI, -i * 1.02, 0.49, 0))));
  g.add(ten(dat(tau, 1.5, san + 0.05, 0), "tau"));
  for (const s of HAI) for (let i = 0; i < 3; i++) g.add(dat(gom(vong(0.09, 0.012, DEN, 0, 0.1, 0, 12), vong(0.09, 0.012, DEN, 0.24, 0.1, 0, 12), thanh([0, 0.1, 0], [0.12, 0.25, 0], 0.012, SON, 4), thanh([0.12, 0.25, 0], [0.24, 0.1, 0], 0.012, SON, 4)), -4 + i * 3.4 + s, san + 0.04, s * 0.76));
  return g;
}

function coLoa(): THREE.Group {
  const g = gom(tru(5, 5.1, 0.3, CO, 0, -0.15, 0, 48));
  /** Luỹ đất mặt cắt hình thang chạy theo đường khép kín. */
  const luy = (ds: [number, number][], rong: number, cao: number, mau: number, kin: boolean): void => {
    const c = new THREE.CatmullRomCurve3(ds.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, "catmullrom", kin ? 0.08 : 0.5);
    const N = 90;
    const vi: number[] = [];
    const cs: number[] = [];
    for (let i = 0; i < N; i++) {
      const p = c.getPointAt(i / N);
      const t = c.getTangentAt(i / N);
      const [nx, nz] = [-t.z, t.x];
      for (const [k, y] of [[-1, 0], [-0.4, cao], [0.4, cao], [1, 0]]) vi.push(p.x + nx * k * rong, y, p.z + nz * k * rong);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) {
      const a = i * 4 + j;
      const b = ((i + 1) % N) * 4 + j;
      cs.push(a, a + 1, b + 1, a, b + 1, b);
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
    bg.setIndex(cs);
    g.add(luoi(bg, mau, true));
  };
  const no = (ds: [number, number][], k: number): [number, number][] => ds.map(([x, z]) => [x * k, z * k]);
  const NGOAI: [number, number][] = [[-3.9, 0.4], [-3.2, -2], [-1.4, -3.3], [1, -3.7], [3, -2.5], [3.9, -0.4], [3.3, 1.9], [1.6, 3.4], [-0.9, 3.6], [-2.9, 2.6]];
  const GIUA: [number, number][] = [[-2.5, 0.1], [-2, -1.5], [-0.4, -2.3], [1.5, -1.9], [2.5, -0.4], [2.1, 1.3], [0.9, 2.2], [-0.9, 2.1], [-2, 1.4]];
  const TRONG: [number, number][] = [[-1.15, -0.8], [0, -0.82], [1.15, -0.8], [1.18, 0], [1.15, 0.8], [0, 0.82], [-1.15, 0.8], [-1.18, 0]];
  luy(no(NGOAI, 1.12), 0.24, 0.03, 0x4f9ab8, false);
  luy(no(GIUA, 1.17), 0.22, 0.03, 0x4f9ab8, false);
  luy(no(TRONG, 1.3), 0.15, 0.03, 0x4f9ab8, true);
  luy(NGOAI, 0.32, 0.55, 0x8d7a48, false);
  luy(GIUA, 0.3, 0.68, 0x9a7f48, false);
  luy(TRONG, 0.24, 0.6, 0xa88850, true);
  const cong = (x: number, z: number, cao: number): THREE.Group => dat(gom(hop(0.5, 0.34, 0.4, GO, 0, 0.17, 0), hop(0.2, 0.26, 0.44, DEN, 0, 0.13, 0), maiDao(0.72, 0.6, 0.26, NGOI_CU, 0.34, 0.4, 0.08)), x, cao, z);
  g.add(cong(-0.9, 3.6, 0.5), cong(0.9, 2.2, 0.62), cong(0, 0.82, 0.55), cong(1, -3.7, 0.5), cong(-0.4, -2.3, 0.62));
  g.add(hop(1.3, 0.1, 0.75, DA_SANG, 0, 0.05, -0.1), hop(1, 0.32, 0.5, SON, 0, 0.26, -0.1), dat(maiDao(1.35, 0.8, 0.36, NGOI, 0, 0.8, 0.12), 0, 0.42, -0.1));
  for (let i = 0; i < 12; i++) {
    const a = 0.4 + i * 0.53;
    const r = i % 2 ? 3 : 1.75;
    g.add(cay(0.5, Math.cos(a) * r, Math.sin(a) * r, 0, i % 3 ? LA : CO_TOI));
  }
  for (const [x, z] of [[-1.6, 0.4], [1.7, -0.6], [-0.4, -1.6], [2.9, 0.6], [-2.8, -1]]) g.add(hop(0.3, 0.16, 0.22, GO_SANG, x, 0.08, z), maiDoc(0.4, 0.34, 0.16, RANH, x, 0.16, z));
  return g;
}

function cotCoLungCu(): THREE.Group {
  const g = gom();
  // Núi Rồng: các khối đá chồng, thuôn dần lên đỉnh.
  const khoi: [number, number, number, number, number][] = [[0, 0.5, 0, 2.6, CO_TOI], [1.5, 0.2, 0.8, 1.7, CO], [-1.6, 0.3, 0.5, 1.8, CO], [0.4, 0.2, -1.6, 1.8, CO_TOI], [-0.4, 1.5, 0.1, 1.7, 0x78906a], [0.4, 2, 0, 1.2, DA]];
  khoi.forEach(([x, y, z, r, mau], i) => g.add(xoay(cau(r, mau, x, y, z, [1, 0.8, 1], 1), 0, i * 0.8, 0)));
  g.add(hop(7, 0.12, 7, CO, 0, -0.9, 0));
  for (let i = 0; i < 9; i++) g.add(cay(0.7, Math.cos(i * 0.72 + 0.3) * 2.9, Math.sin(i * 0.72 + 0.3) * 2.9, -0.9 + 0.2, i % 2 ? LA : CO_TOI));
  for (let i = 0; i < 14; i++) g.add(hop(0.42, 0.09, 0.16, DA_SANG, 0.5 - i * 0.02, 2.75 - i * 0.2, 1 + i * 0.135));
  g.add(tru(1.05, 1.15, 0.2, DA_SANG, 0, 2.95, 0, 8), tru(0.72, 0.78, 0.8, DA, 0, 3.4, 0, 8));
  for (let i = 0; i < 8; i++) {
    const m = gom(xoay(tru(0.24, 0.24, 0.05, DONG, 0, 0, 0, 20), Math.PI / 2, 0, 0), vong(0.15, 0.015, DONG_TOI, 0, 0, 0.03, 18), cau(0.05, DONG_TOI, 0, 0, 0.03, [1, 1, 0.5], 1));
    m.position.z = 0.71;
    const q = gom(m);
    q.position.y = 3.42;
    q.rotation.y = (i * Math.PI) / 4 + Math.PI / 8;
    g.add(q);
  }
  g.add(tru(0.36, 0.44, 2.4, 0xd8cdb4, 0, 5, 0, 8), tru(0.55, 0.42, 0.16, DA_SANG, 0, 6.26, 0, 8));
  for (let i = 0; i < 8; i++) g.add(hop(0.05, 0.22, 0.05, DA_SANG, Math.cos((i * Math.PI) / 4) * 0.48, 6.44, Math.sin((i * Math.PI) / 4) * 0.48));
  for (let j = 0; j < 4; j++) g.add(dat(gom(hop(0.12, 0.2, 0.06, DEN, 0, 0, 0.4 - j * 0.015)), 0, 4.3 + j * 0.5, 0).rotateY(Math.PI / 8));
  g.add(tru(0.035, 0.05, 2, THEP, 0, 7.3, 0, 8), cau(0.07, VANG, 0, 8.33, 0, [1, 1, 1], 1), dat(quocKy(1.15), 0.04, 8.22, 0));
  return g;
}

function diaDaoCuChi(): THREE.Group {
  const g = gom();
  const W = 8;
  const H = 4.4;
  const chuNhat = (x: number, y: number, w: number, h: number): [number, number][] => [[x, y], [x + w * 0.12, y + h * 0.85], [x + w * 0.3, y + h], [x + w * 0.7, y + h], [x + w * 0.88, y + h * 0.85], [x + w, y]];
  // Các khoang và đường hầm nối thành một lỗ chung sẽ tự cắt nhau, nên mỗi phần
  // là một lỗ riêng; vách ngăn mỏng giữa hai lỗ vẽ như gờ đất.
  const lo: [number, number][][] = [
    chuNhat(-3.5, -1.45, 1.7, 0.85), chuNhat(-0.75, -1.5, 1.9, 0.9), chuNhat(2, -1.4, 1.5, 0.8),
    chuNhat(-2.9, -2.9, 1.7, 0.85), chuNhat(0.6, -2.95, 2.1, 0.9),
    chuNhat(-1.1, -4.05, 1.7, 0.72),
    [[-1.76, -1.4], [-1.76, -1.08], [-0.8, -1.12], [-0.8, -1.45]], [[1.2, -1.45], [1.2, -1.1], [1.98, -1.05], [1.98, -1.36]],
    [[-1.15, -2.85], [-1.15, -2.5], [0.56, -2.55], [0.56, -2.9]],
    [[-3.05, -0.55], [-2.75, -0.55], [-2.75, -0.03], [-3.05, -0.03]], [[2.6, -0.55], [2.9, -0.55], [2.9, -0.03], [2.6, -0.03]],
    [[-2.35, -2.0], [-2.05, -2.0], [-2.05, -1.5], [-2.35, -1.5]], [[0.95, -2.02], [1.13, -2.02], [0.98, -1.54], [0.72, -1.54]],
    [[0.75, -3.3], [1.0, -3.02], [0.72, -3.0], [0.5, -3.4]],
  ];
  g.add(dun([[-W / 2, -H], [W / 2, -H], [W / 2, 0], [-W / 2, 0]], 1.5, DAT, lo), hop(W, H, 0.3, 0x5c3b22, 0, -H / 2, -0.9), hop(W, 0.22, 1.82, CO, 0, 0.08, -0.15));
  for (let i = 0; i < 26; i++) g.add(cau(0.05 + (i % 3) * 0.02, i % 2 ? 0x7d5431 : 0xb58a5c, -3.8 + ((i * 1.37) % 7.6), -0.4 - ((i * 0.83) % 3.8), 0.74, [1, 0.7, 0.4], 1));
  // Nắp hầm, ụ thông hơi, cây và lán tranh trên mặt đất.
  g.add(hop(0.4, 0.06, 0.4, GO, -2.9, 0.22, 0.3), xoay(hop(0.4, 0.05, 0.4, GO_SANG, 2.95, 0.4, 0.1), 0, 0, 0.9), cau(0.28, 0x8a6a44, 0.2, 0.25, 0.3, [1, 0.8, 1], 1), hop(0.08, 0.06, 0.05, DEN, 0.2, 0.3, 0.55));
  for (const [x, z, h] of [[-3.5, -0.6, 1.7], [-1.6, -0.5, 2], [1.4, -0.6, 1.8], [3.6, -0.4, 1.5], [-0.6, 0.3, 0.8]]) g.add(cay(h, x, z, 0.18, h > 1.7 ? CO_TOI : LA));
  // Đồ dùng trong khoang: bàn họp, bếp Hoàng Cầm, sạp nghỉ, hòm đạn, giếng.
  g.add(hop(0.8, 0.06, 0.4, GO_SANG, 0.2, -1.12, 0.1), ...HAI.map((s) => hop(0.06, 0.34, 0.3, GO, 0.2 + s * 0.32, -1.32, 0.1)));
  g.add(hop(0.5, 0.22, 0.4, GACH_TOI, -2.8, -1.34, 0.1), cau(0.17, DEN, -2.8, -1.15, 0.1, [1, 0.7, 1], 1), cau(0.09, 0xf28a1e, -2.8, -1.3, 0.34, [1, 1, 0.6], 1), ong([[-2.55, -1.2, -0.3], [-2.2, -0.9, -0.5], [-1.9, -0.3, -0.5]], 0.05, DA_TOI, 8, 5));
  g.add(hop(1.1, 0.07, 0.5, TRE, 1.65, -2.65, 0), hop(0.25, 0.09, 0.4, VOI, 1.25, -2.58, 0), ...HAI.map((s) => hop(0.06, 0.3, 0.4, GO, 1.65 + s * 0.48, -2.8, 0)));
  for (const [x, y] of [[-2.35, -2.76], [-1.9, -2.76], [-2.12, -2.5]]) g.add(hop(0.4, 0.24, 0.4, O_LIU, x, y, 0));
  g.add(tru(0.35, 0.35, 0.12, DA, -0.25, -3.98, 0.1, 14), tru(0.27, 0.27, 0.13, 0x3f8fb0, -0.25, -3.97, 0.1, 14), hop(0.7, 0.4, 0.3, GO, 2.75, -1.18, 0));
  for (const [x, y] of [[0.2, -0.72], [-2.1, -2.2], [2.75, -0.72], [1.65, -2.18]]) g.add(cau(0.06, 0xffd766, x, y - 0.06, 0.2, [1, 1, 1], 1));
  return g;
}

// ── Hiện vật ─────────────────────────────────────────────────────────────

function cuuDinh(): THREE.Group {
  const g = gom(hop(3.2, 0.24, 3.2, DA, 0, 0.12, 0), hop(2.8, 0.22, 2.8, DA_SANG, 0, 0.35, 0));
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    g.add(ong([[c * 0.72, 1.35, s * 0.72], [c * 0.92, 1, s * 0.92], [c * 0.86, 0.5, s * 0.86]], 0.17, DONG_TOI, 10, 8), tru(0.2, 0.24, 0.12, DONG, c * 0.86, 0.5, s * 0.86, 10));
  }
  const y = 1.2;
  g.add(dat(xoayTron([[0, 0], [0.6, 0.06], [1, 0.32], [1.16, 0.75], [1.1, 1.15], [0.96, 1.34], [1.18, 1.46], [1.18, 1.56], [0.98, 1.56], [0.9, 1.3], [0, 1.2]], DONG, 32), 0, y, 0));
  for (const [r, h] of [[1.1, 0.5], [1.15, 0.95], [1.02, 1.28]]) g.add(xoay(vong(r, 0.025, DONG_TOI, 0, y + h, 0, 32), Math.PI / 2, 0, 0));
  // Ba hàng hoạ tiết chạm nổi quanh thân.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9 + j * 0.35;
      const r = j ? 1.14 : 1.13;
      const h = y + (j ? 1.1 : 0.72);
      const m = i % 3 === 0 ? cau(0.12, VANG, 0, 0, r, [1, 0.8, 0.3], 1) : i % 3 === 1 ? xoay(hop(0.17, 0.17, 0.06, VANG, 0, 0, r), 0, 0, 0.78) : ong([[-0.13, -0.05, r], [-0.04, 0.06, r], [0.05, -0.04, r], [0.14, 0.06, r]], 0.025, VANG, 8, 4);
      const q = gom(m);
      q.position.y = h;
      q.rotation.y = a;
      g.add(q);
    }
  for (const s of HAI) g.add(ong([[s * 1, y + 1.5, -0.3], [s * 1.12, y + 2.1, -0.32], [s * 1.12, y + 2.22, 0], [s * 1.12, y + 2.1, 0.32], [s * 1, y + 1.5, 0.3]], 0.075, DONG_TOI, 16, 7));
  return g;
}

function thanCong(): THREE.Group {
  const g = gom(hop(5.4, 0.16, 2.6, DA_SANG, 0, -0.08, 0));
  const sung = gom(xoayTron([[0, -1.75], [0.12, -1.72], [0.16, -1.62], [0.1, -1.52], [0.4, -1.42], [0.47, -1.3], [0.47, -0.5], [0.42, -0.45], [0.4, 0.5], [0.36, 0.55], [0.32, 1.7], [0.4, 1.8], [0.42, 1.95], [0.34, 2.02], [0.2, 2.02], [0.2, 0.6]], DONG, 24));
  for (const h of [-1.25, -0.5, 0.5, 1.7]) sung.add(xoay(vong(h > 1 ? 0.34 : h > 0 ? 0.41 : 0.47, 0.035, VANG, 0, h, 0, 24), Math.PI / 2, 0, 0));
  for (const h of [-0.9, 0]) for (const s of HAI) sung.add(ong([[-0.4, h - 0.18, s * 0.16], [-0.58, h, s * 0.18], [-0.4, h + 0.18, s * 0.16]], 0.04, DONG_TOI, 8, 5));
  for (let i = 0; i < 5; i++) sung.add(cau(0.07, VANG, -0.36, 0.75 + i * 0.18, 0, [0.6, 1, 1], 1));
  sung.rotation.z = -Math.PI / 2 + 0.1;
  sung.position.y = 1.12;
  g.add(sung, xoay(tru(0.09, 0.09, 1.35, DONG_TOI, 0, 1.08, 0, 10), Math.PI / 2, 0, 0));
  for (const s of HAI) {
    g.add(dat(dun([[-1.7, 0.25], [1.1, 0.25], [1.1, 0.95], [0.5, 1.05], [-0.2, 1], [-0.7, 0.75], [-1.7, 0.6]], 0.16, SON), 0, 0, s * 0.55));
    for (const x of [-1.2, 0.7]) g.add(xoay(tru(0.3, 0.3, 0.14, GO, x, 0.3, s * 0.74, 18), Math.PI / 2, 0, 0), xoay(tru(0.08, 0.08, 0.2, VANG, x, 0.3, s * 0.75, 10), Math.PI / 2, 0, 0));
    for (let i = 0; i < 3; i++) g.add(vong(0.11, 0.02, VANG, -1.3 + i * 0.85, 0.52, s * 0.64, 14));
  }
  g.add(hop(0.3, 0.2, 1.1, GO, -1.4, 0.5, 0), hop(0.3, 0.2, 1.1, GO, 0.9, 0.5, 0));
  for (const [x, y, z] of [[2, 0.16, 0.5], [2.25, 0.16, 0.2], [2, 0.16, -0.1], [2.1, 0.42, 0.22]]) g.add(cau(0.17, THEP_TOI, x, y, z, [1, 1, 1], 2));
  return g;
}

function rua(mau: number, mauMai: number, dai = 1): THREE.Group {
  const g = gom(cau(1, mauMai, 0, 0.42, 0, [0.92, 0.46, 1.25], 2), cau(1, mau, 0, 0.26, 0, [0.98, 0.2, 1.32], 2));
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI) / 3;
    const [x, z] = i === 6 ? [0, 0] : [Math.cos(a) * 0.5, Math.sin(a) * 0.68];
    g.add(tru(0.2, 0.26, 0.06, mau, x, i === 6 ? 0.88 : 0.72, z, 6));
  }
  for (const x of HAI) for (const z of [0.85, -0.85]) g.add(cau(0.3, mau, x * 0.85, 0.16, z, [1, 0.6, 1.1], 1));
  g.add(thanh([0, 0.35, 1.05], [0, 0.6, 1.5 * dai], 0.24, mau, 8, 0.19), cau(0.27, mau, 0, 0.68, 1.62 * dai, [0.85, 0.8, 1.15], 2), thanh([0, 0.3, -1.2], [0, 0.18, -1.6], 0.1, mau, 5, 0.02));
  for (const s of HAI) g.add(cau(0.045, DEN, s * 0.18, 0.76, 1.76 * dai, [1, 1, 1], 1));
  return g;
}

function biaTienSi(): THREE.Group {
  const g = gom(hop(3, 0.14, 3.8, GACH_NHAT, 0, -0.07, 0.2), rua(DA, DA_TOI));
  const cung = lap(13, (i): [number, number] => [Math.cos((i * Math.PI) / 12) * 0.92, 3.1 + Math.sin((i * Math.PI) / 12) * 0.62]);
  g.add(dat(dun([[-0.92, 0.75], [0.92, 0.75], ...cung], 0.32, DA), 0, 0, -0.05), hop(1.5, 0.16, 0.6, DA_TOI, 0, 0.82, -0.05));
  g.add(dat(dun([[-0.8, 2.95], [0.8, 2.95], ...cung.map(([x, y]): [number, number] => [x * 0.87, y - 0.08])], 0.36, DA_SANG), 0, 0, -0.05));
  g.add(dat(xoay(tru(0.16, 0.16, 0.05, DA_TOI, 0, 0, 0, 18), Math.PI / 2, 0, 0), 0, 3.35, 0.15));
  for (const s of HAI) g.add(ong([[s * 0.66, 3.1, 0.14], [s * 0.52, 3.32, 0.14], [s * 0.38, 3.18, 0.14], [s * 0.24, 3.4, 0.14]], 0.035, DA_TOI, 10, 4), hop(0.06, 1.95, 0.05, DA_SANG, s * 0.82, 1.92, 0.12));
  // Các hàng chữ khắc dọc, đọc từ phải sang trái.
  for (let c = 0; c < 9; c++) for (let h = 0; h < 13 - (c % 3); h++) g.add(hop(0.075, 0.075, 0.02, DA_TOI, 0.62 - c * 0.155, 2.75 - h * 0.14, 0.115));
  return g;
}

function danDa(): THREE.Group {
  const g = gom(hop(5, 0.12, 3.4, 0xb98f5c, 0, -0.06, 0));
  // Mười hai thanh ghép thành hai bộ, mỗi bộ sáu thanh, treo trên giá tre.
  [0.75, -0.75].forEach((z, bo) => {
    const y = bo ? 1.25 : 0.75;
    for (const dz of [-0.42, 0.42]) g.add(thanh([-2.2, y, z + dz], [2.2, y, z + dz], 0.05, TRE, 7));
    for (const x of [-2.05, 2.05]) for (const dz of [-0.42, 0.42]) g.add(thanh([x, 0, z + dz * 1.5], [x, y + 0.12, z + dz * 0.95], 0.055, GO, 7));
    for (let i = 0; i < 6; i++) {
      const dai = 1.5 - i * 0.12 - bo * 0.08;
      const rong = 0.4 - i * 0.02;
      const x = -1.65 + i * 0.66;
      const t = dun([[-rong / 2, -dai / 2], [rong * 0.38, -dai / 2 - 0.05], [rong / 2, -dai * 0.1], [rong * 0.42, dai / 2], [-rong * 0.3, dai / 2 + 0.06], [-rong * 0.44, dai * 0.12]], 0.12, i % 2 ? 0x777d7a : 0x868a83);
      t.rotation.x = -Math.PI / 2;
      g.add(ten(dat(gom(t), x, y + 0.13, z), "phim"));
      for (const dz of [-0.42, 0.42]) g.add(hop(0.05, 0.05, 0.12, 0xd9c79a, x, y + 0.04, z + dz));
    }
  });
  for (const s of HAI) g.add(dat(xoay(gom(tru(0.03, 0.03, 0.9, GO_SANG, 0, 0.45, 0, 6), cau(0.09, GO, 0, 0.92, 0, [1, 1, 1], 1)), 0, 0, s * 0.5), s * 0.5 - s * 0.9, 1.65, 0.3));
  return g;
}

function noLienChau(): THREE.Group {
  const g = gom(hop(3.6, 0.14, 3, DA_SANG, 0, -0.07, 0));
  // Bệ gỗ ba chân.
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0, 1]]) g.add(thanh([x, 0, z], [x * 0.15, 1.3, z * 0.15], 0.07, GO, 7));
  const no = gom(hop(0.24, 0.2, 3.2, GO_SANG, 0, 0, 0), hop(0.34, 0.26, 0.7, GO, 0, 0.02, -0.7), hop(0.3, 0.3, 0.3, DONG, 0, 0.12, -0.62), hop(0.05, 0.3, 0.1, DONG_TOI, 0, -0.22, -0.62));
  const canh: Diem[] = [[-1.75, 0.05, 0.55], [-1.1, 0.05, 1.1], [0, 0.05, 1.35], [1.1, 0.05, 1.1], [1.75, 0.05, 0.55]];
  no.add(ong(canh, 0.08, GO, 24, 7), ong(canh.map(([x, y, z]): Diem => [x * 0.62, y, 1.28 + (z - 1.28) * 0.62]), 0.055, TRE, 20, 6), vong(0.17, 0.04, DONG, 0, 0.02, 1.32, 14));
  no.add(thanh([-1.75, 0.08, 0.55], [0, 0.14, -0.45], 0.022, 0xf7f3e6, 4), thanh([1.75, 0.08, 0.55], [0, 0.14, -0.45], 0.022, 0xf7f3e6, 4));
  // Nhiều mũi tên bắn cùng lúc; đầu tên đồng ba cạnh như loại đào được ở Cổ Loa.
  const tenDong = (mau = TRE): THREE.Group => gom(thanh([0, 0, 0], [0, 0, 1.7], 0.02, mau, 5), xoay(dat(luoi(new THREE.ConeGeometry(0.06, 0.26, 3), DONG), 0, 0, 1.82), Math.PI / 2, 0, 0), hop(0.1, 0.012, 0.24, SON, 0, 0, 0.12), hop(0.012, 0.1, 0.24, SON, 0, 0, 0.12));
  for (let i = 0; i < 5; i++) no.add(xoay(dat(tenDong(), (i - 2) * 0.05, 0.16 + (i % 2) * 0.07, -0.42), 0, (i - 2) * 0.05, 0));
  no.position.y = 1.45;
  no.rotation.x = -0.18;
  g.add(no);
  g.add(tru(0.32, 0.26, 0.75, GO, -1.35, 0.38, -1, 12));
  for (let i = 0; i < 6; i++) {
    const t = tenDong();
    t.rotation.x = -Math.PI / 2 + Math.sin(i) * 0.08;
    t.position.set(-1.35 + Math.cos(i * 1.05) * 0.16, 0.1, -1 + Math.sin(i * 1.05) * 0.16);
    g.add(t);
  }
  return g;
}

function cocBachDang(): THREE.Group {
  const g = gom(tru(4.6, 4.7, 0.5, 0x7b6547, 0, -0.6, 0, 40));
  for (let i = 0; i < 34; i++) {
    const h = 1.5 + ((i * 0.37) % 0.6);
    const x = -3.4 + (i % 9) * 0.82 + ((i * 0.53) % 0.4);
    const z = -2.2 + Math.floor(i / 9) * 1.15 + ((i * 0.71) % 0.5);
    if (Math.hypot(x, z) > 4.1 || (Math.abs(x - 0.3) < 1.7 && z > -0.8 && z < 1)) continue;
    const c = gom(tru(0.1, 0.12, h, GO, 0, h / 2, 0, 7), dat(luoi(new THREE.ConeGeometry(0.12, 0.5, 7), THEP_TOI), 0, h + 0.25, 0));
    c.rotation.set(-0.16 + ((i * 0.13) % 0.2), 0, -0.25 + ((i * 0.19) % 0.12));
    g.add(dat(c, x, -0.4, z));
  }
  const thuyen = gom(than(3.4, 1, 0.7, GO_TOI_THUYEN), tru(0.05, 0.07, 2.4, GO, 0.2, 1.6, 0, 7), dun([[0.25, 0.9], [1.35, 1], [1.2, 2.5], [0.25, 2.7]], 0.04, 0xc9b58a), hop(0.9, 0.5, 0.7, GO_SANG, -0.9, 0.85, 0), maiDoc(1.1, 0.95, 0.25, NGOI_CU, -0.9, 1.1, 0));
  thuyen.rotation.set(0.16, 0.35, 0.24);
  g.add(dat(thuyen, 0.3, 0.72, 0.1));
  const n = nuoc(4.6, 0, 0x4a8f9e, 0.05);
  // Nước lên thì che cọc, nước rút thì cọc lộ ra.
  g.add(ten(dat(gom(n), 0, 0.55, 0), "trieu"));
  return g;
}
const GO_TOI_THUYEN = 0x5e3d24;

/** Thân thuyền nhìn từ trên hình lá, hai đầu vểnh. */
function than(dai: number, rong: number, cao: number, mau: number, venh = 0.35): THREE.Group {
  const N = 16;
  const vi: number[] = [];
  const cs: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1;
    const b = (rong / 2) * (1 - Math.abs(t) ** 2.6);
    const y = cao + venh * t * t * Math.abs(t);
    const day = venh * 0.8 * t * t * Math.abs(t);
    const x = (t * dai) / 2;
    vi.push(x, y, -b, x * 0.9, day, -b * 0.5, x * 0.9, day, b * 0.5, x, y, b);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) {
    const a = i * 4 + j;
    cs.push(a, a + 4, a + 5, a, a + 5, a + 1);
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
  bg.setIndex(cs);
  const san = dun(lap(2 * N, (i): [number, number] => {
    const t = i < N ? (i / N) * 2 - 1 : 1 - ((i - N) / N) * 2;
    return [(t * dai) / 2 * 0.97, (i < N ? -1 : 1) * (rong / 2) * 0.94 * (1 - Math.abs(t) ** 2.6)];
  }), 0.04, GO_SANG);
  san.rotation.x = -Math.PI / 2;
  san.position.y = cao * 0.72;
  const g = gom(luoi(bg, mau, true), san);
  const mep = (s: number): Diem[] => lap(N + 1, (i): Diem => {
    const t = (i / N) * 2 - 1;
    return [(t * dai) / 2, cao + venh * t * t * Math.abs(t), s * (rong / 2) * (1 - Math.abs(t) ** 2.6)];
  });
  for (const s of HAI) g.add(ong(mep(s), rong * 0.03, new THREE.Color(mau).multiplyScalar(0.7).getHex(), 24, 5));
  return g;
}

function thuyenHoangSa(): THREE.Group {
  const g = nuoc(3.7, 0, 0x2f7fa8, 0.3);
  const t = gom(than(5, 1.5, 0.8, 0x8a5a30, 0.5));
  const buom = (x: number, h: number, w: number): THREE.Group => {
    const b = gom(tru(0.05, 0.07, h + 0.5, GO, 0, (h + 0.5) / 2, 0, 7));
    const v = dun([[-w * 0.35, 0.55], [w * 0.65, 0.45], [w * 0.75, h * 0.6], [w * 0.4, h * 1.02], [-w * 0.2, h * 0.92]], 0.03, 0xb98c4e);
    b.add(dat(v, 0, 0, 0.09));
    for (let i = 0; i < 5; i++) {
      const y = 0.6 + (i * (h - 0.75)) / 4;
      b.add(thanh([-w * 0.33 + i * w * 0.03, y + 0.03, 0.12], [w * (0.66 + (i < 3 ? i * 0.03 : -(i - 2) * 0.1)), y, 0.12], 0.022, GO, 5));
    }
    b.position.set(x, 0.55, 0);
    return b;
  };
  t.add(buom(1.35, 2.2, 1.5), buom(-0.35, 3, 2), buom(-1.75, 1.6, 1.1));
  t.add(hop(0.9, 0.05, 0.9, GO, -0.7, 0.62, 0), thanh([-2.35, 1.05, 0.1], [-2.75, -0.1, 0.15], 0.06, GO, 6));
  // Đồ mang theo: thùng nước, bó tre, lương thực.
  t.add(tru(0.16, 0.14, 0.32, GO_SANG, 0.55, 0.78, 0.3, 10), tru(0.16, 0.14, 0.32, GO_SANG, 0.55, 0.78, -0.3, 10), cau(0.2, VOI, 0.15, 0.72, 0.35, [1, 0.8, 0.8], 1));
  for (let i = 0; i < 4; i++) t.add(thanh([-1.3, 0.72 + (i % 2) * 0.07, -0.42 + i * 0.05], [0.4, 0.72 + (i % 2) * 0.07, -0.42 + i * 0.05], 0.03, TRE, 5));
  g.add(ten(dat(t, -0.2, -0.22, 0.2), "thuyen"));
  // Đảo san hô có cây ở phía xa.
  g.add(cau(0.8, CAT, 1.7, -0.08, -2.3, [1.3, 0.3, 0.8], 2), cay(0.75, 1.45, -2.4, 0.1), cay(0.55, 2.05, -2.25, 0.08), cau(0.16, DA_TOI, 2.6, 0.05, -1.7, [1, 0.7, 1], 1));
  return g;
}

// ── Kháng chiến ──────────────────────────────────────────────────────────

function mig21(): THREE.Group {
  const B = 0xc3cad0;
  const g = gom();
  const m = gom(xoay(xoayTron([[0.3, -2.7], [0.36, -2.6], [0.4, -1.6], [0.42, 0.2], [0.4, 1.4], [0.33, 2.3], [0.25, 2.62], [0.22, 2.62]], B, 20), 0, 0, -Math.PI / 2));
  m.add(xoay(dat(luoi(new THREE.ConeGeometry(0.17, 0.62, 16), 0x2f7d4f), 2.78, 0, 0), 0, 0, -Math.PI / 2), xoay(tru(0.28, 0.28, 0.08, DEN, -2.68, 0, 0, 16), 0, 0, Math.PI / 2), thanh([2.5, -0.26, 0], [3.5, -0.26, 0], 0.018, THEP, 5));
  m.add(cau(0.3, 0x8fc1d8, 1.15, 0.33, 0, [1.7, 0.75, 0.7], 2), hop(2.4, 0.26, 0.22, B, -0.5, 0.42, 0), hop(0.05, 0.4, 0.42, THEP, 1.02, 0.38, 0));
  const phang = (ds: [number, number][], y: number, day = 0.05, mau = B): THREE.Mesh => xoay(dat(dun(ds, day, mau), 0, y, 0), Math.PI / 2, 0, 0);
  for (const s of HAI) {
    m.add(phang([[0.75, s * 0.32], [-1.25, s * 0.32], [-1.35, s * 1.95], [-1.05, s * 1.98]], 0), phang([[-1.75, s * 0.3], [-2.35, s * 0.3], [-2.75, s * 1.05], [-2.5, s * 1.08]], -0.02));
    const tl = gom(xoay(tru(0.055, 0.055, 1.35, VOI, 0, 0, 0, 10), 0, 0, Math.PI / 2), xoay(dat(luoi(new THREE.ConeGeometry(0.055, 0.18, 10), SON), 0.76, 0, 0), 0, 0, -Math.PI / 2), hop(0.2, 0.3, 0.015, VOI, -0.55, 0, 0), hop(0.2, 0.015, 0.3, VOI, -0.55, 0, 0));
    m.add(dat(tl, -0.4, -0.22, s * 1.2), hop(0.5, 0.14, 0.04, THEP, -0.45, -0.1, s * 1.2));
  }
  m.add(dat(dun([[-1.2, 0.3], [-2.65, 0.3], [-3, 1.65], [-2.45, 1.65]], 0.06, B), 0, 0, 0), dat(dun([[-1.5, -0.32], [-2.5, -0.32], [-2.55, -0.62], [-1.9, -0.62]], 0.05, B), 0, 0, 0));
  m.add(xoay(tru(0.16, 0.16, 1.6, THEP, -0.3, -0.58, 0, 12), 0, 0, Math.PI / 2), hop(0.5, 0.2, 0.06, THEP, -0.3, -0.42, 0));
  // Số hiệu ở hai bên mũi, phù hiệu ở cánh đuôi.
  for (const s of HAI) {
    const so = chuSo("4324", 0.24, SON, 0.03);
    if (s < 0) so.rotation.y = Math.PI;
    m.add(dat(so, 1.75, 0.02, s * 0.375));
    m.add(xoay(tru(0.2, 0.2, 0.03, 0xda251d, -2.45, 0.95, s * 0.035, 20), Math.PI / 2, 0, 0));
    const q = dat(sao(0.16, 0.03, 0xffff00), -2.45, 0.95, s * 0.055);
    m.add(q);
  }
  m.rotation.set(0.12, 0, 0.16);
  m.position.y = 2.2;
  g.add(ten(m, "bay"), tru(0.07, 0.1, 1.8, THEP_TOI, -0.2, 0.9, 0, 8), tru(1, 1.1, 0.16, THEP_TOI, -0.2, 0.08, 0, 28));
  return g;
}

function xeDapTho(): THREE.Group {
  const g = gom(hop(5, 0.14, 2.4, 0x9c7a4e, 0, -0.07, 0));
  const K = 0x2f4a3c;
  const banh = (x: number): THREE.Group => {
    const b = gom(vong(0.72, 0.06, DEN, 0, 0, 0, 32), vong(0.66, 0.025, THEP, 0, 0, 0, 32), xoay(tru(0.07, 0.07, 0.2, THEP, 0, 0, 0, 10), Math.PI / 2, 0, 0));
    for (let i = 0; i < 14; i++) b.add(thanh([0, 0, 0], [Math.cos((i * Math.PI) / 7) * 0.66, Math.sin((i * Math.PI) / 7) * 0.66, 0], 0.008, THEP, 3));
    return dat(b, x, 0.78, 0);
  };
  g.add(banh(-1.25), banh(1.25));
  const A: Diem = [-1.25, 0.78, 0];
  const Bp: Diem = [-0.2, 0.72, 0];
  const C: Diem = [-0.5, 1.75, 0];
  const D: Diem = [0.85, 1.78, 0];
  const E: Diem = [0.92, 1.5, 0];
  const F: Diem = [1.25, 0.78, 0];
  for (const [p, q] of [[A, Bp], [A, C], [Bp, C], [C, D], [Bp, E]]) g.add(thanh(p, q, 0.045, K, 7));
  for (const s of HAI) g.add(thanh([0.88, 1.6, s * 0.03], [F[0], F[1], s * 0.1], 0.035, K, 6));
  g.add(thanh([0.88, 1.6, 0], [0.8, 2.1, 0], 0.04, THEP, 6), thanh([0.8, 2.1, -0.4], [0.8, 2.1, 0.4], 0.035, THEP, 6), cau(0.18, 0x4a2f1c, -0.55, 1.95, 0, [1.4, 0.5, 0.8], 1), thanh(C, [-0.55, 1.9, 0], 0.035, THEP, 6), xoay(tru(0.17, 0.17, 0.05, THEP, -0.2, 0.72, 0.1, 16), Math.PI / 2, 0, 0));
  // Đoạn tre nối dài tay lái và cọc tre sau yên để đẩy xe.
  g.add(thanh([0.8, 2.12, -0.35], [0.35, 2.35, -1.25], 0.045, TRE, 7), thanh([-0.55, 1.4, 0], [-0.7, 2.75, 0], 0.05, TRE, 7));
  for (const s of HAI) {
    g.add(thanh([-1.15, 0.95, s * 0.2], [0.75, 0.95, s * 0.2], 0.04, TRE, 6));
    [[-0.95, 1.18], [-0.25, 1.18], [0.4, 1.18], [-0.62, 1.55], [0.08, 1.55]].forEach(([x, y], i) => g.add(cau(0.36, i % 2 ? 0xc9b183 : 0xb79f70, x, y, s * 0.42, [1, 0.62, 0.72], 1), xoay(vong(0.25, 0.015, GO, x, y, s * 0.42, 14), 0, Math.PI / 2, 0)));
  }
  g.add(cau(0.4, O_LIU, -1.15, 1.75, 0, [1, 0.6, 0.9], 1));
  for (let i = 0; i < 7; i++) g.add(xoay(hop(0.34, 0.02, 0.1, LA, -0.85 + i * 0.2, 1.8, i % 2 ? 0.45 : -0.45), 0.15, i, 0.15));
  g.add(thanh([-0.2, 0.72, -0.05], [-0.45, 0, -0.5], 0.035, TRE, 5));
  return g;
}

function tauKhongSo(): THREE.Group {
  const X = 0x6f7f83;
  const g = nuoc(4, 0, 0x2b6f96, 0.3);
  const t = gom();
  const N = 14;
  const vi: number[] = [];
  const cs: number[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const x = -3 + k * 6;
    const b = 0.62 * (k < 0.62 ? 1 : 1 - ((k - 0.62) / 0.38) ** 1.9) + 0.01;
    const y = 0.72 + 0.62 * Math.max(0, k - 0.45) ** 1.6;
    vi.push(x + k * 0.35, y, -b, x, -0.3, -b * 0.72, x, -0.3, b * 0.72, x + k * 0.35, y, b);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) {
    const a = i * 4 + j;
    const b = i * 4 + ((j + 1) % 4);
    cs.push(a, a + 4, b + 4, a, b + 4, b);
  }
  cs.push(0, 1, 2, 0, 2, 3);
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
  bg.setIndex(cs);
  t.add(luoi(bg, X, true));
  t.add(hop(1.5, 0.75, 0.95, 0xd9ddda, -1.75, 1.08, 0), hop(1, 0.6, 0.85, 0xd9ddda, -1.6, 1.72, 0), hop(1.15, 0.07, 1, X, -1.6, 2.05, 0));
  for (let i = 0; i < 3; i++) t.add(hop(0.05, 0.22, 0.2, 0x274152, -1.09, 1.78, -0.27 + i * 0.27));
  for (const s of HAI) for (let i = 0; i < 4; i++) t.add(xoay(tru(0.08, 0.08, 0.04, 0x274152, -2.25 + i * 0.34, 1.12, s * 0.48, 12), Math.PI / 2, 0, 0));
  t.add(tru(0.17, 0.2, 0.55, THEP_TOI, -2.25, 1.75, 0, 12), tru(0.18, 0.18, 0.12, SON, -2.25, 1.92, 0, 12));
  // Cột cẩu và nắp khoang hàng; lưới đánh cá để nguỵ trang.
  t.add(tru(0.05, 0.07, 2.3, THEP_TOI, 0.35, 1.8, 0, 8), thanh([0.35, 1.15, 0], [1.7, 2.2, 0], 0.035, THEP_TOI), thanh([0.35, 2.9, 0], [1.7, 2.2, 0], 0.01, DEN, 3), thanh([0.35, 2.9, 0], [3.1, 1.15, 0], 0.01, DEN, 3), thanh([0.35, 2.9, 0], [-1.6, 2.1, 0], 0.01, DEN, 3), hop(1.1, 0.14, 0.7, THEP_TOI, 1.1, 0.85, 0));
  for (let i = 0; i < 4; i++) t.add(cau(0.22, i % 2 ? 0x3f7f6a : 0x4d9179, -0.6 + i * 0.22, 0.88, (i % 2 ? 1 : -1) * 0.2, [1, 0.6, 1], 1));
  for (let i = 0; i < 9; i++) for (const s of HAI) t.add(tru(0.012, 0.012, 0.26, VOI, -2.9 + i * 0.42, 0.85, s * 0.6, 4));
  for (const s of HAI) {
    t.add(hop(3.5, 0.02, 0.02, VOI, -1.2, 0.98, s * 0.6));
    const so = chuSo("671", 0.34, 0xffffff, 0.03);
    so.rotation.y = s > 0 ? 0.22 : Math.PI - 0.22;
    t.add(dat(so, 1.75, 0.45, s * 0.6));
  }
  t.add(tru(0.02, 0.02, 0.8, THEP, -2.95, 1.1, 0, 5), dat(xoay(gom(quocKy(0.36)), 0, Math.PI, 0), -2.97, 1.48, 0));
  g.add(ten(dat(t, 0, 0.05, 0), "thuyen"));
  for (const s of HAI) g.add(thanh([3.1, 0.02, 0], [-0.5, 0.02, s * 1.5], 0.035, 0xe6f2f6, 4, 0.01));
  return g;
}

function tenLuaPhongKhong(): THREE.Group {
  const g = gom(tru(3, 3.1, 0.2, 0x8f8a63, 0, -0.1, 0, 36));
  // Bờ đất quanh trận địa.
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    if (i === 4) continue;
    g.add(cau(0.62, i % 2 ? 0x7f8a4f : 0x8f8650, Math.cos(a) * 2.75, 0.05, Math.sin(a) * 2.75, [1, 0.6, 1], 1));
  }
  g.add(tru(0.85, 1, 0.3, O_LIU, 0, 0.15, 0, 16), tru(0.5, 0.6, 0.45, 0x44523a, 0, 0.5, 0, 12));
  for (let i = 0; i < 4; i++) g.add(thanh([0, 0.15, 0], [Math.cos((i * Math.PI) / 2 + 0.78) * 1.6, 0.08, Math.sin((i * Math.PI) / 2 + 0.78) * 1.6], 0.09, O_LIU, 6));
  const b = gom(hop(3.4, 0.16, 0.3, O_LIU, 0.2, 0, 0), hop(0.4, 0.35, 0.5, 0x44523a, -1.2, 0.05, 0));
  for (let i = 0; i < 6; i++) b.add(hop(0.08, 0.22, 0.36, 0x44523a, -1.2 + i * 0.6, -0.02, 0));
  const V = 0xdadcd2;
  const t = gom(xoay(xoayTron([[0, -2.15], [0.24, -2.15], [0.24, -0.75], [0.17, -0.62], [0.17, 1.55], [0.13, 1.9], [0.05, 2.3], [0, 2.42]], V, 16), 0, 0, -Math.PI / 2));
  t.add(xoay(tru(0.175, 0.175, 0.1, SON, 1.35, 0, 0, 16), 0, 0, Math.PI / 2), xoay(tru(0.245, 0.245, 0.1, O_LIU, -0.9, 0, 0, 16), 0, 0, Math.PI / 2));
  for (let k = 0; k < 4; k++) {
    const c = gom(dat(dun([[-2.1, 0.2], [-1.2, 0.2], [-1.65, 0.85], [-2.1, 0.85]], 0.04, V), 0, 0, 0), dat(dun([[-0.45, 0.15], [0.55, 0.15], [-0.15, 0.68], [-0.45, 0.68]], 0.03, V), 0, 0, 0), dat(dun([[1.55, 0.1], [1.85, 0.1], [1.65, 0.32], [1.55, 0.32]], 0.03, V), 0, 0, 0));
    c.rotation.x = (k * Math.PI) / 2 + Math.PI / 4;
    t.add(c);
  }
  t.position.set(0.35, 0.36, 0);
  b.add(t);
  b.position.set(0, 1.15, 0);
  b.rotation.z = 0.75;
  g.add(ten(b, "be"), thanh([0.2, 0.55, 0.22], [0.75, 1.75, 0.18], 0.06, THEP, 7), thanh([0.2, 0.55, -0.22], [0.75, 1.75, -0.18], 0.06, THEP, 7));
  return g;
}

// ── Trong truyện ─────────────────────────────────────────────────────────

function thanhGiong(): THREE.Group {
  const S = 0x5b636b;
  const g = gom();
  for (const [x, z, r] of [[-1.6, 0.4, 0.8], [-0.5, -0.5, 0.95], [0.7, 0.3, 0.85], [1.6, -0.3, 0.65], [0, 0.9, 0.6], [-2.2, -0.4, 0.5]]) g.add(ten(cau(r, 0xf4f1e8, x, 0.1, z, [1.2, 0.55, 1], 2), "may"));
  const n = gom();
  // Ngựa sắt: các tấm ghép, đinh tán; chồm hai chân trước.
  n.add(cau(0.72, S, 0, 0, 0, [1.6, 0.92, 0.82], 2), thanh([0.8, 0.2, 0], [1.45, 1.25, 0], 0.42, S, 10, 0.24), xoay(cau(0.36, S, 1.72, 1.32, 0, [1.45, 0.78, 0.7], 2), 0, 0, -0.5), xoay(hop(0.3, 0.24, 0.26, THEP, 2.08, 1.1, 0), 0, 0, -0.5));
  for (const s of HAI) n.add(dat(luoi(new THREE.ConeGeometry(0.07, 0.26, 5), S), 1.45, 1.68, s * 0.13), cau(0.05, 0xff7a1a, 1.78, 1.45, s * 0.24, [1, 1, 0.6], 1));
  for (let i = 0; i < 6; i++) n.add(xoay(hop(0.24, 0.3, 0.07, THEP_TOI, 0.62 + i * 0.135, 0.68 + i * 0.2, 0), 0, 0, 0.6));
  for (const s of HAI) {
    n.add(thanh([0.8, -0.2, s * 0.34], [1.5, -0.35, s * 0.36], 0.17, S, 8, 0.12), thanh([1.5, -0.35, s * 0.36], [1.35, -0.95, s * 0.36], 0.11, S, 8, 0.09), hop(0.24, 0.14, 0.2, DEN, 1.36, -1, s * 0.36));
    n.add(thanh([-0.8, -0.2, s * 0.36], [-1.15, -0.85, s * 0.38], 0.22, S, 8, 0.13), thanh([-1.15, -0.85, s * 0.38], [-0.95, -1.55, s * 0.38], 0.12, S, 8, 0.1), hop(0.26, 0.15, 0.22, DEN, -0.9, -1.6, s * 0.38));
    for (let i = 0; i < 6; i++) n.add(cau(0.045, VANG, -0.7 + i * 0.28, 0.12 + Math.sin(i) * 0.06, s * 0.58, [1, 1, 1], 1));
  }
  n.add(ong([[-1.05, 0.25, 0], [-1.6, 0.5, 0], [-1.95, 0.1, 0], [-2.2, -0.35, 0]], 0.11, THEP_TOI, 12, 6), hop(0.75, 0.1, 0.95, SON, -0.1, 0.62, 0));
  for (let i = 0; i < 5; i++) n.add(ten(dat(luoi(new THREE.ConeGeometry(0.24 - i * 0.03, 0.5, 7), i % 2 ? 0xffc53a : 0xf2701a), 2.4 + i * 0.26, 0.92 - i * 0.13, 0).rotateZ(-1.95), "lua"));
  // Gióng: giáp sắt, tay phải vung bụi tre.
  const r = gom(tru(0.26, 0.32, 0.8, THEP, 0, 0.5, 0, 10), tru(0.34, 0.34, 0.12, SON, 0, 0.18, 0, 10), cau(0.24, 0xe3b88f, 0, 1.16, 0, [1, 1, 1], 2), dat(xoayTron([[0.27, 0], [0.24, 0.16], [0.1, 0.27], [0, 0.42]], THEP_TOI, 12), 0, 1.22, 0));
  for (const s of HAI) r.add(thanh([0.05, 0.1, s * 0.24], [0.35, -0.45, s * 0.5], 0.13, SON, 7), hop(0.3, 0.12, 0.18, DEN, 0.42, -0.5, s * 0.52), cau(0.17, THEP_TOI, 0, 0.82, s * 0.33, [1, 0.8, 1], 1));
  r.add(thanh([0, 0.8, -0.35], [0.55, 0.45, -0.25], 0.09, THEP, 7), cau(0.09, 0xe3b88f, 0.58, 0.43, -0.25, [1, 1, 1], 1), thanh([0, 0.8, 0.35], [0.3, 1.4, 0.5], 0.09, THEP, 7), cau(0.1, 0xe3b88f, 0.32, 1.45, 0.5, [1, 1, 1], 1));
  const tre = gom();
  for (let i = 0; i < 4; i++) {
    tre.add(thanh([0, -0.4, 0], [(i - 1.5) * 0.22, 2.1 - (i % 2) * 0.25, (i % 2) * 0.2], 0.05, 0x7fa545, 6, 0.025));
    for (let j = 0; j < 5; j++) tre.add(xoay(hop(0.42, 0.015, 0.09, j % 2 ? LA : 0x69ac4f, (i - 1.5) * 0.2 + (j % 2 ? 0.2 : -0.2), 0.95 + j * 0.24, (i % 2) * 0.18), 0.3, j, j % 2 ? 0.5 : -0.5));
  }
  r.add(ten(dat(xoay(tre, 0, 0, -0.5), 0.32, 1.45, 0.5), "tre"));
  n.add(dat(r, -0.1, 0.62, 0));
  n.rotation.z = 0.32;
  n.position.y = 2.35;
  g.add(ten(n, "ngua"));
  return g;
}

function banhChung(): THREE.Group {
  const LD = 0x4c7a35;
  const NEP = 0xe9eec0;
  const g = gom(tru(2.7, 2.6, 0.14, GO, 0, 0.07, 0, 40), xoay(vong(2.62, 0.09, 0x5e3218, 0, 0.17, 0, 40), Math.PI / 2, 0, 0));
  for (let i = 0; i < 5; i++) g.add(xoay(hop(3.8, 0.02, 0.9, i % 2 ? LD : 0x5b8c40, 0, 0.16 + i * 0.012, 0), 0, i * 0.63, 0));
  const lat = (b: THREE.Group, r: number, h: number): void => {
    for (const x of [-r * 0.3, r * 0.3]) b.add(hop(0.05, h + 0.03, 2 * r + 0.03, 0xe0cf8e, x, 0, 0), hop(2 * r + 0.03, h + 0.03, 0.05, 0xe0cf8e, 0, 0, x));
  };
  const b1 = gom(hop(1.7, 0.75, 1.7, LD, 0, 0, 0), hop(1.72, 0.76, 0.5, 0x5b8c40, 0, 0, 0.3));
  lat(b1, 0.86, 0.76);
  g.add(dat(xoay(b1, 0, 0.35, 0), -0.95, 0.6, -0.65));
  // Bánh thứ hai cắt góc, thấy lớp nếp, đậu xanh và thịt.
  const R = 0.82;
  const b2 = gom(hop(2 * R, 0.66, R, LD, 0, 0, -R / 2), hop(R, 0.66, R, LD, -R / 2, 0, R / 2));
  const cat = (dai: number): THREE.Group => gom(hop(dai, 0.6, 0.03, NEP, 0, 0, 0), hop(dai * 0.84, 0.3, 0.04, 0xe8c645, 0, 0, 0), hop(dai * 0.55, 0.12, 0.05, 0xb5614a, 0, 0, 0), hop(dai * 0.55, 0.05, 0.055, 0xf3e2d0, 0, 0.06, 0));
  b2.add(dat(cat(R - 0.05), R / 2, 0, 0.01), dat(xoay(cat(R - 0.05), 0, Math.PI / 2, 0), 0.01, 0, R / 2));
  g.add(dat(xoay(b2, 0, 0.1, 0), 0.95, 0.55, -0.35));
  const mieng = gom(hop(0.7, 0.6, 0.7, NEP, 0, 0, 0), hop(0.6, 0.3, 0.72, 0xe8c645, 0, 0, 0), hop(0.72, 0.3, 0.6, 0xe8c645, 0, 0, 0), hop(0.4, 0.12, 0.74, 0xb5614a, 0, 0, 0), hop(0.74, 0.12, 0.4, 0xb5614a, 0, 0, 0), hop(0.73, 0.03, 0.73, LD, 0, 0.31, 0));
  g.add(dat(xoay(mieng, 0, 0.5, 0), 1.35, 0.52, 1.1));
  // Bánh giầy tròn, trắng.
  for (const [x, y, z, r] of [[-0.75, 0.36, 1.05, 0.62], [-0.05, 0.36, 1.65, 0.55], [-0.45, 0.68, 1.35, 0.5]]) g.add(cau(r, 0xfaf7ee, x, y, z, [1, 0.34, 1], 3));
  return g;
}

function duaHau(): THREE.Group {
  const g = nuoc(4.2, 0, 0x3c9ac0, 0.3);
  g.add(cau(3, CAT, 0, -0.35, 0, [1, 0.22, 0.85], 3), cau(1.6, CO, -0.9, 0.05, -0.9, [1.1, 0.25, 0.7], 2));
  const V = 0x2f7a3a;
  const qua = (r: number): THREE.Group => {
    const q = gom(cau(r, V, 0, 0, 0, [1.25, 1, 1], 3));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      q.add(ong(lap(9, (j): Diem => {
        const p = (j / 8) * Math.PI;
        const rr = r * 1.012 * Math.sin(p);
        return [-r * 1.265 * Math.cos(p), Math.cos(a) * rr + Math.sin(j * 2) * r * 0.03, Math.sin(a) * rr];
      }), r * 0.045, 0x1c4f26, 16, 4));
    }
    q.add(ong([[r * 1.24, 0, 0], [r * 1.42, 0.1, 0], [r * 1.45, 0.24, 0.06]], 0.03, 0x86a04a, 6, 4));
    return q;
  };
  g.add(dat(xoay(qua(0.62), 0, 0.5, 0.08), -0.85, 0.75, 0.95), dat(xoay(qua(0.46), 0, -0.7, 0), -1.95, 0.55, 0.45));
  // Nửa quả bổ đôi, ruột đỏ hạt đen, mặt cắt hướng lên trước.
  const nua = gom(xoayTron([[0, -0.72], [0.4, -0.6], [0.62, -0.36], [0.72, 0], [0, 0]], V, 28), tru(0.7, 0.7, 0.04, 0xeaf3d0, 0, 0.01, 0, 28), tru(0.62, 0.62, 0.05, 0xd8263a, 0, 0.02, 0, 28));
  for (let i = 0; i < 16; i++) nua.add(cau(0.032, DEN, Math.cos(i * 2.4) * (0.18 + (i % 4) * 0.1), 0.05, Math.sin(i * 2.4) * (0.18 + (i % 4) * 0.1), [1, 0.5, 1.5], 1));
  g.add(dat(xoay(nua, 0.95, 0, -0.1), 0.65, 0.72, 1.05));
  const mieng = gom(xoay(dun([[-0.55, 0], [0.55, 0], [0.42, -0.34], [0, -0.52], [-0.42, -0.34]], 0.16, 0xd8263a), 0, 0, 0), dun([[-0.55, 0], [-0.62, 0], [-0.47, -0.4], [0, -0.62], [0.47, -0.4], [0.62, 0], [0.55, 0], [0.42, -0.34], [0, -0.52], [-0.42, -0.34]], 0.17, V));
  for (let i = 0; i < 5; i++) mieng.add(hop(0.035, 0.06, 0.18, DEN, -0.3 + i * 0.15, -0.16 - (i % 2) * 0.12, 0));
  g.add(dat(xoay(mieng, -0.9, 0.4, 0), 1.75, 0.42, 0.65));
  // Dây dưa bò trên cát.
  g.add(ong([[-2.4, 0.32, 0.1], [-1.4, 0.4, 0.2], [-0.4, 0.38, 0.35], [0.5, 0.36, 0.1], [1.5, 0.32, -0.2]], 0.035, 0x5f9a45, 30, 5));
  for (let i = 0; i < 9; i++) g.add(xoay(tru(0.17, 0.17, 0.02, i % 2 ? LA : 0x5fae54, -2.2 + i * 0.44, 0.44, 0.12 + (i % 2 ? 0.2 : -0.12), 5), 0.3, i, 0.2));
  // Lều cỏ, cây dừa và đàn chim đem hạt tới.
  g.add(...[-0.45, 0.45].flatMap((x) => [-0.35, 0.35].map((z) => tru(0.04, 0.04, 0.7, GO, -1.1 + x, 0.65, -1.2 + z, 5))), maiDoc(1.3, 1.1, 0.5, RANH, -1.1, 0.98, -1.2));
  const dua = gom(ong([[0, 0, 0], [0.1, 0.8, 0], [0.35, 1.7, 0], [0.75, 2.5, 0]], 0.085, GO_SANG, 14, 7));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    dua.add(dat(xoay(dun([[0, 0.06], [0.5, 0.16], [1.15, -0.28], [0.5, 0.02], [0, -0.06]], 0.14, i % 2 ? LA : 0x5aa84f), 0, a, 0), 0.75, 2.5, 0));
  }
  for (let i = 0; i < 3; i++) dua.add(cau(0.11, 0x7f9a3f, 0.75 + Math.cos(i * 2.1) * 0.13, 2.36, Math.sin(i * 2.1) * 0.13, [1, 1.1, 1], 1));
  g.add(dat(dua, 1.2, 0.2, -1.1));
  for (let i = 0; i < 3; i++) {
    const c = gom(cau(0.13, 0xffffff, 0, 0, 0, [1.8, 0.8, 0.8], 1), dat(luoi(new THREE.ConeGeometry(0.035, 0.16, 5), 0xe0852a), 0.3, 0.02, 0).rotateZ(-Math.PI / 2));
    for (const s of HAI) c.add(ten(dat(gom(hop(0.2, 0.02, 0.5, 0xeceff0, 0, 0, s * 0.25)), 0, 0.04, 0), s < 0 ? "canh-T" : "canh-P"));
    g.add(ten(dat(c, -1.6 + i * 0.85, 2.7 + (i % 2) * 0.35, 0.2 - i * 0.45), "chim"));
  }
  return g;
}

function ruaVang(): THREE.Group {
  const g = nuoc(3.6, 0, 0x3f8f78, 0.3);
  const r = gom(rua(0xd9a520, 0xb8811a));
  // Gươm thần ngậm ngang miệng.
  const guom = gom(hop(2.1, 0.12, 0.03, 0xdfe6ea, 0.55, 0, 0), dat(luoi(new THREE.ConeGeometry(0.06, 0.28, 4), 0xdfe6ea), 1.73, 0, 0).rotateZ(-Math.PI / 2), hop(0.09, 0.38, 0.12, VANG, -0.52, 0, 0), thanh([-0.55, 0, 0], [-1.05, 0, 0], 0.06, SON, 8), cau(0.09, VANG, -1.1, 0, 0, [1, 1, 1], 1));
  r.add(dat(guom, -0.3, 0.6, 1.9));
  r.rotation.x = -0.14;
  g.add(ten(dat(r, 0, 0.02, 0.9), "thuyen"));
  for (const k of [1.35, 1.75]) g.add(xoay(dat(vong(k, 0.02, 0xbfe3d8, 0, 0.02, 0.9, 40), 0, 0.02, 0.9), Math.PI / 2, 0, 0));
  // Tháp Rùa trên gò giữa hồ.
  const t = gom(cau(1.1, CO, 0, 0, 0, [1.25, 0.28, 0.95], 2), hop(1.3, 0.12, 1, DA, 0, 0.3, 0));
  const tang = (w: number, d: number, h: number, y: number, n: number): void => {
    t.add(hop(w, h, d, 0xc9bfa4, 0, y + h / 2, 0), hop(w + 0.12, 0.06, d + 0.12, 0x8f866f, 0, y + h, 0));
    for (let i = 0; i < n; i++) for (const s of HAI) t.add(hop(0.15, h * 0.5, 0.04, DEN, (i - (n - 1) / 2) * (w / n), y + h * 0.35, (s * d) / 2), xoay(tru(0.075, 0.075, 0.04, DEN, (i - (n - 1) / 2) * (w / n), y + h * 0.6, (s * d) / 2, 12), Math.PI / 2, 0, 0));
  };
  tang(1.1, 0.8, 0.55, 0.36, 3);
  tang(0.86, 0.62, 0.45, 0.94, 3);
  tang(0.5, 0.42, 0.36, 1.42, 1);
  t.add(dat(maiDao(0.72, 0.6, 0.26, 0x8f866f, 0, 0.32, 0.12), 0, 1.8, 0));
  g.add(dat(t, 1.3, 0, -1.9));
  for (const [x, z] of [[-2.2, -1.4], [-2.7, 0.3], [2.4, 0.7], [-1.2, -2.4]]) g.add(tru(0.28, 0.28, 0.03, LA, x, 0.02, z, 9), tru(0.2, 0.2, 0.03, 0x5fae54, x + 0.4, 0.02, z + 0.2, 9));
  return g;
}

function cayKhe(): THREE.Group {
  const g = gom(tru(3.2, 3.3, 0.24, CO, 0, -0.12, 0, 36));
  g.add(ong([[0, 0, 0], [0.1, 0.9, 0], [-0.1, 1.7, 0]], 0.2, GO, 10, 8), thanh([-0.05, 1.4, 0], [-1, 2.5, 0.2], 0.1, GO), thanh([0, 1.5, 0], [0.95, 2.4, -0.2], 0.1, GO));
  for (const [x, y, z, r] of [[-1, 2.8, 0.1, 0.85], [0, 3.2, -0.1, 1], [0.95, 2.75, -0.2, 0.8], [-0.4, 2.6, 0.6, 0.6], [0.4, 2.5, 0.5, 0.6]]) g.add(cau(r, r > 0.8 ? LA : 0x58a152, x, y, z, [1, 0.78, 1], 1));
  const khe = (): THREE.Mesh => {
    const m = dun(lap(10, (i): [number, number] => {
      const a = (i * Math.PI) / 5;
      const k = i % 2 ? 0.07 : 0.17;
      return [Math.cos(a) * k, Math.sin(a) * k];
    }), 0.42, 0xf1c21b);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  for (const [x, y, z] of [[-1.5, 2.2, 0.5], [-0.9, 2.05, 0.75], [-0.2, 2.05, 1], [0.5, 2, 0.95], [1.1, 2.1, 0.45], [1.5, 2.3, 0], [-0.55, 3, 0.95], [0.6, 2.95, 0.65]]) g.add(dat(khe(), x, y, z), thanh([x, y + 0.2, z], [x, y + 0.42, z], 0.012, GO, 4));
  g.add(dat(khe(), 0.9, 0.12, 1.2), dat(xoay(khe(), 0.2, 0.8, 0), 1.25, 0.12, 0.9));
  // Chim phượng hoàng bay tới bên cây.
  const DO = 0xd9402a;
  const c = gom(cau(0.42, DO, 0, 0, 0, [1.55, 0.85, 0.85], 2), thanh([0.45, 0.12, 0], [0.8, 0.62, 0], 0.2, 0xe8742a, 8, 0.12), cau(0.19, DO, 0.87, 0.74, 0, [1.1, 1, 0.9], 2), dat(luoi(new THREE.ConeGeometry(0.07, 0.3, 6), VANG), 1.14, 0.72, 0).rotateZ(-Math.PI / 2));
  for (const s of HAI) {
    c.add(cau(0.035, DEN, 0.96, 0.8, s * 0.15, [1, 1, 1], 1));
    const w = gom();
    [[DO, 1.55], [0xe8742a, 1.2], [VANG, 0.8]].forEach(([mau, dai], i) => w.add(xoay(dat(dun([[0.4 - i * 0.12, 0], [-0.4 - i * 0.12, 0], [-0.75 - i * 0.12, dai * 0.9], [-0.1 - i * 0.12, dai]], 0.05, mau), 0, 0.03 * i, 0), (s * Math.PI) / 2, 0, 0)));
    w.position.set(0, 0.15, s * 0.22);
    c.add(ten(w, s < 0 ? "canh-T" : "canh-P"));
  }
  for (let i = 0; i < 3; i++) c.add(dat(luoi(new THREE.ConeGeometry(0.035, 0.3, 4), VANG), 0.8 - i * 0.07, 0.98, 0).rotateZ(0.35 + i * 0.35));
  for (let i = 0; i < 5; i++) {
    const z = (i - 2) * 0.17;
    c.add(ong([[-0.5, 0.02, z * 0.4], [-1.2, 0.22, z], [-1.9, -0.05, z * 1.7], [-2.5 + Math.abs(i - 2) * 0.2, -0.5, z * 2.2]], 0.05, i % 2 ? VANG : DO, 14, 5), cau(0.11, i % 2 ? DO : 0x2f8f8a, -2.5 + Math.abs(i - 2) * 0.2, -0.5, z * 2.2, [1.2, 1, 0.5], 1));
  }
  c.rotation.y = 0.5;
  g.add(ten(dat(c, -0.6, 4.75, 0.6), "chim"));
  // Túi ba gang và vàng.
  g.add(cau(0.4, 0xb98d58, -1.4, 0.3, 1.5, [1, 0.85, 0.9], 2), tru(0.22, 0.16, 0.2, 0xb98d58, -1.4, 0.68, 1.5, 10), xoay(vong(0.18, 0.03, SON, -1.4, 0.62, 1.5, 14), Math.PI / 2, 0, 0));
  for (let i = 0; i < 9; i++) g.add(xoay(hop(0.17, 0.1, 0.12, VANG, -0.85 + Math.cos(i * 2.2) * 0.3, 0.06 + (i > 5 ? 0.1 : 0), 1.75 + Math.sin(i * 2.2) * 0.25), 0, i, 0));
  return g;
}

function voCanh(g: THREE.Object3D, t: number, nhanh: number, bien: number): void {
  voi(g, "canh-T", (o) => (o.rotation.x = Math.sin(t * nhanh) * bien));
  voi(g, "canh-P", (o) => (o.rotation.x = -Math.sin(t * nhanh) * bien));
  voi(g, "chim", (o, i) => (o.position.y = nghi(o).py + Math.sin(t * nhanh * 0.5 + i) * 0.08));
}

export const DI_SAN_3D: Record<string, MoHinh> = {
  "chua-mot-cot": { build: chuaMotCot },
  "khue-van-cac": { build: khueVanCac },
  "cot-co-ha-noi": { build: cotCoHaNoi, animate: phatCo },
  "ngo-mon": { build: ngoMon, yaw: 0.35, pitch: 0.3 },
  "chua-cau": { build: chuaCau },
  "thap-po-klong-garai": { build: thapCham },
  "thap-pho-minh": { build: thapPhoMinh },
  "nha-rong-cong-chieng": {
    build: nhaRong,
    animate: (g, t) => voi(g, "chieng", (o, i) => (o.rotation.x = Math.sin(t * 2.4 + i * 0.8) * 0.12)),
  },
  "cho-ben-thanh": { build: choBenThanh },
  "cau-long-bien": {
    build: cauLongBien, yaw: 0.5, pitch: 0.22,
    animate: (g, t) => voi(g, "tau", (o) => (o.position.x = 1.55 + Math.sin(t * 0.35) * 2.9)),
  },
  "thanh-co-loa": { build: coLoa, yaw: 0.35, pitch: 0.85 },
  "cot-co-lung-cu": { build: cotCoLungCu, animate: phatCo },
  "dia-dao-cu-chi": { build: diaDaoCuChi, yaw: 0.25, pitch: 0.1 },
  "cuu-dinh": { build: cuuDinh },
  "cuu-vi-than-cong": { build: thanCong },
  "bia-tien-si": { build: biaTienSi },
  "dan-da-khanh-son": {
    build: danDa, yaw: 0.4, pitch: 0.4,
    // Mỗi thanh nhún xuống một lần theo lượt, như đang được gõ.
    animate: (g, t) => voi(g, "phim", (o, i) => {
      const k = (t * 2.5 - i * 0.7) % 12;
      o.position.y = nghi(o).py - (k > 0 && k < 1 ? Math.sin(k * Math.PI) * 0.06 : 0);
    }),
  },
  "no-lien-chau": { build: noLienChau, yaw: 0.75, pitch: 0.45 },
  "coc-bach-dang": {
    build: cocBachDang, yaw: 0.5, pitch: 0.4,
    animate: (g, t) => voi(g, "trieu", (o) => (o.position.y = nghi(o).py + Math.sin(t * 0.6) * 0.55)),
  },
  "thuyen-doi-hoang-sa": { build: thuyenHoangSa, yaw: 0.45, pitch: 0.2, animate: nhapNho },
  "mig-21-4324": {
    build: mig21,
    animate: (g, t) => voi(g, "bay", (o) => (o.rotation.x = nghi(o).rx + Math.sin(t * 0.9) * 0.07)),
  },
  "xe-dap-tho": { build: xeDapTho, yaw: 0.4, pitch: 0.15 },
  "tau-khong-so": {
    build: tauKhongSo,
    animate: (g, t) => {
      nhapNho(g, t);
      phatCo(g, t);
    },
  },
  "ten-lua-phong-khong": {
    build: tenLuaPhongKhong,
    animate: (g, t) => voi(g, "be", (o) => (o.rotation.z = nghi(o).rz + Math.sin(t * 0.5) * 0.05)),
  },
  "thanh-giong": {
    build: thanhGiong,
    animate: (g, t) => {
      voi(g, "ngua", (o) => {
        o.position.y = nghi(o).py + Math.sin(t * 2) * 0.09;
        o.rotation.z = nghi(o).rz + Math.sin(t * 2 + 0.6) * 0.05;
      });
      voi(g, "lua", (o, i) => o.scale.setScalar(1 + Math.sin(t * 11 + i * 1.7) * 0.22));
      voi(g, "tre", (o) => (o.rotation.z = nghi(o).rz + Math.sin(t * 2.6) * 0.25));
    },
  },
  "banh-chung-banh-giay": { build: banhChung, yaw: 0.2, pitch: 0.55 },
  "dua-hau-mai-an-tiem": { build: duaHau, yaw: 0.25, pitch: 0.32, animate: (g, t) => voCanh(g, t, 6, 0.5) },
  "rua-vang-ho-guom": { build: ruaVang, yaw: 0.55, pitch: 0.32, animate: nhapNho },
  "phuong-hoang-cay-khe": { build: cayKhe, animate: (g, t) => voCanh(g, t, 4, 0.42) },
};
