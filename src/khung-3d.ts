// Khung xem mô hình 3D dùng chung: màn «Mô hình 3D», hồ sơ tỉnh, hành trình.
//
// Có WebGL thì vẽ bằng Three.js; không có thì vẽ bằng CPU (ve-mem-3d.ts), cùng
// ánh sáng và góc nhìn. Kéo để xoay, lăn chuột hoặc phím +/− để phóng, phím mũi
// tên để xoay bằng bàn phím.
import * as THREE from "three";
import { BoVeMem } from "./ve-mem-3d";

export interface MoHinh {
  build(): THREE.Group;
  animate?: (g: THREE.Group, t: number) => void;
  /** Góc nhìn lúc mở, radian: quay quanh trục đứng, nghiêng về phía người xem. */
  yaw?: number;
  pitch?: number;
}
export interface TuyChon {
  /** Tên đọc cho trình đọc màn hình. Có thì khung nhận tiêu điểm bàn phím. */
  nhan?: string;
  /** Chấp nhận cả WebGL chạy bằng phần mềm (chậm hơn bộ vẽ CPU của trang). */
  nhanWebglPhanMem?: boolean;
  /** Lăn chuột để phóng. Tắt ở khung nằm giữa trang cuộn. */
  lanChuot?: boolean;
}
export interface Khung3D {
  dispose(): void;
  /** Bật hoặc tắt tự xoay; trả về trạng thái mới. */
  doiTuXoay(): boolean;
  phong(heSo: number): void;
  readonly tuXoay: boolean;
  readonly cachVe: "webgl" | "cpu";
}

const FOV = 38;
const YAW = 0.5;
const PITCH = 0.2;
const GIAM = "(prefers-reduced-motion: reduce)";

interface San {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  xoay: THREE.Group;
  model: THREE.Group;
  banKinh: number;
  /** [bán kính xa nhất tới trục quay, độ cao] theo từng lát ngang của mô hình. */
  vien: [number, number][];
}

function dungSan(def: MoHinh): San {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const chinh = new THREE.DirectionalLight(0xffffff, 2.1);
  chinh.position.set(3, 5, 4);
  const phu = new THREE.DirectionalLight(0xffffff, 0.7);
  phu.position.set(-4, 2, -3);
  scene.add(chinh, phu);

  const xoay = new THREE.Group();
  scene.add(xoay);
  const model = def.build();
  xoay.add(model);
  const hop = new THREE.Box3().setFromObject(model);
  model.position.sub(hop.getCenter(new THREE.Vector3()));
  const co = hop.getSize(new THREE.Vector3());

  const LAT = 12;
  const xaNhat = new Array<number>(LAT + 1).fill(0);
  const p = new THREE.Vector3();
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const vt = o.geometry.getAttribute("position");
    for (let i = 0; i < vt.count; i++) {
      p.fromBufferAttribute(vt, i).applyMatrix4(o.matrixWorld);
      const k = Math.round((p.y / co.y + 0.5) * LAT);
      if (k >= 0 && k <= LAT) xaNhat[k] = Math.max(xaNhat[k], Math.hypot(p.x, p.z));
    }
  });
  const vien = xaNhat.map((r, k): [number, number] => [r, (k / LAT - 0.5) * co.y]);

  const bong = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(co.x, co.z) * 0.5, 40),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14, depthWrite: false }),
  );
  bong.rotation.x = -Math.PI / 2;
  bong.position.y = -co.y / 2 - co.length() * 0.004;
  xoay.add(bong);

  // Trạng thái nghỉ, chụp sau khi căn giữa: hàm animate dao động quanh nó.
  model.traverse((o) => {
    o.userData.rest = { py: o.position.y, rx: o.rotation.x, rz: o.rotation.z, sy: o.scale.y };
  });
  return { scene, camera: new THREE.PerspectiveCamera(FOV, 1, 0.1, 400), xoay, model, banKinh: co.length() / 2, vien };
}

/** Đặt máy ở khoảng cách nhỏ nhất mà mô hình nằm trọn khung khi quay đủ vòng. */
function datMay(s: San, w: number, h: number, pitch: number, phong: number): void {
  const { camera, banKinh, vien } = s;
  const ty = Math.tan((FOV * Math.PI) / 360);
  const tx = (ty * w) / h;
  const [c, n] = [Math.cos(pitch), Math.sin(pitch)];
  /** Biên trên, dưới và ngang của hình chiếu khi máy cách tâm một khoảng `xa`. */
  const bien = (xa: number): [number, number, number] => {
    let [tren, duoi, ngang] = [-Infinity, Infinity, 0];
    for (const [r, y] of vien)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const z = r * Math.cos(a);
        const sau = Math.max(0.01, xa - (y * n + z * c));
        const cao = (y * c - z * n) / sau;
        tren = Math.max(tren, cao);
        duoi = Math.min(duoi, cao);
        ngang = Math.max(ngang, Math.abs(r * Math.sin(a)) / sau);
      }
    return [tren, duoi, ngang];
  };
  let gan = banKinh * 1.05;
  let xa = banKinh * 14;
  for (let i = 0; i < 20; i++) {
    const giua = (gan + xa) / 2;
    const [tren, duoi, ngang] = bien(giua);
    if (tren - duoi < 2 * ty * 0.92 && ngang < tx * 0.95) xa = giua;
    else gan = giua;
  }
  const [tren, duoi] = bien(xa);
  xa *= phong;
  camera.aspect = w / h;
  camera.position.set(0, 0, xa);
  camera.near = banKinh * 0.05;
  camera.far = xa + banKinh * 4;
  camera.updateProjectionMatrix();
  // Dời tâm khung theo tâm hình chiếu; camera vẫn nhìn vào trục quay.
  camera.projectionMatrix.elements[9] = (tren + duoi) / 2 / ty;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

function don(scene: THREE.Scene): void {
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    (o.material as THREE.Material).dispose();
  });
}

/** Vẽ một khung hình tĩnh lên canvas có sẵn. Luôn dùng CPU: lưới thẻ có vài
 *  chục hình, mỗi hình một ngữ cảnh WebGL thì vượt giới hạn của Chrome. */
export function veAnhTinh(canvas: HTMLCanvasElement, def: MoHinh): void {
  const s = dungSan(def);
  const pitch = def.pitch ?? PITCH;
  s.xoay.rotation.set(pitch, def.yaw ?? YAW, 0);
  datMay(s, canvas.width, canvas.height, pitch, 1);
  const bo = new BoVeMem(canvas);
  bo.render(s.scene, s.camera);
  don(s.scene);
}

export function moKhung3D(container: HTMLElement, def: MoHinh, tc: TuyChon = {}): Khung3D {
  const s = dungSan(def);
  const giam = matchMedia(GIAM).matches;
  let canvas = document.createElement("canvas");
  // Thử lấy ngữ cảnh trước khi dựng renderer: hàm dựng của Three.js ghi lỗi ra
  // console khi không lấy được.
  const gl = canvas.getContext("webgl2", {
    alpha: true, antialias: true, depth: true, failIfMajorPerformanceCaveat: !tc.nhanWebglPhanMem,
  });
  let webgl: THREE.WebGLRenderer | null = null;
  let mem: BoVeMem | null = null;
  if (gl) webgl = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  else {
    canvas = document.createElement("canvas");
    mem = new BoVeMem(canvas);
  }
  Object.assign(canvas.style, { width: "100%", height: "100%", display: "block", cursor: "grab", touchAction: "none" });
  if (tc.nhan) {
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", tc.nhan);
  }
  container.appendChild(canvas);

  let phong = 1;
  // Bộ vẽ CPU tô dày hơn cỡ hiển thị để khử răng cưa, rồi giảm nếu máy chậm.
  let day = 2;
  const doiCo = (): void => {
    const w = Math.max(1, container.clientWidth || 320);
    const h = Math.max(1, container.clientHeight || 320);
    if (webgl) {
      webgl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      webgl.setSize(w, h, false);
    }
    mem?.setSize(w * day, h * day);
    datMay(s, w, h, pitch, phong);
  };
  let yaw = def.yaw ?? YAW;
  let pitch = def.pitch ?? PITCH;
  doiCo();
  let tuXoay = !giam;
  let keo = false;
  let xCu = 0;
  let yCu = 0;
  let raf = 0;
  let trongKhung = true;
  let cham = 0;
  let truoc = performance.now();
  const t0 = truoc;

  const ve = (now: number): void => {
    raf = 0;
    if (!trongKhung) return;
    const dt = Math.min(0.1, (now - truoc) / 1000);
    truoc = now;
    if (tuXoay && !keo) yaw += dt * 0.4;
    s.xoay.rotation.set(pitch, yaw, 0);
    if (def.animate && !giam) def.animate(s.model, (now - t0) / 1000);
    if (webgl) webgl.render(s.scene, s.camera);
    else if (mem) {
      const b = performance.now();
      mem.render(s.scene, s.camera);
      cham = performance.now() - b > 14 ? cham + 1 : 0;
      if (cham > 5 && day > 1) {
        day = day > 1.5 ? 1.4 : 1;
        cham = 0;
        doiCo();
      }
    }
    if (tuXoay || (def.animate && !giam)) hen();
  };
  const hen = (): void => {
    if (!raf) raf = requestAnimationFrame(ve);
  };
  hen();

  const phongTheo = (k: number): void => {
    phong = Math.max(0.45, Math.min(1.8, phong * k));
    doiCo();
    hen();
  };
  const nghiengToi = (p: number): void => {
    pitch = Math.max(-1.2, Math.min(1.3, p));
    datMay(s, Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), pitch, phong);
  };

  const huy = new AbortController();
  const nghe = { signal: huy.signal };
  canvas.addEventListener("pointerdown", (e) => {
    keo = true;
    xCu = e.clientX;
    yCu = e.clientY;
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture(e.pointerId);
  }, nghe);
  canvas.addEventListener("pointermove", (e) => {
    if (!keo) return;
    yaw += (e.clientX - xCu) * 0.01;
    nghiengToi(pitch + (e.clientY - yCu) * 0.01);
    xCu = e.clientX;
    yCu = e.clientY;
    hen();
  }, nghe);
  const tha = (): void => {
    keo = false;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerup", tha, nghe);
  canvas.addEventListener("pointercancel", tha, nghe);
  if (tc.lanChuot)
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      phongTheo(e.deltaY > 0 ? 1.1 : 1 / 1.1);
    }, { ...nghe, passive: false });
  if (tc.nhan)
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") yaw -= 0.15;
      else if (e.key === "ArrowRight") yaw += 0.15;
      else if (e.key === "ArrowUp") nghiengToi(pitch - 0.12);
      else if (e.key === "ArrowDown") nghiengToi(pitch + 0.12);
      else if (e.key === "+" || e.key === "=") phongTheo(1 / 1.15);
      else if (e.key === "-") phongTheo(1.15);
      else return;
      e.preventDefault();
      hen();
    }, nghe);

  const io = new IntersectionObserver((ds) => {
    trongKhung = ds[ds.length - 1].isIntersecting;
    if (trongKhung) hen();
  }, { threshold: 0.01 });
  io.observe(container);
  const ro = new ResizeObserver(() => {
    doiCo();
    hen();
  });
  ro.observe(container);

  return {
    get tuXoay() {
      return tuXoay;
    },
    cachVe: webgl ? "webgl" : "cpu",
    doiTuXoay() {
      tuXoay = !tuXoay;
      truoc = performance.now();
      hen();
      return tuXoay;
    },
    phong: phongTheo,
    dispose() {
      trongKhung = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      huy.abort();
      don(s.scene);
      if (webgl) {
        webgl.dispose();
        // dispose() không trả ngữ cảnh WebGL về trình duyệt. Đo: tạo 24 ngữ cảnh
        // rồi chỉ bỏ tham chiếu thì Chrome tự thu hồi 9 cái, có thể trúng canvas
        // của bản đồ; gọi thêm forceContextLoss() thì 0 cái.
        webgl.forceContextLoss();
      }
      canvas.remove();
    },
  };
}
