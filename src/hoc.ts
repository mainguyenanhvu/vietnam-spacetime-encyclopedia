// Màn «Học sử»: lộ trình bài học ngắn theo thời kỳ, sáu kiểu bài tập, chuỗi ngày
// học, điểm kinh nghiệm, danh hiệu khoa bảng và lịch ôn ngắt quãng.
//
// Nội dung ở `games/bai-hoc.json`; cổng validate_bai_hoc.mjs buộc mỗi thẻ dẫn về
// mục có thật trong kho. Tiến trình chỉ nằm trong localStorage của máy.
import "./hoc.css";
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { arr, num, rec, str, strs } from "./types/parse";
import { todayStr, addDays } from "./util/date";
import { docKhoNho, ghiLanDau, hoiLai, htmlNho, lichOnMoi, phienOn, type MucOn, type Nho } from "./on-tap";
import { shuffle } from "./util/tron";
import { napBanDoNho, chieuBanDoNho } from "./ban-do-nho";
import { nenBanDoSvg } from "./battle";
import { svgChanDung } from "./chan-dung";
import { svgNet } from "./bieu-tuong";
import { napDanhBa, hinhNguoi } from "./nhan-vat";
import { chimLac } from "./chim-lac";
import { dangKyManHinh, dongManHinh, ghiDiaChi, moManHinh } from "./man-hinh";

export interface The {
  kieu: string;
  cau: string;
  tu: string[];
  dapAn: string;
  nhieu: string[];
  giaiThich: string;
  dung: boolean;
  thuTu: { ten: string; nam: number }[];
  cap: [string, string][];
  lon: number;
  lat: number;
  tenDiem: string;
  ma: string;
}
interface Bai {
  id: string;
  ten: string;
  kienThuc: string;
  the: The[];
}
interface Chuong {
  id: string;
  ten: string;
  thoiGian: string;
  moTa: string;
  bai: Bai[];
}

const docThe = (x: unknown, ma: string): The => {
  const o = rec(x);
  return {
    kieu: str(o.kieu), cau: str(o.cau), tu: strs(o.tu), dapAn: str(o.dap_an), nhieu: strs(o.nhieu),
    giaiThich: str(o.giai_thich), dung: o.dung === true,
    thuTu: arr(o.thu_tu, (t) => ({ ten: str(rec(t).ten), nam: num(rec(t).nam) ?? 0 })),
    cap: arr(o.cap, (c): [string, string] => { const [a, b] = Array.isArray(c) ? c : []; return [str(a), str(b)]; }),
    lon: num(o.lon) ?? 0, lat: num(o.lat) ?? 0, tenDiem: str(o.ten_diem), ma,
  };
};
export const docBaiHoc = (raw: unknown): Chuong[] =>
  arr(rec(raw).chuong, (c) => {
    const o = rec(c);
    return {
      id: str(o.id), ten: str(o.ten), thoiGian: str(o.thoi_gian), moTa: str(o.mo_ta),
      bai: arr(o.bai, (b) => {
        const r = rec(b);
        const id = str(r.id);
        let i = 0;
        return { id, ten: str(r.ten), kienThuc: str(r.kien_thuc), the: arr(r.the, (t) => docThe(t, `${id}:${i++}`)) };
      }),
    };
  });

// ── Tiến trình ─────────────────────────────────────────────────────────────

const KHOA = "hoc_su";
const SO_TIM = 5;
interface TienTrinh {
  xp: number;
  /** id bài → số sao cao nhất (1–3) */
  xong: Record<string, number>;
  ngayCuoi: string;
  chuoi: number;
  on: Record<string, Nho>;
}
function docTT(): TienTrinh {
  let o: Record<string, unknown> = {};
  try {
    o = rec(JSON.parse(localStorage.getItem(KHOA) ?? "{}"));
  } catch {
    // Dữ liệu hỏng hoặc bộ nhớ bị chặn: bắt đầu lại từ đầu.
  }
  const xong: Record<string, number> = {};
  for (const [k, v] of Object.entries(rec(o.xong))) xong[k] = num(v) ?? 0;
  return { xp: num(o.xp) ?? 0, xong, ngayCuoi: str(o.ngayCuoi), chuoi: num(o.chuoi) ?? 0, on: docKhoNho(o.on) };
}
function ghiTT(t: TienTrinh): void {
  try {
    localStorage.setItem(KHOA, JSON.stringify(t));
  } catch {
    // Bộ nhớ bị chặn: vẫn học được, chỉ không lưu.
  }
}
/** Cộng điểm kinh nghiệm từ màn khác (thi thử). */
export function congDiem(diem: number): void {
  const t = docTT();
  t.xp += diem;
  ghiTT(t);
}
/** Các câu đã học của mọi chương, kèm thời kỳ và trạng thái nhớ. */
export function cauDaHoc(ds: Chuong[]): MucOn<The>[] {
  const { on } = docTT();
  return ds.flatMap((c) => c.bai.flatMap((b) => b.the).filter((t) => on[t.ma]).map((the) => ({ the, nhom: c.ten, nho: on[the.ma] })));
}
/** Ghi câu trả lời cho một câu của bài học, dùng chung cho màn này và «Câu đố». */
export function ghiCauHoc(ma: string, nhom: string, dung: boolean): void {
  const t = docTT();
  const cu = t.on[ma];
  // Làm lại bài trước hạn ôn mà đúng thì giữ lịch cũ: học ba lần trong một ngày
  // không phải là ôn giãn cách. Trả lời sai thì luôn xếp lại từ đầu.
  if (!dung || !cu || cu.due <= todayStr()) t.on[ma] = lichOnMoi(cu, dung);
  ghiTT(t);
  if (!cu) ghiLanDau(ma, nhom, dung);
}
/** Chuỗi còn hiệu lực khi đã học hôm nay hoặc hôm qua. */
const chuoiHienTai = (t: TienTrinh): number => (t.ngayCuoi === todayStr() || t.ngayCuoi === addDays(-1) ? t.chuoi : 0);

const DANH_HIEU: [number, string][] = [
  [0, "Học trò"], [3, "Tú tài"], [9, "Cử nhân"], [18, "Tiến sĩ"], [27, "Thám hoa"], [36, "Bảng nhãn"], [42, "Trạng nguyên"],
];
/** Mốc cuối co theo số bài thật, để học hết là đạt Trạng nguyên. */
function danhHieu(soXong: number, tong: number): { ten: string; ke: string; con: number } {
  const moc = DANH_HIEU.map(([n, ten]): [number, string] => [Math.round((n / 42) * tong), ten]);
  const i = moc.reduce((a, [n], k) => (soXong >= n ? k : a), 0);
  return { ten: moc[i][1], ke: moc[i + 1]?.[1] ?? "", con: (moc[i + 1]?.[0] ?? soXong) - soXong };
}

// ── Lộ trình ───────────────────────────────────────────────────────────────

let chuong: Chuong[] | null = null;
let goc: HTMLElement | null = null;
let luot: Luot | null = null;

/** Nhân vật cách điệu đứng cạnh đường học, theo thứ tự chương. */
const HINH_CHUONG: [string, string, boolean][] = [
  ["nhan-vat-truyen-thuyet", "huyen-su", false], ["vua", "au-lac-nam-viet", false], ["nu-tuong", "bac-thuoc", true],
  ["tuong", "tu-chu", false], ["vua", "ly", false], ["tuong", "tran-ho", false], ["quan", "lam-son-le-so", false],
  ["hoc-gia", "mac-le-trung-hung", false], ["nu-tuong", "tay-son", true], ["vua", "nguyen", false],
  ["thu-linh", "chong-phap", false], ["anh-hung-llvt", "khang-chien", false], ["me-vnah", "khang-chien", true], ["khoa-hoc", "hien-dai", true],
];
const LECH = [0, 1, 2, 1, 0, -1, -2, -1];

function veLoTrinh(): void {
  if (!goc || !chuong) return;
  luot = null;
  goc.classList.remove("mh-dang-lam");
  const t = docTT();
  const tatCa = chuong.flatMap((c) => c.bai);
  const soXong = tatCa.filter((b) => t.xong[b.id]).length;
  const dh = danhHieu(soXong, tatCa.length);
  const den = theDenHan(t).length;
  const tiep = tatCa.find((b) => !t.xong[b.id]);
  let n = 0;
  const duong = chuong
    .map((c, ic) => {
      const [vai, ky, nu] = HINH_CHUONG[ic % HINH_CHUONG.length];
      const nut = c.bai
        .map((b, ib) => {
          const sao = t.xong[b.id] ?? 0;
          // Bài đầu mỗi chương luôn mở: người học được chọn thời kỳ mình cần.
          const mo = ib === 0 || sao > 0 || !!t.xong[c.bai[ib - 1].id];
          const lech = LECH[n++ % LECH.length];
          const la = b === tiep;
          return `<li style="--lech:${lech}" class="hs-nut-o${la ? " hs-tiep" : ""}">
            <button type="button" class="hs-nut${sao ? " hs-xong" : ""}" data-bai="${esc(b.id)}"${mo ? "" : " disabled"}
              aria-label="${esc(b.ten)}${sao ? `, đã xong, ${sao} trên 3 sao` : mo ? "" : ", chưa mở: học xong bài trước"}">
              ${sao ? NGOI_SAO : mo ? HOA_VAN : KHOA_SVG}</button>
            ${la ? `<span class="hs-bat-dau" aria-hidden="true">${soXong ? "Học tiếp" : "Bắt đầu"}</span>` : ""}
            <span class="hs-ten-bai" aria-hidden="true">${esc(b.ten)}</span>
            <span class="hs-sao" aria-hidden="true">${[1, 2, 3].map((k) => `<i class="${k <= sao ? "co" : ""}">★</i>`).join("")}</span></li>`;
        })
        .join("");
      const xongC = c.bai.filter((b) => t.xong[b.id]).length;
      return `<section class="hs-chuong hs-mau-${ic % 7}"><header><div><small>Chương ${ic + 1} · ${esc(c.thoiGian)}</small>
        <h3>${esc(c.ten)}</h3><p>${esc(c.moTa)}</p></div><b>${xongC}/${c.bai.length}</b></header>
        <div class="hs-duong"><span class="hs-hinh ${ic % 2 ? "trai" : ""}">${svgChanDung({ ma: c.id, vai, thoiKy: ky, nu })}</span><ol>${nut}</ol></div></section>`;
    })
    .join("");
  const tuan = Array.from({ length: 7 }, (_, i) => {
    const cu = 6 - i;
    const d = new Date();
    d.setDate(d.getDate() - cu);
    const ch = chuoiHienTai(t);
    const lui = t.ngayCuoi === todayStr() ? 0 : 1;
    const co = ch > 0 && cu >= lui && cu < lui + ch;
    return `<li class="${co ? "co" : ""}"><i></i>${["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()]}</li>`;
  }).join("");
  goc.innerHTML = `<div class="mh-trong hs-khung"><div class="hs-chinh">
      <header class="hs-chao"><span class="hs-chim">${chimLac("vui")}</span><div class="hs-loi"><h2>Học sử</h2>
        <p>${soXong ? `Bạn đã xong ${soXong} trên ${tatCa.length} bài.` : `${tatCa.length} bài ngắn, đi từ thời Hùng Vương đến ngày nay. Mỗi bài khoảng ba phút.`}</p></div></header>
      ${duong}</div>
    <aside class="hs-ben"><section class="hs-the"><div class="hs-so">
        <div><b class="hs-lua">${chuoiHienTai(t)}</b><span>ngày liên tiếp</span></div><div><b>${t.xp.toLocaleString("vi")}</b><span>điểm</span></div></div>
        <ul class="hs-tuan" aria-label="Bảy ngày gần đây">${tuan}</ul></section>
      <section class="hs-the"><small>Danh hiệu</small><h3>${dh.ten}</h3>
        <div class="hs-thanh" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${tatCa.length}" aria-valuenow="${soXong}"><i style="width:${(100 * soXong) / Math.max(1, tatCa.length)}%"></i></div>
        <p>${dh.ke ? `Còn ${dh.con} bài nữa đạt danh hiệu ${dh.ke}.` : "Bạn đã học hết lộ trình."}</p></section>
      <section class="hs-the${den ? "" : " hs-on-trong"}"><h3>Ôn tập</h3><p>${den ? `${den} câu đến hạn ôn hôm nay.` : "Chưa có câu nào đến hạn. Mỗi câu quay lại khi khả năng nhớ giảm còn khoảng 90%."}</p>
        <button type="button" class="hs-bam" data-lam="on"${den ? "" : " disabled"}>Ôn các câu đến hạn</button>${htmlNho(cauDaHoc(chuong))}</section>
      <section class="hs-the"><h3>Thi thử</h3><p>Đề 10, 20 hoặc 40 câu, có đồng hồ đếm ngược, chấm thang điểm 10.</p>
        <button type="button" class="hs-bam" data-man="thi">Chọn đề thi</button></section>
      <section class="hs-the"><h3>Trò chơi khác</h3><div class="hs-tro">
        <button type="button" data-nut="quiz-btn">${svgNet("hoi", 20)} Địa giới 34 tỉnh, thành</button>
        <button type="button" data-nut="olympia-btn">${svgNet("dinh", 20)} Leo núi</button>
        <button type="button" data-nut="game-btn">${svgNet("tro-choi", 20)} Đoán Tỉnh Xưa</button>
        <button type="button" data-nut="story-btn">${svgNet("tre-em", 20)} Thiếu nhi</button></div></section></aside></div>`;
}
const NGOI_SAO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.500 2.900 6.100 6.600.8-4.900 4.500 1.300 6.600L12 17.200 6.100 20.500l1.300-6.600L2.500 9.400l6.600-.8z"/></svg>`;
/** Mặt trời giữa mặt trống đồng. */
const HOA_VAN = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="currentColor"/>${Array.from({ length: 12 }, (_, i) => `<path fill="currentColor" d="m12 1.500 1.500 6.500h-3z" transform="rotate(${i * 30} 12 12)"/>`).join("")}</svg>`;
const KHOA_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;

function theDenHan(t: TienTrinh): The[] {
  const nay = todayStr();
  return (chuong ?? []).flatMap((c) => c.bai).flatMap((b) => b.the).filter((x) => t.on[x.ma] && t.on[x.ma].due <= nay);
}

// ── Lượt làm bài ───────────────────────────────────────────────────────────

interface Luot {
  bai: Bai | null;
  hang: The[];
  tong: number;
  xongThe: number;
  lienTiep: number;
  tim: number;
  sai: Set<string>;
  /** Câu trả lời đang chọn; dạng tuỳ kiểu bài. */
  chon: string;
  day: string[];
  capSai: number;
  daCham: boolean;
  luaChon: string[];
}

function batDau(bai: Bai | null, the: The[]): void {
  luot = { bai, hang: [...the], tong: the.length, xongThe: 0, lienTiep: 0, tim: SO_TIM, sai: new Set(), chon: "", day: [], capSai: 0, daCham: false, luaChon: [] };
  goc?.classList.add("mh-dang-lam");
  if (bai) veKienThuc(bai);
  else veThe();
}

const dauBai = (l: Luot): string =>
  `<header class="hs-dau"><button type="button" class="hs-thoat" data-lam="thoat" aria-label="Thoát bài học">×</button>
   <div class="hs-thanh" role="progressbar" aria-label="Tiến độ bài" aria-valuemin="0" aria-valuemax="${l.tong}" aria-valuenow="${l.xongThe}"><i style="width:${(100 * l.xongThe) / l.tong}%"></i></div>
   ${l.bai ? `<span class="hs-tim" aria-label="Còn ${l.tim} lượt sai"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 21S3 15 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 15 12 21 12 21z"/></svg>${l.tim}</span>` : ""}</header>`;

function veKienThuc(b: Bai): void {
  if (!goc || !luot) return;
  goc.innerHTML = `<div class="hs-bai">${dauBai(luot)}<main class="hs-than"><div class="hs-ke"><span class="hs-chim">${chimLac("ke")}</span>
    <div class="hs-loi"><h2>${esc(b.ten)}</h2>${b.kienThuc.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("")}</div></div></main>
    <footer class="hs-chan"><div><span></span><button type="button" class="hs-bam" data-lam="vao-the">Bắt đầu</button></div></footer></div>`;
  goc.scrollTop = 0;
  goc.querySelector<HTMLElement>("[data-lam=vao-the]")?.focus({ preventScroll: true });
}

const VIEC: Record<string, string> = {
  chon: "Chọn câu trả lời đúng", dien: "Điền vào chỗ trống", "dung-sai": "Câu này đúng hay sai?",
  "sap-xep": "Bấm theo thứ tự thời gian, sớm nhất trước", ghep: "Ghép từng cặp", "ban-do": "Bấm vào đúng vị trí trên bản đồ",
};

function veThe(): void {
  const l = luot;
  if (!goc || !l) return;
  const t = l.hang[0];
  l.chon = "";
  l.day = [];
  l.capSai = 0;
  l.daCham = false;
  let than = "";
  const cau = `<h2 class="hs-cau">${t.kieu === "dien" ? esc(t.cau).replace("___", `<span class="hs-trong" id="hs-trong"></span>`) : esc(t.cau)}</h2>`;
  const nut = (v: string, i: number, nhan = v): string => `<button type="button" class="hs-chon" data-v="${esc(v)}" aria-pressed="false"><kbd>${i + 1}</kbd><span>${esc(nhan)}</span></button>`;
  if (t.kieu === "chon" || t.kieu === "dien") than = `<div class="hs-luoi">${shuffle([t.dapAn, ...t.nhieu]).map((v, i) => nut(v, i)).join("")}</div>`;
  else if (t.kieu === "dung-sai") than = `<div class="hs-luoi">${nut("true", 0, "Đúng")}${nut("false", 1, "Sai")}</div>`;
  else if (t.kieu === "sap-xep") than = `<div class="hs-xep">${shuffle(t.thuTu).map((x, i) => nut(x.ten, i)).join("")}</div>`;
  else if (t.kieu === "ghep") {
    l.luaChon = [];
    const cot = (k: 0 | 1): string => shuffle(t.cap).map((c) => `<button type="button" class="hs-chon" data-cot="${k}" data-v="${esc(c[k])}" aria-pressed="false"><span>${esc(c[k])}</span></button>`).join("");
    than = `<div class="hs-ghep"><div>${cot(0)}</div><div>${cot(1)}</div></div>`;
  } else than = `<div class="hs-ban-do" id="hs-ban-do"><p class="mh-tai">Đang tải bản đồ…</p></div>`;
  goc.innerHTML = `<div class="hs-bai">${dauBai(l)}<main class="hs-than"><p class="hs-viec">${VIEC[t.kieu] ?? ""}${l.sai.has(t.ma) ? " · câu làm lại" : ""}</p>${cau}${than}</main>
    <footer class="hs-chan"><div role="status" id="hs-phan-hoi"><span></span><button type="button" class="hs-bam" data-lam="cham" disabled>Kiểm tra</button></div></footer></div>`;
  goc.scrollTop = 0;
  goc.focus({ preventScroll: true });
  if (t.kieu === "ban-do") void veBanDo(t);
}

async function veBanDo(t: The): Promise<void> {
  const mm = await napBanDoNho();
  const o = goc?.querySelector<HTMLElement>("#hs-ban-do");
  if (!o || luot?.hang[0] !== t) return;
  if (!mm) {
    // Không có bản đồ thì không chấm được câu này: chuyển sang câu sau, không trừ lượt.
    o.innerHTML = `<p class="mh-tai">Không tải được bản đồ. <button type="button" class="hs-bam" data-lam="bo-qua">Sang câu sau</button></p>`;
    return;
  }
  const xa = (a: The, b: The): number => Math.hypot(a.lon - b.lon, a.lat - b.lat);
  const diem = [t];
  for (const x of shuffle((chuong ?? []).flatMap((c) => c.bai).flatMap((b) => b.the).filter((b) => b.kieu === "ban-do")))
    if (diem.length < 4 && diem.every((d) => xa(d, x) > 1.1)) diem.push(x);
  const ghim = shuffle(diem)
    .map((d, i) => {
      const [x, y] = chieuBanDoNho(d.lon, d.lat);
      return `<g class="hs-ghim" role="button" tabindex="0" data-v="${esc(d.ma)}" aria-label="Vị trí ${i + 1}" aria-pressed="false"><circle cx="${x}" cy="${y}" r="26" class="hs-vung"/><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}" text-anchor="middle">${i + 1}</text></g>`;
    })
    .join("");
  o.innerHTML = `<svg viewBox="0 0 ${mm.w} ${mm.h}" role="group" aria-label="Bản đồ Việt Nam với ${diem.length} vị trí">${nenBanDoSvg(mm, [], true)}${ghim}</svg>`;
}

function chonDapAn(n: Element): void {
  const l = luot;
  if (!l || l.daCham || !goc) return;
  const t = l.hang[0];
  const v = n.getAttribute("data-v") ?? "";
  if (t.kieu === "sap-xep") {
    l.day = l.day.includes(v) ? l.day.filter((x) => x !== v) : [...l.day, v];
    for (const b of goc.querySelectorAll<HTMLElement>(".hs-xep .hs-chon")) {
      const i = l.day.indexOf(b.dataset.v ?? "");
      b.setAttribute("aria-pressed", String(i >= 0));
      const k = b.querySelector("kbd");
      if (k) k.textContent = i >= 0 ? String(i + 1) : "";
    }
    datCham(l.day.length === t.thuTu.length);
    return;
  }
  if (t.kieu === "ghep") return ghepCap(n as HTMLElement, t, l);
  l.chon = v;
  for (const b of goc.querySelectorAll("[data-v]")) b.setAttribute("aria-pressed", String(b === n));
  const trong = goc.querySelector("#hs-trong");
  if (trong) trong.textContent = v;
  datCham(true);
}
function datCham(duoc: boolean): void {
  const b = goc?.querySelector<HTMLButtonElement>("[data-lam=cham]");
  if (b) b.disabled = !duoc;
}
function ghepCap(n: HTMLElement, t: The, l: Luot): void {
  const truoc = goc?.querySelector<HTMLElement>(".hs-ghep [aria-pressed=true]");
  if (truoc === n) return n.setAttribute("aria-pressed", "false");
  if (!truoc || truoc.dataset.cot === n.dataset.cot) {
    truoc?.setAttribute("aria-pressed", "false");
    return n.setAttribute("aria-pressed", "true");
  }
  const [a, b] = n.dataset.cot === "1" ? [truoc, n] : [n, truoc];
  truoc.setAttribute("aria-pressed", "false");
  if (t.cap.some((c) => c[0] === a.dataset.v && c[1] === b.dataset.v)) {
    for (const x of [a, b]) {
      x.classList.add("hs-dung");
      (x as HTMLButtonElement).disabled = true;
    }
    l.day.push(a.dataset.v ?? "");
    if (l.day.length === t.cap.length) cham();
  } else {
    l.capSai++;
    for (const x of [a, b]) {
      x.classList.add("hs-sai");
      window.setTimeout(() => x.classList.remove("hs-sai"), 700);
    }
  }
}

function cham(): void {
  const l = luot;
  if (!goc || !l || l.daCham) return;
  const t = l.hang[0];
  l.daCham = true;
  let ok = false;
  let dapAn = "";
  if (t.kieu === "chon" || t.kieu === "dien") [ok, dapAn] = [l.chon === t.dapAn, t.dapAn];
  else if (t.kieu === "dung-sai") [ok, dapAn] = [l.chon === String(t.dung), t.dung ? "Đúng" : "Sai"];
  else if (t.kieu === "sap-xep") [ok, dapAn] = [l.day.every((x, i) => x === t.thuTu[i].ten), ""];
  // Ghép cặp chỉ chấm khi đã ghép đủ; quá một lần nhầm thì tính là câu cần làm lại.
  else if (t.kieu === "ghep") ok = l.capSai <= 1;
  else [ok, dapAn] = [l.chon === t.ma, t.tenDiem];

  for (const b of goc.querySelectorAll<HTMLElement>("[data-v]")) {
    if (b instanceof HTMLButtonElement) b.disabled = true;
    if (t.kieu === "ghep") continue;
    const v = b.dataset.v ?? "";
    const dung = t.kieu === "sap-xep" ? ok : v === (t.kieu === "ban-do" ? t.ma : t.kieu === "dung-sai" ? String(t.dung) : t.dapAn);
    if (dung) b.classList.add("hs-dung");
    else if (b.getAttribute("aria-pressed") === "true") b.classList.add("hs-sai");
  }
  if (!l.sai.has(t.ma)) ghiCauHoc(t.ma, chuong?.find((c) => c.bai.some((b) => b.the.includes(t)))?.ten ?? "", ok);
  l.hang.shift();
  l.lienTiep = ok ? l.lienTiep + 1 : 0;
  if (ok) l.xongThe++;
  else {
    l.sai.add(t.ma);
    // Bài học: làm lại ở cuối bài. Lượt ôn: hỏi lại sau ba câu.
    l.hang = l.bai ? [...l.hang, t] : hoiLai(l.hang, t);
    if (l.bai) l.tim--;
  }
  const them = t.kieu === "sap-xep" ? t.thuTu.map((x) => `${x.nam < 0 ? `${-x.nam} TCN` : x.nam}: ${x.ten}`).join(" → ") : "";
  const o = goc.querySelector<HTMLElement>(".hs-chan");
  if (!o) return;
  o.classList.add(ok ? "hs-ok" : "hs-hong");
  o.innerHTML = `<div role="status"><span class="hs-chim">${chimLac(ok ? "vui" : "buon")}</span><div class="hs-pd"><b>${ok ? (l.lienTiep >= 3 ? `${l.lienTiep} câu đúng liên tiếp` : ["Chính xác", "Đúng rồi"][l.xongThe % 2]) : dapAn ? `Đáp án: ${esc(dapAn)}` : "Chưa đúng"}</b>
    ${them ? `<p>${esc(them)}</p>` : ""}${t.giaiThich ? `<p>${esc(t.giaiThich)}</p>` : ""}</div><button type="button" class="hs-bam" data-lam="tiep">Tiếp tục</button></div>`;
  goc.querySelector(".hs-dau")?.replaceWith(document.createRange().createContextualFragment(dauBai(l)));
  o.querySelector<HTMLElement>("[data-lam=tiep]")?.focus({ preventScroll: true });
}

function tiepTuc(): void {
  const l = luot;
  if (!l) return;
  if (l.bai && l.tim <= 0) return veHetTim(l.bai);
  if (l.hang.length) return veThe();
  void veKetQua(l);
}
function veHetTim(b: Bai): void {
  if (!goc) return;
  goc.innerHTML = `<div class="hs-bai hs-ket"><span class="hs-chim">${chimLac("buon")}</span><h2>Đã sai ${SO_TIM} câu</h2>
    <p>Đọc lại phần kiến thức rồi làm lại. Các câu sai đã được xếp vào lịch ôn ngày mai.</p>
    <button type="button" class="hs-bam" data-bai="${esc(b.id)}">Học lại bài này</button><button type="button" class="hs-bam hs-phu" data-lam="ve">Về lộ trình</button></div>`;
}

async function veKetQua(l: Luot): Promise<void> {
  if (!goc) return;
  const t = docTT();
  const truoc = danhHieu(Object.keys(t.xong).length, soBai());
  const dungNgay = l.tong - l.sai.size;
  const sao = l.sai.size === 0 ? 3 : l.sai.size <= 2 ? 2 : 1;
  const xp = 10 + dungNgay * 2 + (sao === 3 ? 5 : 0);
  t.xp += xp;
  if (l.bai) t.xong[l.bai.id] = Math.max(sao, t.xong[l.bai.id] ?? 0);
  if (t.ngayCuoi !== todayStr()) {
    t.chuoi = chuoiHienTai(t) + 1;
    t.ngayCuoi = todayStr();
  }
  ghiTT(t);
  const sau = danhHieu(Object.keys(t.xong).length, soBai());
  goc.innerHTML = `<div class="hs-bai hs-ket"><div class="hs-phao" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
    <span class="hs-chim">${chimLac("vui")}</span><h2>${l.bai ? "Hoàn thành bài học" : "Hoàn thành lượt ôn"}</h2>
    ${sau.ten !== truoc.ten ? `<p class="hs-len">Danh hiệu mới: ${sau.ten}</p>` : ""}
    <div class="hs-diem"><div><b>+${xp}</b><span>điểm</span></div><div><b>${dungNgay}/${l.tong}</b><span>đúng ngay lần đầu</span></div><div><b>${t.chuoi}</b><span>ngày liên tiếp</span></div></div>
    <button type="button" class="hs-bam" data-lam="ve">Tiếp tục</button><div id="hs-doc"></div></div>`;
  goc.querySelector<HTMLElement>("[data-lam=ve]")?.focus({ preventScroll: true });
  const db = await napDanhBa();
  const o = goc?.querySelector<HTMLElement>("#hs-doc");
  if (!db || !o || !l.bai) return;
  const ma = new Set(l.bai.the.flatMap((x) => x.tu));
  const nguoi = db.nguoi.filter((x) => ma.has(`${x.tep}#${x.id}`) || x.them.some((y) => ma.has(y))).slice(0, 6);
  if (nguoi.length)
    o.innerHTML = `<h3>Nhân vật trong bài</h3><div class="hs-nguoi">${nguoi.map((x) => `<button type="button" data-ho-so="${esc(x.id)}"><span class="nv-anh">${hinhNguoi(x, db)}</span>${esc(x.ten.split(/ — |\(/)[0])}</button>`).join("")}</div>`;
}
const soBai = (): number => (chuong ?? []).reduce((a, c) => a + c.bai.length, 0);

// ── Nối dây ────────────────────────────────────────────────────────────────

const timBai = (id: string): Bai | undefined => chuong?.flatMap((c) => c.bai).find((b) => b.id === id);

function lam(viec: string): void {
  if (viec === "cham") cham();
  else if (viec === "tiep") tiepTuc();
  else if (viec === "vao-the") veThe();
  else if (viec === "ve" || viec === "thoat") veLoTrinh();
  else if (viec === "on") batDau(null, phienOn(cauDaHoc(chuong ?? []), 12).map((m) => m.the));
  else if (viec === "bo-qua" && luot) {
    luot.hang.shift();
    luot.tong--;
    if (luot.hang.length) veThe();
    else veLoTrinh();
  }
}
function noi(g: HTMLElement): void {
  g.addEventListener("click", (e) => {
    const t = e.target as Element;
    const v = t.closest("[data-v]");
    if (v) return chonDapAn(v);
    const viec = t.closest<HTMLElement>("[data-lam]")?.dataset.lam;
    if (viec) return lam(viec);
    const bai = timBai(t.closest<HTMLElement>("[data-bai]")?.dataset.bai ?? "");
    if (bai) return batDau(bai, bai.the);
    const man = t.closest<HTMLElement>("[data-man]")?.dataset.man;
    if (man) return moManHinh(man);
    const hoSo = t.closest<HTMLElement>("[data-ho-so]")?.dataset.hoSo;
    if (hoSo) return moManHinh("nhan-vat", hoSo);
    const nut = t.closest<HTMLElement>("[data-nut]")?.dataset.nut;
    if (nut) {
      dongManHinh();
      document.getElementById(nut)?.click();
    }
  });
  g.addEventListener("keydown", (e) => {
    if (!luot) return;
    const n = e.target as Element;
    if ((e.key === "Enter" || e.key === " ") && n.matches(".hs-ghim")) {
      e.preventDefault();
      return chonDapAn(n);
    }
    if (/^[1-9]$/.test(e.key)) {
      const o = g.querySelectorAll(".hs-luoi .hs-chon, .hs-xep .hs-chon, .hs-ghim")[Number(e.key) - 1];
      if (o) chonDapAn(o);
    } else if (e.key === "Enter" && !n.closest("button")) {
      const b = g.querySelector<HTMLButtonElement>("[data-lam=tiep], [data-lam=cham]");
      if (b && !b.disabled) lam(b.dataset.lam ?? "");
    }
  });
  g.addEventListener("error", (e) => {
    if (e.target instanceof HTMLImageElement) e.target.remove();
  }, true);
}

export function initHoc(): void {
  dangKyManHinh({
    id: "hoc",
    nhan: "Học sử",
    async dung(g, con) {
      const moi = goc !== g;
      goc = g;
      if (moi) noi(g);
      if (!chuong) {
        g.innerHTML = `<p class="mh-tai">Đang tải bài học…</p>`;
        chuong = await fetchJson("data/games/bai-hoc.json", docBaiHoc);
        if (!g.isConnected) return;
      }
      if (!chuong?.length) {
        chuong = null;
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được bài học. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const b = timBai(con);
      veLoTrinh();
      if (b) batDau(b, b.the);
      else {
        ghiDiaChi("");
        g.querySelector(".hs-tiep")?.scrollIntoView({ block: "center" });
        if (!Object.keys(docTT().xong).length) g.scrollTop = 0;
      }
    },
    thoat() {
      if (!luot) return false;
      veLoTrinh();
      return true;
    },
    dong() {
      goc = null;
      luot = null;
    },
  });
}
