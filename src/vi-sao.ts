// Màn «Vì sao?» (`#vi-sao/<câu hỏi>/<bước>`): mỗi câu hỏi đi qua các bước, mỗi bước một hình
// bản đồ, một lời ngắn và nguồn của chính bước đó. Thẻ thứ hai (`#vi-sao/nguon-khac`) liệt kê
// các mục mà nguồn ghi khác nhau, sinh bởi scripts/build_ngay_nay.mjs.
import "./vi-sao.css";
import { chieuBanDoNho, napBanDoNho } from "./ban-do-nho";
import { svgNet } from "./bieu-tuong";
import { docTo, ngungDoc } from "./doc-to";
import { dangKyManHinh, ghiDiaChi } from "./man-hinh";
import { htmlNguon } from "./nhan-vat";
import { chepLienKet } from "./chep-lien-ket";
import { CAO_H, CAO_W, LA_DUONG, LA_NUOC, LA_RUNG, LOP_H, LOP_W, napChiMucDiaHinh, napDiaHinhThat, type DiaHinhThat, type MoTaDiaHinh } from "./phim/dia-hinh-that";
import { viTriHop, xepNhan, type KhungXep, type NhanCanDat } from "./phim/nhan";
import { arr, num, oneOf, rec, str, strs } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";

const LOAI = ["thanh", "tran", "quan-ta", "quan-dich", "dao", "kho"] as const;
type Loai = (typeof LOAI)[number];
interface O {
  tay: number;
  nam: number;
  dong: number;
  bac: number;
}
interface Buoc {
  tieuDe: string;
  loi: string;
  namHien: string;
  khung: O;
  diem: { ten: string; lon: number; lat: number; loai: Loai; ganDung: boolean }[];
  duong: { phe: "ta" | "dich"; toaDo: number[][] }[];
  trich: { cau: string; tu: string } | null;
  nguon: string[];
}
interface CauHoi {
  id: string;
  cauHoi: string;
  moDau: string;
  nam: string;
  buoc: Buoc[];
  ketLuan: string;
  chuaRo: string;
  lienKet: { loai: string; id: string; ten: string }[];
  do: { cau: string; dapAn: string; nhieu: string[]; giaiThich: string };
}
interface Venh {
  loai: string;
  id: string;
  ten: string;
  nam: string;
  chu: string;
}

const docO = (x: unknown): O => {
  const r = rec(x);
  return { tay: num(r.tay) ?? 102, nam: num(r.nam) ?? 8, dong: num(r.dong) ?? 118, bac: num(r.bac) ?? 23.5 };
};
const docBuoc = (x: unknown): Buoc => {
  const r = rec(x);
  const t = rec(r.trich);
  return {
    tieuDe: str(r.tieu_de), loi: str(r.loi), namHien: str(r.nam) || String(num(r.nam) ?? ""), khung: docO(r.khung),
    diem: arr(r.diem, (d) => ({ ten: str(rec(d).ten), lon: num(rec(d).lon) ?? 0, lat: num(rec(d).lat) ?? 0, loai: oneOf(rec(d).loai, LOAI, "thanh"), ganDung: rec(d).gan_dung === true })),
    duong: arr(r.duong, (d) => ({ phe: oneOf(rec(d).phe, ["ta", "dich"] as const, "ta"), toaDo: arr(rec(d).toa_do, (p) => arr(p, (v) => num(v) ?? 0)) })),
    trich: str(t.cau) ? { cau: str(t.cau), tu: str(t.tu) } : null, nguon: strs(r.nguon),
  };
};
const docKho = (x: unknown): CauHoi[] =>
  arr(rec(x).items, (v) => {
    const r = rec(v);
    const d = rec(r.cau_kiem_tra);
    return {
      id: str(r.id), cauHoi: str(r.cau_hoi), moDau: str(r.mo_dau), nam: str(r.nam_hien_thi), buoc: arr(r.buoc, docBuoc), ketLuan: str(r.ket_luan), chuaRo: str(r.chua_ro),
      lienKet: arr(r.lien_ket, (k) => ({ loai: str(rec(k).loai), id: str(rec(k).id), ten: str(rec(k).ten) })),
      do: { cau: str(d.cau), dapAn: str(d.dap_an), nhieu: strs(d.nhieu), giaiThich: str(d.giai_thich) },
    };
  });
const docVenh = (x: unknown): Venh[] =>
  arr(rec(x).venh, (v) => ({ loai: str(rec(v).loai), id: str(rec(v).id), ten: str(rec(v).ten), nam: str(rec(v).nam), chu: str(rec(v).chu) }));

/** Địa chỉ màn hình của một mục theo loại; dùng chung với trang đầu. */
export function diaChiMuc(loai: string, id: string, ten: string): [string, string] {
  if (loai === "tran") return ["phim", id];
  if (loai === "nhan-vat") return ["nhan-vat", id];
  if (loai === "mo-hinh") return ["mo-hinh", id];
  if (loai === "bai-hoc") return ["hoc", id];
  if (loai === "pho-xua") return ["pho-xua", id];
  if (loai === "bac-ho") return ["bac-ho", ""];
  return ["hoi", ten];
}
/** Địa chỉ có `/` ở phần sau thì giữ dấu ấy, vì màn đọc từng đoạn. */
const hash = ([man, con]: [string, string]): string => `#${man}${con ? `/${con.split("/").map(encodeURIComponent).join("/")}` : ""}`;

const TEN_LOAI: Record<string, string> = { tran: "Phim sa bàn", "nhan-vat": "Nhân vật", "mo-hinh": "Mô hình 3D", "bai-hoc": "Bài học", "dia-danh": "Địa danh", "pho-xua": "Phố xưa" };
const CHU_GIAI: Record<Loai, string> = { thanh: "Thành, kinh đô, địa danh", tran: "Nơi có trận đánh", "quan-ta": "Quân ta", "quan-dich": "Đối phương", dao: "Đảo, quần đảo", kho: "Kho, nơi tiếp tế" };
const MAU_TA = "#14532d";
const MAU_DICH = "#a01c1c";

// ── Hình bản đồ ──

const W = 1000;
const H = 620;
const NEN: Record<string, O> = { "khu-vuc": { tay: 80, dong: 148, nam: -4, bac: 34 }, "viet-nam": { tay: 101.5, dong: 110, nam: 8, bac: 23.7 } };

/** Nới khung của bước cho vừa tỉ lệ W:H, chừa lề cho nhãn. */
function noiKhung(k: O): { o: O; X: (lon: number) => number; Y: (lat: number) => number } {
  const co = Math.cos((((k.nam + k.bac) / 2) * Math.PI) / 180);
  let rong = (k.dong - k.tay) * co * 1.12;
  let cao = (k.bac - k.nam) * 1.12;
  if (rong / cao < W / H) rong = (cao * W) / H;
  else cao = (rong * H) / W;
  const [cx, cy] = [(k.tay + k.dong) / 2, (k.nam + k.bac) / 2];
  const o = { tay: cx - rong / co / 2, dong: cx + rong / co / 2, nam: cy - cao / 2, bac: cy + cao / 2 };
  return { o, X: (lon) => ((lon - o.tay) / (o.dong - o.tay)) * W, Y: (lat) => ((o.bac - lat) / (o.bac - o.nam)) * H };
}

/** Phạm vi thật của nền một trận: 1480×1080 đơn vị sa đồ quanh tâm (500, 300), chiếu Mercator. */
function phamVi(m: MoTaDiaHinh): O {
  const k = m.km / 1000 / (40075.017 * Math.cos((m.lat * Math.PI) / 180));
  const y0 = (1 - Math.asinh(Math.tan((m.lat * Math.PI) / 180)) / Math.PI) / 2;
  const lat = (y: number): number => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
  return { tay: m.lon - 740 * k * 360, dong: m.lon + 740 * k * 360, bac: lat(y0 - 540 * k), nam: lat(y0 + 540 * k) };
}

const khoNen = new Map<string, Promise<string | null>>();
/** Tô nền đo đạc của một trận: đất, rừng, nước theo lớp phủ; sáng tối theo độ dốc. */
function anhTuDiaHinh(d: DiaHinhThat): string {
  const c = document.createElement("canvas");
  c.width = LOP_W;
  c.height = LOP_H;
  const g = c.getContext("2d")!;
  const anh = g.createImageData(LOP_W, LOP_H);
  const metMoiO = (d.km * 1480) / CAO_W;
  const heSo = ((d.cao[1] - d.cao[0]) / 255 / metMoiO) * (d.km > 40 ? 7 : 4);
  const o = (x: number, y: number): number => d.doCao[Math.min(CAO_H - 1, Math.max(0, y)) * CAO_W + Math.min(CAO_W - 1, Math.max(0, x))];
  // Lưới độ cao thưa gấp đôi lớp phủ: nội suy để sườn núi không hiện thành ô vuông.
  const cao = (x: number, y: number): number => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [p, q] = [x - i, y - j];
    return (o(i, j) * (1 - p) + o(i + 1, j) * p) * (1 - q) + (o(i, j + 1) * (1 - p) + o(i + 1, j + 1) * p) * q;
  };
  for (let y = 0; y < LOP_H; y++)
    for (let x = 0; x < LOP_W; x++) {
      const l = d.lop[y * LOP_W + x];
      const [u, v] = [x / 2 - 0.25, y / 2 - 0.25];
      let mau = l === LA_NUOC ? [150, 190, 206] : l === LA_RUNG ? [158, 180, 132] : l === LA_DUONG ? [196, 158, 112] : [226, 216, 184];
      if (l !== LA_NUOC) {
        const doc = Math.max(-0.42, Math.min(0.24, (cao(u + 1, v) - cao(u - 1, v) + cao(u, v + 1) - cao(u, v - 1)) * heSo * -0.5));
        const len = (cao(u, v) / 255) * Math.min(1, (d.cao[1] - d.cao[0]) / 600) * 0.16;
        mau = mau.map((m) => m * (1 - doc * -1 - len));
      }
      const i = (y * LOP_W + x) * 4;
      anh.data[i] = mau[0];
      anh.data[i + 1] = mau[1];
      anh.data[i + 2] = mau[2];
      anh.data[i + 3] = 255;
    }
  g.putImageData(anh, 0, 0);
  return c.toDataURL("image/jpeg", 0.86);
}

const chua = (a: O, b: O): boolean => a.tay <= b.tay && a.dong >= b.dong && a.nam <= b.nam && a.bac >= b.bac;

/** Ảnh nền của khung: nền đo đạc của trận gần nhất nếu phủ trọn khung, không thì nền độ cao cả nước. */
async function chonNen(o: O): Promise<{ ds: { href: string; o: O }[]; doDac: boolean }> {
  const goc = `${import.meta.env.BASE_URL}images/nen-dia-hinh/`;
  if (o.dong - o.tay < 1.6) {
    const cm = await napChiMucDiaHinh().catch(() => null);
    let tot: [string, MoTaDiaHinh] | null = null;
    for (const [id, m] of cm?.tran ?? []) if ((!tot || m.km < tot[1].km) && chua(phamVi(m), o)) tot = [id, m];
    if (tot) {
      const [id, m] = tot;
      if (!khoNen.has(id)) khoNen.set(id, napDiaHinhThat(id).then((d) => (d ? anhTuDiaHinh(d) : null)));
      const href = await khoNen.get(id);
      if (href) return { ds: [{ href, o: phamVi(m) }], doDac: true };
      khoNen.delete(id);
    }
  }
  const ds = [{ href: `${goc}khu-vuc.webp`, o: NEN["khu-vuc"] }];
  if (o.dong - o.tay < 9) ds.push({ href: `${goc}viet-nam.webp`, o: NEN["viet-nam"] });
  return { ds, doDac: false };
}

const f1 = (n: number): string => n.toFixed(1);
let thuoc: CanvasRenderingContext2D | null = null;
const CO_CHU = 24;
function rongChu(s: string): number {
  thuoc ??= document.createElement("canvas").getContext("2d");
  if (!thuoc) return s.length * CO_CHU * 0.55;
  thuoc.font = `600 ${CO_CHU}px "Be Vietnam Pro", system-ui, sans-serif`;
  return thuoc.measureText(s).width;
}

function veDiem(x: number, y: number, loai: Loai): string {
  const t = `transform="translate(${f1(x)} ${f1(y)})"`;
  const nen = `fill="#fffdf6" stroke-width="3.5"`;
  if (loai === "tran") return `<g ${t}><circle r="14" ${nen} stroke="#7c2d12"/><path d="M-6-6 6 6M6-6-6 6" stroke="#7c2d12" stroke-width="3.5"/></g>`;
  if (loai === "quan-ta") return `<g ${t}><path d="M-13 9V-9H13V9Z" fill="${MAU_TA}" stroke="#fffdf6" stroke-width="3"/></g>`;
  if (loai === "quan-dich") return `<g ${t}><path d="M0-14 14 0 0 14-14 0Z" fill="${MAU_DICH}" stroke="#fffdf6" stroke-width="3"/></g>`;
  if (loai === "dao") return `<g ${t}><circle r="8" fill="#14532d" stroke="#fffdf6" stroke-width="3"/></g>`;
  if (loai === "kho") return `<g ${t}><path d="M-12 10V-3L0-12 12-3V10Z" ${nen} stroke="#5b4212"/></g>`;
  return `<g ${t}><path d="M-12 11V-9H-6V-4H-3V-9H3V-4H6V-9H12V11Z" ${nen} stroke="#3b2f16"/></g>`;
}

const DAO: [string, number, number][] = [["Quần đảo Hoàng Sa (Việt Nam)", 112, 16.4], ["Quần đảo Trường Sa (Việt Nam)", 113.5, 9.6]];

export async function veHinh(b: Buoc): Promise<{ svg: string; doDac: boolean }> {
  const { o, X, Y } = noiKhung(b.khung);
  const nen = await chonNen(o);
  const anh = nen.ds
    .map((n) => `<image href="${esc(n.href)}" x="${f1(X(n.o.tay))}" y="${f1(Y(n.o.bac))}" width="${f1(X(n.o.dong) - X(n.o.tay))}" height="${f1(Y(n.o.nam) - Y(n.o.bac))}" preserveAspectRatio="none"/>`)
    .join("");
  const duong = b.duong
    .map((d) => {
      const p = d.toaDo.map(([lon, lat]) => `${f1(X(lon))} ${f1(Y(lat))}`).join("L");
      return `<path class="vs-duong-vien" d="M${p}"/><path class="vs-duong" pathLength="100" stroke="${d.phe === "ta" ? MAU_TA : MAU_DICH}" marker-end="url(#vs-mui-${d.phe})" d="M${p}"/>`;
    })
    .join("");
  // Hai quần đảo nằm trong khung thì luôn có tên, kể cả khi bước không nêu.
  const them = DAO.filter(([ten, lon, lat]) => lon > o.tay && lon < o.dong && lat > o.nam && lat < o.bac && !b.diem.some((d) => ten.includes(d.ten.replace(/^(Quần đảo|Bãi) /, ""))));
  const diem = [...b.diem.map((d) => ({ ...d, ten: DAO.find(([t]) => t.replace(" (Việt Nam)", "") === d.ten || t.includes(d.ten) && /Hoàng Sa|Trường Sa/.test(d.ten))?.[0] ?? d.ten })), ...them.map(([ten, lon, lat]) => ({ ten, lon, lat, loai: "dao" as Loai }))]
    .map((d) => ({ ...d, x: X(d.lon), y: Y(d.lat) }));
  const k: KhungXep = { W, H, duoi: H - 6, can: [], mem: diem.map((d) => ({ x: d.x - 15, y: d.y - 15, w: 30, h: 30 })), dem: 7 };
  const can: NhanCanDat[] = diem.map((d) => ({ w: rongChu(d.ten) + 18, h: 36, chan: Float32Array.of(d.x, d.y), cao: 14 }));
  const dat = xepNhan(k, can);
  const thieu: string[] = [];
  const nhan = diem
    .map((d, i) => {
      const v = dat[i];
      if (!v || d.x <= 0 || d.x >= W || d.y <= 0 || d.y >= H - 6) {
        thieu.push(d.ten);
        return "";
      }
      const [x, y] = viTriHop(k, d.x, d.y, can[i].w, can[i].h, v);
      const [mx, my] = [Math.max(x, Math.min(x + can[i].w, d.x)), Math.max(y, Math.min(y + 36, d.y))];
      const noi = Math.hypot(mx - d.x, my - d.y) > 26 ? `<path class="vs-noi" d="M${f1(d.x)} ${f1(d.y)}L${f1(mx)} ${f1(my)}"/>` : "";
      return `${noi}<g class="vs-nhan"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(can[i].w)}" height="36" rx="6"/><text x="${f1(x + 9)}" y="${f1(y + 26)}">${esc(d.ten)}</text></g>`;
    })
    .join("");
  const mui = (["ta", "dich"] as const)
    .map((p) => `<marker id="vs-mui-${p}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="${p === "ta" ? MAU_TA : MAU_DICH}"/></marker>`)
    .join("");
  const ten = `${b.tieuDe}. Trên hình: ${diem.map((d) => d.ten).join(", ") || "toàn cảnh"}.`;
  return {
    svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ten)}"><defs>${mui}</defs><rect width="${W}" height="${H}" fill="#a9c8d3"/>${anh}${duong}${diem.map((d) => veDiem(d.x, d.y, d.loai)).join("")}${nhan}</svg>${thieu.length ? `<p class="vs-thieu">Địa danh khác trong hình: ${esc(thieu.join(", "))}.</p>` : ""}`,
    doDac: nen.doDac,
  };
}

/** Bản đồ định vị: khung của bước trên bản đồ Việt Nam, luôn có hai quần đảo. */
async function veDinhVi(k: O): Promise<string> {
  const b = await napBanDoNho();
  if (!b) return "";
  const { o } = noiKhung(k);
  const [x0, y0] = chieuBanDoNho(o.tay, o.bac);
  const [x1, y1] = chieuBanDoNho(o.dong, o.nam);
  const nho = x1 - x0 < 26;
  return `<svg viewBox="0 0 ${b.w} ${b.h}" role="img" aria-label="Khung hình trên bản đồ Việt Nam, có quần đảo Hoàng Sa và quần đảo Trường Sa"><g class="vs-dat">${b.tinh.map((t) => `<path d="${esc(t.d)}"/>`).join("")}</g>${b.dao
    .map((d) => `<path class="vs-dao" d="${esc(d.d)}"/>${d.ten.startsWith("Quần đảo") ? `<circle class="vs-dao" cx="${d.x}" cy="${d.y}" r="6"/><text text-anchor="${d.ten.endsWith("Hoàng Sa") ? "start" : "end"}" x="${d.x + (d.ten.endsWith("Hoàng Sa") ? 14 : -14)}" y="${d.y - 6}">Quần đảo<tspan x="${d.x + (d.ten.endsWith("Hoàng Sa") ? 14 : -14)}" dy="30">${esc(d.ten.replace("Quần đảo ", ""))}</tspan></text>` : ""}`)
    .join("")}${nho ? `<circle class="vs-o" cx="${(x0 + x1) / 2}" cy="${(y0 + y1) / 2}" r="15"/>` : `<rect class="vs-o" x="${Math.max(3, x0)}" y="${Math.max(3, y0)}" width="${Math.min(b.w - 3, x1) - Math.max(3, x0)}" height="${Math.min(b.h - 3, y1) - Math.max(3, y0)}"/>`}</svg>`;
}

// ── Màn hình ──

let goc: HTMLElement | null = null;
let kho: CauHoi[] | null = null;
let dang: CauHoi | null = null;
let buoc = 0;
let luot = 0;
let paDo: string[] = [];

const the = (loai: string, id: string, ten: string): string =>
  `<a class="vs-lien" href="${esc(hash(diaChiMuc(loai, id, ten)))}"><small>${esc(TEN_LOAI[loai] ?? "Trong kho")}</small><b>${esc(ten)}</b></a>`;

const dau = (tab: "hoi" | "khac"): string => `<header class="vs-dau"><h2>Vì sao?</h2><nav class="vs-tab" aria-label="Hai phần của màn này">
  <a href="#vi-sao"${tab === "hoi" ? ` aria-current="page"` : ""}>Câu hỏi lịch sử</a><a href="#vi-sao/nguon-khac"${tab === "khac" ? ` aria-current="page"` : ""}>Sử liệu ghi khác nhau</a></nav></header>`;

function veDanhSach(): void {
  if (!goc || !kho) return;
  dang = null;
  ghiDiaChi("");
  goc.scrollTop = 0;
  goc.innerHTML = `<div class="mh-trong vs">${dau("hoi")}
    <p class="vs-dan">${kho.length} câu hỏi, mỗi câu trả lời trong sáu hoặc bảy bước có hình bản đồ. Từng bước ghi nguồn; phần chưa rõ được nêu riêng.</p>
    <ol class="vs-luoi">${kho.map((c) => `<li><a class="vs-the" href="#vi-sao/${esc(c.id)}"><span>${esc(c.nam)}</span><b>${esc(c.cauHoi)}</b><p>${esc(c.moDau)}</p></a></li>`).join("")}</ol></div>`;
}

function veBuoc(giuTieuDiem = false): void {
  if (!goc || !dang) return;
  const c = dang;
  const n = c.buoc.length;
  const cuoi = buoc >= n;
  ghiDiaChi(c.id);
  history.replaceState(null, "", `#vi-sao/${c.id}${buoc ? `/${buoc + 1}` : ""}`);
  const o = goc.querySelector<HTMLElement>(".vs-than");
  if (!o) return;
  goc.querySelectorAll<HTMLElement>("[data-buoc]").forEach((b) => (Number(b.dataset.buoc) === buoc ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
  const truocSau = `<div class="vs-dieu"><button type="button" class="nv-nut" data-di="-1"${buoc ? "" : " disabled"}>← Bước trước</button><button type="button" class="nv-nut nv-nut-chinh" data-di="1"${cuoi ? " disabled" : ""}>${buoc === n - 1 ? "Xem câu trả lời" : "Bước sau"} →</button></div>`;
  if (cuoi) {
    o.innerHTML = `<div class="vs-ket"><h3 tabindex="-1">Câu trả lời</h3><p class="vs-loi">${esc(c.ketLuan)}</p>
      <section class="vs-chua"><h4>Phần chưa rõ hoặc nguồn ghi khác nhau</h4><p>${esc(c.chuaRo)}</p></section>${truocSau}
      ${c.do.cau ? `<section class="vs-do"><h4>${esc(c.do.cau)}</h4><div>${paDo.map((p, i) => `<button type="button" class="nv-nut" data-pa="${i}">${esc(p)}</button>`).join("")}</div><p aria-live="polite"></p></section>` : ""}
      <section><h4>Xem tiếp</h4><div class="vs-ds-lien">${c.lienKet.map((k) => the(k.loai, k.id, k.ten)).join("")}</div></section>
      <section><h4>Nguồn của cả bài</h4><ul class="nv-nguon">${[...new Set(c.buoc.flatMap((b) => b.nguon))].map(htmlNguon).join("")}</ul></section></div>`;
    if (giuTieuDiem) o.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    return;
  }
  const b = c.buoc[buoc];
  const loai = LOAI.filter((l) => b.diem.some((d) => d.loai === l));
  o.innerHTML = `<figure class="vs-hinh"><div class="vs-khung" aria-busy="true"></div><figcaption></figcaption></figure>
    <div class="vs-chu"><p class="vs-nam">${esc(b.namHien)}</p><h3 tabindex="-1">${esc(b.tieuDe)}</h3><p class="vs-loi">${esc(b.loi)}</p>
      ${b.trich ? `<blockquote><p>«${esc(b.trich.cau.replace(/^[«"“]|[»"”]$/g, ""))}»</p><cite>${esc(b.trich.tu)}</cite></blockquote>` : ""}
      ${truocSau}
      <button type="button" class="nv-nut can-giong" data-doc aria-pressed="false">Đọc to</button>
      <div class="vs-phu"><div class="vs-dinh-vi"></div><ul class="vs-chu-giai">${loai.map((l) => `<li><svg viewBox="-18 -18 36 36" aria-hidden="true">${veDiem(0, 0, l)}</svg>${CHU_GIAI[l]}</li>`).join("")}${(["ta", "dich"] as const).filter((p) => b.duong.some((d) => d.phe === p)).map((p) => `<li><i style="background:${p === "ta" ? MAU_TA : MAU_DICH}"></i>${p === "ta" ? "Hướng đi của ta" : "Hướng đi của đối phương"}</li>`).join("")}</ul></div>
      <details><summary>Nguồn của bước này</summary><ul class="nv-nguon">${b.nguon.map(htmlNguon).join("")}</ul></details></div>`;
  if (giuTieuDiem) o.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  const l = ++luot;
  void Promise.all([veHinh(b), veDinhVi(b.khung)]).then(([h, dv]) => {
    if (l !== luot || !o.isConnected) return;
    const k = o.querySelector<HTMLElement>(".vs-khung");
    if (!k) return;
    k.innerHTML = h.svg;
    k.removeAttribute("aria-busy");
    const gan = b.diem.filter((d) => d.ganDung).map((d) => d.ten).join(", ");
    o.querySelector("figcaption")!.textContent = `${h.doDac ? "Nền: độ cao, rừng, sông và đường đo đạc ngày nay." : "Nền: độ cao và độ sâu đo đạc ngày nay."} ${b.duong.length ? "Mũi tên vẽ theo lời kể của nguồn để minh hoạ hướng đi, không phải lộ trình đo đạc." : "Vị trí đặt theo địa danh trong nguồn."}${gan ? ` Vị trí gần đúng: ${gan}.` : ""}`;
    o.querySelector(".vs-dinh-vi")!.innerHTML = dv;
  });
}

function moCau(c: CauHoi, b: number): void {
  if (!goc) return;
  dang = c;
  buoc = Math.max(0, Math.min(c.buoc.length, b));
  paDo = [c.do.dapAn, ...c.do.nhieu].map((p) => [Math.random(), p] as const).sort((x, y) => x[0] - y[0]).map(([, p]) => p);
  goc.scrollTop = 0;
  goc.innerHTML = `<article class="mh-trong vs"><div class="vs-tren"><a class="nv-nut" href="#vi-sao">← Mọi câu hỏi</a><button type="button" class="nv-nut" data-chep>${svgNet("ghim", 16)} Chép liên kết</button></div>
    <h2 class="vs-hoi">${esc(c.cauHoi)}</h2><p class="vs-dan">${esc(c.moDau)}</p>
    <ol class="vs-buoc" aria-label="Các bước">${[...c.buoc.map((x) => x.tieuDe), "Câu trả lời"].map((t, i) => `<li><button type="button" data-buoc="${i}" title="${esc(t)}"><span class="vn-sr-only">${esc(t)}</span>${i < c.buoc.length ? i + 1 : "✓"}</button></li>`).join("")}</ol>
    <div class="vs-than"></div></article>`;
  veBuoc();
}

const PHAN_KHAC: [string, string][] = [["tran", "Trận đánh"], ["nhan-vat", "Nhân vật"], ["dia-danh", "Địa danh"], ["pho-xua", "Phố xưa Hà Nội và Sài Gòn"]];
async function veNguonKhac(): Promise<void> {
  if (!goc) return;
  dang = null;
  ghiDiaChi("nguon-khac");
  const g = goc;
  g.innerHTML = `<p class="mh-tai">Đang tải danh sách…</p>`;
  const ds = await fetchJson("data/_index/ngay-nay.json", docVenh);
  if (!g.isConnected || !location.hash.endsWith("nguon-khac")) return;
  g.innerHTML = ds
    ? `<div class="mh-trong vs">${dau("khac")}<p class="vs-dan">${ds.length} mục trong kho có nguồn ghi khác nhau về ngày tháng, con số, tên gọi hoặc địa điểm. Trang nêu từng cách ghi và không chọn thay người đọc.</p>
      ${PHAN_KHAC.map(([ma, ten]) => [ten, ds.filter((v) => v.loai === ma)] as const).filter(([, v]) => v.length).map(([ten, v]) => `<section><h3>${ten} <small>${v.length}</small></h3><ul class="vs-khac">${v.map((x) => `<li><a href="${esc(hash(diaChiMuc(x.loai, x.id, x.ten)))}">${esc(x.ten)}</a>${x.nam ? ` <small>${esc(x.nam)}</small>` : ""}<p>${esc(x.chu)}</p></li>`).join("")}</ul></section>`).join("")}</div>`
    : `<p class="mh-tai" role="alert">Chưa tải được danh sách. Kiểm tra kết nối rồi mở lại.</p>`;
}

function bam(e: Event): void {
  const t = e.target as Element;
  const di = t.closest<HTMLElement>("[data-di]");
  const b = t.closest<HTMLElement>("[data-buoc]");
  const chep = t.closest<HTMLElement>("[data-chep]");
  const doc = t.closest<HTMLElement>("[data-doc]");
  const pa = t.closest<HTMLElement>("[data-pa]");
  if (di || b) {
    ngungDoc();
    buoc = di ? buoc + Number(di.dataset.di) : Number(b!.dataset.buoc);
    veBuoc(!!di);
  } else if (chep) void chepLienKet(chep, location.hash.slice(1));
  else if (doc && dang?.buoc[buoc]) docTo(doc, `${dang.buoc[buoc].tieuDe}. ${dang.buoc[buoc].loi}`);
  else if (pa && dang) {
    const dung = paDo[Number(pa.dataset.pa)] === dang.do.dapAn;
    const o = pa.closest(".vs-do")!;
    o.querySelectorAll<HTMLButtonElement>("[data-pa]").forEach((n) => {
      n.disabled = true;
      if (paDo[Number(n.dataset.pa)] === dang!.do.dapAn) n.classList.add("vs-dung");
      else if (n === pa) n.classList.add("vs-sai");
    });
    o.querySelector("p")!.textContent = `${dung ? "Đúng." : "Chưa đúng."} ${dang.do.giaiThich}`;
  }
}

export function initViSao(): void {
  dangKyManHinh({
    id: "vi-sao",
    nhan: "Vì sao?",
    async dung(g, con) {
      if (goc !== g) {
        goc = g;
        g.addEventListener("click", bam);
      }
      if (con === "nguon-khac") return veNguonKhac();
      if (!kho) g.innerHTML = `<p class="mh-tai">Đang tải câu hỏi…</p>`;
      kho ??= await fetchJson("data/vi-sao/vi-sao.json", docKho);
      if (!g.isConnected) return;
      if (!kho?.length) {
        kho = null;
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được câu hỏi. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const [id, b] = con.split("/");
      const c = kho.find((x) => x.id === id);
      if (c) moCau(c, (Number(b) || 1) - 1);
      else veDanhSach();
    },
    thoat() {
      if (!dang) return false;
      ngungDoc();
      veDanhSach();
      return true;
    },
    dong() {
      ngungDoc();
      goc = null;
      dang = null;
    },
  });
}
