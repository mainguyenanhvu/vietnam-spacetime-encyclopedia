// Màn «Truyện tranh»: truyền thuyết, cổ tích và sự tích kể bằng cảnh minh hoạ
// chuyển động, mỗi đoạn một cảnh, có đọc thành tiếng khi máy có giọng tiếng Việt.
import "./truyen.css";
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { arr, rec, str, strs } from "./types/parse";
import { normalizeVi } from "./search";
import { svgNet } from "./bieu-tuong";
import { htmlCanh } from "./truyen-canh";
import { dangKyManHinh, ghiDiaChi, moManHinh } from "./man-hinh";
import { napDanhMuc3D } from "./mo-hinh-kho";

interface Truyen {
  id: string;
  ten: string;
  loai: string;
  danToc: string;
  moTa: string;
  ke: string[];
  yNghia: string;
  diBan: string;
  nguon: string[];
}
const LOAI: Record<string, string> = {
  "truyen-thuyet": "Truyền thuyết", "than-thoai": "Thần thoại", "co-tich": "Cổ tích", "su-tich": "Sự tích", "ngu-ngon": "Ngụ ngôn", "truyen-cuoi": "Truyện cười", "su-thi": "Sử thi",
};
const doc = (raw: unknown): Truyen[] =>
  arr(rec(raw).items, (x) => {
    const o = rec(x);
    return {
      id: str(o.id), ten: str(o.ten), loai: str(o.loai), danToc: str(o.dan_toc), moTa: str(o.mo_ta), ke: strs(o.ke),
      yNghia: str(o.y_nghia) || str(o.cong_trang), diBan: str(o.di_ban), nguon: strs(o.nguon),
    };
  });

let ds: Truyen[] | null = null;
/** id truyện → id mô hình 3D. */
let khoi = new Map<string, string>();
let goc: HTMLElement | null = null;
let dang: { t: Truyen; i: number; tuChay: boolean } | null = null;
let hen = 0;
let loc = { loai: "", chu: "" };

const giong = (): SpeechSynthesisVoice | undefined =>
  "speechSynthesis" in window ? speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith("vi")) : undefined;

function dungTuChay(): void {
  window.clearTimeout(hen);
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

function veKho(): void {
  if (!goc || !ds) return;
  dungTuChay();
  dang = null;
  const co = [...new Set(ds.map((t) => t.loai))];
  goc.innerHTML = `<div class="mh-trong"><header class="nv-dau"><div><h2>Truyện tranh</h2>
      <p>${ds.length} truyền thuyết, cổ tích, ngụ ngôn lưu truyền ở Việt Nam, kể lại bằng lời ngắn. Chọn một truyện để xem tranh.</p></div>
      <label class="nv-tim">${svgNet("tim-kiem", 20)}<input type="search" id="tr-o" value="${esc(loc.chu)}" placeholder="Ví dụ: Mai An Tiêm, Thạch Sanh" aria-label="Tìm truyện"></label></header>
    <div class="nv-truc tr-loai" role="group" aria-label="Thể loại">${[["", "Tất cả"], ...co.map((l) => [l, LOAI[l] ?? l])].map(([l, ten]) => `<button type="button" class="nv-ky" data-loai="${esc(l)}" aria-pressed="${l === loc.loai}">${esc(ten)}</button>`).join("")}</div>
    <div class="tr-luoi" id="tr-ds"></div></div>`;
  veLuoi();
}
function veLuoi(): void {
  const o = goc?.querySelector("#tr-ds");
  if (!o || !ds) return;
  const q = normalizeVi(loc.chu);
  const kq = ds.filter((t) => (!loc.loai || t.loai === loc.loai) && (!q || normalizeVi(`${t.ten} ${t.danToc} ${t.moTa}`).includes(q)));
  o.innerHTML =
    kq.map((t) => `<button type="button" class="tr-the" data-truyen="${esc(t.id)}"><span class="tr-bia">${htmlCanh(`${t.ten}. ${t.ke[0]}`, t.ten, ds!.indexOf(t))}</span>
      <span class="tr-chu"><small>${esc(LOAI[t.loai] ?? t.loai)}${t.danToc && t.danToc !== "Không rõ" ? ` · Dân tộc ${esc(t.danToc)}` : ""}</small><b>${esc(t.ten)}</b><span>${esc(t.moTa)}</span></span></button>`).join("") ||
    `<p class="mh-tai">Không có truyện khớp với từ đã gõ.</p>`;
}

function veTrang(): void {
  if (!goc || !dang) return;
  const { t, i, tuChay } = dang;
  const het = i >= t.ke.length;
  const mam = (ds?.indexOf(t) ?? 0) + i;
  const giuTieuDiem = (document.activeElement as HTMLElement | null)?.dataset.di;
  goc.innerHTML = `<div class="tr-doc"><header><button type="button" class="nv-nut" data-di="ve">← Kho truyện</button><h2>${esc(t.ten)}</h2>
      <button type="button" class="nv-nut" data-di="chay" aria-pressed="${tuChay}">${tuChay ? "Dừng" : giong() ? "Nghe kể" : "Tự chạy"}</button></header>
    <div class="tr-san">${htmlCanh(het ? t.ke[t.ke.length - 1] : t.ke[i], t.ten, mam, i ? t.ke[i - 1] : "")}
      <button type="button" class="tr-mui truoc" data-di="truoc" aria-label="Đoạn trước"${i ? "" : " disabled"}>‹</button>
      <button type="button" class="tr-mui sau" data-di="sau" aria-label="Đoạn sau"${het ? " disabled" : ""}>›</button></div>
    <div class="tr-loi" aria-live="polite">${
      het
        ? `<h3>Ý nghĩa</h3><p>${esc(t.yNghia)}</p>${t.diBan ? `<p><b>Dị bản:</b> ${esc(t.diBan)}</p>` : ""}${khoi.has(t.id) ? `<p><button type="button" class="nv-nut nv-nut-chinh" data-khoi="${esc(khoi.get(t.id)!)}">${svgNet("khoi", 18)} Xem mô hình 3D</button></p>` : ""}<h3>Nguồn</h3><ul class="nv-nguon">${t.nguon.map((n) => {
            const u = n.match(/https?:\/\/\S+$/)?.[0];
            return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n.replace(u, "").replace(/\s*—\s*$/, "") || u)}</a>` : esc(n)}</li>`;
          }).join("")}</ul><p class="nv-nam">Truyện được kể lại bằng lời ngắn; tranh là minh hoạ dựng tự động từ lời kể.</p>`
        : `<p>${esc(t.ke[i])}</p>`
    }</div>
    <nav class="tr-cham" aria-label="Các đoạn">${[...t.ke, ""].map((_, k) => `<button type="button" data-toi="${k}" aria-label="${k < t.ke.length ? `Đoạn ${k + 1}` : "Ý nghĩa và nguồn"}"${k === i ? ' aria-current="true"' : ""}></button>`).join("")}</nav></div>`;
  (giuTieuDiem ? goc.querySelector<HTMLElement>(`[data-di="${giuTieuDiem}"]:not(:disabled)`) : null)?.focus({ preventScroll: true });
  if (tuChay) chay(t.ke[i] ?? "");
}
function chay(loi: string): void {
  dungTuChay();
  const sang = (): void => {
    if (!dang?.tuChay) return;
    if (dang.i >= dang.t.ke.length - 1) dang.tuChay = false;
    di(dang.i + 1);
  };
  const g = giong();
  if (!g) {
    // Tốc độ đọc thầm chừng 15 ký tự mỗi giây.
    hen = window.setTimeout(sang, 1500 + (loi.length / 15) * 1000);
    return;
  }
  const u = new SpeechSynthesisUtterance(loi);
  u.voice = g;
  u.lang = g.lang;
  u.rate = 0.95;
  u.onend = () => (hen = window.setTimeout(sang, 500));
  speechSynthesis.speak(u);
}
function di(i: number): void {
  if (!dang) return;
  dungTuChay();
  dang.i = Math.max(0, Math.min(dang.t.ke.length, i));
  veTrang();
}
function moTruyen(t: Truyen): void {
  dang = { t, i: 0, tuChay: false };
  ghiDiaChi(t.id);
  if (goc) goc.scrollTop = 0;
  veTrang();
  goc?.focus({ preventScroll: true });
}

function noi(g: HTMLElement): void {
  g.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    const { truyen, loai, di: huong, toi, khoi: ma } = b.dataset;
    if (ma) return moManHinh("mo-hinh", ma);
    const t = ds?.find((x) => x.id === truyen);
    if (t) return moTruyen(t);
    if (loai !== undefined) {
      loc.loai = loai;
      for (const x of g.querySelectorAll<HTMLElement>("[data-loai]")) x.setAttribute("aria-pressed", String(x === b));
      return veLuoi();
    }
    if (toi !== undefined) {
      di(Number(toi));
      return g.querySelector<HTMLElement>(`[data-toi="${toi}"]`)?.focus({ preventScroll: true });
    }
    if (!dang) return;
    if (huong === "ve") {
      veKho();
      ghiDiaChi("");
    } else if (huong === "sau") di(dang.i + 1);
    else if (huong === "truoc") di(dang.i - 1);
    else if (huong === "chay") {
      dang.tuChay = !dang.tuChay;
      if (dang.tuChay && dang.i >= dang.t.ke.length) dang.i = 0;
      if (!dang.tuChay) dungTuChay();
      veTrang();
    }
  });
  g.addEventListener("input", (e) => {
    loc.chu = (e.target as HTMLInputElement).value;
    veLuoi();
  });
  g.addEventListener("keydown", (e) => {
    if (!dang) return;
    if (e.key === "ArrowRight") di(dang.i + 1);
    else if (e.key === "ArrowLeft") di(dang.i - 1);
  });
}

export async function napTenTruyen(): Promise<{ id: string; ten: string }[]> {
  ds ??= await fetchJson("data/literature/truyen-co-tich.json", doc);
  return ds ?? [];
}

export function initTruyen(): void {
  dangKyManHinh({
    id: "truyen",
    nhan: "Truyện tranh",
    async dung(g, con) {
      const moi = goc !== g;
      goc = g;
      if (moi) noi(g);
      if (!ds) {
        g.innerHTML = `<p class="mh-tai">Đang tải kho truyện…</p>`;
        const [kho, d3] = await Promise.all([fetchJson("data/literature/truyen-co-tich.json", doc), napDanhMuc3D()]);
        ds = kho;
        khoi = new Map((d3?.muc ?? []).filter((m) => m.truyen).map((m) => [m.truyen, m.id]));
        if (!g.isConnected) return;
      }
      if (!ds?.length) {
        ds = null;
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được kho truyện. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const t = ds.find((x) => x.id === con);
      if (t) moTruyen(t);
      else veKho();
    },
    thoat() {
      if (!dang) return false;
      veKho();
      ghiDiaChi("");
      return true;
    },
    dong() {
      dungTuChay();
      goc = null;
      dang = null;
      loc = { loai: "", chu: "" };
    },
  });
}
