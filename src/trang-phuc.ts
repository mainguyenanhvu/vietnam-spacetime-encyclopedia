// Màn «Trang phục 54 dân tộc» (`#trang-phuc`, `#trang-phuc/<id>`): hình vẽ theo đặc tả
// có nguồn, kèm phần nguồn không ghi và chỗ nguồn ghi khác nhau.
import "./trang-phuc.css";
import { dangKyManHinh, ghiDiaChi } from "./man-hinh";
import { htmlNguon } from "./nhan-vat";
import { svgTrangPhuc, type BoTrangPhuc, type Dai } from "./trang-phuc-ve";
import { arr, num, rec, str, strs } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";

interface DanToc {
  id: string;
  ten: string;
  tenKhac: string[];
  nhom: string;
  diaBan: string[];
  danSo: number;
  nguonDanSo: string;
  chon: string;
  nu: BoTrangPhuc;
  nam: BoTrangPhuc | null;
  ke: string[];
  conThieu: string[];
  venh: string[];
  tuAnh: string[];
  /** Có chữ khi tư liệu ở mức thấp: nêu phần hình vẽ chưa có nguồn. */
  tuLieu: string;
  nguon: string[];
}

const docDai = (r: unknown): Dai => {
  const o = rec(r);
  return { viTri: str(o.vi_tri), mau: strs(o.mau), hinh: str(o.hinh) };
};
const docMau = (r: unknown): { mau: string[]; moTa: string } | null => (r ? { mau: strs(rec(r).mau), moTa: str(rec(r).mo_ta) } : null);
function docBo(r: unknown): BoTrangPhuc {
  const o = rec(r);
  const ao = rec(o.ao);
  const duoi = rec(o.duoi);
  const dau = rec(o.dau);
  const yl = rec(o.yem_that_lung);
  return {
    ao: { kieu: str(ao.kieu), tay: str(ao.tay), dai: str(ao.dai), mau: strs(ao.mau), vien: str(ao.vien), hoaVan: str(ao.hoa_van) },
    duoi: { kieu: str(duoi.kieu), dai: str(duoi.dai), mau: strs(duoi.mau), daiHoaVan: arr(duoi.dai_hoa_van, docDai) },
    yem: docMau(yl.yem),
    thatLung: docMau(yl.that_lung),
    dau: { kieu: str(dau.kieu), mau: strs(dau.mau), trangTri: str(dau.trang_tri) },
    trangSuc: strs(o.trang_suc),
    phuKien: strs(o.phu_kien),
  };
}

const docKho = (raw: unknown): DanToc[] =>
  arr(rec(raw).items, (r) => {
    const o = rec(r);
    const tp = rec(o.trang_phuc);
    const ds = rec(o.dan_so_2019);
    return {
      id: str(o.id),
      ten: str(o.ten),
      tenKhac: strs(o.ten_goi_khac),
      nhom: str(o.nhom_ngon_ngu),
      diaBan: strs(o.dia_ban),
      danSo: num(ds.so) ?? 0,
      nguonDanSo: str(ds.nguon),
      chon: str(tp.nhanh_chon),
      nu: docBo(tp.nu),
      nam: tp.nam ? docBo(tp.nam) : null,
      ke: strs(o.ke_cho_tre_em),
      conThieu: strs(o.con_thieu),
      venh: strs(o.nguon_venh_nhau),
      tuAnh: strs(o.lay_tu_anh),
      tuLieu: str(o.ghi_chu_tu_lieu),
      nguon: arr(o.nguon, (n) => `${str(rec(n).ten)} — ${str(rec(n).url)}`),
    };
  });

/** Ngữ hệ trong ngoặc của trường nhóm ngôn ngữ. */
const nguHe = (d: DanToc): string => /\(ngữ hệ ([^)]+)\)/.exec(d.nhom)?.[1] ?? "Khác";

let goc: HTMLElement | null = null;
let kho: DanToc[] | null = null;
let dang: DanToc | null = null;

function veDanhSach(): void {
  if (!goc || !kho) return;
  dang = null;
  ghiDiaChi("");
  goc.scrollTop = 0;
  const he = [...new Set(kho.map(nguHe))];
  goc.innerHTML = `<div class="mh-trong tp"><h2 class="tp-ten">Trang phục 54 dân tộc</h2>
    <p class="tp-dan">Mỗi hình dựng theo lời tả trong sách và báo của cơ quan nhà nước về một bộ trang phục truyền thống của một vùng. Vùng gạch chéo là phần nguồn không ghi màu.</p>
    ${he.map((h) => `<section><h3>Ngữ hệ ${esc(h)}</h3><ul class="tp-luoi">${kho!.filter((d) => nguHe(d) === h).map((d) => `<li><a class="tp-the" href="#trang-phuc/${esc(d.id)}">${svgTrangPhuc(d.nu, true)}<b>${esc(d.ten)}</b>${d.tuLieu ? `<span class="tp-it">Ít tư liệu</span>` : ""}</a></li>`).join("")}</ul></section>`).join("")}</div>`;
}

const cau = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : "");
const mauChu = (m: string[]): string => (m.length ? `màu ${m.join(", ")}` : "nguồn không ghi màu");
const KIEU: Record<string, string> = {
  "tu-than": "Áo bốn thân, hai vạt trước tách rời", "xe-nguc": "Áo xẻ ngực", "cai-nach": "Áo cài nách", "chui-dau": "Áo chui đầu", "ao-dai": "Áo dài", choang: "Tấm choàng", khong: "Không mặc áo rời",
  "vay-ong": "Váy ống", "vay-quan": "Váy quấn", "vay-xoe": "Váy xoè xếp nếp", quan: "Quần", kho: "Khố",
  "khan-van": "Khăn vấn", "khan-vuong": "Khăn vuông", "khan-dung": "Khăn đóng", mu: "Mũ",
};
const kieu = (k: string): string => KIEU[k] ?? (k.startsWith("khan-pi") ? "Khăn piêu" : "");
function moTa(b: BoTrangPhuc): string {
  const dong: [string, string][] = [
    ["Áo", b.ao.kieu === "khong" ? b.ao.hoaVan : [`${kieu(b.ao.kieu)}, ${mauChu(b.ao.mau)}`, b.ao.vien, b.ao.hoaVan].filter(Boolean).join(". ")],
    [b.duoi.kieu === "quan" ? "Quần" : b.duoi.kieu === "kho" ? "Khố" : "Váy", [`${kieu(b.duoi.kieu)}, ${mauChu(b.duoi.mau)}`, b.duoi.kieu === "kho" && b.duoi.dai === "Khố" ? "" : b.duoi.dai, ...b.duoi.daiHoaVan.map((v) => `${v.viTri}: ${v.hinh}${v.mau.length ? ` (${v.mau.join(", ")})` : ""}`)].filter(Boolean).join(". ")],
    ["Yếm", b.yem ? [cau(mauChu(b.yem.mau)), b.yem.moTa].filter(Boolean).join(". ") : ""],
    ["Thắt lưng", b.thatLung ? [cau(mauChu(b.thatLung.mau)), b.thatLung.moTa].filter(Boolean).join(". ") : ""],
    ["Đầu", b.dau.kieu === "khong" ? b.dau.trangTri : [`${kieu(b.dau.kieu)}, ${mauChu(b.dau.mau)}`, b.dau.trangTri].filter(Boolean).join(". ")],
    ["Trang sức", b.trangSuc.join(", ")],
    ["Mang theo", b.phuKien.join(", ")],
  ];
  return `<dl class="tp-ta">${dong.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
const khoi = (ten: string, ds: string[]): string => (ds.length ? `<section><h3>${ten}</h3><ul>${ds.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></section>` : "");

function moDanToc(d: DanToc): void {
  if (!goc || !kho) return;
  dang = d;
  ghiDiaChi(d.id);
  goc.scrollTop = 0;
  const i = kho.indexOf(d);
  const canh = (n: number): string => {
    const x = kho![(i + n + kho!.length) % kho!.length];
    return `<a class="nv-nut" href="#trang-phuc/${esc(x.id)}">${n < 0 ? `← ${esc(x.ten)}` : `${esc(x.ten)} →`}</a>`;
  };
  goc.innerHTML = `<article class="mh-trong tp"><div class="tp-tren"><a class="nv-nut" href="#trang-phuc">← Cả 54 dân tộc</a>${canh(-1)}${canh(1)}</div>
    <h2 class="tp-ten" tabindex="-1">Dân tộc ${esc(d.ten)}</h2>
    <p class="tp-dan">${esc(d.chon)}.</p>
    ${d.tuLieu ? `<p class="tp-luu-y"><b>Ít tư liệu.</b> ${esc(d.tuLieu)}</p>` : ""}
    <div class="tp-doi"><figure>${svgTrangPhuc(d.nu, true)}<figcaption>Nữ</figcaption></figure>${d.nam ? `<figure>${svgTrangPhuc(d.nam, false)}<figcaption>Nam</figcaption></figure>` : ""}
      <div class="tp-chu">${d.ke.length ? `<p class="tp-ke">${d.ke.map(esc).join(" ")}</p>` : ""}
        <h3>Trang phục nữ</h3>${moTa(d.nu)}${d.nam ? `<h3>Trang phục nam</h3>${moTa(d.nam)}` : `<p>Nguồn không tả trang phục nam.</p>`}</div></div>
    <dl class="tp-ta tp-chung"><div><dt>Tên gọi khác</dt><dd>${esc(d.tenKhac.join(", "))}</dd></div><div><dt>Nhóm ngôn ngữ</dt><dd>${esc(d.nhom)}</dd></div><div><dt>Nơi cư trú</dt><dd>${esc(d.diaBan.join(", "))}</dd></div>${d.danSo ? `<div><dt>Dân số năm 2019</dt><dd>${d.danSo.toLocaleString("vi-VN")} người</dd></div>` : ""}</dl>
    ${khoi("Phần nguồn không ghi", d.conThieu)}${khoi("Nguồn ghi khác nhau", d.venh)}${khoi("Chi tiết lấy từ ảnh hiện vật", d.tuAnh)}
    <section><h3>Nguồn</h3><ul class="nv-nguon">${[...d.nguon, ...(d.nguonDanSo ? [`Dân số năm 2019 — ${d.nguonDanSo}`] : [])].map(htmlNguon).join("")}</ul></section></article>`;
}

export function initTrangPhuc(): void {
  dangKyManHinh({
    id: "trang-phuc",
    nhan: "Trang phục 54 dân tộc",
    async dung(g, con) {
      goc = g;
      if (!kho) g.innerHTML = `<p class="mh-tai">Đang tải hình trang phục…</p>`;
      kho ??= await fetchJson("data/trang-phuc/54-dan-toc.json", docKho);
      if (!g.isConnected) return;
      if (!kho?.length) {
        kho = null;
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được hình trang phục. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const d = kho.find((x) => x.id === con);
      if (d) moDanToc(d);
      else veDanhSach();
    },
    thoat() {
      if (!dang) return false;
      veDanhSach();
      return true;
    },
    dong() {
      goc = null;
      dang = null;
    },
  });
}
