// So sánh bản đồ xưa đã căn toạ độ với bản đồ nay: «Kéo màn» và «Kính lúp».
//
// Ảnh cũ là một lớp DOM đặt đúng bốn góc đã căn, cắt bằng clip-path. Lớp này nằm
// trên canvas nên che nhãn của MapLibre: nhãn hai quần đảo được vẽ lại ở trên cùng.
import "./so-sanh-ban-do.css";
import type maplibregl from "maplibre-gl";

type Goc = [[number, number], [number, number], [number, number], [number, number]];
export type KieuSoSanh = "man" | "kinh";

const DAO: [string, number, number][] = [
  ["Quần đảo Hoàng Sa<br>(Việt Nam)", 112.0, 16.5],
  ["Quần đảo Trường Sa<br>(Việt Nam)", 113.8, 9.6],
];

let tat: (() => void) | null = null;

export function tatSoSanh(): void {
  tat?.();
  tat = null;
}

export function batSoSanh(map: maplibregl.Map, anhUrl: string, goc: readonly (readonly [number, number])[], ten: string, kieu: KieuSoSanh): void {
  tatSoSanh();
  const g = goc as unknown as Goc;
  const o = document.createElement("div");
  o.className = `ssb ssb-${kieu}`;
  o.innerHTML = `<div class="ssb-lop"><img alt="" decoding="async"></div>${DAO.map(([t]) => `<b class="ssb-dao">${t}</b>`).join("")}
    ${kieu === "man" ? `<div class="ssb-keo" role="slider" tabindex="0" aria-label="Vị trí màn che bản đồ xưa" aria-valuemin="0" aria-valuemax="100"><i></i></div>` : ""}
    <p class="ssb-nhan"><span></span><button type="button">Thôi so sánh</button></p>`;
  const lay = <T extends Element>(s: string): T => o.querySelector<T>(s) as T;
  const lop = lay<HTMLElement>(".ssb-lop");
  const img = lay<HTMLImageElement>("img");
  img.src = anhUrl;
  lay<HTMLElement>(".ssb-nhan span").textContent = kieu === "man" ? `Trái: ${ten} · Phải: bản đồ nay` : `Trong kính: ${ten}`;
  map.getContainer().append(o);

  // Bốn góc chỉ khớp khi bản đồ nhìn thẳng từ trên, hướng bắc.
  const xoayDuoc = map.dragRotate.isEnabled();
  map.dragRotate.disable();
  map.touchZoomRotate.disableRotation();
  map.jumpTo({ bearing: 0, pitch: 0 });

  let vt = 50;
  let kx = o.clientWidth / 2;
  let ky = o.clientHeight / 2;
  const cat = (): void => {
    const r = lop.getBoundingClientRect();
    if (kieu === "man") {
      lop.style.clipPath = `inset(0 ${100 - vt}% 0 0)`;
      const k = lay<HTMLElement>(".ssb-keo");
      k.style.left = `${vt}%`;
      k.setAttribute("aria-valuenow", String(Math.round(vt)));
    } else lop.style.clipPath = `circle(${Math.min(r.width, r.height) * 0.24}px at ${kx}px ${ky}px)`;
  };
  const dat = (): void => {
    const a = map.project(g[0] as maplibregl.LngLatLike);
    const b = map.project(g[2] as maplibregl.LngLatLike);
    Object.assign(img.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${b.x - a.x}px`, height: `${b.y - a.y}px` });
    o.querySelectorAll<HTMLElement>(".ssb-dao").forEach((n, i) => {
      const p = map.project([DAO[i][1], DAO[i][2]]);
      n.style.left = `${p.x}px`;
      n.style.top = `${p.y}px`;
    });
    cat();
  };
  map.on("move", dat);
  map.on("resize", dat);
  const theoChuot = (e: PointerEvent): void => {
    if (kieu !== "kinh") return;
    const r = o.getBoundingClientRect();
    kx = e.clientX - r.left;
    ky = e.clientY - r.top;
    cat();
  };
  map.getContainer().addEventListener("pointermove", theoChuot);
  if (kieu === "man") {
    const k = lay<HTMLElement>(".ssb-keo");
    const di = (e: PointerEvent): void => {
      const r = o.getBoundingClientRect();
      vt = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      cat();
    };
    k.addEventListener("pointerdown", (e) => {
      k.setPointerCapture(e.pointerId);
      k.addEventListener("pointermove", di);
      k.addEventListener("pointerup", () => k.removeEventListener("pointermove", di), { once: true });
    });
    k.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      vt = Math.min(100, Math.max(0, vt + (e.key === "ArrowLeft" ? -4 : 4)));
      cat();
    });
  }
  lay<HTMLButtonElement>("button").addEventListener("click", tatSoSanh);
  dat();
  map.fitBounds([[Math.min(g[0][0], g[3][0]), Math.min(g[2][1], g[3][1])], [Math.max(g[1][0], g[2][0]), Math.max(g[0][1], g[1][1])]], { padding: 30, duration: 600 });
  tat = () => {
    map.off("move", dat);
    map.off("resize", dat);
    map.getContainer().removeEventListener("pointermove", theoChuot);
    if (xoayDuoc) map.dragRotate.enable();
    map.touchZoomRotate.enableRotation();
    o.remove();
  };
}
