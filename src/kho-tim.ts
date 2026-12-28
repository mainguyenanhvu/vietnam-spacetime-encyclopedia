// Kho tìm của màn «Hỏi sử liệu»: trận đánh, nhân vật, sự kiện và mô hình 3D gộp về
// một dạng. scripts/build_thoi_ky.mjs dùng cùng hàm này để soạn sẵn bảng thời kỳ.
import { napDanhMuc3D } from "./mo-hinh-kho";
import { normalizeVi } from "./search";
import type { MucTim } from "./soan-tra-loi";
import { arr, num, rec, str } from "./types/parse";
import { fetchJson } from "./util/fetch";

let choKho: Promise<MucTim[]> | null = null;
export function napKhoTim(): Promise<MucTim[]> {
  choKho ??= napKho().catch((e: unknown) => {
    choKho = null;
    throw e;
  });
  return choKho;
}

async function napKho(): Promise<MucTim[]> {
  const nam = (o: Record<string, unknown>): string => str(o.nam_hien_thi) || str(o.nam);
  const [tran, nguoi, moc, mh] = await Promise.all([
    fetchJson("data/overlays/chien-dich-tran-danh.json", (r) =>
      arr(rec(r).items, (x): MucTim => {
        const o = rec(x);
        return { loai: "Trận đánh", ten: str(o.ten), nam: nam(o), so: num(o.nam) ?? 0, mo: str(o.mo_ta) || str(o.ket_qua), dia: `#phim/${encodeURIComponent(str(o.id))}`, tim: `${str(o.chi_huy)} ${str(o.dia_diem)} ${str(o.mo_ta)}` };
      })),
    fetchJson("data/_index/nhan-vat.json", (r) => {
      const ky = arr(rec(r).thoi_ky, (x) => str(rec(x).ten));
      return arr(rec(r).nguoi, (x): MucTim => {
        const o = rec(x);
        const n = str(o.nam);
        const so = /(?<!\d)(\d{3,4})(?!\d)/.exec(n);
        return { loai: "Nhân vật", ten: str(o.ten), nam: n, so: so ? Number(so[1]) * (/TCN/.test(n) ? -1 : 1) : 0, mo: str(o.mo), dia: `#nhan-vat/${encodeURIComponent(str(o.id))}`, tim: `${str(o.mo)} ${ky[num(o.tk) ?? -1] ?? ""}` };
      });
    }),
    fetchJson("data/timeline/moc-lich-su.json", (r) =>
      arr(rec(r).items, (x): MucTim => {
        const o = rec(x);
        return { loai: "Sự kiện", ten: str(o.ten), nam: nam(o), so: num(o.nam) ?? 0, mo: str(o.mo_ta), dia: "#thoi-gian", tim: `${str(o.mo_ta)} ${str(o.tinh_34)}` };
      })),
    napDanhMuc3D(),
  ]);
  if (!tran || !nguoi || !moc) throw new Error("Thiếu tệp dữ liệu");
  const mo3d = (mh?.muc ?? []).map((m): MucTim => {
    const so = /(?<!\d)(\d{3,4})(?!\d)/.exec(m.nam);
    return { loai: "Mô hình 3D", ten: m.ten, nam: m.nam, so: so ? Number(so[1]) : 0, mo: m.moTa, dia: `#mo-hinh/${encodeURIComponent(m.id)}`, tim: `${m.moTa} ${m.diaDiem}` };
  });
  return [...tran, ...nguoi, ...moc, ...mo3d].filter((m) => m.ten).map((m) => ({ ...m, tim: normalizeVi(`${m.ten} ${m.nam} ${m.tim}`) }));
}
