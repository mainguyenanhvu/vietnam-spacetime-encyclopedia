// Trình xem model 3D low-poly ĐỘC LẬP cho panel hồ sơ tỉnh.
//
// Khác với landmarks3d.ts (chạy trong MapLibre custom layer, chia sẻ WebGL
// context của bản đồ), mô hình ở đây hiện trong khung xem riêng (khung-3d.ts):
// mô hình đặc trưng tỉnh (con vật, trái cây, món ăn, biểu tượng).
//
// TOÀN BỘ hình khối là mã gốc dựng từ primitive Three.js — KHÔNG tải asset
// ngoài (.glb/.obj/texture). Màu hoàn toàn bằng material.

import * as THREE from "three";
import { trau3D, voi3D } from "./con-vat-3d";
import { cau, dat, dun, gom, hop, luoi, ong, thanh, tru, vong, xoay, xoayTron, type Diem } from "./khoi-3d";
import { moKhung3D, type Khung3D, type MoHinh } from "./khung-3d";

// ── Bảng màu low-poly ────────────────────────────────────────────────────
const BRONZE = 0xb08d3e; // đồng (trống đồng, chim lạc)
const LYCHEE = 0xc0392b; // vỏ vải đỏ
const DRAGON = 0xe4467f; // vỏ thanh long hồng
const LEAF = 0x3f9d5a; // xanh lá (vảy thanh long, lá sen)
const LOTUS = 0xf2a6c2; // cánh sen hồng
const LOTUS_CORE = 0xe0c65a; // gương sen vàng
const BOWL = 0xf3f1ea; // bát sứ trắng ngà
const BROTH = 0xb5702a; // nước dùng phở
const NOODLE = 0xf5e6b8; // sợi phở
const WOOD = 0x8a5a2b; // gỗ (đũa)
const STEM = 0x5b7d3a; // cuống trái cây
const HAT = 0xe9d8a6; // lá nón

function mat(color: number, roughness = 0.85): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
}

function box(w: number, h: number, d: number, color: number): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
}

function cyl(rTop: number, rBot: number, h: number, color: number, seg = 8): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat(color));
}

function ball(r: number, color: number, detail = 1): THREE.Mesh {
  return new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(color));
}

// ── Con vật ────────────────────────────────────────────────────────────────

// Chim lạc — chim mỏ dài bay ngang (họa tiết trên trống đồng Đông Sơn).
function chimLac(): THREE.Group {
  const g = new THREE.Group();
  const body = ball(0.4, BRONZE);
  body.scale.set(1.6, 0.7, 0.7);
  body.position.y = 1.4;
  body.name = "chim-body";
  g.add(body);

  // Cổ + đầu vươn về phía trước.
  const neck = cyl(0.1, 0.14, 0.6, BRONZE, 6);
  neck.position.set(0.85, 1.6, 0);
  neck.rotation.z = -0.7;
  g.add(neck);
  const head = ball(0.16, BRONZE);
  head.position.set(1.15, 1.8, 0);
  g.add(head);

  // Mỏ dài nhọn.
  const beak = cyl(0.005, 0.08, 0.7, BRONZE, 5);
  beak.position.set(1.55, 1.78, 0);
  beak.rotation.z = Math.PI / 2 - 0.15;
  g.add(beak);

  // Đuôi dài xòe về sau.
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 4), mat(BRONZE));
  tail.position.set(-0.95, 1.42, 0);
  tail.rotation.z = Math.PI / 2 + 0.15;
  tail.name = "chim-tail";
  g.add(tail);

  // Đôi cánh giương lên như đang bay.
  for (const sz of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 4), mat(BRONZE));
    wing.position.set(0.05, 1.75, sz * 0.35);
    wing.rotation.set(sz * 0.9, 0, 0.2);
    wing.scale.set(1, 1, 0.4);
    wing.name = `chim-wing-${sz < 0 ? "L" : "R"}`;
    g.add(wing);
  }

  // Đôi chân dài.
  for (const sz of [-1, 1]) {
    const leg = cyl(0.02, 0.03, 0.8, BRONZE, 5);
    leg.position.set(0.1, 0.85, sz * 0.12);
    g.add(leg);
  }
  return g;
}

// ── Trái cây ─────────────────────────────────────────────────────────────

// Chùm vải: năm quả sần, hai lá, một quả bóc nửa vỏ.
function quaVai(): THREE.Group {
  const g = gom(ong([[0, 2.2, 0], [0.05, 1.85, 0], [0, 1.6, 0]], 0.045, WOOD, 8, 6));
  const qua: Diem[] = [[-0.5, 1.05, 0.1], [0.48, 1.1, 0.05], [0, 0.95, 0.5], [0.02, 1.15, -0.45]];
  for (const [x, y, z] of qua) {
    g.add(cau(0.42, LYCHEE, x, y, z, [1, 1.08, 1], 2), thanh([x, y + 0.4, z], [0, 1.72, 0], 0.025, STEM));
    for (let i = 0; i < 34; i++) {
      const cao = 1 - (2 * (i + 0.5)) / 34;
      const r = Math.sqrt(1 - cao * cao);
      g.add(cau(0.05, 0xa32a22, x + Math.cos(i * 2.4) * r * 0.42, y + cao * 0.45, z + Math.sin(i * 2.4) * r * 0.42, [1, 1, 1], 0));
    }
  }
  g.add(cau(0.36, 0xf7f3ec, 0.95, 0.4, 0.75, [1, 1.05, 1], 2), cau(0.4, LYCHEE, 0.95, 0.28, 0.75, [1, 0.72, 1], 2));
  for (const s of [-1, 1]) g.add(xoay(cau(0.5, LEAF, s * 0.55, 1.95, -0.1, [1.15, 0.07, 0.42], 2), 0.2, 0, s * -0.35));
  return g;
}

// Quả thanh long: vỏ hồng, tai lá xanh uốn cong ra ngoài, kèm một lát cắt.
function thanhLong(): THREE.Group {
  const g = gom(cau(0.75, DRAGON, 0, 1.05, 0, [0.95, 1.25, 0.95], 3));
  for (let i = 0; i < 20; i++) {
    const t = (i + 0.5) / 20;
    const goc = i * 2.4;
    const y = 1.05 + (t * 1.7 - 0.8) * 0.94;
    const r = 0.71 * Math.sqrt(Math.max(0.06, 1 - ((y - 1.05) / 0.94) ** 2));
    const [c, s] = [Math.cos(goc), Math.sin(goc)];
    g.add(thanh([c * r * 0.92, y - 0.08, s * r * 0.92], [c * (r + 0.1), y + 0.2, s * (r + 0.1)], 0.13, 0xd84a7c, 4, 0.07));
    g.add(thanh([c * (r + 0.09), y + 0.17, s * (r + 0.09)], [c * (r + 0.24), y + 0.42, s * (r + 0.24)], 0.07, 0x5fae54, 4, 0.01));
  }
  const lat = gom(tru(0.55, 0.55, 0.16, DRAGON, 0, 0, 0, 28), tru(0.49, 0.49, 0.17, 0xfbf8f4, 0, 0, 0, 28));
  for (let i = 0; i < 40; i++) lat.add(cau(0.018, 0x1d1b1a, Math.cos(i * 2.4) * 0.07 * Math.sqrt(i), 0.09, Math.sin(i * 2.4) * 0.07 * Math.sqrt(i), [1, 1, 1], 0));
  g.add(xoay(dat(lat, 0.95, 0.5, 0.85), 1.1, 0, -0.35));
  return g;
}

// ── Ẩm thực ──────────────────────────────────────────────────────────────

// Bát phở — bát sứ (lathe), nước dùng, sợi phở, hai đũa gác ngang.
function batPho(): THREE.Group {
  const g = new THREE.Group();

  // Thành bát bằng LatheGeometry (mặt cắt cong loe).
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.25, 0),
    new THREE.Vector2(0.55, 0.15),
    new THREE.Vector2(0.85, 0.55),
    new THREE.Vector2(0.95, 0.62),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), mat(BOWL, 0.4));
  bowl.material.side = THREE.DoubleSide;
  bowl.position.y = 0.75;
  g.add(bowl);

  // Mặt nước dùng.
  const broth = new THREE.Mesh(new THREE.CircleGeometry(0.82, 20), mat(BROTH, 0.3));
  broth.rotation.x = -Math.PI / 2;
  broth.position.y = 1.28;
  g.add(broth);

  // Vài lát sợi phở nổi trên mặt.
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const noodle = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.03, 5, 10, Math.PI * 1.2),
      mat(NOODLE),
    );
    noodle.position.set(Math.cos(ang) * 0.3, 1.31, Math.sin(ang) * 0.3);
    noodle.rotation.set(-Math.PI / 2, 0, ang);
    g.add(noodle);
  }

  // Hành lá (đốm xanh).
  const scallion = box(0.1, 0.04, 0.1, LEAF);
  scallion.position.set(0.15, 1.32, -0.15);
  g.add(scallion);

  // Hai chiếc đũa gác chéo miệng bát.
  for (const off of [-0.08, 0.08]) {
    const stick = cyl(0.02, 0.025, 1.4, WOOD, 5);
    stick.position.set(0.1 + off, 1.45, off);
    stick.rotation.set(0.3, 0.4, Math.PI / 2 - 0.35);
    g.add(stick);
  }

  // Ba làn khói mờ bốc lên (animate bay lên + tan trong animBatPho).
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
    );
    puff.position.set((i - 1) * 0.18, 1.4, 0);
    puff.name = `steam-${i}`;
    g.add(puff);
  }
  return g;
}

// ── Biểu tượng ───────────────────────────────────────────────────────────

// Trống đồng Đông Sơn: tang phình, lưng thắt, chân choãi; mặt trống có ngôi
// sao 14 cánh như trống Ngọc Lũ, các vành hoa văn và chim bay ngược kim đồng hồ.
function trongDong(): THREE.Group {
  const S = 0xd9b45a;
  const g = gom(xoayTron([[0.98, 0], [1, 0.05], [0.86, 0.32], [0.74, 0.6], [0.74, 0.98], [0.94, 1.18], [1.02, 1.42], [0.96, 1.58], [1.06, 1.62], [1.06, 1.67], [0, 1.67]], BRONZE, 36));
  for (const [r, y] of [[0.755, 0.66], [0.755, 0.9], [1.02, 1.36], [0.98, 1.24]]) g.add(xoay(vong(r, 0.014, S, 0, y, 0, 36), Math.PI / 2, 0, 0));
  const saoMat = dun(Array.from({ length: 28 }, (_, i): [number, number] => {
    const k = i % 2 ? 0.1 : 0.27;
    return [Math.cos((i * Math.PI) / 14) * k, Math.sin((i * Math.PI) / 14) * k];
  }), 0.03, S);
  g.add(xoay(dat(saoMat, 0, 1.68, 0), Math.PI / 2, 0, 0));
  for (const r of [0.33, 0.45, 0.76, 0.86, 0.96]) g.add(xoay(vong(r, 0.011, S, 0, 1.675, 0, 48), Math.PI / 2, 0, 0));
  for (let i = 0; i < 10; i++) {
    const chim = dun([[-0.13, 0], [-0.03, 0.03], [0.02, 0.09], [0.05, 0.02], [0.17, 0], [0.05, -0.02], [0.02, -0.08], [-0.03, -0.03]], 0.02, S);
    g.add(xoay(dat(gom(xoay(dat(chim, 0, 0, 0.605), Math.PI / 2, 0, 0)), 0, 1.68, 0), 0, (i * Math.PI) / 5, 0));
  }
  for (let i = 0; i < 40; i++) g.add(cau(0.022, S, Math.cos((i * Math.PI) / 20) * 0.91, 1.675, Math.sin((i * Math.PI) / 20) * 0.91, [1, 0.6, 1], 0));
  // Thuyền chạm quanh tang và bốn quai kép.
  for (let i = 0; i < 6; i++) {
    const thuyen = gom(dat(dun([[-0.24, 0.07], [-0.15, 0], [0.15, 0], [0.24, 0.07], [0.15, 0.04], [-0.15, 0.04]], 0.02, S), 0, 1.27, 1), ...[-0.08, 0, 0.08].map((x) => hop(0.02, 0.08, 0.02, S, x, 1.34, 1.01)));
    g.add(xoay(thuyen, 0, (i * Math.PI) / 3, 0));
  }
  for (const s of [-1, 1]) for (const z of [-0.12, 0.12]) g.add(ong([[s * 0.96, 1.2, z], [s * 1.14, 1.08, z], [s * 1.02, 0.84, z], [s * 0.76, 0.8, z]], 0.035, BRONZE, 12, 6));
  return g;
}

// Hoa sen: ba lớp cánh khum, gương sen có hạt, lá và nụ.
function hoaSen(): THREE.Group {
  const g = gom(ong([[0, 0, 0], [0.06, 0.5, 0], [0, 1.02, 0]], 0.05, LEAF, 10, 7), xoayTron([[0, 0.98], [0.16, 1], [0.3, 1.32], [0.3, 1.36], [0, 1.36]], LOTUS_CORE, 16));
  for (let i = 0; i < 7; i++) g.add(cau(0.035, 0x8a8a3a, i ? Math.cos(i * 1.047) * 0.18 : 0, 1.37, i ? Math.sin(i * 1.047) * 0.18 : 0, [1, 0.6, 1], 1));
  const lop: [number, number, number, number][] = [[9, 1.02, 0.95, 0xf7bcd2], [8, 0.62, 0.95, LOTUS], [7, 0.25, 0.88, 0xee8fb3]];
  lop.forEach(([n, xoe, dai, mau], k) => {
    for (let i = 0; i < n; i++) {
      // Cánh là mặt cong: khum theo chiều ngang, uốn vào ở đầu cánh.
      const vi: number[] = [];
      const cs: number[] = [];
      for (let a = 0; a <= 6; a++)
        for (let b = 0; b <= 4; b++) {
          const t = a / 6;
          const u = b / 2 - 1;
          const nghieng = xoe * (1 - 0.45 * t * t);
          const x = u * 0.27 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7;
          vi.push(x, t * dai * Math.cos(nghieng), 0.12 + t * dai * Math.sin(nghieng) - 0.12 * u * u * Math.sin(Math.PI * t));
        }
      for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
        const p = a * 5 + b;
        cs.push(p, p + 1, p + 6, p, p + 6, p + 5);
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute("position", new THREE.Float32BufferAttribute(vi, 3));
      bg.setIndex(cs);
      g.add(xoay(dat(luoi(bg, mau, true), 0, 1, 0), 0, (i * 2 * Math.PI) / n + k * 0.35, 0));
    }
  });
  const la = (r: number, x: number, y: number, z: number): THREE.Group => gom(dat(xoayTron([[0, 0], [r * 0.5, 0.05], [r * 0.85, 0.04], [r, 0.16]], LEAF, 18), x, y, z), thanh([x, 0, z], [x, y, z], 0.04, STEM));
  g.add(la(0.75, -0.95, 0.42, 0.45), la(0.6, 0.95, 0.25, -0.5), thanh([0.75, 0, 0.6], [0.85, 1.05, 0.7], 0.035, STEM), cau(0.17, 0xee8fb3, 0.86, 1.22, 0.71, [1, 1.5, 1], 2), tru(1.75, 1.7, 0.06, 0x4f8f97, 0, 0, 0, 36));
  return g;
}

// Nón lá — chóp nón (cone), vành đáy và quai nón.
function nonLa(): THREE.Group {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.3, 18, 1, true), mat(HAT, 0.6));
  cone.material.side = THREE.DoubleSide;
  cone.position.y = 1.0;
  g.add(cone);

  const brim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.04, 6, 20), mat(HAT, 0.6));
  brim.rotation.x = Math.PI / 2;
  brim.position.y = 0.36;
  g.add(brim);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mat(WOOD));
  tip.position.y = 1.68;
  g.add(tip);

  // Quai nón (nửa vòng dưới vành).
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.02, 5, 16, Math.PI),
    mat(0xd94c6a),
  );
  strap.position.y = 0.36;
  g.add(strap);
  return g;
}

// ── Hoạt cảnh thủ tục (procedural animation) ───────────────────────────────
// Mỗi hàm nhận (model, t) với t = giây trôi qua, đọc trạng thái nghỉ đã chụp ở
// obj.userData.rest (đặt lúc mount) để dao động quanh vị trí gốc. KHÔNG tạo/huỷ
// object mỗi frame — chỉ chỉnh transform/opacity của bộ phận đã đặt tên.

interface Rest { py: number; rx: number; rz: number; sy: number }

function restOf(o: THREE.Object3D): Rest {
  return (o.userData.rest as Rest) ?? { py: o.position.y, rx: o.rotation.x, rz: o.rotation.z, sy: o.scale.y };
}

// Con trâu: thân thở phồng nhẹ, đuôi phe phẩy, đầu gật khẽ.
function animTrau(g: THREE.Group, t: number): void {
  const body = g.getObjectByName("trau-body");
  if (body) body.scale.y = restOf(body).sy * (1 + Math.sin(t * 1.6) * 0.03);
  const tail = g.getObjectByName("trau-tail");
  if (tail) tail.rotation.z = restOf(tail).rz + Math.sin(t * 3) * 0.35;
  const head = g.getObjectByName("trau-head");
  if (head) head.position.y = restOf(head).py + Math.sin(t * 1.6 + 1) * 0.03;
}

// Con voi: thân thở, hai tai phe phẩy.
function animVoi(g: THREE.Group, t: number): void {
  const body = g.getObjectByName("voi-body");
  if (body) body.scale.y = restOf(body).sy * (1 + Math.sin(t * 1.3) * 0.025);
  for (const s of [-1, 1]) {
    const ear = g.getObjectByName(`voi-ear-${s < 0 ? "L" : "R"}`);
    if (ear) ear.rotation.y = s * (0.5 + Math.sin(t * 2.5) * 0.22);
  }
}

// Chim lạc: cả thân bồng bềnh như đang bay, hai cánh vỗ ngược chiều, đuôi vẫy.
function animChim(g: THREE.Group, t: number): void {
  g.position.y = restOf(g).py + Math.sin(t * 3) * 0.06;
  const flap = Math.sin(t * 7);
  for (const s of [-1, 1]) {
    const w = g.getObjectByName(`chim-wing-${s < 0 ? "L" : "R"}`);
    if (w) w.rotation.x = restOf(w).rx + s * flap * 0.55;
  }
  const tail = g.getObjectByName("chim-tail");
  if (tail) tail.rotation.z = restOf(tail).rz + Math.sin(t * 7) * 0.08;
}

// Trái cây treo cành: đung đưa quanh trục z + nhún nhẹ lên xuống.
function animSway(g: THREE.Group, t: number): void {
  g.rotation.z = Math.sin(t * 1.2) * 0.05;
  g.position.y = restOf(g).py + Math.sin(t * 1.6) * 0.03;
}

// Bát phở: ba làn khói bay lên rồi tan (opacity giảm), phóng to dần.
function animPho(g: THREE.Group, t: number): void {
  for (let i = 0; i < 3; i++) {
    const s = g.getObjectByName(`steam-${i}`) as THREE.Mesh | undefined;
    if (!s) continue;
    const p = (t * 0.35 + i / 3) % 1;
    s.position.y = restOf(s).py + p * 0.9;
    s.scale.setScalar(0.6 + p * 0.9);
    const m = s.material as THREE.MeshBasicMaterial;
    m.opacity = 0.3 * (1 - p);
  }
}

// ── Registry ─────────────────────────────────────────────────────────────

export type ModelGroup = "con-vat" | "trai-cay" | "am-thuc" | "bieu-tuong";

export interface SketchfabCc {
  uid: string;
  license: string; // slug: by | by-nc | cc0 | by-sa …
  author: string;
}

export interface Model3DDef extends MoHinh {
  id: string;
  ten: string;
  nhom: ModelGroup;
  /** Mô hình 3D thật (license tự do) nhúng qua Sketchfab iframe — có thì UI cho xem «mô hình thật». */
  sketchfab?: SketchfabCc;
}

export const MODELS3D: Model3DDef[] = [
  { id: "con-trau", ten: "Con trâu", nhom: "con-vat", build: trau3D, animate: animTrau, sketchfab: { uid: "52704a4f28eb437694affaed27dec3cb", license: "by", author: "kenchoo" } },
  { id: "con-voi", ten: "Con voi", nhom: "con-vat", build: () => voi3D(false), animate: animVoi, sketchfab: { uid: "2aeeb8958bc64240962b093705abffdf", license: "by-nc", author: "Jérémie Louvetz" } },
  { id: "chim-lac", ten: "Chim lạc", nhom: "con-vat", build: chimLac, animate: animChim },
  { id: "qua-vai", ten: "Quả vải", nhom: "trai-cay", build: quaVai, animate: animSway },
  { id: "thanh-long", ten: "Quả thanh long", nhom: "trai-cay", build: thanhLong, animate: animSway },
  { id: "bat-pho", ten: "Bát phở", nhom: "am-thuc", build: batPho, animate: animPho },
  { id: "trong-dong", ten: "Trống đồng Đông Sơn", nhom: "bieu-tuong", build: trongDong, pitch: 0.55, sketchfab: { uid: "c91e55f6db8742f09ad2d5815ca6b749", license: "by", author: "Aaannnn" } },
  { id: "hoa-sen", ten: "Hoa sen", nhom: "bieu-tuong", build: hoaSen, sketchfab: { uid: "771bfb8b865d47ba96b1ebb333029cfd", license: "by", author: "Alexander Ruletik" } },
  { id: "non-la", ten: "Nón lá", nhom: "bieu-tuong", build: nonLa },
];

// ── Trình xem ────────────────────────────────────────────────────────────

/** Nhúng một mô hình vào `container`. `modelId` không khớp thì dùng mô hình đầu tiên. */
export function mountModel3D(container: HTMLElement, modelId: string): Khung3D {
  return moKhung3D(container, MODELS3D.find((m) => m.id === modelId) ?? MODELS3D[0]);
}
