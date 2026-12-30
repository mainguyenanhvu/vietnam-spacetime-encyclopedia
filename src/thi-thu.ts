// Màn «Thi thử»: đề ghép từ câu hỏi của các bài «Học sử», có đồng hồ đếm ngược,
// chấm thang 10 và phần giải thích từng câu. Kết quả lưu trên máy người học.
import "./thi-thu.css";
import { svgNet } from "./bieu-tuong";
import { congDiem, docBaiHoc, type The } from "./hoc";
import { dangKyManHinh, moManHinh } from "./man-hinh";
import { num, rec } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";
import { shuffle } from "./util/tron";

interface Cau {
  the: The;
  luaChon: string[];
  dung: number;
  chon: number;
}
interface De {
  cau: Cau[];
  het: number;
  phut: number;
  nop: boolean;
  vt: number;
  pham: string;
}

const KHOA = "thi_thu";
const CO = [
  { so: 10, phut: 8 },
  { so: 20, phut: 15 },
  { so: 40, phut: 50 },
];

let goc: HTMLElement | null = null;
let ds: ReturnType<typeof docBaiHoc> | null = null;
let de: De | null = null;
let hen = 0;
let chon = { pham: "", co: 1 };

function docCaoNhat(): Record<string, number> {
  try {
    const o = rec(JSON.parse(localStorage.getItem(KHOA) ?? "{}"));
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, num(v) ?? 0]));
  } catch {
    return {};
  }
}

const nganHang = (pham: string): The[] =>
  (ds ?? []).filter((c) => !pham || c.id === pham).flatMap((c) => c.bai).flatMap((b) => b.the).filter((t) => (t.kieu === "chon" || t.kieu === "dien") && t.nhieu.length >= 2 || t.kieu === "dung-sai");

const dinhDang = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const thang10 = (dung: number, tong: number): string => ((10 * dung) / tong).toFixed(1).replace(".", ",").replace(",0", "");

function lapDe(): void {
  const co = CO[chon.co];
  const the = shuffle(nganHang(chon.pham)).slice(0, co.so);
  de = {
    cau: the.map((t) => {
      const luaChon = t.kieu === "dung-sai" ? ["Đúng", "Sai"] : shuffle([t.dapAn, ...t.nhieu]).slice(0, 4);
      const dapAn = t.kieu === "dung-sai" ? (t.dung ? "Đúng" : "Sai") : t.dapAn;
      // Cắt còn bốn phương án có thể bỏ mất đáp án đúng.
      if (!luaChon.includes(dapAn)) luaChon[Math.floor(Math.random() * luaChon.length)] = dapAn;
      return { the: t, luaChon, dung: luaChon.indexOf(dapAn), chon: -1 };
    }),
    het: Date.now() + Math.round((co.phut * 60000 * the.length) / co.so),
    phut: co.phut,
    nop: false,
    vt: 0,
    pham: chon.pham,
  };
  window.clearInterval(hen);
  hen = window.setInterval(nhipGiay, 500);
  veDe();
}

function nhipGiay(): void {
  if (!de || de.nop) return window.clearInterval(hen);
  const con = Math.max(0, Math.ceil((de.het - Date.now()) / 1000));
  const o = goc?.querySelector<HTMLElement>("#tt-gio");
  if (o) {
    o.textContent = dinhDang(con);
    o.classList.toggle("tt-gap", con <= 60);
  }
  if (!con) nop();
}

function nop(): void {
  if (!de || de.nop) return;
  de.nop = true;
  window.clearInterval(hen);
  const dung = de.cau.filter((c) => c.chon === c.dung).length;
  const cao = docCaoNhat();
  const khoa = `${de.pham || "tat-ca"}:${de.cau.length}`;
  const diem = Math.round((100 * dung) / de.cau.length) / 10;
  if (diem > (cao[khoa] ?? 0)) {
    cao[khoa] = diem;
    try {
      localStorage.setItem(KHOA, JSON.stringify(cao));
    } catch {
      // Bộ nhớ bị chặn: vẫn chấm, chỉ không lưu điểm cao nhất.
    }
  }
  congDiem(dung * 2);
  de.vt = 0;
  veKetQua();
}

function veChonDe(): void {
  if (!goc || !ds) return;
  window.clearInterval(hen);
  de = null;
  const cao = docCaoNhat();
  const tong = nganHang(chon.pham).length;
  goc.innerHTML = `<div class="mh-trong tt"><header class="nv-dau"><div><h2>Thi thử</h2><p>Đề ghép ngẫu nhiên từ câu hỏi của các bài học, chấm theo thang điểm 10. Mỗi câu đúng cộng 2 điểm kinh nghiệm.</p></div>
      <button type="button" class="nv-nut" data-tt="hoc">${svgNet("mu-hoc", 18)} Về lộ trình bài học</button></header>
    <h3>Phạm vi</h3><div class="tt-pham">${[{ id: "", ten: "Toàn bộ lịch sử", thoiGian: "" }, ...ds].map((c) => `<button type="button" class="nv-ky" data-pham="${esc(c.id)}" aria-pressed="${c.id === chon.pham}">${esc(c.ten)}</button>`).join("")}</div>
    <h3>Độ dài</h3><div class="tt-co">${CO.map((c, i) => {
      const so = Math.min(c.so, tong);
      const k = cao[`${chon.pham || "tat-ca"}:${so}`];
      return `<button type="button" class="tt-the" data-co="${i}" aria-pressed="${i === chon.co}" ${i && so <= CO[i - 1].so && tong <= CO[i - 1].so ? "disabled" : ""}><b>${so} câu</b><span>${Math.max(1, Math.round((c.phut * so) / c.so))} phút</span><small>${k ? `Cao nhất: ${String(k).replace(".", ",")}` : "Chưa thi"}</small></button>`;
    }).join("")}</div>
    <p><button type="button" class="nv-nut nv-nut-chinh tt-vao" data-tt="vao">Bắt đầu làm bài</button></p></div>`;
}

function veDe(): void {
  if (!goc || !de) return;
  const c = de.cau[de.vt];
  const da = de.cau.filter((x) => x.chon >= 0).length;
  goc.innerHTML = `<div class="mh-trong tt tt-lam"><header class="tt-dau"><button type="button" class="nv-nut" data-tt="bo">Bỏ bài thi</button>
      <span id="tt-gio" role="timer" aria-label="Thời gian còn lại">${dinhDang(Math.max(0, Math.ceil((de.het - Date.now()) / 1000)))}</span>
      <button type="button" class="nv-nut nv-nut-chinh" data-tt="nop">Nộp bài (${da}/${de.cau.length})</button></header>
    <main><p class="tt-so">Câu ${de.vt + 1}</p><h2>${esc(c.the.cau).replace("___", "……")}</h2>
      <div class="tt-chon" role="radiogroup" aria-label="Phương án">${c.luaChon.map((v, i) => `<button type="button" role="radio" data-pa="${i}" aria-checked="${i === c.chon}"><kbd>${"ABCD"[i]}</kbd><span>${esc(v)}</span></button>`).join("")}</div>
      <div class="tt-di"><button type="button" class="nv-nut" data-tt="truoc" ${de.vt ? "" : "disabled"}>‹ Câu trước</button><button type="button" class="nv-nut" data-tt="sau" ${de.vt < de.cau.length - 1 ? "" : "disabled"}>Câu sau ›</button></div></main>
    <nav class="tt-luoi" aria-label="Danh sách câu">${de.cau.map((x, i) => `<button type="button" data-cau="${i}" class="${x.chon >= 0 ? "tt-da" : ""}" ${i === de?.vt ? 'aria-current="true"' : ""} aria-label="Câu ${i + 1}${x.chon >= 0 ? ", đã trả lời" : ""}">${i + 1}</button>`).join("")}</nav></div>`;
}

function veKetQua(): void {
  if (!goc || !de) return;
  const dung = de.cau.filter((c) => c.chon === c.dung).length;
  goc.innerHTML = `<div class="mh-trong tt"><header class="tt-kq"><p>Kết quả</p><b>${thang10(dung, de.cau.length)}</b><p>Đúng ${dung} trên ${de.cau.length} câu</p>
      <div><button type="button" class="nv-nut nv-nut-chinh" data-tt="vao">Làm đề khác</button> <button type="button" class="nv-nut" data-tt="chon">Chọn phạm vi khác</button></div></header>
    <h3>Xem lại từng câu</h3><ol class="tt-lai">${de.cau
      .map((c) => `<li class="${c.chon === c.dung ? "tt-d" : "tt-s"}"><p><b>${esc(c.the.cau).replace("___", "……")}</b></p>
        <p>${c.chon < 0 ? "Chưa trả lời" : `Đã chọn: ${esc(c.luaChon[c.chon])}`}${c.chon === c.dung ? " (đúng)" : `. Đáp án: <b>${esc(c.luaChon[c.dung])}</b>`}</p>${c.the.giaiThich ? `<p class="tt-gt">${esc(c.the.giaiThich)}</p>` : ""}</li>`)
      .join("")}</ol></div>`;
  goc.scrollTop = 0;
  goc.focus({ preventScroll: true });
}

function bam(e: Event): void {
  const b = (e.target as Element).closest<HTMLElement>("button");
  if (!b) return;
  const { pham, co, pa, cau, tt } = b.dataset;
  if (pham !== undefined) {
    chon.pham = pham;
    if (nganHang(pham).length <= CO[0].so) chon.co = 0;
    veChonDe();
    return goc?.querySelector<HTMLElement>(`[data-pham="${pham}"]`)?.focus({ preventScroll: true });
  }
  if (co !== undefined) {
    chon.co = Number(co);
    veChonDe();
    return goc?.querySelector<HTMLElement>(`[data-co="${co}"]`)?.focus({ preventScroll: true });
  }
  if (tt === "hoc") return moManHinh("hoc");
  if (tt === "vao") return lapDe();
  if (tt === "chon" || tt === "bo") return veChonDe();
  if (!de || de.nop) return;
  if (tt === "nop") return nop();
  if (pa !== undefined) de.cau[de.vt].chon = Number(pa);
  else if (cau !== undefined) de.vt = Number(cau);
  else if (tt === "truoc") de.vt = Math.max(0, de.vt - 1);
  else if (tt === "sau") de.vt = Math.min(de.cau.length - 1, de.vt + 1);
  veDe();
  const s = pa !== undefined ? `[data-pa="${pa}"]` : tt ? `[data-tt="${tt}"]` : `[data-cau="${cau}"]`;
  goc?.querySelector<HTMLElement>(s)?.focus({ preventScroll: true });
}

export function initThiThu(): void {
  dangKyManHinh({
    id: "thi",
    nhan: "Thi thử",
    async dung(g) {
      if (goc !== g) {
        goc = g;
        g.addEventListener("click", bam);
        g.addEventListener("keydown", (e) => {
          const i = "abcd".indexOf(e.key.toLowerCase());
          if (!de || de.nop || e.ctrlKey || e.metaKey || e.key.length !== 1) return;
          if (i >= 0) g.querySelector<HTMLElement>(`[data-pa="${i}"]`)?.click();
        });
      }
      g.innerHTML = `<p class="mh-tai">Đang tải ngân hàng câu hỏi…</p>`;
      ds ??= await fetchJson("data/games/bai-hoc.json", docBaiHoc);
      if (!g.isConnected) return;
      if (!ds?.length) {
        ds = null;
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được câu hỏi. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      veChonDe();
    },
    thoat() {
      if (!de) return false;
      veChonDe();
      return true;
    },
    dong() {
      window.clearInterval(hen);
      de = null;
      goc = null;
    },
  });
}
