// Bộ vẽ 3D bằng CPU lên canvas 2D, dùng khi trình duyệt không có WebGL.
//
// Chrome thật của chủ dự án mất WebGL (đo 2026-12-24 và 2026-12-25) nên mô hình
// chỉ vẽ bằng WebGL thì ô mô hình để trống. Three.js đã bỏ CanvasRenderer. Mô hình ở đây chỉ có vài nghìn tam giác tô màu phẳng: đủ nhỏ
// để tô từng điểm ảnh có bộ đệm độ sâu mà vẫn giữ nhịp khung hình.
import * as THREE from "three";

interface Manh {
  dinh: Float32Array;
  chiSo: ArrayLike<number> | null;
  soTamGiac: number;
}

const khoManh = new WeakMap<THREE.BufferGeometry, Manh>();
function manhCua(g: THREE.BufferGeometry): Manh {
  let m = khoManh.get(g);
  if (!m) {
    const p = g.getAttribute("position");
    m = { dinh: p.array as Float32Array, chiSo: g.index?.array ?? null, soTamGiac: (g.index?.count ?? p.count) / 3 };
    khoManh.set(g, m);
  }
  return m;
}

/** Độ sáng tuyến tính 0–1 sang sRGB 0–255. */
const SRGB = Uint8Array.from({ length: 1025 }, (_, i) => {
  const x = i / 1024;
  return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
});
const sang = (x: number): number => SRGB[x >= 1 ? 1024 : (x * 1024) | 0];

interface Den {
  x: number;
  y: number;
  z: number;
  k: number;
}

export class BoVeMem {
  readonly domElement: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private anh!: ImageData;
  private mau!: Uint32Array;
  private sau!: Float32Array;
  private man = new Float32Array(0);
  private gioi = new Float32Array(0);
  private mvp = new THREE.Matrix4();

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Trình duyệt không cấp canvas 2D");
    this.domElement = canvas;
    this.ctx = ctx;
    this.setSize(canvas.width, canvas.height);
  }

  /** Kích thước tính bằng điểm ảnh của bộ đệm, không phải điểm ảnh CSS. */
  setSize(w: number, h: number): void {
    const c = this.domElement;
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    this.anh = this.ctx.createImageData(c.width, c.height);
    this.mau = new Uint32Array(this.anh.data.buffer);
    this.sau = new Float32Array(c.width * c.height);
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    this.mau.fill(0);
    this.sau.fill(Infinity);

    let nen = 0;
    const den: Den[] = [];
    const dac: THREE.Mesh[] = [];
    const trong: THREE.Mesh[] = [];
    const v = new THREE.Vector3();
    scene.traverseVisible((o) => {
      if (o instanceof THREE.AmbientLight) nen += o.intensity / Math.PI;
      else if (o instanceof THREE.DirectionalLight) {
        v.setFromMatrixPosition(o.matrixWorld).normalize();
        den.push({ x: v.x, y: v.y, z: v.z, k: o.intensity / Math.PI });
      } else if (o instanceof THREE.Mesh) {
        (vatLieu(o).transparent ? trong : dac).push(o);
      }
    });

    const chieu = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const mat = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    for (const m of dac) this.veLuoi(m, chieu, mat, nen, den);
    for (const m of trong) this.veLuoi(m, chieu, mat, nen, den);
    this.ctx.putImageData(this.anh, 0, 0);
  }

  private veLuoi(luoi: THREE.Mesh, chieu: THREE.Matrix4, mat: THREE.Vector3, nen: number, den: Den[]): void {
    const { dinh, chiSo, soTamGiac } = manhCua(luoi.geometry);
    const n = dinh.length / 3;
    if (this.man.length < n * 3) {
      this.man = new Float32Array(n * 3);
      this.gioi = new Float32Array(n * 3);
    }
    const { man, gioi } = this;
    const W = this.domElement.width;
    const H = this.domElement.height;
    const w = luoi.matrixWorld.elements;
    const p = this.mvp.multiplyMatrices(chieu, luoi.matrixWorld).elements;
    for (let i = 0; i < n * 3; i += 3) {
      const x = dinh[i];
      const y = dinh[i + 1];
      const z = dinh[i + 2];
      gioi[i] = w[0] * x + w[4] * y + w[8] * z + w[12];
      gioi[i + 1] = w[1] * x + w[5] * y + w[9] * z + w[13];
      gioi[i + 2] = w[2] * x + w[6] * y + w[10] * z + w[14];
      const c = p[3] * x + p[7] * y + p[11] * z + p[15];
      // Đỉnh nằm sau mắt nhìn: đánh dấu để bỏ tam giác chứa nó.
      man[i + 2] = c > 0.05 ? (p[2] * x + p[6] * y + p[10] * z + p[14]) / c : NaN;
      man[i] = ((p[0] * x + p[4] * y + p[8] * z + p[12]) / c + 1) * 0.5 * W;
      man[i + 1] = (1 - (p[1] * x + p[5] * y + p[9] * z + p[13]) / c) * 0.5 * H;
    }

    const vl = vatLieu(luoi);
    const { r, g, b } = vl.color;
    const phatSang = vl instanceof THREE.MeshBasicMaterial;
    const haiMat = vl.side === THREE.DoubleSide;
    const dam = vl.transparent ? vl.opacity : 1;
    // Ma trận có định thức âm (phép lật gương) đảo chiều đỉnh của tam giác.
    const lat = luoi.matrixWorld.determinant() < 0 ? -1 : 1;

    for (let t = 0; t < soTamGiac; t++) {
      const a = 3 * (chiSo ? chiSo[t * 3] : t * 3);
      const e = 3 * (chiSo ? chiSo[t * 3 + 1] : t * 3 + 1);
      const f = 3 * (chiSo ? chiSo[t * 3 + 2] : t * 3 + 2);
      const ux = gioi[e] - gioi[a];
      const uy = gioi[e + 1] - gioi[a + 1];
      const uz = gioi[e + 2] - gioi[a + 2];
      const vx = gioi[f] - gioi[a];
      const vy = gioi[f + 1] - gioi[a + 1];
      const vz = gioi[f + 2] - gioi[a + 2];
      let nx = (uy * vz - uz * vy) * lat;
      let ny = (uz * vx - ux * vz) * lat;
      let nz = (ux * vy - uy * vx) * lat;
      const dai = Math.hypot(nx, ny, nz);
      if (dai < 1e-12) continue;
      const nhin = nx * (mat.x - gioi[a]) + ny * (mat.y - gioi[a + 1]) + nz * (mat.z - gioi[a + 2]);
      if (nhin <= 0 && !haiMat) continue;
      const chia = (nhin < 0 ? -1 : 1) / dai;
      nx *= chia;
      ny *= chia;
      nz *= chia;
      let k = 1;
      if (!phatSang) {
        k = nen;
        for (const d of den) k += d.k * Math.max(0, nx * d.x + ny * d.y + nz * d.z);
      }
      this.toTamGiac(a, e, f, sang(r * k), sang(g * k), sang(b * k), dam);
    }
  }

  private toTamGiac(a: number, b: number, c: number, r: number, g: number, bl: number, dam: number): void {
    const { man, mau, sau } = this;
    const W = this.domElement.width;
    const H = this.domElement.height;
    const ax = man[a];
    const ay = man[a + 1];
    const az = man[a + 2];
    const bx = man[b];
    const by = man[b + 1];
    const bz = man[b + 2];
    const cx = man[c];
    const cy = man[c + 1];
    const cz = man[c + 2];
    const dt = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    // NaN khi có đỉnh sau mắt nhìn: phép so sánh cho false và bỏ tam giác.
    if (!(Math.abs(dt) > 1e-6) || !(az + bz + cz < 3)) return;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
    const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    const zx = ((bz - az) * (cy - ay) - (cz - az) * (by - ay)) / dt;
    const zy = ((cz - az) * (bx - ax) - (bz - az) * (cx - ax)) / dt;
    const dac = (255 << 24) | (bl << 16) | (g << 8) | r;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      let trai = Infinity;
      let phai = -Infinity;
      for (let i = 0; i < 3; i++) {
        const x1 = i === 0 ? ax : i === 1 ? bx : cx;
        const q1 = i === 0 ? ay : i === 1 ? by : cy;
        const x2 = i === 0 ? bx : i === 1 ? cx : ax;
        const q2 = i === 0 ? by : i === 1 ? cy : ay;
        if (q1 <= py === q2 <= py) continue;
        const x = x1 + ((py - q1) / (q2 - q1)) * (x2 - x1);
        if (x < trai) trai = x;
        if (x > phai) phai = x;
      }
      const x0 = Math.max(0, Math.ceil(trai - 0.5));
      const xn = Math.min(W - 1, Math.ceil(phai - 0.5) - 1);
      let z = az + (x0 + 0.5 - ax) * zx + (py - ay) * zy;
      for (let o = y * W + x0, het = y * W + xn; o <= het; o++, z += zx) {
        if (z >= sau[o]) continue;
        if (dam === 1) {
          sau[o] = z;
          mau[o] = dac;
          continue;
        }
        const cu = mau[o];
        const ca = (cu >>> 24) / 255;
        const ra = dam + ca * (1 - dam);
        const tron = (moi: number, xua: number): number => (moi * dam + xua * ca * (1 - dam)) / ra;
        mau[o] =
          (Math.round(ra * 255) << 24) |
          (tron(bl, (cu >> 16) & 255) << 16) |
          (tron(g, (cu >> 8) & 255) << 8) |
          tron(r, cu & 255);
      }
    }
  }
}

type VatLieu = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
/** Mọi mô hình của trang dùng một vật liệu cho mỗi lưới. */
const vatLieu = (m: THREE.Mesh): VatLieu => m.material as VatLieu;
