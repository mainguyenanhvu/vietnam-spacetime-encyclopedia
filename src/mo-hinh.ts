// Màn «Mô hình 3D»: công trình, bảo vật, khí tài, truyện và nhân vật dựng khối,
// xoay được bằng chuột, ngón tay hoặc bàn phím; có lời giới thiệu và nguồn.
import "./mo-hinh.css";
import { esc } from "./util/html";
import { escVan, escVanKho } from "./popup-noi-dung";
import { normalizeVi } from "./search";
import { svgNet } from "./bieu-tuong";
import { dangKyManHinh, dongManHinh, ghiDiaChi, moManHinh } from "./man-hinh";
import { napBoDung, napDanhMuc3D, type DanhMuc3D, type MucMoHinh } from "./mo-hinh-kho";
import type { Khung3D } from "./khung-3d";

interface CauHinh {
  bayToi: (lon: number, lat: number) => void;
}

let CFG: CauHinh | null = null;
let d: DanhMuc3D | null = null;
let goc: HTMLElement | null = null;
let dang: MucMoHinh | null = null;
let khung: Khung3D | null = null;
let io: IntersectionObserver | null = null;
let loc = { nhom: "", chu: "" };
let cuon = 0;

const RONG = 480;
const CAO = 360;
const anh = new Map<string, HTMLCanvasElement>();
let hangDoi: string[] = [];
let dangVe = false;

/** Vẽ lần lượt từng hình thẻ, nhường luồng chính giữa hai hình. */
async function veHangDoi(): Promise<void> {
  if (dangVe) return;
  dangVe = true;
  try {
    for (let id = hangDoi.shift(); id !== undefined; id = hangDoi.shift()) {
      const m = d?.muc.find((x) => x.id === id);
      const o = goc?.querySelector<HTMLElement>(`[data-hinh="${id}"]`);
      if (!m || !o || o.firstElementChild) continue;
      const [def, { veAnhTinh }] = await Promise.all([napBoDung(m), import("./khung-3d")]);
      if (!def) continue;
      const c = document.createElement("canvas");
      c.width = RONG;
      c.height = CAO;
      veAnhTinh(c, def);
      anh.set(id, c);
      if (o.isConnected) o.replaceChildren(c);
      await new Promise((xong) => setTimeout(xong, 0));
    }
  } finally {
    dangVe = false;
  }
}

const dsLoc = (): MucMoHinh[] => {
  const q = normalizeVi(loc.chu);
  return (d?.muc ?? []).filter((m) => (!loc.nhom || m.nhom === loc.nhom) && (!q || m.tim.includes(q)));
};

function dongKhung(): void {
  khung?.dispose();
  khung = null;
  dang = null;
}

function veKho(): void {
  if (!goc || !d) return;
  dongKhung();
  goc.innerHTML = `<div class="mh-trong"><header class="nv-dau"><div><h2>Mô hình 3D</h2>
      <p>${d.muc.length} mô hình dựng khối. Chọn một mô hình để xoay, phóng to và đọc lời giới thiệu.</p><button type="button" class="nv-nut nv-nut-chinh" data-man="bao-tang">Đi dạo trong bảo tàng 3D</button></div>
      <label class="nv-tim">${svgNet("tim-kiem", 20)}<input type="search" id="m3-o" value="${esc(loc.chu)}" placeholder="Ví dụ: Khuê Văn Các, trống đồng" aria-label="Tìm mô hình"></label></header>
    <div class="nv-truc tr-loai" role="group" aria-label="Nhóm mô hình">${[{ id: "", ten: "Tất cả" }, ...d.nhom].map((n) => `<button type="button" class="nv-ky" data-nhom="${n.id}" aria-pressed="${n.id === loc.nhom}">${esc(n.ten)} <small>${n.id ? d!.muc.filter((m) => m.nhom === n.id).length : d!.muc.length}</small></button>`).join("")}</div>
    <div class="m3-luoi" id="m3-ds"></div></div>`;
  veLuoi();
  goc.scrollTop = cuon;
}
function veLuoi(): void {
  const o = goc?.querySelector("#m3-ds");
  if (!o) return;
  io?.disconnect();
  hangDoi = [];
  o.innerHTML =
    dsLoc().map((m) => `<button type="button" class="m3-the" data-mo="${m.id}"><span class="m3-hinh" data-hinh="${m.id}"></span><span class="m3-chu"><b>${escVan(m.ten)}</b><small>${escVan(m.nam)}</small></span></button>`).join("") ||
    `<p class="mh-tai">Không có mô hình khớp với từ đã gõ.</p>`;
  io = new IntersectionObserver((ds) => {
    for (const x of ds) {
      const h = x.target as HTMLElement;
      const id = h.dataset.hinh ?? "";
      if (!x.isIntersecting) hangDoi = hangDoi.filter((k) => k !== id);
      else if (!h.firstElementChild) hangDoi.push(id);
    }
    void veHangDoi();
  }, { root: goc, rootMargin: "200px" });
  for (const h of o.querySelectorAll<HTMLElement>("[data-hinh]")) {
    const san = anh.get(h.dataset.hinh ?? "");
    if (san) h.append(san);
    else io.observe(h);
  }
}

const htmlNguon = (n: string): string => {
  const u = n.match(/https?:\/\/\S+$/)?.[0];
  return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n.replace(u, "").replace(/\s*—\s*$/, "") || u)}</a>` : esc(n)}</li>`;
};

async function moMuc(m: MucMoHinh): Promise<void> {
  if (!goc) return;
  if (!dang) cuon = goc.scrollTop;
  dongKhung();
  io?.disconnect();
  hangDoi = [];
  dang = m;
  ghiDiaChi(m.id);
  const nguoi = m.nhom === "nhan-vat";
  goc.innerHTML = `<article class="mh-trong m3-xem">
    <div class="m3-tren"><button type="button" class="nv-nut" data-lam="ve">← Kho mô hình</button>
      <span><button type="button" class="nv-nut" data-lam="truoc">‹ Trước</button><button type="button" class="nv-nut" data-lam="sau">Sau ›</button></span></div>
    <div class="m3-san"><div class="m3-khung"><p class="mh-tai">Đang dựng mô hình…</p></div>
      <div class="m3-nut"><button type="button" class="nv-nut" data-lam="xoay">Dừng xoay</button>
        <button type="button" class="nv-nut" data-lam="gan" aria-label="Phóng to">+</button><button type="button" class="nv-nut" data-lam="xa" aria-label="Thu nhỏ">−</button></div>
      <p class="m3-dan">Kéo để xoay, lăn chuột để phóng. Bàn phím: phím mũi tên, dấu + và −.</p></div>
    <div class="m3-loi"><h2>${escVan(m.ten)}</h2>${m.nam ? `<p class="nv-nam">${escVan(m.nam)}</p>` : ""}
      <p class="nv-van">${escVanKho(m.moTa)}</p>
      ${m.diaDiem ? `<p>${svgNet("ghim", 16)} ${escVan(m.diaDiem)}</p>` : ""}
      <div class="nv-hs-nut">
        ${m.truyen ? `<button type="button" class="nv-nut nv-nut-chinh" data-man="truyen" data-con="${esc(m.truyen)}">${svgNet("truyen", 18)} Đọc truyện</button>` : ""}
        ${m.nguoi ? `<button type="button" class="nv-nut nv-nut-chinh" data-man="nhan-vat" data-con="${esc(m.nguoi)}">${svgNet("nguoi", 18)} Hồ sơ nhân vật</button>` : ""}
        ${m.tran ? `<button type="button" class="nv-nut" data-tran="${esc(m.tran)}">${svgNet("kiem", 18)} Sa đồ trận</button>` : ""}
        ${m.lon !== null && m.lat !== null ? `<button type="button" class="nv-nut" data-lam="ban-do">${svgNet("ban-do", 18)} Xem trên bản đồ</button>` : ""}
      </div>
      <h3>Mô hình thể hiện</h3>
      <p>${m.hinh ? `${escVan(m.hinh)} ` : ""}${nguoi ? "Hình dựng minh hoạ, không phải chân dung." : "Hình khối đã đơn giản hoá, không theo đúng tỉ lệ."}</p>
      <h3>Nguồn</h3><ul class="nv-nguon">${m.nguon.map(htmlNguon).join("")}</ul></div></article>`;
  goc.scrollTop = 0;
  goc.focus({ preventScroll: true });
  const o = goc.querySelector<HTMLElement>(".m3-khung");
  const tai = await Promise.all([napBoDung(m), import("./khung-3d")]).catch(() => null);
  if (dang !== m || !o?.isConnected) return;
  const def = tai?.[0];
  if (!tai || !def) {
    o.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được mô hình. Kiểm tra kết nối rồi mở lại.</p>`;
    return;
  }
  o.replaceChildren();
  khung = tai[1].moKhung3D(o, def, { nhan: `Mô hình 3D: ${m.ten}`, lanChuot: true });
  ghiNutXoay();
}
function ghiNutXoay(): void {
  const b = goc?.querySelector("[data-lam=xoay]");
  if (b && khung) b.textContent = khung.tuXoay ? "Dừng xoay" : "Tự xoay";
}

function bam(e: Event): void {
  const b = (e.target as Element).closest<HTMLElement>("button");
  if (!b || !d) return;
  const { mo, nhom, lam, man, con, tran } = b.dataset;
  const m = d.muc.find((x) => x.id === mo);
  if (m) return void moMuc(m);
  if (nhom !== undefined) {
    loc.nhom = nhom;
    for (const x of goc?.querySelectorAll<HTMLElement>("[data-nhom]") ?? []) x.setAttribute("aria-pressed", String(x === b));
    return veLuoi();
  }
  if (man) return moManHinh(man, con);
  if (tran) {
    dongManHinh();
    window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id: tran } }));
    return;
  }
  if (!dang) return;
  if (lam === "ve") {
    veKho();
    ghiDiaChi("");
  } else if (lam === "truoc" || lam === "sau") {
    const ds = dsLoc().includes(dang) ? dsLoc() : d.muc;
    void moMuc(ds[(ds.indexOf(dang) + (lam === "sau" ? 1 : -1) + ds.length) % ds.length]);
    goc?.querySelector<HTMLElement>(`[data-lam=${lam}]`)?.focus({ preventScroll: true });
  } else if (lam === "ban-do") {
    const { lon, lat } = dang;
    dongManHinh();
    if (lon !== null && lat !== null) CFG?.bayToi(lon, lat);
  } else if (lam === "xoay") {
    khung?.doiTuXoay();
    ghiNutXoay();
  } else if (lam === "gan") khung?.phong(1 / 1.2);
  else if (lam === "xa") khung?.phong(1.2);
}

export function initMoHinh(cfg: CauHinh): void {
  CFG = cfg;
  dangKyManHinh({
    id: "mo-hinh",
    nhan: "Mô hình 3D",
    async dung(g, con) {
      const moi = goc !== g;
      goc = g;
      if (moi) {
        g.addEventListener("click", bam);
        g.addEventListener("input", (e) => {
          loc.chu = (e.target as HTMLInputElement).value;
          veLuoi();
        });
      }
      if (!d) {
        g.innerHTML = `<p class="mh-tai">Đang tải kho mô hình…</p>`;
        d = await napDanhMuc3D();
        if (!g.isConnected) return;
      }
      if (!d) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được kho mô hình. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const m = d.muc.find((x) => x.id === con);
      if (m) await moMuc(m);
      else veKho();
    },
    thoat() {
      if (!dang) return false;
      veKho();
      ghiDiaChi("");
      return true;
    },
    dong() {
      dongKhung();
      io?.disconnect();
      io = null;
      hangDoi = [];
      goc = null;
      loc = { nhom: "", chu: "" };
      cuon = 0;
    },
  });
}
