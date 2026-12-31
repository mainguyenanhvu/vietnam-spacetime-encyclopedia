// Hai khối đổi theo ngày trên trang đầu: «Ngày này trong lịch sử» và «Hiện vật hôm nay».
// Dữ liệu sinh bởi scripts/build_ngay_nay.mjs: câu lấy nguyên văn trong hồ sơ có nêu ngày dương lịch.
import { ghiCongAnh } from "./ghi-cong-anh";
import { arr, num, rec, str } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { anhCommonsNho, esc } from "./util/html";
import { diaChiMuc } from "./vi-sao";

const doc = (x: unknown) => {
  const r = rec(x);
  return {
    ngay: new Map(Object.entries(rec(r.ngay)).map(([k, v]) => [k, arr(v, (s) => ({ nam: num(rec(s).nam) ?? 0, loai: str(rec(s).loai), id: str(rec(s).id), ten: str(rec(s).ten), cau: str(rec(s).cau) }))])),
    hienVat: arr(r.hien_vat, (s) => ({ id: str(rec(s).id), ten: str(rec(s).ten), noi: str(rec(s).noi), mo: str(rec(s).mo_ta), anh: str(rec(s).anh), nguon: str(rec(s).anh_nguon), phep: str(rec(s).anh_giay_phep) })),
  };
};
let nap: ReturnType<typeof tai> | null = null;
const tai = () => fetchJson("data/_index/ngay-nay.json", doc);

/** Lấy sự kiện từ ngày `d` trở đi cho đủ `so` mục; `cach` là số ngày kể từ `d`. */
export function suKienTu<T>(ngay: ReadonlyMap<string, T[]>, d: Date, so: number): { cach: number; ngay: number; thang: number; muc: T }[] {
  const ra: { cach: number; ngay: number; thang: number; muc: T }[] = [];
  for (let i = 0; i < 366 && ra.length < so; i++) {
    const n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    const [ngayN, thang] = [n.getDate(), n.getMonth() + 1];
    for (const muc of ngay.get(`${String(thang).padStart(2, "0")}-${String(ngayN).padStart(2, "0")}`) ?? []) if (ra.length < so) ra.push({ cach: i, ngay: ngayN, thang, muc });
  }
  return ra;
}

export async function dungNgayNay(o: HTMLElement): Promise<void> {
  const d = await (nap ??= tai());
  if (!d) {
    nap = null;
    return;
  }
  if (!o.isConnected) return;
  const nay = new Date();
  const ds = suKienTu(d.ngay, nay, 5);
  const hom = ds.some((x) => x.cach === 0);
  const hv = d.hienVat[Math.floor((nay.getTime() - nay.getTimezoneOffset() * 60000) / 86400000) % Math.max(1, d.hienVat.length)];
  const nut = (loai: string, id: string, ten: string): string => {
    const [man, con] = diaChiMuc(loai, id, ten);
    return `data-man="${esc(man)}" data-con="${esc(con)}"`;
  };
  o.innerHTML = `<div class="td-ngay">${ds.length ? `<section><h4>${hom ? "Ngày này trong lịch sử" : "Sắp tới trong lịch sử"} <small>từ ngày ${nay.getDate()} tháng ${nay.getMonth() + 1}</small></h4><ul>${ds.map(({ ngay, thang, muc: x }) => `<li><button type="button" ${nut(x.loai, x.id, x.ten)}><time>${ngay}/${thang}<small>${x.nam}</small></time><b>${esc(x.ten)}</b><span>${esc(x.cau)}</span></button></li>`).join("")}</ul></section>` : ""}
    ${hv ? `<section><h4>Hiện vật hôm nay</h4><button type="button" class="td-hien-vat" ${nut("bao-vat", hv.id, hv.ten)}><img src="${esc(anhCommonsNho(hv.anh, 960))}" data-goc="${esc(hv.anh)}" alt="${esc(hv.ten)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><b>${esc(hv.ten)}</b><span>${esc(hv.mo)} Nơi lưu giữ: ${esc(hv.noi)}.</span></button><p class="td-cong">Ảnh: ${ghiCongAnh(hv.nguon, hv.phep)}</p></section>` : ""}</div>`;
}
