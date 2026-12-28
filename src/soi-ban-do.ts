// Khung soi một ảnh bản đồ: lăn chuột để phóng, kéo để dời, phím mũi tên và +/−.
// Vùng đang xem viết được thành chuỗi «x,y,rộng» theo phần nghìn của ảnh để dẫn lại.
export interface KhungSoi {
  dat(vung: string): void;
  vung(): string;
  phong(k: number): void;
  toanCanh(): void;
  /** Gọi mỗi khi vùng nhìn đổi do người xem. */
  khiDoi: (() => void) | null;
}

export function ganSoi(o: HTMLElement, anh: HTMLImageElement): KhungSoi {
  let z = 1;
  let x = 0;
  let y = 0;
  const co = (): { W: number; H: number; w: number; h: number } => {
    const W = o.clientWidth || 1;
    const H = o.clientHeight || 1;
    const tl = (anh.naturalWidth || 4) / (anh.naturalHeight || 3);
    const w = Math.min(W, H * tl);
    return { W, H, w, h: w / tl };
  };
  const ve = (): void => {
    const { W, H, w, h } = co();
    const gioi = (v: number, dai: number, khung: number): number => (dai <= khung ? (khung - dai) / 2 : Math.min(0, Math.max(khung - dai, v)));
    x = gioi(x, w * z, W);
    y = gioi(y, h * z, H);
    Object.assign(anh.style, { position: "absolute", left: "0", top: "0", maxWidth: "none", maxHeight: "none", width: `${w * z}px`, height: `${h * z}px`, transform: `translate(${x}px,${y}px)` });
  };
  const khung: KhungSoi = {
    khiDoi: null,
    dat(v) {
      const [a, b, r] = v.split(",").map(Number);
      if (![a, b, r].every(Number.isFinite) || r <= 0) return khung.toanCanh();
      const { W, w, h } = co();
      z = Math.min(16, Math.max(1, W / ((r / 1000) * w)));
      x = -(a / 1000) * w * z;
      y = -(b / 1000) * h * z;
      ve();
    },
    vung() {
      const { W, w, h } = co();
      return [(-x / (w * z)) * 1000, (-y / (h * z)) * 1000, (W / (w * z)) * 1000].map((v) => Math.round(v)).join(",");
    },
    phong(k) {
      const { W, H } = co();
      phongTai(W / 2, H / 2, k);
    },
    toanCanh() {
      z = 1;
      x = y = 0;
      ve();
      khung.khiDoi?.();
    },
  };
  function phongTai(px: number, py: number, k: number): void {
    const moi = Math.min(16, Math.max(1, z * k));
    x = px - ((px - x) * moi) / z;
    y = py - ((py - y) * moi) / z;
    z = moi;
    ve();
    khung.khiDoi?.();
  }
  o.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = o.getBoundingClientRect();
    phongTai(e.clientX - r.left, e.clientY - r.top, e.deltaY > 0 ? 1 / 1.2 : 1.2);
  }, { passive: false });
  const ngon = new Map<number, [number, number]>();
  o.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("button")) return;
    ngon.set(e.pointerId, [e.clientX, e.clientY]);
    o.setPointerCapture(e.pointerId);
  });
  o.addEventListener("pointermove", (e) => {
    const cu = ngon.get(e.pointerId);
    if (!cu) return;
    const xa = (): number => {
      const [a, b] = [...ngon.values()];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
    const truoc = ngon.size === 2 ? xa() : 0;
    ngon.set(e.pointerId, [e.clientX, e.clientY]);
    if (truoc) {
      const [a, b] = [...ngon.values()];
      const r = o.getBoundingClientRect();
      return phongTai((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, xa() / truoc);
    }
    x += e.clientX - cu[0];
    y += e.clientY - cu[1];
    ve();
    khung.khiDoi?.();
  });
  const tha = (e: PointerEvent): void => void ngon.delete(e.pointerId);
  o.addEventListener("pointerup", tha);
  o.addEventListener("pointercancel", tha);
  o.addEventListener("keydown", (e) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] };
    if (e.key === "+" || e.key === "=") khung.phong(1.3);
    else if (e.key === "-") khung.phong(1 / 1.3);
    else if (e.key === "0") khung.toanCanh();
    else if (d[e.key]) {
      x += d[e.key][0];
      y += d[e.key][1];
      ve();
      khung.khiDoi?.();
    } else return;
    e.preventDefault();
  });
  new ResizeObserver(ve).observe(o);
  if (!anh.complete) anh.addEventListener("load", ve, { once: true });
  ve();
  return khung;
}
