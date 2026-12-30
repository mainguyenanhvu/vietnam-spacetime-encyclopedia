// Quân bộ, kỵ binh, voi và người của phim sa bàn. Mũ, áo, khí giới từng đội quân theo
// public/data/phim/hinh-dung.json (mỗi mục nêu nguồn hoặc nêu rõ là suy từ thời kỳ).
//
// Màu của phe nằm ở đế và cờ hiệu, không nằm ở áo: áo giữ màu mà nguồn nêu.
import { Luoi, type V3 } from "./khoi-luoi";

const DA = 0xb98560;
const TOC = 0x2a211b;
const GO = 0x6d4f31;
const SAT = 0xb9bcc0;
const THEP = 0x4a4d50;
const TRE = 0xd2b879;

export type Mu =
  | "long-chim" | "khan" | "khan-do" | "non" | "non-son" | "non-dau" | "mu-da-vuong" | "tru-giap" | "tru-mong" | "tru-minh" | "non-thanh" | "toc-xiem" | "mu-hoa"
  | "casque" | "non-dia" | "kepi" | "ca-lo" | "mu-nan" | "mu-coi" | "tai-beo" | "mu-sat" | "mu-luoi" | "tran" | "khan-ran" | "mu-nhat" | "mu-rom" | "mu-thuy-thu";
export type KhiGioi = "giao" | "guom-khien" | "no" | "cung" | "hoa-mai" | "sung-truong" | "tieu-lien" | "hoa-sung" | "hoa-ho" | "ganh" | "gay" | "sung-chong-tang" | "xeng" | "guom" | "bom-ba-cang" | "khong";

export interface TrangPhuc {
  /** Màu áo; null = cởi trần. */
  ao: number | null;
  /** Màu quần; null = đóng khố. */
  quan: number | null;
  mu: Mu;
  /** Khí giới luân phiên trong đội hình. */
  khi: KhiGioi[];
  /** Vạt áo dài tới gối. */
  vat?: boolean;
  giap?: number;
  that?: number;
  vien?: number;
  /** Miếng vải tròn trước ngực. */
  huyHieu?: number;
  giay?: number;
  balo?: number;
  khan?: number;
}

function veMu(o: Luoi, mu: Mu, z: number): void {
  const dau = (r: number, mau: number, cao = r): Luoi => o.cau(0, -0.01, z + 0.05, r, r * 1.05, cao, mau);
  const chop = (r: number, h: number, mau: number, day = 0.03, canh = 9): Luoi => o.ong([0, 0, z + day], [0, 0, z + day + h], r, mau, 0, canh);
  switch (mu) {
    case "long-chim":
      dau(0.125, TOC, 0.1);
      for (let i = 0; i < 7; i++) {
        const a = -1.3 + i * 0.433;
        o.ong([Math.sin(a) * 0.08, -0.05, z + 0.08], [Math.sin(a) * 0.34, -0.12, z + 0.16 + Math.cos(a) * 0.38], 0.035, i % 2 ? 0xefe7d2 : 0xb9a06a, 0.012, 4);
      }
      break;
    case "khan":
    case "khan-do": {
      const m = mu === "khan" ? 0x4b3a2b : 0xb42a1c;
      dau(0.12, TOC, 0.09);
      o.ong([0, 0, z + 0.03], [0, 0, z + 0.1], 0.145, m, 0.125, 8);
      o.cau(0, -0.14, z + 0.05, 0.05, 0.05, 0.05, TOC);
      break;
    }
    case "non":
      chop(0.3, 0.2, TRE, 0.02, 10);
      break;
    case "non-son":
      chop(0.27, 0.17, 0xa5331f, 0.03, 10);
      break;
    case "non-dau":
      chop(0.21, 0.17, 0xc9a65c, 0.03, 9);
      o.ong([0, 0, z + 0.18], [0, 0, z + 0.3], 0.02, 0xb4292a, 0.035, 4);
      break;
    case "mu-da-vuong":
      o.hop(0, 0, z, z + 0.16, 0.27, 0.27, 0x3b2d22, 0.2, 0.2);
      break;
    case "tru-giap":
      dau(0.14, 0x7a7d80, 0.12);
      o.ong([0, 0, z + 0.15], [0, 0, z + 0.3], 0.02, 0x8d2a20, 0.045, 5);
      o.hop(0, -0.07, z - 0.13, z + 0.02, 0.27, 0.1, 0x5d5146);
      break;
    case "tru-mong":
      dau(0.14, 0x83868a, 0.11);
      o.ong([0, 0, z + 0.13], [0, 0, z + 0.27], 0.05, 0x83868a, 0.008, 6);
      o.hop(0, -0.08, z - 0.17, z + 0.03, 0.3, 0.11, 0x6a4a35);
      o.ong([0, 0, z], [0, 0, z + 0.05], 0.16, 0x4d3a2c, 0.15, 8);
      break;
    case "tru-minh":
      dau(0.14, 0x6f7276, 0.12);
      o.ong([0, 0, z + 0.02], [0, 0, z + 0.04], 0.21, 0x6f7276, 0.2, 9);
      o.ong([0, 0, z + 0.16], [0, 0, z + 0.32], 0.015, 0xa92b20, 0.05, 5);
      break;
    case "non-thanh":
      chop(0.3, 0.17, 0xc8b27c, 0.02, 10);
      o.cau(0, 0, z + 0.2, 0.05, 0.05, 0.04, 0xb4291f);
      o.ong([0, -0.1, z], [0, -0.17, z - 0.5], 0.022, TOC, 0.014, 4);
      break;
    case "toc-xiem":
      dau(0.12, TOC, 0.1);
      break;
    case "mu-hoa":
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283;
        o.ong([Math.cos(a) * 0.1, Math.sin(a) * 0.1, z], [Math.cos(a) * 0.19, Math.sin(a) * 0.19, z + 0.24], 0.055, 0xc79a4b, 0.02, 4);
      }
      dau(0.12, 0xa97e38, 0.12);
      break;
    case "casque":
    case "mu-coi": {
      const m = mu === "casque" ? 0xe9e4d4 : 0x5b6a3c;
      dau(0.145, m, 0.13);
      o.ong([0, 0, z + 0.01], [0, 0, z + 0.04], 0.225, m, 0.16, 10);
      if (mu === "mu-coi") o.cau(0, 0.135, z + 0.08, 0.035, 0.02, 0.035, 0xc63a22, 5);
      break;
    }
    case "non-dia":
      o.ong([0, 0, z + 0.06], [0, 0, z + 0.11], 0.16, 0xc3a261, 0.05, 9);
      o.hop(0, 0.1, z - 0.02, z + 0.06, 0.2, 0.03, 0xa92f22);
      break;
    case "kepi":
      o.ong([0, 0, z], [0, 0.02, z + 0.15], 0.13, 0x2c3a5e, 0.115, 8);
      o.hop(0, 0.15, z, z + 0.02, 0.18, 0.1, 0x1f1f22);
      break;
    case "ca-lo":
      dau(0.125, TOC, 0.08);
      o.hop(0, 0, z + 0.05, z + 0.16, 0.16, 0.3, 0x5c6440, 0.04, 0.26);
      break;
    case "mu-nan":
      dau(0.15, 0x6d7544, 0.13);
      o.ong([0, 0, z + 0.02], [0, 0, z + 0.04], 0.21, 0x7b7f4d, 0.18, 9);
      break;
    case "tai-beo":
      dau(0.135, 0x5f6b3d, 0.12);
      o.ong([0, 0, z + 0.03], [0, 0, z - 0.02], 0.13, 0x566237, 0.24, 9);
      break;
    case "mu-sat":
      dau(0.16, 0x4c5538, 0.15);
      o.ong([0, 0, z], [0, 0, z + 0.03], 0.175, 0x4c5538, 0.16, 9);
      break;
    case "mu-luoi":
    case "mu-nhat":
      dau(0.135, mu === "mu-nhat" ? 0x7f7444 : 0x4e6040, 0.12);
      o.hop(0, 0.16, z + 0.02, z + 0.04, 0.19, 0.12, mu === "mu-nhat" ? 0x6b6138 : 0x415234);
      if (mu === "mu-nhat") o.hop(0, -0.12, z - 0.16, z + 0.03, 0.22, 0.02, 0x7f7444);
      break;
    case "mu-rom":
      dau(0.17, 0xc8a95c, 0.14);
      o.ong([0, 0, z + 0.02], [0, 0, z + 0.05], 0.25, 0xb8964a, 0.2, 9);
      break;
    case "mu-thuy-thu":
      dau(0.12, TOC, 0.08);
      o.ong([0, 0, z + 0.05], [0, 0, z + 0.12], 0.12, 0x33507e, 0.17, 9);
      break;
    case "khan-ran":
      dau(0.125, TOC, 0.1);
      o.ong([0, 0, z - 0.32], [0, 0, z - 0.24], 0.15, 0xa7443a, 0.12, 7);
      break;
    case "tran":
      dau(0.122, TOC, 0.1);
  }
}

function veKhi(o: Luoi, k: KhiGioi, tay: V3, khien: number): void {
  const [x, y, z] = tay;
  const sung = (dai: number, day: number, go: number, lech = 0): void => {
    const a: V3 = [x - 0.06, y - 0.12, z - 0.12 + lech];
    const b: V3 = [x - 0.16, y + dai * 0.62, z + dai * 0.42 + lech];
    const g: V3 = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[2] + (b[2] - a[2]) * 0.55];
    o.ong(a, g, day * 1.5, go, day, 4).ong(g, b, day * 0.7, THEP, day * 0.6, 4);
  };
  switch (k) {
    case "giao":
      o.ong([x, y, 0.05], [x, y, 2.35], 0.022, GO, 0.02, 4).ong([x, y, 2.33], [x, y, 2.62], 0.045, SAT, 0, 4);
      break;
    case "guom-khien":
      o.ong([x, y, z], [x + 0.05, y + 0.45, z + 0.55], 0.03, SAT, 0.012, 4);
      o.ong([-0.3, 0.2, 0.98], [-0.3, 0.25, 0.98], 0.31, khien, 0.27, 9);
      break;
    case "guom":
      o.ong([x, y, z], [x + 0.05, y + 0.45, z + 0.55], 0.03, SAT, 0.012, 4);
      break;
    case "bom-ba-cang":
      o.ong([x, y - 0.6, 1.5], [x, y + 0.75, 1.25], 0.028, TRE, 0.028, 4).ong([x, y + 0.75, 1.25], [x, y + 1, 1.2], 0.14, 0x5a5f45, 0.1, 7);
      break;
    case "no":
      o.ong([x - 0.1, y - 0.1, z + 0.12], [x - 0.12, y + 0.5, z + 0.2], 0.03, GO, 0.03, 4);
      o.ong([x - 0.47, y + 0.28, z + 0.18], [x - 0.11, y + 0.44, z + 0.2], 0.012, GO, 0.022, 4).ong([x - 0.11, y + 0.44, z + 0.2], [x + 0.25, y + 0.28, z + 0.18], 0.022, GO, 0.012, 4);
      break;
    case "cung":
      o.ong([-0.34, 0.3, 0.55], [-0.36, 0.46, 1.1], 0.013, GO, 0.022, 4).ong([-0.36, 0.46, 1.1], [-0.34, 0.3, 1.65], 0.022, GO, 0.013, 4);
      o.hop(0.12, -0.2, 0.95, 1.5, 0.12, 0.1, 0x5a3c26);
      break;
    case "hoa-mai":
      sung(1.35, 0.03, 0x7a5030);
      break;
    case "sung-truong":
      sung(1.3, 0.03, 0x6b4527);
      break;
    case "tieu-lien":
      sung(0.85, 0.035, 0x51402e);
      o.hop(x - 0.1, y + 0.2, z - 0.12, z + 0.08, 0.04, 0.1, THEP);
      break;
    case "hoa-sung":
      o.ong([x, y, 0.5], [x, y, 1.55], 0.025, GO, 0.025, 4).ong([x, y, 1.55], [x, y, 2.05], 0.055, 0x57534c, 0.05, 6);
      break;
    case "hoa-ho":
      o.ong([x - 0.05, y - 0.2, z], [x - 0.1, y + 0.55, z + 0.25], 0.06, 0x9a6b34, 0.06, 6);
      o.cau(x - 0.12, y + 0.85, z + 0.4, 0.14, 0.3, 0.14, 0xf08a24, 5).cau(x - 0.13, y + 1.05, z + 0.5, 0.1, 0.2, 0.12, 0xffcf52, 5);
      break;
    case "ganh":
      o.ong([0.12, -0.85, 1.42], [0.12, 0.85, 1.42], 0.025, TRE, 0.025, 4);
      for (const s of [-0.78, 0.78]) o.ong([0.12, s, 0.45], [0.12, s, 0.75], 0.2, 0x9c7f49, 0.26, 7).ong([0.12, s, 0.75], [0.12, s, 1.42], 0.01, GO, 0.01, 3);
      break;
    case "gay":
      o.ong([x, y, 0.05], [x, y, 1.9], 0.028, TRE, 0.024, 4);
      break;
    case "sung-chong-tang":
      o.ong([0.2, -0.5, 1.42], [0.2, 0.7, 1.52], 0.045, 0x5a5f45, 0.045, 6).ong([0.2, 0.7, 1.52], [0.2, 0.98, 1.54], 0.07, 0x4a5a38, 0.01, 6);
      break;
    case "xeng":
      o.ong([x, y - 0.2, 0.9], [x, y + 0.4, 1.7], 0.022, GO, 0.022, 4).hop(x, y + 0.45, 1.65, 1.95, 0.2, 0.03, THEP);
      break;
    case "khong":
  }
}

/** Một người lính; `pha` 0–3 là bước chân, `i` chọn khí giới. */
export function linh(t: TrangPhuc, pha: number, i: number, de: number | null, ngoi = false): Luoi {
  const o = new Luoi();
  if (de !== null) o.ong([0, 0, 0], [0, 0, 0.07], 0.42, de, 0.4, 9);
  const b = Math.sin((pha * Math.PI) / 2) * 0.24;
  const quan = t.quan ?? DA;
  const chan = t.giay ?? DA;
  const h = ngoi ? 0.42 : 0.84;
  if (ngoi) for (const s of [-1, 1]) o.ong([s * 0.12, 0, 0.42], [s * 0.2, 0.34, 0.36], 0.08, quan, 0.07, 5).ong([s * 0.2, 0.34, 0.36], [s * 0.2, 0.36, 0.05], 0.06, chan, 0.05, 5);
  else
    for (const s of [-1, 1]) {
      const d = b * s;
      o.ong([s * 0.09, 0, h], [s * 0.1, d * 0.6, 0.45], 0.085, quan, 0.07, 5).ong([s * 0.1, d * 0.6, 0.45], [s * 0.1, d, 0.1], 0.065, t.giay ?? (t.quan === null ? DA : quan), 0.05, 5);
      o.hop(s * 0.1, d + 0.04, 0.05, 0.12, 0.09, 0.22, chan);
    }
  if (t.quan === null) o.hop(0, 0, h - 0.18, h + 0.05, 0.3, 0.22, 0x8a6a48, 0.32, 0.22);
  const ao = t.ao ?? DA;
  if (t.vat) o.hop(0, 0, h - 0.36, h + 0.08, 0.44, 0.32, ao, 0.33, 0.23);
  o.hop(0, 0, h, h + 0.52, 0.32, 0.21, ao, 0.42, 0.24);
  if (t.vien !== undefined) o.hop(0, 0, h - 0.02, h + 0.05, 0.37, 0.26, t.vien);
  if (t.giap !== undefined) o.hop(0, 0, h + 0.1, h + 0.5, 0.37, 0.27, t.giap, 0.45, 0.28);
  if (t.that !== undefined) o.hop(0, 0, h + 0.04, h + 0.11, 0.36, 0.25, t.that);
  if (t.huyHieu !== undefined) o.ong([0, 0.13, h + 0.3], [0, 0.145, h + 0.3], 0.11, t.huyHieu, 0.11, 8).ong([0, -0.145, h + 0.3], [0, -0.13, h + 0.3], 0.11, t.huyHieu, 0.11, 8);
  if (t.balo !== undefined) o.hop(0, -0.2, h + 0.1, h + 0.48, 0.3, 0.17, t.balo);
  if (t.khan !== undefined) o.ong([0, 0, h + 0.5], [0, 0, h + 0.56], 0.12, t.khan, 0.1, 6);
  const tay: V3 = [0.31, 0.2, h + 0.18];
  o.ong([0.23, 0, h + 0.47], [0.3, 0.02, h + 0.24], 0.055, ao, 0.05, 5).ong([0.3, 0.02, h + 0.24], tay, 0.045, t.ao === null ? DA : ao, 0.04, 5);
  o.ong([-0.23, 0, h + 0.47], [-0.29, 0.05, h + 0.24], 0.055, ao, 0.05, 5).ong([-0.29, 0.05, h + 0.24], [-0.16, 0.27, h + 0.24], 0.045, t.ao === null ? DA : ao, 0.04, 5);
  o.cau(0, 0.01, h + 0.67, 0.105, 0.115, 0.135, DA);
  veMu(o, t.mu, h + 0.7);
  if (!ngoi) veKhi(o, t.khi[i % t.khi.length], tay, t.mu === "mu-hoa" ? 0xb18f55 : 0x8a4a2c);
  return o;
}

export const TRANG_PHUC: Record<string, TrangPhuc> = {
  "dong-son": { ao: null, quan: null, mu: "long-chim", khi: ["giao", "guom-khien", "no"], that: 0x7d5b38 },
  "bac-thuoc": { ao: null, quan: null, mu: "khan", khi: ["giao", "no", "guom-khien"], that: 0x6b4a30 },
  "dai-viet": { ao: null, quan: null, mu: "khan", khi: ["giao", "guom-khien", "no", "giao"], that: 0x3f6285 },
  "dai-viet-ao": { ao: 0x4d7091, quan: 0x6a5238, mu: "khan", khi: ["giao", "no"], that: 0x3b2d22 },
  "lam-son": { ao: 0x74492c, quan: 0x5e3f29, mu: "khan", khi: ["giao", "no", "guom-khien"], that: 0x3b2a1e },
  "le-so": { ao: 0x74492c, quan: 0x5e3f29, mu: "non-son", khi: ["giao", "no", "guom-khien"], that: 0x8d2c20 },
  "dang-ngoai": { ao: 0x6b5a48, quan: 0x54463a, mu: "non-son", khi: ["giao", "hoa-mai", "guom-khien"], that: 0x3a2f26 },
  "dang-trong": { ao: 0x5a4636, quan: 0x4a3b2f, mu: "non-dau", khi: ["giao", "hoa-mai", "hoa-mai"], that: 0x8d2c20 },
  "tay-son": { ao: null, quan: 0x5d4632, mu: "khan-do", khi: ["guom-khien", "giao", "hoa-mai", "giao", "guom-khien", "hoa-mai", "giao", "hoa-ho"], that: 0xa52a1c },
  "quan-nguyen": { ao: 0xa8321f, quan: 0xd8cfb8, mu: "non-dau", khi: ["giao", "hoa-mai", "giao"], vien: 0x4d7a4a },
  "nghia-quan": { ao: 0x6e4a31, quan: 0x4f3826, mu: "khan", khi: ["giao", "gay", "guom-khien", "hoa-mai"], that: 0x32261d },
  "dan-thuong": { ao: 0x7a5334, quan: null, mu: "non", khi: ["gay", "xeng", "giao"] },
  "quan-han-duong": { ao: 0x8a3b2a, quan: 0x4e4238, mu: "tru-giap", khi: ["giao", "no", "guom-khien"], vat: true, giap: 0x5b5148, giay: 0x2d2520 },
  "nam-chieu": { ao: 0x5a5146, quan: 0x4b4238, mu: "khan", khi: ["giao", "guom-khien"], that: 0x2d251e },
  "nam-han": { ao: 0x7d4430, quan: 0x4e4238, mu: "tru-giap", khi: ["giao", "no", "guom-khien"], vat: true, giap: 0x5b5148, giay: 0x2d2520 },
  "quan-tong": { ao: 0x9a3a2a, quan: 0x4a3f36, mu: "tru-minh", khi: ["giao", "no", "guom-khien", "cung"], vat: true, giap: 0x6b6a66, giay: 0x2d2520 },
  "mong-nguyen": { ao: 0x5b5560, quan: 0x473b31, mu: "tru-mong", khi: ["cung", "guom-khien", "giao"], vat: true, giap: 0x74604a, giay: 0x33281f },
  "quan-minh": { ao: 0x9c3426, quan: 0x4a3f36, mu: "tru-minh", khi: ["giao", "hoa-sung", "guom-khien"], vat: true, giay: 0x2d2520, that: 0x32302e },
  "quan-thanh": { ao: 0x46618a, quan: 0x39404c, mu: "non-thanh", khi: ["giao", "hoa-mai", "guom-khien"], huyHieu: 0xe9e3d2, vien: 0x20242c, giay: 0xb49a62 },
  "quan-co-den": { ao: 0x34363c, quan: 0x2d2f34, mu: "non-thanh", khi: ["sung-truong", "guom-khien", "giao"], giay: 0xb49a62 },
  "quan-xiem": { ao: 0x9e3122, quan: 0x7f5a3a, mu: "toc-xiem", khi: ["giao", "guom-khien", "hoa-mai"] },
  "quan-cham": { ao: 0x9b7a48, quan: null, mu: "mu-hoa", khi: ["giao", "guom-khien", "no"], giap: 0xb08f55 },
  "quan-khmer": { ao: null, quan: 0x7f5a3a, mu: "toc-xiem", khi: ["giao", "guom-khien"] },
  "phap-tk19": { ao: 0x23252d, quan: 0x2a2c34, mu: "casque", khi: ["sung-truong"], giay: 0x1d1b1a, balo: 0x4a3a2a },
  "thuy-thu-ha-lan": { ao: 0x4e4a44, quan: 0x6d5a44, mu: "tran", khi: ["hoa-mai", "guom-khien"], giay: 0x2a2320 },
  "linh-tap": { ao: 0x25262b, quan: 0x25262b, mu: "non-dia", khi: ["sung-truong"], that: 0xb52d20 },
  "phap-tk20": { ao: 0x8c8157, quan: 0x857a52, mu: "mu-sat", khi: ["tieu-lien", "sung-truong"], giay: 0x2c2520, balo: 0x5e5a3c },
  "quan-nhat": { ao: 0x8c7f4d, quan: 0x857847, mu: "mu-nhat", khi: ["sung-truong"], giay: 0x4c3f2b, balo: 0x6a5a3a },
  "ve-quoc": { ao: 0x7b7a4e, quan: 0x6f6e47, mu: "mu-nan", khi: ["sung-truong", "sung-truong", "tieu-lien"], giay: 0x2b2622, balo: 0x5a573a },
  "bo-doi": { ao: 0x5c6a3e, quan: 0x566339, mu: "mu-coi", khi: ["tieu-lien", "tieu-lien", "sung-chong-tang"], giay: 0x2b2622, balo: 0x4a5432 },
  "giai-phong": { ao: 0x5a6b45, quan: 0x4e5e3d, mu: "tai-beo", khi: ["tieu-lien", "tieu-lien", "sung-chong-tang"], giay: 0x211d1a, balo: 0x48523a, khan: 0xd9d4c4 },
  "du-kich": { ao: 0x2c2a2b, quan: 0x2a2829, mu: "tai-beo", khi: ["sung-truong", "tieu-lien"], giay: 0x211d1a, khan: 0xd9d4c4 },
  "dan-cong": { ao: 0x6e4a31, quan: 0x2f2a28, mu: "non", khi: ["ganh"], giay: 0x211d1a },
  "quan-my": { ao: 0x5b6240, quan: 0x565d3c, mu: "mu-sat", khi: ["tieu-lien"], giay: 0x25211d, balo: 0x4c5236 },
  "quan-sai-gon": { ao: 0x5f6b45, quan: 0x59653f, mu: "mu-sat", khi: ["tieu-lien"], giay: 0x25211d },
  "quan-1979": { ao: 0x5d7050, quan: 0x566949, mu: "mu-luoi", khi: ["tieu-lien", "tieu-lien", "sung-chong-tang"], giay: 0x37402c, balo: 0x4a5a40 },
  "khmer-do": { ao: 0x2a2829, quan: 0x2a2829, mu: "khan-ran", khi: ["tieu-lien"], giay: 0x211d1a },
  "quyet-tu": { ao: 0x7b7a4e, quan: 0x6f6e47, mu: "mu-nan", khi: ["bom-ba-cang", "sung-truong"], giay: 0x2b2622, khan: 0xb42a1c },
  "cong-an-vu-trang": { ao: 0xb9a463, quan: 0x5c6a3e, mu: "mu-coi", khi: ["tieu-lien"], giay: 0x2b2622 },
  "biet-dong": { ao: 0xd9d6cb, quan: 0x4a4d57, mu: "tran", khi: ["tieu-lien"], giay: 0x211d1a },
  "dan-quan-bac": { ao: 0x6e4a31, quan: 0x2f2a28, mu: "mu-rom", khi: ["sung-truong"], giay: 0x211d1a },
  "dac-cong": { ao: null, quan: 0x3a3f2c, mu: "tran", khi: ["tieu-lien"], balo: 0x4a5432 },
  "hai-quan-ta": { ao: 0xe8ebee, quan: 0x33507e, mu: "mu-thuy-thu", khi: ["tieu-lien"], giay: 0x2b2622, khan: 0x33507e },
  "tnxp": { ao: 0x5f6f58, quan: 0x2f2a28, mu: "non", khi: ["xeng"], giay: 0x211d1a },
  "cong-binh-hai-quan": { ao: 0xc9d2d8, quan: 0x33507e, mu: "tran", khi: ["xeng", "khong"], khan: 0x33507e },
  "tu-ve-1945": { ao: 0x6e4a31, quan: 0x2f2a28, mu: "tran", khi: ["giao", "guom", "sung-truong"], giay: 0x211d1a },
  "hai-quan-vnch": { ao: 0x6f8fb0, quan: 0x3f5878, mu: "mu-luoi", khi: ["sung-truong"], giay: 0x25211d },
  "du-kich-1945": { ao: 0x5e4330, quan: 0x33302e, mu: "khan", khi: ["giao", "sung-truong", "guom"] },
  "nghia-quan-tay": { ao: 0x2f3a58, quan: 0x2b3450, mu: "khan", khi: ["hoa-mai", "gay", "giao"] },
  "gp-quan-1944": { ao: 0x34405e, quan: 0x4a3b30, mu: "ca-lo", khi: ["sung-truong"], giay: 0x211d1a },
  "quan-anh-an": { ao: 0x8a8257, quan: 0x857a52, mu: "khan", khi: ["sung-truong"], giay: 0x2c2520 },
  "linh-du": { ao: 0x6f6a48, quan: 0x6a6544, mu: "tai-beo", khi: ["tieu-lien"], giay: 0x2c2520, balo: 0x5e5a3c },
  "giac-bien": { ao: 0x3d4250, quan: 0x3a3530, mu: "khan", khi: ["guom-khien", "giao"], that: 0x7a2c20 },
};

function ngua(o: Luoi, pha: number, mau: number): void {
  const c = Math.sin((pha * Math.PI) / 2) * 0.28;
  for (const [x, y, d] of [[-0.17, 0.55, c], [0.17, 0.55, -c], [-0.17, -0.55, -c], [0.17, -0.55, c]]) o.ong([x, y, 0.85], [x, y + d, 0.08], 0.085, mau, 0.05, 5);
  o.cau(0, 0, 1.08, 0.27, 0.82, 0.3, mau, 7);
  o.ong([0, 0.6, 1.2], [0, 1.02, 1.72], 0.2, mau, 0.13, 6).ong([0, 0.98, 1.75], [0, 1.38, 1.52], 0.13, mau, 0.075, 6);
  o.ong([0, 0.62, 1.42], [0, 0.96, 1.86], 0.05, 0x2b1f17, 0.04, 4).ong([0, -0.78, 1.2], [0, -1.05, 0.55], 0.06, 0x2b1f17, 0.03, 4);
}

export function kyBinh(t: TrangPhuc, pha: number, i: number, de: number, mau = 0x6d4a30): Luoi {
  const o = new Luoi();
  o.ong([0, 0, 0], [0, 0, 0.07], 0.95, de, 0.92, 11);
  ngua(o, pha, i % 3 ? mau : 0x4a3527);
  o.hop(0, 0, 1.2, 1.4, 0.5, 0.6, 0x7b3524, 0.36, 0.5);
  o.them(linh(t, 0, i, null, true), 0, 0.02, 0.95);
  const k = t.khi[i % t.khi.length];
  if (k === "giao") o.ong([0.33, -0.5, 1.2], [0.33, 1.2, 2.4], 0.022, GO, 0.02, 4).ong([0.33, 1.2, 2.4], [0.33, 1.42, 2.56], 0.05, SAT, 0, 4);
  else if (k === "cung") o.ong([-0.34, 0.3, 1.5], [-0.36, 0.5, 2], 0.013, GO, 0.022, 4).ong([-0.36, 0.5, 2], [-0.34, 0.3, 2.5], 0.022, GO, 0.013, 4);
  else o.ong([0.31, 0.2, 1.6], [0.36, 0.7, 2.2], 0.03, SAT, 0.012, 4);
  return o;
}

export function voiChien(t: TrangPhuc, pha: number, i: number, de: number, phao: boolean): Luoi {
  const o = new Luoi();
  const V = 0x7f7a73;
  o.ong([0, 0, 0], [0, 0, 0.08], 1.75, de, 1.7, 13);
  const c = Math.sin((pha * Math.PI) / 2) * 0.22;
  for (const [x, y, d] of [[-0.42, 0.75, c], [0.42, 0.75, -c], [-0.42, -0.75, -c], [0.42, -0.75, c]]) o.ong([x, y, 1.3], [x, y + d, 0.08], 0.26, V, 0.23, 7);
  o.cau(0, 0, 1.75, 0.72, 1.35, 0.78, V, 9);
  o.cau(0, 1.45, 2.15, 0.45, 0.45, 0.52, 0x86817a, 8);
  for (const s of [-1, 1]) {
    o.tu([s * 0.36, 1.3, 2.5], [s * 0.95, 1.1, 2.35], [s * 0.9, 1.05, 1.6], [s * 0.36, 1.25, 1.75], 0x6c6761);
    o.ong([s * 0.2, 1.75, 1.85], [s * 0.26, 2.35, 1.75], 0.06, 0xefe8d2, 0.015, 5);
  }
  o.ong([0, 1.8, 2.05], [0, 2.1, 1.35], 0.17, V, 0.12, 6).ong([0, 2.1, 1.35], [0, 2.15, 0.6], 0.12, V, 0.07, 6);
  o.hop(0, -0.1, 2.35, 2.55, 1.1, 1.5, 0x8d2f22, 0.8, 1.2);
  // Quản tượng ngồi trên cổ, binh sĩ trên bành.
  o.them(linh(t, 0, i, null, true), 0, 0.95, 2.2);
  o.hop(0, -0.25, 2.5, 2.85, 0.95, 1.05, 0x6d4f31);
  if (phao) o.ong([0, -0.7, 2.95], [0, 0.5, 3.1], 0.13, 0x8a6a35, 0.1, 7);
  for (const s of phao ? [1] : [-1, 1]) {
    o.them(linh(t, 0, i, null, true), s * 0.22, -0.35, 2.5);
    o.ong([s * 0.45, -0.3, 2.7], [s * 0.6, 0.35, 4.5], 0.028, GO, 0.02, 4).ong([s * 0.6, 0.35, 4.5], [s * 0.63, 0.45, 4.85], 0.06, SAT, 0, 4);
  }
  return o;
}

export function xeDapTho(t: TrangPhuc, pha: number, de: number): Luoi {
  const o = new Luoi();
  o.ong([0, 0, 0], [0, 0, 0.07], 0.9, de, 0.88, 11);
  for (const y of [-0.55, 0.55])
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283;
      const b = ((k + 1) / 10) * 6.283;
      o.ong([0, y + Math.cos(a) * 0.34, 0.42 + Math.sin(a) * 0.34], [0, y + Math.cos(b) * 0.34, 0.42 + Math.sin(b) * 0.34], 0.03, 0x23211f, 0.03, 3);
    }
  o.ong([0, -0.55, 0.42], [0, 0.4, 0.9], 0.025, 0x3c4a3a, 0.025, 4).ong([0, 0.55, 0.42], [0, 0.42, 1.1], 0.025, 0x3c4a3a, 0.025, 4);
  // Bao gạo treo hai bên khung và cọc tre nối tay lái.
  for (const s of [-1, 1]) o.cau(s * 0.25, -0.05, 0.62, 0.17, 0.5, 0.33, 0xc6b487, 7);
  o.cau(0, -0.35, 1.05, 0.22, 0.42, 0.18, 0xb8a474, 7);
  o.ong([-0.05, 0.42, 1.1], [-0.62, 0.3, 1.15], 0.02, TRE, 0.02, 4);
  o.them(linh({ ...t, khi: ["khong"] }, pha, 0, null), -0.72, -0.15, 0);
  return o;
}
