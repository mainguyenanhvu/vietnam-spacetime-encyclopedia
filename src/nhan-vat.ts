// Màn «Nhân vật»: mọi nhân vật trong kho trên một màn hình, xếp theo thời kỳ.
//
// Trước 2026-12-25 những người này chỉ tới được bằng cách bật từng lớp phủ rồi
// bấm từng chấm trên bản đồ. Danh bạ `_index/nhan-vat.json` đủ để vẽ thẻ và lọc;
// hồ sơ nạp từ tệp gốc khi mở.
import "./nhan-vat.css";
import { esc, anhCommonsNho } from "./util/html";
import { fetchJson } from "./util/fetch";
import { arr, num, rec, str, strs } from "./types/parse";
import { escVan, escVanKho } from "./popup-noi-dung";
import { ghiCongAnh } from "./ghi-cong-anh";
import { svgChanDung } from "./chan-dung";
import { svgNet } from "./bieu-tuong";
import { normalizeVi } from "./search";
import { dangKyManHinh, dongManHinh, ghiDiaChi, moManHinh } from "./man-hinh";
import { napDanhMuc3D } from "./mo-hinh-kho";

export interface NguoiGon {
  id: string;
  tep: string;
  ten: string;
  nam: string;
  tk: number;
  vai: number;
  mo: string;
  nu: boolean;
  anh: string;
  them: string[];
  tran: string[];
  tim: string;
}
export interface DanhBa {
  thoiKy: { id: string; ten: string }[];
  vai: { id: string; ten: string }[];
  nguoi: NguoiGon[];
}

const nhom = (x: unknown): { id: string; ten: string } => ({ id: str(rec(x).id), ten: str(rec(x).ten) });
const docDanhBa = (raw: unknown): DanhBa => {
  const r = rec(raw);
  return {
    thoiKy: arr(r.thoi_ky, nhom),
    vai: arr(r.vai, nhom),
    nguoi: arr(r.nguoi, (x) => {
      const o = rec(x);
      const ten = str(o.ten);
      return {
        id: str(o.id), tep: str(o.tep), ten, nam: str(o.nam), tk: num(o.tk) ?? 0, vai: num(o.vai) ?? 0,
        mo: str(o.mo), nu: o.nu === 1, anh: str(o.anh), them: strs(o.them), tran: strs(o.tran),
        tim: normalizeVi(`${ten} ${str(o.nam)} ${str(o.mo)}`),
      };
    }),
  };
};

let danhBa: DanhBa | null = null;
export async function napDanhBa(): Promise<DanhBa | null> {
  danhBa ??= await fetchJson("data/_index/nhan-vat.json", docDanhBa);
  return danhBa;
}

interface HoSo {
  loiVan: string[];
  noiBat: string;
  diaDiem: string;
  tinCay: string;
  anh: string;
  anhNguon: string;
  anhGiayPhep: string;
  anhMuc: string;
  lon: number | null;
  lat: number | null;
  nguon: string[];
  ghiKhac: string;
}
const docHoSo = (raw: unknown): HoSo => {
  const o = rec(raw);
  const mo = str(o.mo_ta) || str(o.gioi_thieu);
  const cc = str(o.chien_cong);
  const ct = str(o.cong_trang);
  return {
    loiVan: [mo, ...(mo ? [] : [cc]), ...(mo || cc ? [] : [ct])].filter(Boolean),
    noiBat: mo ? cc || ct : cc && ct ? ct : "",
    diaDiem: str(o.dia_diem) || str(o.noi_tho),
    tinCay: str(o.do_tin_cay_toa_do),
    anh: str(o.anh), anhNguon: str(o.anh_nguon), anhGiayPhep: str(o.anh_giay_phep), anhMuc: str(o.anh_muc),
    lon: num(o.lon), lat: num(o.lat), nguon: strs(o.nguon), ghiKhac: str(o.ghi_chu_dich),
  };
};
const khoTep = new Map<string, Map<string, HoSo>>();
async function napHoSo(tep: string, id: string): Promise<HoSo | null> {
  let bang = khoTep.get(tep);
  if (!bang) {
    const ds = await fetchJson(`data/${tep}`, (r) => arr(rec(r).items, (x): [string, HoSo] => [str(rec(x).id), docHoSo(x)]));
    if (!ds) return null;
    bang = new Map(ds);
    khoTep.set(tep, bang);
  }
  return bang.get(id) ?? null;
}

const LO = 60;
let loc = { tk: -1, vai: -1, chu: "", anh: false };
let hien = LO;
let khopTen = new Set<NguoiGon>();
let goc: HTMLElement | null = null;
let dangHoSo = false;
let cuonDanhSach = 0;

export const hinhNguoi = (n: NguoiGon, d: DanhBa): string => {
  const ve = svgChanDung({ ma: n.id, vai: d.vai[n.vai]?.id ?? "", thoiKy: d.thoiKy[n.tk]?.id ?? "", nu: n.nu });
  // Hình vẽ nằm dưới: ảnh hỏng hoặc đang tải thì ô không trống.
  return ve + (n.anh ? `<img src="${esc(anhNho(n.anh))}" data-goc="${esc(n.anh)}" alt="" loading="lazy" decoding="async">` : "");
};
/** Bản 330px do Wikimedia dựng sẵn; ảnh gốc hẹp hơn thì trình duyệt báo lỗi và màn hình lấy ảnh gốc. */
const anhNho = (u: string): string => anhCommonsNho(u, 960).replace("/960px-", "/330px-");

const the = (n: NguoiGon, d: DanhBa): string =>
  `<button type="button" class="nv-the" data-nv="${esc(n.id)}"><span class="nv-anh">${hinhNguoi(n, d)}</span>` +
  `<span class="nv-chu"><b>${escVan(n.ten)}</b><span class="nv-vai">${esc(d.vai[n.vai]?.ten ?? "")}</span><span>${escVan(n.nam)}</span></span></button>`;

function ketQua(d: DanhBa): NguoiGon[] {
  const tu = normalizeVi(loc.chu).split(/\s+/).filter(Boolean);
  const cum = ` ${tu.join(" ")}`;
  const kq = d.nguoi.filter(
    (n) =>
      (loc.tk < 0 || n.tk === loc.tk) && (loc.vai < 0 || n.vai === loc.vai) && (!loc.anh || n.anh) &&
      tu.every((t) => ` ${n.tim}`.includes(` ${t}`)),
  );
  // Tên chứa đúng cụm đang tìm đứng trước; mục chỉ có từng từ rời nằm sau.
  khopTen = tu.length ? new Set(kq.filter((n) => ` ${normalizeVi(n.ten)}`.includes(cum))) : new Set();
  return khopTen.size ? [...khopTen, ...kq.filter((n) => !khopTen.has(n))] : kq;
}

function veDanhSach(d: DanhBa): void {
  const o = goc?.querySelector<HTMLElement>("#nv-ds");
  if (!goc || !o) return;
  const kq = ketQua(d);
  const lo = kq.slice(0, hien);
  // -1 là khối «Khớp tên», đứng trên các khối thời kỳ.
  const khoi = (n: NguoiGon): number => (khopTen.has(n) ? -1 : n.tk);
  const tong = new Map<number, number>();
  for (const n of kq) tong.set(khoi(n), (tong.get(khoi(n)) ?? 0) + 1);
  o.innerHTML =
    [...new Set(lo.map(khoi))]
      .map(
        (tk) =>
          `<section class="nv-khoi"><h3>${esc(tk < 0 ? "Khớp tên" : (d.thoiKy[tk]?.ten ?? ""))}<small>${tong.get(tk)} nhân vật</small></h3>` +
          `<div class="nv-luoi">${lo.filter((n) => khoi(n) === tk).map((n) => the(n, d)).join("")}</div></section>`,
      )
      .join("") ||
    `<p class="mh-tai">Không có nhân vật khớp với bộ lọc. Bỏ bớt điều kiện hoặc thử một phần của tên.</p>`;
  if (kq.length > hien)
    o.insertAdjacentHTML("beforeend", `<button type="button" class="nv-nut nv-them" data-lam="them">Hiện thêm ${Math.min(LO, kq.length - hien)} trong ${(kq.length - hien).toLocaleString("vi")} nhân vật còn lại</button>`);
  const dem = goc.querySelector("#nv-dem");
  if (dem) dem.textContent = `${kq.length.toLocaleString("vi")} nhân vật`;
  for (const n of goc.querySelectorAll<HTMLElement>("[data-ky]")) n.setAttribute("aria-pressed", String(Number(n.dataset.ky) === loc.tk));
}

function veKhung(d: DanhBa): void {
  if (!goc) return;
  dangHoSo = false;
  const dem = (tk: number): number => d.nguoi.filter((n) => n.tk === tk).length;
  goc.innerHTML = `<div class="mh-trong">
    <header class="nv-dau"><div><h2>Nhân vật lịch sử</h2>
      <p>${d.nguoi.length.toLocaleString("vi")} người, từ thời Hồng Bàng đến nay. Chọn một thời kỳ, hoặc gõ tên.</p></div>
      <label class="nv-tim">${svgNet("tim-kiem", 20)}<input type="search" id="nv-o" placeholder="Ví dụ: Lê Chân, Trường Sa, trạng nguyên" aria-label="Tìm nhân vật" value="${esc(loc.chu)}"></label></header>
    <div class="nv-loc"><div class="nv-truc" role="group" aria-label="Thời kỳ">
      <button type="button" class="nv-ky" data-ky="-1">Mọi thời kỳ<small>${d.nguoi.length.toLocaleString("vi")}</small></button>
      ${d.thoiKy.map((t, i) => (dem(i) ? `<button type="button" class="nv-ky" data-ky="${i}">${esc(t.ten)}<small>${dem(i)}</small></button>` : "")).join("")}</div>
      <div class="nv-hang"><select id="nv-vai" aria-label="Vai trò"><option value="-1">Mọi vai trò</option>${d.vai
        .map((v, i) => `<option value="${i}"${i === loc.vai ? " selected" : ""}>${esc(v.ten)}</option>`).join("")}</select>
        <label><input type="checkbox" id="nv-co-anh"${loc.anh ? " checked" : ""}> Có ảnh tư liệu</label>
        <span id="nv-dem" role="status"></span><span>Hình vẽ là minh hoạ theo trang phục, không phải chân dung.</span></div></div>
    <div id="nv-ds"></div></div>`;
  veDanhSach(d);
}

const URL_CUOI = /https?:\/\/\S+$/;
export const htmlNguon = (n: string): string => {
  const u = n.match(URL_CUOI)?.[0];
  const chu = n.replace(URL_CUOI, "").replace(/\s*—\s*$/, "");
  return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(chu || u)}</a>` : esc(n)}</li>`;
};

export interface CauHinhNhanVat {
  bayToi: (lon: number, lat: number) => void;
}
let CFG: CauHinhNhanVat | null = null;

const HO_SO_TINH = /^Hồ sơ tỉnh.*provinces\/([a-z-]+)\.json/;
let luotHoSo = 0;
async function veHoSo(d: DanhBa, id: string): Promise<void> {
  const n = d.nguoi.find((x) => x.id === id || x.them.some((t) => t.endsWith(`#${id}`)));
  if (!n || !goc) return veKhung(d);
  const luot = ++luotHoSo;
  if (!dangHoSo) cuonDanhSach = goc.scrollTop;
  dangHoSo = true;
  ghiDiaChi(n.id);
  const hs = (await Promise.all([[n.tep, n.id], ...n.them.map((t) => t.split("#"))].map(([t, i]) => napHoSo(t, i)))).filter((x) => x !== null);
  const tranLienQuan = await timTran(n);
  const nguon = [...new Set(hs.flatMap((h) => h.nguon))].filter((x) => !HO_SO_TINH.test(x));
  // Mục rút từ hồ sơ tỉnh: nguồn là danh sách nguồn của chính hồ sơ đó.
  const tinh = nguon.length ? "" : (hs.flatMap((h) => h.nguon).map((x) => HO_SO_TINH.exec(x)?.[1]).find(Boolean) ?? "");
  const nguonTinh = tinh ? ((await fetchJson(`data/provinces/${tinh}.json`, (r) => ({ ten: str(rec(r).ten), nguon: strs(rec(r).sources) }))) ?? null) : null;
  const khoi = ((await napDanhMuc3D())?.muc ?? []).filter((m) => m.nguoi === n.id).sort((a, b) => Number(b.nhom === "nhan-vat") - Number(a.nhom === "nhan-vat"));
  // Mạng chậm: người dùng có thể đã mở hồ sơ khác trong lúc chờ.
  if (!goc?.isConnected || !dangHoSo || luot !== luotHoSo) return;
  const chinh = hs[0];
  const anh = hs.find((h) => h.anh && h.anhMuc !== "vi-tri");
  const cungThoi = d.nguoi.filter((x) => x.tk === n.tk && x !== n);
  const i0 = cungThoi.findIndex((x) => x.vai === n.vai);
  const gan = [...cungThoi.filter((x) => x.vai === n.vai && x.anh), ...cungThoi.slice(Math.max(0, i0))].filter((x, i, a) => a.indexOf(x) === i).slice(0, 12);
  const diem = hs.find((h) => h.lon !== null && h.lat !== null);
  goc.innerHTML = `<article class="mh-trong nv-hs">
    <button type="button" class="nv-nut" data-lam="ve">← Danh sách nhân vật</button>
    <div class="nv-hs-dau"><figure><span class="nv-anh">${hinhNguoi(n, d)}</span>
      <figcaption>${anh ? ghiCongAnh(anh.anhNguon, anh.anhGiayPhep) : "Hình minh hoạ theo trang phục, không phải chân dung."}</figcaption></figure>
    <div><div class="nv-nhan"><span>${esc(d.thoiKy[n.tk]?.ten ?? "")}</span><span>${esc(d.vai[n.vai]?.ten ?? "")}</span></div>
      <h2>${escVan(n.ten)}</h2>${n.nam ? `<p class="nv-nam">${escVan(n.nam)}</p>` : ""}
      ${chinh?.loiVan.map((v) => `<p class="nv-van">${escVanKho(v)}</p>`).join("") ?? `<p class="nv-van">${escVan(n.mo)}</p><p role="alert">Chưa tải được hồ sơ đầy đủ. Kiểm tra kết nối rồi mở lại.</p>`}
      ${chinh?.noiBat ? `<p class="nv-noi-bat">${escVanKho(chinh.noiBat)}</p>` : ""}
      ${hs.slice(1).flatMap((h) => h.loiVan).map((v) => `<p class="nv-van">${escVanKho(v)}</p>`).join("")}
      ${chinh?.diaDiem ? `<p>${svgNet("ghim", 16)} ${escVan(chinh.diaDiem)}</p>` : ""}
      <div class="nv-hs-nut">${diem && CFG ? `<button type="button" class="nv-nut nv-nut-chinh" data-lam="ban-do" data-lon="${diem.lon}" data-lat="${diem.lat}">${svgNet("ban-do", 18)} Xem trên bản đồ</button>` : ""}
        ${khoi.map((m) => `<button type="button" class="nv-nut" data-khoi="${esc(m.id)}">${svgNet("khoi", 18)} Mô hình 3D: ${escVan(m.ten)}</button>`).join("")}
        <button type="button" class="nv-nut" data-lam="chia-se">Chép liên kết</button></div>
      ${diem && diem.tinCay && diem.tinCay !== "cao" ? `<p class="nv-nam">Vị trí trên bản đồ là vị trí gần đúng.</p>` : ""}
    </div></div>
    ${tranLienQuan.length ? `<section><h3>Trận đánh có tên nhân vật này</h3><div class="nv-lien">${tranLienQuan.map((t) => `<button type="button" data-tran="${esc(t.id)}"><b>${escVan(t.ten)}</b><small>${escVan(t.nam)}</small></button>`).join("")}</div></section>` : ""}
    ${gan.length ? `<section><h3>Nhân vật cùng thời</h3><div class="nv-dai">${gan.map((x) => the(x, d)).join("")}</div></section>` : ""}
    ${hs.some((h) => h.ghiKhac) ? `<section><h3>Nguồn ghi khác nhau</h3>${hs.map((h) => (h.ghiKhac ? `<p class="nv-van">${escVanKho(h.ghiKhac)}</p>` : "")).join("")}</section>` : ""}
    ${nguon.length ? `<section><h3>Nguồn</h3><ul class="nv-nguon">${nguon.map(htmlNguon).join("")}</ul></section>` : ""}
    ${nguonTinh?.nguon.length ? `<section><h3>Nguồn của hồ sơ ${escVan(nguonTinh.ten)}</h3><ul class="nv-nguon">${nguonTinh.nguon.map(htmlNguon).join("")}</ul></section>` : ""}
  </article>`;
  goc.scrollTop = 0;
  goc.focus({ preventScroll: true });
}

interface Tran {
  id: string;
  ten: string;
  nam: string;
}
let cacTran: Tran[] | null = null;
async function timTran(n: NguoiGon): Promise<Tran[]> {
  if (!n.tran.length) return [];
  cacTran ??= await fetchJson("data/overlays/chien-dich-tran-danh.json", (r) =>
    arr(rec(r).items, (x) => {
      const o = rec(x);
      return { id: str(o.id), ten: str(o.ten), nam: str(o.nam_hien_thi) || str(o.nam) };
    }),
  );
  return (cacTran ?? []).filter((t) => n.tran.includes(t.id));
}

function noi(g: HTMLElement, d: DanhBa): void {
  g.onclick = (e) => {
    const t = e.target as HTMLElement;
    const the_ = t.closest<HTMLElement>("[data-nv]");
    if (the_) return void veHoSo(d, the_.dataset.nv ?? "");
    const ky = t.closest<HTMLElement>("[data-ky]");
    if (ky) {
      loc.tk = Number(ky.dataset.ky);
      hien = LO;
      return veDanhSach(d);
    }
    const khoi = t.closest<HTMLElement>("[data-khoi]");
    if (khoi) return moManHinh("mo-hinh", khoi.dataset.khoi);
    const tran = t.closest<HTMLElement>("[data-tran]");
    if (tran) {
      dongManHinh();
      window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id: tran.dataset.tran } }));
      return;
    }
    const lam = t.closest<HTMLElement>("[data-lam]");
    if (!lam) return;
    if (lam.dataset.lam === "them") {
      const cu = hien;
      hien += LO;
      veDanhSach(d);
      g.querySelectorAll<HTMLElement>("[data-nv]")[cu]?.focus({ preventScroll: true });
    } else if (lam.dataset.lam === "ve") veDanhSachLai(d);
    else if (lam.dataset.lam === "ban-do") {
      dongManHinh();
      CFG?.bayToi(Number(lam.dataset.lon), Number(lam.dataset.lat));
    } else if (lam.dataset.lam === "chia-se")
      void navigator.clipboard.writeText(location.href).then(() => (lam.textContent = "Đã chép liên kết"), () => (lam.textContent = "Trình duyệt không cho chép"));
  };
  let hen = 0;
  g.oninput = (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === "nv-o") {
      window.clearTimeout(hen);
      hen = window.setTimeout(() => {
        loc.chu = t.value;
        hien = LO;
        veDanhSach(d);
      }, 140);
    } else if (t.id === "nv-vai" || t.id === "nv-co-anh") {
      if (t.id === "nv-vai") loc.vai = Number(t.value);
      else loc.anh = t.checked;
      hien = LO;
      veDanhSach(d);
    }
  };
  g.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const u = img.dataset.goc;
    if (u && img.src !== u) {
      delete img.dataset.goc;
      img.src = u;
    } else img.remove();
  }, true);
}
function veDanhSachLai(d: DanhBa): void {
  veKhung(d);
  ghiDiaChi("");
  if (goc) goc.scrollTop = cuonDanhSach;
}

export function initNhanVat(cfg: CauHinhNhanVat): void {
  CFG = cfg;
  dangKyManHinh({
    id: "nhan-vat",
    nhan: "Nhân vật lịch sử",
    async dung(g, con) {
      const moi = goc !== g;
      goc = g;
      if (moi) g.innerHTML = `<p class="mh-tai">Đang tải danh bạ nhân vật…</p>`;
      const d = await napDanhBa();
      if (!g.isConnected) return;
      if (!d) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được danh bạ. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      if (moi) noi(g, d);
      if (con) await veHoSo(d, con);
      else veKhung(d);
    },
    thoat() {
      if (!dangHoSo || !danhBa) return false;
      veDanhSachLai(danhBa);
      return true;
    },
    dong() {
      goc = null;
      dangHoSo = false;
      loc = { ...loc, chu: "" };
      hien = LO;
    },
  });
}
