// Khối dựng hình cho mo-hinh-di-san.ts: mỗi hàm nhận kích thước, màu rồi vị trí
// tâm, trả về lưới đã đặt chỗ. Trục Y hướng lên, mặt trước công trình nhìn về +Z.
import * as THREE from "three";

export type Diem = [number, number, number];

const vl = (mau: number, haiMat = false): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color: mau, roughness: 0.85, flatShading: true, side: haiMat ? THREE.DoubleSide : THREE.FrontSide });

function dat<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.position.set(x, y, z);
  return o;
}
export const luoi = (g: THREE.BufferGeometry, mau: number, haiMat = false): THREE.Mesh => new THREE.Mesh(g, vl(mau, haiMat));

export const hop = (w: number, h: number, d: number, mau: number, x = 0, y = 0, z = 0): THREE.Mesh =>
  dat(luoi(new THREE.BoxGeometry(w, h, d), mau), x, y, z);
export const tru = (rTren: number, rDuoi: number, h: number, mau: number, x = 0, y = 0, z = 0, canh = 12): THREE.Mesh =>
  dat(luoi(new THREE.CylinderGeometry(rTren, rDuoi, h, canh), mau), x, y, z);
export const cau = (r: number, mau: number, x = 0, y = 0, z = 0, co: Diem = [1, 1, 1], min = 2): THREE.Mesh => {
  const m = dat(luoi(new THREE.IcosahedronGeometry(r, min), mau), x, y, z);
  m.scale.set(...co);
  return m;
};
export const vong = (r: number, day: number, mau: number, x = 0, y = 0, z = 0, canh = 24): THREE.Mesh =>
  dat(luoi(new THREE.TorusGeometry(r, day, 6, canh), mau), x, y, z);
/** Khối tròn xoay; `ds` là các cặp [bán kính, độ cao] từ dưới lên. */
export const xoayTron = (ds: [number, number][], mau: number, canh = 24): THREE.Mesh =>
  luoi(new THREE.LatheGeometry(ds.map(([r, y]) => new THREE.Vector2(r, y)), canh), mau, true);

export function gom(...ds: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  if (ds.length) g.add(...ds);
  return g;
}
export function xoay<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.rotation.set(x, y, z);
  return o;
}
export function ten<T extends THREE.Object3D>(o: T, t: string): T {
  o.name = t;
  return o;
}
export { dat };

/** Thanh nối hai điểm. */
export function thanh(a: Diem, b: Diem, r: number, mau: number, canh = 6, rCuoi = r): THREE.Mesh {
  const A = new THREE.Vector3(...a);
  const huong = new THREE.Vector3(...b).sub(A);
  const m = luoi(new THREE.CylinderGeometry(rCuoi, r, huong.length(), canh), mau);
  m.position.copy(A).addScaledVector(huong, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), huong.normalize());
  return m;
}
/** Ống cong đi qua các điểm. */
export function ong(ds: Diem[], r: number, mau: number, doan = 24, canh = 6): THREE.Mesh {
  const c = new THREE.CatmullRomCurve3(ds.map((d) => new THREE.Vector3(...d)));
  return luoi(new THREE.TubeGeometry(c, doan, r, canh), mau);
}
/** Hình phẳng có độ dày theo trục Z, tâm độ dày ở z = 0. */
export function dun(ds: [number, number][], day: number, mau: number, lo: [number, number][][] = []): THREE.Mesh {
  const s = new THREE.Shape(ds.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const l of lo) s.holes.push(new THREE.Path(l.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false });
  g.translate(0, 0, -day / 2);
  return luoi(g, mau);
}
export const sao = (r: number, day: number, mau: number): THREE.Mesh =>
  dun(
    Array.from({ length: 10 }, (_, i): [number, number] => {
      const g = Math.PI / 2 + (i * Math.PI) / 5;
      const k = i % 2 ? r * 0.382 : r;
      return [Math.cos(g) * k, Math.sin(g) * k];
    }),
    day,
    mau,
  );

/** Quốc kỳ: tỉ lệ 2:3, sao vàng ở cả hai mặt. Gốc ở mép trên sát cán. */
export function quocKy(cao: number): THREE.Group {
  const rong = cao * 1.5;
  const g = gom(hop(rong, cao, cao * 0.04, 0xda251d, rong / 2, -cao / 2, 0));
  // Bán kính sao bằng 1/5 chiều dài cờ.
  g.add(dat(sao(rong / 5, cao * 0.1, 0xffff00), rong / 2, -cao / 2, 0));
  return ten(g, "co");
}

/** Mái Việt bốn dốc: sườn võng, bốn góc cong lên thành đao, có bờ nóc. */
export function maiDao(w: number, d: number, cao: number, mau: number, y = 0, nocDai = Math.max(0, w - d) * 0.9 + w * 0.12, hat = cao * 0.35): THREE.Group {
  const M = 8;
  const N = 5;
  const vi: number[] = [];
  const cs: number[] = [];
  const goc: [number, number][] = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
  const noc: [number, number][] = [[-nocDai / 2, 0], [nocDai / 2, 0], [nocDai / 2, 0], [-nocDai / 2, 0]];
  for (let k = 0; k < 4; k++) {
    const nen = vi.length / 3;
    const [a, b] = [goc[k], goc[(k + 1) % 4]];
    const [c, e] = [noc[k], noc[(k + 1) % 4]];
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= M; i++) {
        const s = i / M;
        const t = j / N;
        const x = (a[0] + (b[0] - a[0]) * s) * (1 - t) + (c[0] + (e[0] - c[0]) * s) * t;
        const z = (a[1] + (b[1] - a[1]) * s) * (1 - t) + (c[1] + (e[1] - c[1]) * s) * t;
        const g = Math.abs(2 * s - 1) ** 4 * (1 - t) ** 3;
        vi.push(x * (1 + g * 0.05), cao * t ** 1.45 + hat * g, z * (1 + g * 0.05));
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < M; i++) {
        const p = nen + j * (M + 1) + i;
        cs.push(p, p + 1, p + M + 2, p, p + M + 2, p + M + 1);
      }
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
  bg.setIndex(cs);
  bg.computeVertexNormals();
  const vien = new THREE.Color(mau).multiplyScalar(0.62).getHex();
  const g = gom(luoi(bg, mau, true));
  const day = Math.min(w, d) * 0.018;
  if (nocDai > 0.02) {
    g.add(hop(nocDai * 1.04, day * 3, day * 2, vien, 0, cao + day, 0));
    for (const s of [-1, 1]) g.add(thanh([(s * nocDai) / 2, cao + day, 0], [s * (nocDai / 2 + day * 2), cao + day * 7, 0], day, vien, 5, day * 0.4));
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const ds: Diem[] = [];
      for (let j = 0; j <= N; j++) {
        const t = j / N;
        const k = 1 + (1 - t) ** 3 * 0.05;
        ds.push([sx * ((w / 2) * (1 - t) + (nocDai / 2) * t) * k, cao * t ** 1.45 + hat * (1 - t) ** 3 + day * 0.5, sz * (d / 2) * (1 - t) * k]);
      }
      g.add(ong(ds, day, vien, 8, 4));
    }
  g.position.y = y;
  return g;
}

/** Mái hai dốc thẳng, nóc chạy dọc trục X. */
export function maiDoc(w: number, d: number, cao: number, mau: number, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = dun([[-d / 2, 0], [d / 2, 0], [0, cao]], w, mau);
  m.rotation.y = Math.PI / 2;
  return dat(m, x, y, z);
}

/** Mặt nước hình tròn có vài gợn sáng. */
export function nuoc(r: number, y = 0, mau = 0x3f8fb0, day = 0.12): THREE.Group {
  const g = gom(tru(r, r * 0.97, day, mau, 0, y - day / 2, 0, 40));
  const sang = new THREE.Color(mau).lerp(new THREE.Color(0xffffff), 0.35).getHex();
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const k = r * (0.35 + 0.55 * ((i * 0.37) % 1));
    g.add(hop(r * 0.14, 0.012, r * 0.016, sang, Math.cos(a) * k, y + 0.007, Math.sin(a) * k));
  }
  return g;
}

export function cay(h: number, x: number, z: number, y = 0, tan = 0x3f8a4a): THREE.Group {
  return dat(
    gom(tru(h * 0.05, h * 0.07, h * 0.5, 0x6d4a2c, 0, h * 0.25, 0, 6), cau(h * 0.28, tan, 0, h * 0.62, 0, [1, 0.9, 1], 1), cau(h * 0.2, tan, h * 0.16, h * 0.78, h * 0.05, [1, 0.9, 1], 1)),
    x, y, z,
  );
}

const DOAN: Record<string, string> = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abfgcd" };
/** Dãy chữ số ghép từ thanh thẳng, tâm ở gốc, mặt hướng +Z. */
export function chuSo(s: string, cao: number, mau: number, day = 0.02): THREE.Group {
  const g = gom();
  const r = cao * 0.5;
  const n = cao * 0.14;
  const V: Record<string, [number, number, boolean]> = {
    a: [0, cao / 2, true], g: [0, 0, true], d: [0, -cao / 2, true],
    f: [-r / 2, cao / 4, false], b: [r / 2, cao / 4, false], e: [-r / 2, -cao / 4, false], c: [r / 2, -cao / 4, false],
  };
  [...s].forEach((c, i) => {
    const x0 = (i - (s.length - 1) / 2) * cao * 0.8;
    for (const k of DOAN[c]) {
      const [x, y, ngang] = V[k];
      g.add(hop(ngang ? r + n : n, ngang ? n : r + n, day, mau, x0 + x, y, 0));
    }
  });
  return g;
}
