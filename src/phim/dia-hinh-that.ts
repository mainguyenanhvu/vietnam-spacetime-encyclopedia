// Địa hình thật quanh một trận: đọc nền dựng sẵn (scripts/build_dia_hinh_tran.mjs)
// và dời các vị trí trên sa đồ vẽ tay về đúng chỗ của địa danh đã neo.
import { arr, num, rec, str } from "../types/parse";
import type { Diem } from "../sado-dia-hinh";

export const LOP_W = 740;
export const LOP_H = 540;
export const CAO_W = 370;
export const CAO_H = 270;
export const LA_RUNG = 90;
export const LA_DUONG = 145;
export const LA_NUOC = 200;

export interface MoTaDiaHinh {
  lon: number;
  lat: number;
  /** Bề ngang thật (km) của 1000 đơn vị sa đồ. */
  km: number;
  cao: [number, number];
  neo: { id: string; x: number; y: number }[];
  /** Phần tử có vị trí thật nằm ngoài khung: hướng nhìn từ tâm khung. */
  ngoai: { id: string; huong: string }[];
  boHo: boolean;
}

export interface DiaHinhThat extends MoTaDiaHinh {
  /** Lớp phủ 740×540: 0 đất, 90 rừng, 145 đường cái, 200 nước. */
  lop: Uint8Array;
  /** Độ cao 370×270, 0–255 trải từ cao[0] tới cao[1]. */
  doCao: Uint8Array;
}

const GOC = `${import.meta.env.BASE_URL}data/battles-dia-hinh/`;
let chiMuc: Promise<{ tran: Map<string, MoTaDiaHinh>; nguon: string[] }> | null = null;

export function napChiMucDiaHinh(): Promise<{ tran: Map<string, MoTaDiaHinh>; nguon: string[] }> {
  chiMuc ??= fetch(`${GOC}_index.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`battles-dia-hinh/_index.json: ${r.status}`);
      return r.json();
    })
    .then((j) => {
      const tran = new Map<string, MoTaDiaHinh>();
      for (const [id, v] of Object.entries(rec(rec(j).tran))) {
        const o = rec(v);
        const cao = Array.isArray(o.cao) ? o.cao.map(Number) : [];
        const km = num(o.km);
        if (!km || cao.length !== 2) continue;
        tran.set(id, {
          lon: num(o.lon) ?? 0,
          lat: num(o.lat) ?? 0,
          km,
          cao: [cao[0], cao[1]],
          neo: arr(o.neo, (n) => (Array.isArray(n) ? { id: str(n[0]), x: Number(n[1]), y: Number(n[2]) } : { id: "", x: NaN, y: NaN })).filter((n) => n.id && Number.isFinite(n.x) && Number.isFinite(n.y)),
          ngoai: arr(o.ngoai, (n) => (Array.isArray(n) ? { id: str(n[0]), huong: str(n[1]) } : { id: "", huong: "" })).filter((n) => n.id),
          boHo: o.bo_ho === true,
        });
      }
      return { tran, nguon: arr(rec(j).nguon, (x) => str(x)) };
    })
    .catch((e) => {
      chiMuc = null;
      throw e;
    });
  return chiMuc;
}

/** Trận chưa có nền, hoặc nền không tải được, thì trả null: phim dùng nền vẽ theo sa đồ. */
export async function napDiaHinhThat(id: string): Promise<DiaHinhThat | null> {
  try {
    const m = (await napChiMucDiaHinh()).tran.get(id);
    if (!m) return null;
    const r = await fetch(`${GOC}${encodeURIComponent(id)}.png`);
    if (!r.ok) throw new Error(`${id}.png: ${r.status}`);
    const anh = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    if (anh.width !== LOP_W || anh.height !== LOP_H + CAO_H) throw new Error(`${id}.png: sai cỡ ${anh.width}×${anh.height}`);
    const c = document.createElement("canvas");
    c.width = anh.width;
    c.height = anh.height;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(anh, 0, 0);
    anh.close();
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const lop = new Uint8Array(LOP_W * LOP_H);
    for (let i = 0; i < lop.length; i++) lop[i] = px[i * 4];
    const doCao = new Uint8Array(CAO_W * CAO_H);
    for (let j = 0; j < CAO_H; j++) for (let i = 0; i < CAO_W; i++) doCao[j * CAO_W + i] = px[((LOP_H + j) * LOP_W + i) * 4];
    c.width = 0;
    return { ...m, lop, doCao };
  } catch (e) {
    console.warn("[phim-sa-ban] không có nền địa hình thật:", e);
    return null;
  }
}

/** Điểm (đơn vị sa đồ) có nằm trên mặt nước của nền thật hay không. */
export function laNuocThat(d: DiaHinhThat, x: number, y: number): boolean {
  // Lớp phủ trải đúng khung thế giới 1480×1080 bắt đầu từ (−240, −240).
  const i = Math.round(((x + 240) / 1480) * LOP_W);
  const j = Math.round(((y + 240) / 1080) * LOP_H);
  return i >= 0 && j >= 0 && i < LOP_W && j < LOP_H && d.lop[j * LOP_W + i] === LA_NUOC;
}

export interface Cap {
  tu: Diem;
  den: Diem;
}

/**
 * Phép dời từ sa đồ vẽ tay sang nền thật. Điểm đã neo rơi đúng chỗ của địa danh; điểm
 * khác theo phép đồng dạng khớp nhất rồi cộng độ lệch của các neo gần nó. `mep` là
 * các điểm bị đẩy ra mép khung: kéo theo điểm ở gần, không tham gia tính tỉ lệ.
 */
export function phepDoi(neo: Cap[], mep: Cap[] = []): (p: Diem) => Diem {
  const giu = (p: Diem): Diem => [Math.max(-60, Math.min(1060, p[0])), Math.max(-60, Math.min(660, p[1]))];
  if (!neo.length && !mep.length) return giu;
  const n = neo.length || 1;
  const tb = (k: "tu" | "den", i: 0 | 1): number => (neo.length ? neo.reduce((s, q) => s + q[k][i], 0) / n : 0);
  const [ax, ay, bx, by] = [tb("tu", 0), tb("tu", 1), tb("den", 0), tb("den", 1)];
  let re = 0;
  let im = 0;
  let m = 0;
  for (const { tu, den } of neo) {
    const [x, y, u, v] = [tu[0] - ax, tu[1] - ay, den[0] - bx, den[1] - by];
    re += x * u + y * v;
    im += x * v - y * u;
    m += x * x + y * y;
  }
  // Một neo, hoặc các neo chụm một chỗ trên sa đồ: không suy được tỉ lệ, chỉ dời.
  const du = m > 60 * 60;
  let a = du ? re / m : 1;
  let b = du ? im / m : 0;
  const co = Math.hypot(a, b);
  const gioi = co < 0.2 ? 0.2 / (co || 1) : co > 1.6 ? 1.6 / co : 1;
  a = co < 1e-6 ? 0.2 : a * gioi;
  b *= gioi;
  const dongDang = (p: Diem): Diem => [bx + a * (p[0] - ax) - b * (p[1] - ay), by + b * (p[0] - ax) + a * (p[1] - ay)];
  const lech = [...neo, ...mep].map(({ tu, den }) => {
    const q = dongDang(tu);
    return { tu, x: den[0] - q[0], y: den[1] - q[1] };
  });
  return (p) => {
    // Độ lệch bằng 0 ở xa mọi điểm neo khi chỉ có điểm mép.
    let t = neo.length ? 0 : 1e-8;
    let x = 0;
    let y = 0;
    for (const l of lech) {
      const d2 = (p[0] - l.tu[0]) ** 2 + (p[1] - l.tu[1]) ** 2;
      const w = 1 / (d2 * d2 + 1e-3);
      t += w;
      x += l.x * w;
      y += l.y * w;
    }
    const q = dongDang(p);
    return giu([q[0] + x / t, q[1] + y / t]);
  };
}
