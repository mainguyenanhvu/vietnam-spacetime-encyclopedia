// Danh mục hình 3D của phim sa bàn: khoá hình → lưới tam giác → ảnh nhỏ theo góc nhìn.
// Khoá của từng trận nằm trong public/data/phim/hinh.json (scripts/build_hinh_phim.mjs).
import { quetAnh, sanSang, Luoi, type AnhNho, type LuoiSan } from "./khoi-luoi";
import { kyBinh, linh, TRANG_PHUC, voiChien, xeDapTho, type TrangPhuc } from "./hinh-quan";
import { caoXa, hoaTien, khiCau, mayBay, noLon, phaoNongDai, sam2, sungMayPk, thanCong, thuyen, trauLua, trucThang, trucThangHaiQuat, vanRom, xeTai, xeTang } from "./hinh-khi-tai";
import { CONG_TRINH, quocKy } from "./hinh-cong-trinh";
import type { LoaiHinh, MauPhe } from "./hinh-linh";

export const MAU_DE: Record<MauPhe, number> = { xanh: 0x2c62b8, do: 0xc2371f, vang: 0xd39c22 };

interface DonVi {
  /** Lớp hình: quyết định đội hình, khoảng cách, đi trên nước hay trên bờ. */
  loai: LoaiHinh;
  /** Số đơn vị sa đồ cho một mét. */
  ti: number;
  /** Số bước chuyển động khác nhau. */
  pha: 1 | 4;
  /** Số kiểu khí giới khác nhau trong đội hình. */
  so: number;
  ve: (t: TrangPhuc, pha: number, i: number, de: number) => Luoi;
}

const NGUOI = 3.9;
const mauMu = (t: TrangPhuc): number =>
  ({ non: 0xd2b879, "non-thanh": 0xc8b27c, "non-dau": 0xc9a65c, "non-son": 0xa5331f, "non-dia": 0xc3a261, "khan-do": 0xb42a1c, "mu-coi": 0x5b6a3c, "tai-beo": 0x5f6b3d, "mu-sat": 0x4c5538, casque: 0xe9e4d4, "mu-hoa": 0xa97e38 } as Partial<Record<TrangPhuc["mu"], number>>)[t.mu] ?? 0x2a211b;
const tren = (khoa: string, loai: LoaiHinh, ti: number): DonVi => ({
  loai,
  ti,
  pha: 4,
  so: 1,
  ve: (t, pha, _i, de) => thuyen(khoa, pha, { ao: t.ao ?? 0xb98560, mu: mauMu(t), de }),
});
const mot = (loai: LoaiHinh, ti: number, ve: (de: number) => Luoi): DonVi => ({ loai, ti, pha: 1, so: 1, ve: (_t, _p, _i, de) => ve(de) });
const bay = (khoa: string, ti: number): DonVi => ({ loai: "may-bay", ti, pha: 4, so: 1, ve: (_t, pha, _i, de) => mayBay(khoa, pha, de) });
const ky = (mau?: number): DonVi => ({ loai: "ky", ti: NGUOI, pha: 4, so: 3, ve: (t, pha, i, de) => kyBinh(t, pha, i, de, mau) });

/** Đế màu của phe dưới khí tài. */
const coDe = (o: Luoi, r: number, de: number): Luoi => new Luoi().ong([0, 0, 0], [0, 0, 0.08], r, de, r * 0.97, 14).them(o);

export const DON_VI: Record<string, DonVi> = {
  bo: { loai: "giao", ti: NGUOI, pha: 4, so: 4, ve: (t, pha, i, de) => linh(t, pha, i, de) },
  "ky-ta": ky(),
  "ky-mong": ky(0x7a5b3c),
  "ky-thanh": ky(0x5c4632),
  "voi-chien": { loai: "voi", ti: NGUOI, pha: 4, so: 3, ve: (t, pha, i, de) => voiChien(t, pha, i, de, false) },
  "than-cong": mot("phao", NGUOI, (de) => coDe(thanCong(), 1.5, de)),
  "phao-tk19": mot("phao", NGUOI, (de) => coDe(phaoNongDai(0.09, 1.5, 0.1, 0x57432e), 1.7, de)),
  "phao-105": mot("phao", 3.4, (de) => coDe(phaoNongDai(0.1, 1.9, 0.95), 2.1, de)),
  "phao-85": mot("phao", 3.4, (de) => coDe(phaoNongDai(0.085, 3.9, 0.95), 2.1, de)),
  "son-phao-75": mot("phao", 3.6, (de) => coDe(phaoNongDai(0.08, 0.95, 0.7), 1.6, de)),
  "cao-xa-37": mot("cao-xa", 3.2, (de) => coDe(caoXa(1, 2.6, 0.9), 2.5, de)),
  "cao-xa-75": mot("cao-xa", 3, (de) => coDe(caoXa(1, 3.6, 1.1), 3, de)),
  "cao-xa-100": mot("cao-xa", 2.8, (de) => coDe(caoXa(1, 5.4, 1.25), 3.4, de)),
  "sung-may-pk": mot("cao-xa", NGUOI, (de) => coDe(sungMayPk(), 1.1, de)),
  "ten-lua-sam2": mot("cao-xa", 2.2, (de) => coDe(sam2(), 3.2, de)),
  "hoa-tien-h12": mot("phao", 3.6, (de) => coDe(hoaTien(), 1.6, de)),
  "nha-bac-no": mot("phao", NGUOI, (de) => coDe(noLon(), 1.8, de)),
  t54: mot("tang", 3.2, (de) => xeTang("t54", de)),
  "xe-tang-t59": mot("tang", 3.2, (de) => xeTang("t54", de)),
  pt76: mot("tang", 3.2, (de) => xeTang("pt76", de)),
  m48: mot("tang", 3.2, (de) => xeTang("m48", de)),
  m113: mot("tang", 3.4, (de) => xeTang("m113", de)),
  "xe-tang-phap": mot("tang", 3.4, (de) => xeTang("xe-tang-phap", de)),
  "xe-tai": mot("tang", 3.2, xeTai),
  "xe-dap-tho": { loai: "ky", ti: NGUOI, pha: 4, so: 1, ve: (t, pha, _i, de) => xeDapTho(t, pha, de) },
  "truc-thang": { loai: "may-bay", ti: 2.1, pha: 4, so: 1, ve: (_t, pha, _i, de) => trucThang(pha, de) },
  "truc-thang-ch21": { loai: "may-bay", ti: 2.1, pha: 4, so: 1, ve: (_t, pha, _i, de) => trucThangHaiQuat(pha, de) },
  b52: bay("b52", 1.15),
  "phan-luc": bay("phan-luc", 1.9),
  "canh-quat": bay("van-tai", 1.8),
  mig17: bay("mig17", 2.3),
  mig21: bay("mig21", 2.2),
  "thuyen-nhe": tren("thuyen-nhe", "xuong", 2.5),
  "thuyen-dong-son": tren("thuyen-dong-son", "xuong", 2.4),
  "thuyen-chien": tren("thuyen-chien", "thuyen", 1.9),
  "thuyen-tuong-go": tren("thuyen-tuong-go", "thuyen", 1.9),
  "lau-thuyen": tren("lau-thuyen", "thuyen", 1.75),
  "thuyen-dinh-quoc": tren("thuyen-dinh-quoc", "thuyen", 1.9),
  "thuyen-luong": tren("thuyen-luong", "thuyen", 1.9),
  "thuyen-buom": tren("thuyen-buom", "thuyen", 1.9),
  "thuyen-cham": tren("thuyen-cham", "thuyen", 1.9),
  "thuyen-xiem": tren("thuyen-xiem", "thuyen", 1.9),
  "tau-buom-au": tren("tau-buom-au", "tau", 1.5),
  "tau-hoi-nuoc": tren("tau-hoi-nuoc", "tau", 1.5),
  "tau-phong-loi": tren("tau-phong-loi", "tau", 1.9),
  "khu-truc-ham": tren("khu-truc-ham", "tau", 1.3),
  "tau-van-tai": tren("tau-van-tai", "tau", 1.4),
  "tau-go": tren("tau-go", "tau", 2),
  "tau-khong-so": tren("tau-go", "tau", 2),
  "tau-do-bo": tren("tau-do-bo", "tau", 1.2),
  "tau-pha-loi": tren("ca-no-do-bo", "tau", 1.9),
  "ca-no-do-bo": tren("ca-no-do-bo", "xuong", 2),
  "xuong-nhom": tren("ca-no-do-bo", "xuong", 1.7),
  "be-go": tren("be-go", "xuong", 2.2),
  "be-lua": tren("be-lua", "xuong", 2.2),
  "khi-cau": mot("may-bay", 1.6, () => khiCau()),
  "trau-lua": { loai: "ky", ti: NGUOI, pha: 4, so: 1, ve: (_t, pha) => trauLua(pha) },
  "tam-van-rom": { loai: "phao", ti: NGUOI, pha: 4, so: 1, ve: (t, pha) => vanRom(pha, t.ao ?? 0xb98560, mauMu(t)) },
  "co-do-sao-vang": { loai: "co", ti: NGUOI, pha: 4, so: 1, ve: (_t, _p, _i, de) => quocKyCam(de) },
  "co-giai-phong": { loai: "co", ti: NGUOI, pha: 4, so: 1, ve: (_t, _p, _i, de) => quocKyCam(de, true) },
};

function quocKyCam(de: number, haiMau = false): Luoi {
  const o = new Luoi();
  o.ong([0, 0, 0], [0, 0, 0.1], 0.7, de, 0.68, 11);
  quocKy(o, 0, 0, 0, 9.4, 4.8, haiMau);
  return o;
}

/** Bộ trang phục dùng làm quân bộ khi khoá không nằm trong DON_VI. */
export const laQuanBo = (khoa: string): boolean => khoa in TRANG_PHUC;
export const laCongTrinh = (khoa: string): boolean => khoa in CONG_TRINH;
export const coHinh = (khoa: string): boolean => khoa in DON_VI || laQuanBo(khoa);
export const lopCua = (khoa: string): LoaiHinh | null =>
  DON_VI[khoa]?.loai ?? (laQuanBo(khoa) ? (TRANG_PHUC[khoa].khi.some((k) => k === "sung-truong" || k === "tieu-lien") ? "sung" : "giao") : null);

const khoLuoi = new Map<string, LuoiSan>();
/** Lưới của một hình; `tp` là trang phục của phe điều khiển hình đó. */
export function luoiCua(khoa: string, tp: string, phe: MauPhe, pha: number, i: number): { luoi: LuoiSan; ti: number; khoa: string } {
  const bo = !(khoa in DON_VI);
  const dv = bo ? DON_VI.bo : DON_VI[khoa];
  const t = TRANG_PHUC[bo ? khoa : tp] ?? TRANG_PHUC["dan-thuong"];
  const so = bo ? t.khi.length : dv.so;
  const k = `${khoa}|${bo ? "" : tp}|${phe}|${dv.pha === 1 ? 0 : pha}|${i % so}`;
  let l = khoLuoi.get(k);
  if (!l) khoLuoi.set(k, (l = sanSang(dv.ve(t, dv.pha === 1 ? 0 : pha, i % so, MAU_DE[phe]))));
  return { luoi: l, ti: dv.ti, khoa: k };
}

const DOC = [0.14, 0.24, 0.36, 0.5, 0.66, 0.85, 1.05, 1.3];
const GOC = 24;
const NAC = Math.log(1.13);
const TOI_DA = 9e6;
const kho = new Map<string, AnhNho>();
let tong = 0;

/** Ảnh nhỏ của hình tại góc `goc`, độ dốc `doc`; `ti` là số điểm ảnh cho một đơn vị sa đồ. */
export function layAnh(khoa: string, tp: string, phe: MauPhe, pha: number, i: number, goc: number, doc: number, ti: number): AnhNho {
  let d = 0;
  while (d < DOC.length - 1 && doc > (DOC[d] + DOC[d + 1]) / 2) d++;
  const g = ((Math.round((goc / 6.28319) * GOC) % GOC) + GOC) % GOC;
  const n = Math.round(Math.log(ti) / NAC);
  const { luoi, ti: tm, khoa: kl } = luoiCua(khoa, tp, phe, pha, i);
  const k = `${kl}|${g}|${d}|${n}`;
  let a = kho.get(k);
  if (!a) {
    a = quetAnh(luoi, (g / GOC) * 6.28319, DOC[d], Math.exp(n * NAC) * tm, !/thuyen|tau-|ca-no|xuong|khu-truc|be-|b52|phan-luc|canh-quat|mig|truc-thang/.test(khoa));
    kho.set(k, a);
    tong += a.w * a.h;
    // Bỏ các ảnh cũ nhất khi kho quá lớn.
    for (const [cu, v] of kho) {
      if (tong < TOI_DA || cu === k) break;
      kho.delete(cu);
      tong -= v.w * v.h;
    }
  }
  return a;
}

const khoTinh = new Map<string, LuoiSan>();
export function luoiCongTrinh(khoa: string, tran: string): LuoiSan {
  const k = `${khoa}|${/^(thanh-|don-dat|luy-dai|cua-thanh)/.test(khoa) ? tran : ""}`;
  let l = khoTinh.get(k);
  if (!l) khoTinh.set(k, (l = sanSang(CONG_TRINH[khoa].ve(tran))));
  return l;
}

/** Vẽ một hình vừa khít `c`, dùng cho danh sách căn cứ cạnh phim. */
export function veMauHinh(c: HTMLCanvasElement, khoa: string, tp: string, phe: MauPhe, tran: string, goc: number): void {
  const g = c.getContext("2d");
  if (!g) return;
  const l = laCongTrinh(khoa) ? luoiCongTrinh(khoa, tran) : luoiCua(khoa, tp, phe, 1, 0).luoi;
  const doc = 0.45;
  const ti = Math.min((c.width - 8) / (l.r * 2), (c.height - 8) / (l.cao + l.r * 2 * doc));
  const a = quetAnh(l, goc, doc, Math.min(ti, (c.height * 0.86) / l.cao));
  const tam = document.createElement("canvas");
  tam.width = a.w;
  tam.height = a.h;
  tam.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(a.px), a.w, a.h), 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(tam, (c.width - a.w) / 2, (c.height - a.h) / 2);
}
