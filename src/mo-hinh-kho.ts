// Danh mục mô hình 3D (nhẹ) và bộ dựng (kéo theo Three.js, chỉ nạp khi cần vẽ).
import { fetchJson } from "./util/fetch";
import { arr, num, rec, str, strs } from "./types/parse";
import { normalizeVi } from "./search";
import type { MoHinh } from "./khung-3d";

export interface MucMoHinh {
  id: string;
  ve: string;
  nhom: string;
  ten: string;
  nam: string;
  moTa: string;
  hinh: string;
  diaDiem: string;
  nguon: string[];
  lon: number | null;
  lat: number | null;
  nguoi: string;
  tran: string;
  truyen: string;
  tim: string;
}
export interface DanhMuc3D {
  nhom: { id: string; ten: string }[];
  muc: MucMoHinh[];
}

const docDanhMuc = (raw: unknown): DanhMuc3D => {
  const r = rec(raw);
  return {
    nhom: arr(r.nhom, (x) => ({ id: str(rec(x).id), ten: str(rec(x).ten) })),
    muc: arr(r.items, (x) => {
      const o = rec(x);
      const m = { ten: str(o.ten), nam: str(o.nam), moTa: str(o.mo_ta), diaDiem: str(o.dia_diem) };
      return {
        ...m, id: str(o.id), ve: str(o.ve), nhom: str(o.nhom), hinh: str(o.hinh), nguon: strs(o.nguon), lon: num(o.lon) ?? null, lat: num(o.lat) ?? null,
        nguoi: str(o.nguoi), tran: str(o.tran), truyen: str(o.truyen), tim: normalizeVi(Object.values(m).join(" ")),
      };
    }),
  };
};

let danhMuc: DanhMuc3D | null = null;
export async function napDanhMuc3D(): Promise<DanhMuc3D | null> {
  danhMuc ??= await fetchJson("data/_index/mo-hinh.json", docDanhMuc);
  return danhMuc;
}

export async function napBoDung(m: MucMoHinh): Promise<MoHinh | undefined> {
  if (m.ve === "di-san") return (await import("./mo-hinh-di-san")).DI_SAN_3D[m.id];
  if (m.ve === "nhan-vat") return (await import("./figures3d")).FIGURES3D.find((x) => x.id === m.id);
  return (await import("./models3d")).MODELS3D.find((x) => x.id === m.id);
}
