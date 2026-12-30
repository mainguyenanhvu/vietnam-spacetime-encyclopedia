// Khoá hình của từng trận (public/data/phim/hinh.json): đội quân nào mặc gì, công trình
// nào có dáng gì. Phần tử không nêu khoá thì suy từ nhãn, năm và trang phục của phe.
import type { LoaiHinh } from "./hinh-linh";
import { coHinh } from "./mo-hinh-phim";

export interface MoTaHinh {
  ten: string;
  ta: string;
  muc: "co-nguon" | "suy-tu-thoi-ky" | "chua-ro";
  nguon: { ten: string; trich?: string }[];
}
export interface HinhTran {
  ky: 0 | 1;
  ta: string;
  dich: string;
  co: string;
  pt: Record<string, { khoa: string; so?: number; kem?: [string, number]; xoay?: number }>;
  chi_tiet: string[];
}
interface TepHinh {
  mo_hinh: [Record<string, MoTaHinh>, Record<string, MoTaHinh>];
  tran: Record<string, HinhTran>;
}

let tep: Promise<TepHinh | null> | null = null;
const nap = (): Promise<TepHinh | null> => (tep ??= fetch(`${import.meta.env.BASE_URL}data/phim/hinh.json`)
  .then((r) => {
    if (!r.ok) throw new Error(`phim/hinh.json: ${r.status}`);
    return r.json() as Promise<TepHinh>;
  })
  .catch((e: unknown) => {
    console.warn("Phim dùng hình phẳng:", e);
    return null;
  }));

/** Null khi tệp không tải được: phim quay về hình phẳng cũ. */
export const napHinhTran = async (id: string): Promise<HinhTran | null> => (await nap())?.tran[id] ?? null;
export const moTaHinh = async (h: HinhTran, khoa: string): Promise<MoTaHinh | null> => (await nap())?.mo_hinh[h.ky][khoa] ?? null;

const THUYEN_CUA: Record<string, string> = {
  "dong-son": "thuyen-dong-son",
  "quan-cham": "thuyen-cham",
  "quan-khmer": "thuyen-cham",
  "quan-xiem": "thuyen-xiem",
  "thuy-thu-ha-lan": "tau-buom-au",
  "phap-tk19": "tau-hoi-nuoc",
  "giac-bien": "thuyen-buom",
  "quan-han-duong": "lau-thuyen",
  "nam-han": "lau-thuyen",
  "quan-tong": "lau-thuyen",
  "mong-nguyen": "lau-thuyen",
  "quan-minh": "lau-thuyen",
  "quan-thanh": "lau-thuyen",
};

/** Khoá hình cho lớp hình `loai` khi hồ sơ không nêu riêng; `s` là nhãn chữ thường. */
export function khoaTheoLop(loai: LoaiHinh, s: string, nam: number, ta: boolean, tp: string): string {
  switch (loai) {
    case "ky":
      return tp === "mong-nguyen" ? "ky-mong" : tp === "quan-thanh" ? "ky-thanh" : "ky-ta";
    case "voi":
      return "voi-chien";
    case "phao":
      if (nam < 1930) return !ta && nam >= 1840 && tp === "phap-tk19" ? "phao-tk19" : "than-cong";
      if (/đkb|h-?12|hoả tiễn|hỏa tiễn/.test(s)) return "hoa-tien-h12";
      if (/sơn pháo|pháo 75|75 ?mm/.test(s)) return "son-phao-75";
      return /85 ?(mm|ly)|pháo 85/.test(s) ? "phao-85" : "phao-105";
    case "cao-xa":
      if (/tên lửa/.test(s)) return "ten-lua-sam2";
      if (/12,7|14,5|súng máy/.test(s)) return "sung-may-pk";
      return /100 ?(mm|ly)/.test(s) ? "cao-xa-100" : "cao-xa-37";
    case "tang":
      if (/thiết giáp|m-?113/.test(s) && !/tăng/.test(s)) return "m113";
      return ta || nam >= 1976 ? "t54" : nam < 1955 ? "xe-tang-phap" : "m48";
    case "may-bay":
      if (/b-?52/.test(s)) return "b52";
      if (/trực thăng|lên thẳng/.test(s)) return nam < 1964 ? "truc-thang-ch21" : "truc-thang";
      if (/mig-?21/.test(s)) return "mig21";
      return nam < 1955 ? "canh-quat" : ta && nam < 1975 ? "mig17" : "phan-luc";
    case "thuyen":
      return THUYEN_CUA[tp] ?? "thuyen-chien";
    case "tau":
      return nam < 1930 ? "tau-hoi-nuoc" : ta ? "tau-phong-loi" : "khu-truc-ham";
    case "xuong":
      return "thuyen-nhe";
    default:
      return tp;
  }
}

/** Trực thăng dùng ở Việt Nam trước năm 1964 là loại hai cánh quạt dọc thân. */
export const khoaVe = (khoa: string, nam: number): string => (khoa === "truc-thang" && nam < 1964 ? "truc-thang-ch21" : khoa);
export const veDuoc = coHinh;
