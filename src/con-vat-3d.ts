// Voi, ngựa, trâu dùng chung cho hồ sơ tỉnh (models3d.ts) và nhân vật cưỡi voi,
// cưỡi ngựa (figures3d.ts). Đầu hướng về +X, chân chạm y = 0.
import type { Group } from "three";
import { cau, dat, gom, hop, ong, ten, thanh, tru, xoay, type Diem } from "./khoi-3d";

const VOI = 0x8a8f98;
const VOI_TOI = 0x737883;
const NGA = 0xf4efe2;
const DEN = 0x1d1b1a;
const TRAU = 0x4a4f57;
const HAI = [-1, 1] as const;

/** Con voi cao 2,4 đơn vị tới lưng; `banh` đặt thêm tấm lót cho người cưỡi. */
export function voi3D(banh: boolean): Group {
  const g = gom(ten(cau(0.95, VOI, 0, 1.5, 0, [1.5, 1.02, 1], 2), "voi-body"), cau(0.66, VOI, 1.42, 1.85, 0, [1, 1.08, 0.95], 2));
  const voiCong: Diem[] = [[1.9, 1.75, 0], [2.18, 1.35, 0], [2.24, 0.85, 0], [2.32, 0.45, 0], [2.6, 0.32, 0], [2.78, 0.5, 0]];
  // Ba đoạn vòi nhỏ dần, đầu đoạn sau lồng trong đoạn trước.
  g.add(ong(voiCong.slice(0, 3), 0.23, VOI, 8, 9), ong(voiCong.slice(1, 5), 0.17, VOI, 12, 8), ong(voiCong.slice(3), 0.12, VOI, 8, 7));
  for (const s of HAI) {
    const tai = gom(cau(0.55, VOI_TOI, -0.12, -0.12, s * 0.3, [0.85, 1.1, 0.16], 2));
    g.add(ten(xoay(dat(tai, 1.2, 2, s * 0.5), s * 0.2, s * 0.5, 0), `voi-ear-${s < 0 ? "L" : "R"}`));
    g.add(ong([[1.85, 1.5, s * 0.3], [2.15, 1.18, s * 0.38], [2.5, 1.22, s * 0.36]], 0.065, NGA, 8, 7), cau(0.05, DEN, 1.93, 2.02, s * 0.42, [1, 1, 1], 1));
    for (const x of [0.8, -0.8]) g.add(tru(0.27, 0.25, 1.2, VOI, x, 0.6, s * 0.48, 10), tru(0.28, 0.3, 0.14, VOI_TOI, x, 0.07, s * 0.48, 10));
  }
  g.add(ong([[-1.35, 1.85, 0], [-1.6, 1.5, 0], [-1.58, 0.95, 0]], 0.045, VOI_TOI, 8, 5), cau(0.09, DEN, -1.58, 0.88, 0, [0.7, 1.4, 0.7], 1));
  if (banh) {
    g.add(hop(1.15, 0.12, 1.05, 0xb23a3a, -0.1, 2.38, 0));
    for (const s of HAI) g.add(xoay(hop(1.05, 0.75, 0.06, 0xb23a3a, -0.1, 2.05, s * 0.78), s * 0.42, 0, 0), xoay(hop(1.07, 0.09, 0.08, 0xd4af37, -0.1, 1.75, s * 0.94), s * 0.42, 0, 0));
  }
  return g;
}

export function ngua3D(): Group {
  const L = 0x6b4a2f;
  const B = 0x2c1e12;
  const g = gom(cau(0.62, L, 0, 1.45, 0, [1.65, 0.95, 0.8], 2), cau(0.5, L, 0.7, 1.55, 0, [1, 1.05, 0.85], 2));
  g.add(thanh([0.8, 1.6, 0], [1.42, 2.35, 0], 0.34, L, 10, 0.2), xoay(cau(0.26, L, 1.62, 2.38, 0, [1.55, 0.85, 0.75], 2), 0, 0, -0.55), cau(0.15, 0x553a25, 1.9, 2.17, 0, [1.1, 0.9, 0.95], 1));
  for (let i = 0; i < 7; i++) g.add(xoay(hop(0.2, 0.26, 0.09, B, 0.72 + i * 0.105, 1.98 + i * 0.105, 0), 0, 0, 0.7));
  for (const s of HAI) {
    g.add(thanh([1.45, 2.5, s * 0.1], [1.43, 2.72, s * 0.12], 0.055, L, 5, 0.01), cau(0.035, DEN, 1.68, 2.46, s * 0.17, [1, 1, 1], 1));
    g.add(thanh([0.85, 1.35, s * 0.3], [0.92, 0.72, s * 0.32], 0.17, L, 8, 0.1), thanh([0.92, 0.75, s * 0.32], [0.88, 0.12, s * 0.32], 0.09, L, 7, 0.07), hop(0.22, 0.13, 0.17, DEN, 0.91, 0.065, s * 0.32));
    g.add(thanh([-0.75, 1.35, s * 0.3], [-0.95, 0.75, s * 0.33], 0.23, L, 8, 0.11), thanh([-0.95, 0.78, s * 0.33], [-0.85, 0.12, s * 0.33], 0.1, L, 7, 0.07), hop(0.22, 0.13, 0.17, DEN, -0.82, 0.065, s * 0.33));
    g.add(thanh([1.8, 2.25, s * 0.17], [0.55, 2.2, s * 0.2], 0.018, 0xb23a3a, 4));
  }
  g.add(ong([[-0.98, 1.7, 0], [-1.35, 1.6, 0], [-1.45, 1.1, 0], [-1.4, 0.7, 0]], 0.11, B, 12, 6), hop(0.85, 0.12, 0.8, 0xb23a3a, -0.05, 2.02, 0));
  for (const s of HAI) g.add(xoay(hop(0.75, 0.5, 0.05, 0xb23a3a, -0.05, 1.8, s * 0.47), s * 0.25, 0, 0));
  return g;
}

export function trau3D(): Group {
  const g = gom(ten(cau(0.62, TRAU, 0, 1, 0, [1.55, 0.9, 0.88], 2), "trau-body"), cau(0.42, TRAU, 0.7, 1.12, 0, [1.1, 1, 0.9], 2));
  const dau = gom(cau(0.3, TRAU, 0, 0, 0, [1.25, 0.95, 0.85], 2), cau(0.2, 0x5d626b, 0.36, -0.14, 0, [1.05, 0.8, 1], 2), cau(0.05, DEN, 0.54, -0.1, 0.07, [1, 1, 1], 1), cau(0.05, DEN, 0.54, -0.1, -0.07, [1, 1, 1], 1));
  for (const s of HAI) {
    // Sừng cong hình lưỡi liềm, vuốt ra sau.
    dau.add(ong([[-0.02, 0.2, s * 0.14], [-0.14, 0.3, s * 0.48], [-0.42, 0.46, s * 0.68], [-0.75, 0.62, s * 0.55]], 0.062, 0x2f2d2b, 14, 6));
    dau.add(xoay(cau(0.15, TRAU, -0.08, 0.02, s * 0.36, [0.6, 0.4, 1.2], 1), s * 0.3, 0, 0), cau(0.04, 0xf3efe6, 0.17, 0.1, s * 0.21, [1, 1, 1], 1), cau(0.025, DEN, 0.2, 0.1, s * 0.235, [1, 1, 1], 1));
  }
  g.add(ten(dat(dau, 1.28, 1.22, 0), "trau-head"));
  for (const s of HAI) for (const x of [0.6, -0.62]) g.add(thanh([x, 0.85, s * 0.32], [x + 0.03, 0.12, s * 0.32], 0.17, TRAU, 8, 0.1), hop(0.23, 0.13, 0.19, DEN, x + 0.05, 0.065, s * 0.32));
  g.add(ten(dat(gom(ong([[0, 0, 0], [-0.18, -0.25, 0], [-0.2, -0.75, 0]], 0.035, TRAU, 8, 5), cau(0.07, DEN, -0.2, -0.8, 0, [0.7, 1.5, 0.7], 1)), -0.92, 1.2, 0), "trau-tail"));
  return g;
}
