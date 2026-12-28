// Hình nhỏ của phim sa bàn: lính, voi, ngựa, pháo, thuyền, cây, nhà. Vẽ bằng nét
// canvas ở cỡ lớn rồi thu về đúng cỡ cần dùng; mỗi cỡ giữ một bản điểm ảnh để
// bo-ve.ts chép thẳng vào khung hình.

export type LoaiHinh =
  | "giao"
  | "sung"
  | "voi"
  | "ky"
  | "phao"
  | "cao-xa"
  | "tang"
  | "may-bay"
  | "thuyen"
  | "tau"
  | "xuong"
  | "coc"
  | "cay"
  | "tre"
  | "nha"
  | "leu"
  | "co"
  | "khoi"
  | "lua";

/** "xanh": quân ta · "do": quân đối phương · "vang": phía bên kia của nội chiến. */
export type MauPhe = "xanh" | "do" | "vang";

export interface Hinh {
  w: number;
  h: number;
  px: Uint8ClampedArray;
}

const PHE: Record<MauPhe, { ao: string; dam: string; co: string }> = {
  xanh: { ao: "#3b6fc0", dam: "#234a8c", co: "#2f63b5" },
  do: { ao: "#b8432f", dam: "#7c2619", co: "#b02a1c" },
  vang: { ao: "#c2902f", dam: "#83601b", co: "#b9821c" },
};

/** Chiều cao (đơn vị sa đồ) và tỉ lệ ngang trên cao của từng loại. */
export const CO_HINH: Record<LoaiHinh, { cao: number; tl: number }> = {
  giao: { cao: 8.6, tl: 0.72 },
  sung: { cao: 6.9, tl: 0.85 },
  voi: { cao: 16, tl: 1.25 },
  ky: { cao: 11.5, tl: 1.1 },
  phao: { cao: 9, tl: 2 },
  "cao-xa": { cao: 15, tl: 1.3 },
  tang: { cao: 11, tl: 2.1 },
  "may-bay": { cao: 15, tl: 3 },
  thuyen: { cao: 21, tl: 1.7 },
  tau: { cao: 25, tl: 2.5 },
  xuong: { cao: 8, tl: 2.2 },
  coc: { cao: 7, tl: 0.4 },
  cay: { cao: 17, tl: 0.95 },
  tre: { cao: 14, tl: 0.9 },
  nha: { cao: 10, tl: 1.7 },
  leu: { cao: 8, tl: 1.5 },
  co: { cao: 40, tl: 0.62 },
  khoi: { cao: 26, tl: 1 },
  lua: { cao: 8, tl: 1 },
};

const CO = [5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86, 114, 150];
export const nacCo = (cao: number): number => {
  let i = 0;
  while (i < CO.length - 1 && CO[i] * 1.16 < cao) i++;
  return i;
};

type G = CanvasRenderingContext2D;

const elip = (g: G, x: number, y: number, rx: number, ry: number, mau: string, xoay = 0): void => {
  g.fillStyle = mau;
  g.beginPath();
  g.ellipse(x, y, rx, ry, xoay, 0, 6.2832);
  g.fill();
};
const da = (g: G, mau: string, ...p: number[]): void => {
  g.fillStyle = mau;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
};
const net = (g: G, mau: string, day: number, ...p: number[]): void => {
  g.strokeStyle = mau;
  g.lineWidth = day;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]);
  g.stroke();
};

/** Thân lính, cao 0,72 kể từ bàn chân; `buoc` là pha bước chân. */
function linh(g: G, m: (typeof PHE)[MauPhe], buoc: number): void {
  const b = Math.sin((buoc * Math.PI) / 2) * 0.1;
  net(g, "#2c241b", 0.085, -0.02, -0.26, -0.05 + b, 0);
  net(g, "#3a2f23", 0.085, 0.03, -0.26, 0.05 - b, 0);
  da(g, m.dam, -0.14, -0.22, 0.15, -0.22, 0.12, -0.56, -0.11, -0.56);
  da(g, m.ao, -0.14, -0.24, 0.05, -0.24, 0.05, -0.56, -0.11, -0.56);
  elip(g, 0.01, -0.62, 0.075, 0.08, "#c99a72");
}

function ve(g: G, loai: LoaiHinh, phe: MauPhe, k: number): void {
  const m = PHE[phe];
  const bong = (rx: number, ry: number, dx = 0.1): void => elip(g, dx, -0.01, rx, ry, "rgba(24,22,10,.38)");
  switch (loai) {
    case "giao":
      bong(0.24, 0.05);
      g.save();
      g.scale(0.74, 0.74);
      linh(g, m, k);
      da(g, "#d9c58c", -0.17, -0.64, 0.19, -0.64, 0.01, -0.83);
      da(g, "#a98f55", 0.01, -0.64, 0.19, -0.64, 0.01, -0.83);
      net(g, "#5b4527", 0.04, 0.17, -0.1, 0.25, -1.2);
      da(g, "#e5e2d6", 0.21, -1.17, 0.29, -1.17, 0.26, -1.33);
      g.restore();
      break;
    case "sung":
      bong(0.28, 0.06);
      g.save();
      g.scale(1.15, 1.15);
      linh(g, m, k);
      g.fillStyle = m.dam;
      g.beginPath();
      g.arc(0.01, -0.65, 0.115, Math.PI, 0);
      g.fill();
      net(g, "#2b2118", 0.045, -0.08, -0.36, 0.3, -0.5);
      g.restore();
      break;
    case "voi": {
      bong(0.5, 0.07, 0.06);
      const c = Math.sin((k * Math.PI) / 2) * 0.04;
      for (const [x, d] of [[-0.3, c], [-0.16, -c], [0.16, c], [0.3, -c]]) net(g, "#5b5751", 0.12, x, -0.34, x + d, -0.05);
      elip(g, 0, -0.45, 0.42, 0.24, "#7d7972");
      elip(g, -0.04, -0.52, 0.34, 0.15, "#928e86");
      elip(g, 0.42, -0.52, 0.16, 0.17, "#86827a");
      elip(g, 0.34, -0.5, 0.09, 0.14, "#6a665f");
      net(g, "#7d7972", 0.075, 0.54, -0.48, 0.58, -0.28, 0.55, -0.12);
      net(g, "#efe8d2", 0.035, 0.5, -0.38, 0.62, -0.33);
      da(g, m.ao, -0.2, -0.46, 0.14, -0.46, 0.1, -0.66, -0.16, -0.66);
      for (const x of [-0.12, 0.06]) {
        da(g, m.dam, x - 0.05, -0.62, x + 0.05, -0.62, x + 0.04, -0.8, x - 0.04, -0.8);
        elip(g, x, -0.84, 0.042, 0.048, "#c99a72");
        da(g, "#d9c58c", x - 0.07, -0.86, x + 0.07, -0.86, x, -0.95);
      }
      net(g, "#5b4527", 0.025, 0.1, -0.7, 0.22, -0.99);
      break;
    }
    case "ky": {
      bong(0.42, 0.06, 0.05);
      const c = Math.sin((k * Math.PI) / 2) * 0.09;
      for (const [x, d] of [[-0.26, c], [-0.16, -c], [0.16, -c], [0.25, c]]) net(g, "#4a3524", 0.06, x, -0.3, x + d, 0);
      elip(g, 0, -0.38, 0.32, 0.13, "#6d4c32");
      net(g, "#6d4c32", 0.13, 0.24, -0.42, 0.4, -0.62);
      elip(g, 0.46, -0.63, 0.11, 0.06, "#5b3f29", 0.4);
      da(g, m.ao, -0.09, -0.42, 0.11, -0.42, 0.08, -0.74, -0.06, -0.74);
      elip(g, 0.01, -0.8, 0.06, 0.065, "#c99a72");
      da(g, "#d9c58c", -0.1, -0.82, 0.12, -0.82, 0.01, -0.94);
      net(g, "#5b4527", 0.03, 0.06, -0.5, 0.36, -1);
      break;
    }
    case "phao":
      bong(0.75, 0.1);
      net(g, "#3c3c3a", 0.2, -0.1, -0.42, 0.75, -0.7);
      net(g, "#5c5c58", 0.07, -0.08, -0.48, 0.74, -0.76);
      net(g, "#6d5130", 0.1, 0, -0.35, -0.8, -0.05);
      for (const x of [-0.05, 0.12]) {
        elip(g, x, -0.28, 0.27, 0.28, "#4b3720");
        elip(g, x, -0.28, 0.18, 0.19, "#8d7144");
        elip(g, x, -0.28, 0.06, 0.06, "#3a2a18");
      }
      da(g, m.ao, -0.72, -0.12, -0.52, -0.12, -0.54, -0.52, -0.7, -0.52);
      elip(g, -0.62, -0.6, 0.08, 0.09, "#c99a72");
      break;
    case "cao-xa":
      bong(0.5, 0.08);
      da(g, "#4d5638", -0.45, -0.02, 0.45, -0.02, 0.3, -0.26, -0.3, -0.26);
      net(g, "#3d4530", 0.1, 0, -0.25, 0.1, -0.42);
      net(g, "#707a58", 0.09, -0.22, -0.32, 0.42, -0.93);
      net(g, "#5a6446", 0.09, -0.06, -0.24, 0.56, -0.83);
      da(g, m.ao, -0.5, -0.14, -0.38, -0.14, -0.39, -0.4, -0.49, -0.4);
      break;
    case "tang":
      bong(0.95, 0.13, 0.05);
      da(g, "#2e3024", -0.85, -0.08, 0.85, -0.08, 0.95, -0.28, -0.95, -0.28);
      for (let x = -0.7; x <= 0.71; x += 0.28) elip(g, x, -0.18, 0.12, 0.12, "#565a45");
      da(g, "#5c6645", -0.92, -0.28, 0.92, -0.28, 0.72, -0.5, -0.8, -0.5);
      da(g, "#6e7953", -0.45, -0.5, 0.4, -0.5, 0.26, -0.8, -0.34, -0.8);
      net(g, "#4a5238", 0.075, 0.3, -0.66, 1, -0.72);
      da(g, m.co, -0.3, -0.78, -0.3, -0.98, 0, -0.88);
      break;
    case "may-bay":
      elip(g, 0, -0.42, 1.1, 0.1, "#8f979c");
      da(g, "#79828a", -0.3, -0.44, 0.4, -0.44, -0.35, -0.02, -0.65, -0.02);
      da(g, "#9aa3a9", -0.2, -0.46, 0.35, -0.46, -0.2, -0.82, -0.45, -0.82);
      da(g, "#6b747b", -1.05, -0.46, -0.75, -0.46, -1.05, -0.92, -1.2, -0.92);
      elip(g, 0.86, -0.46, 0.16, 0.055, "#3a4750");
      elip(g, -0.55, -0.42, 0.13, 0.09, m.co);
      break;
    case "thuyen": {
      elip(g, 0, -0.03, 0.78, 0.055, "rgba(225,238,240,.5)");
      da(g, "#4b3320", -0.7, -0.24, 0.76, -0.27, 0.5, -0.03, -0.5, -0.03);
      da(g, "#6e4d30", -0.7, -0.24, 0.76, -0.27, 0.7, -0.2, -0.66, -0.17);
      const c = Math.sin((k * Math.PI) / 2) * 0.05;
      for (let i = 0; i < 6; i++) {
        const x = -0.46 + i * 0.17;
        net(g, "#c8ad78", 0.02, x, -0.24, x - 0.08 + c, 0);
        da(g, m.ao, x - 0.04, -0.24, x + 0.05, -0.24, x + 0.03, -0.37, x - 0.03, -0.37);
        elip(g, x, -0.4, 0.028, 0.032, "#c99a72");
      }
      net(g, "#5b4527", 0.03, 0.02, -0.25, 0.02, -0.98);
      da(g, "#c9b283", 0.04, -0.94, 0.42, -0.86, 0.36, -0.44, 0.04, -0.4);
      net(g, "#9c8453", 0.012, 0.04, -0.77, 0.4, -0.72);
      net(g, "#9c8453", 0.012, 0.04, -0.58, 0.38, -0.58);
      da(g, m.co, 0.02, -0.99, 0.02, -0.89, -0.22, -0.94);
      break;
    }
    case "tau":
      elip(g, 0, -0.03, 1.15, 0.06, "rgba(225,238,240,.5)");
      da(g, "#565f66", -1.05, -0.26, 1.18, -0.32, 0.9, -0.03, -0.92, -0.03);
      da(g, "#7a858c", -1.05, -0.26, 1.18, -0.32, 1.08, -0.21, -1.0, -0.17);
      da(g, "#98a2a7", -0.5, -0.27, 0.42, -0.28, 0.34, -0.46, -0.44, -0.46);
      da(g, "#aeb7bb", -0.2, -0.46, 0.24, -0.46, 0.18, -0.64, -0.16, -0.64);
      da(g, "#4b5257", -0.36, -0.46, -0.24, -0.46, -0.24, -0.74, -0.36, -0.74);
      net(g, "#4b5257", 0.03, 0.05, -0.64, 0.05, -0.97);
      net(g, "#4b5257", 0.05, 0.6, -0.34, 0.92, -0.42);
      da(g, m.co, 0.05, -0.97, 0.05, -0.84, 0.32, -0.9);
      break;
    case "xuong":
      elip(g, 0, -0.05, 1, 0.09, "rgba(225,238,240,.5)");
      da(g, "#4a5a52", -0.95, -0.42, 1, -0.46, 0.7, -0.05, -0.75, -0.05);
      da(g, "#6b7d73", -0.95, -0.42, 1, -0.46, 0.92, -0.33, -0.9, -0.3);
      for (let i = 0; i < 5; i++) {
        const x = -0.6 + i * 0.28;
        da(g, m.ao, x - 0.08, -0.42, x + 0.1, -0.42, x + 0.07, -0.74, x - 0.05, -0.74);
        elip(g, x + 0.01, -0.84, 0.065, 0.085, "#c99a72");
      }
      break;
    case "coc":
      net(g, "#4a3a26", 0.13, 0, 0, 0.05, -0.72);
      da(g, "#b9b5a6", -0.03, -0.7, 0.13, -0.72, 0.09, -0.98);
      break;
    case "cay":
      bong(0.42, 0.07, 0.14);
      net(g, "#4d3a24", 0.08, 0, 0, 0, -0.4);
      elip(g, 0.02, -0.52, 0.42, 0.3, "#33491f");
      elip(g, -0.1, -0.62, 0.31, 0.26, "#4a6429");
      elip(g, 0.13, -0.74, 0.24, 0.2, "#577333");
      elip(g, -0.12, -0.78, 0.17, 0.13, "#6f8c42");
      break;
    case "tre":
      bong(0.36, 0.06, 0.12);
      for (const [x, d] of [[-0.12, -0.2], [0, 0.05], [0.1, 0.24]]) net(g, "#6b7440", 0.035, x, 0, x + d * 0.5, -0.6, x + d, -0.9);
      elip(g, -0.2, -0.68, 0.22, 0.24, "#55702c");
      elip(g, 0.05, -0.76, 0.25, 0.23, "#68873a");
      elip(g, 0.24, -0.62, 0.2, 0.24, "#496226");
      elip(g, 0, -0.46, 0.3, 0.2, "#3f5722");
      break;
    case "nha":
      bong(0.8, 0.12, 0.1);
      da(g, "#7b6443", -0.55, 0, 0.55, 0, 0.55, -0.42, -0.55, -0.42);
      da(g, "#3d2f1e", -0.12, 0, 0.12, 0, 0.12, -0.32, -0.12, -0.32);
      da(g, "#a98d58", -0.78, -0.34, 0.78, -0.34, 0.5, -0.92, -0.5, -0.92);
      da(g, "#c4a970", -0.7, -0.46, 0.7, -0.46, 0.5, -0.92, -0.5, -0.92);
      break;
    case "leu":
      bong(0.65, 0.1, 0.1);
      da(g, "#d8cba4", -0.62, 0, 0.2, 0, -0.1, -0.9);
      da(g, "#a99a70", 0.2, 0, 0.66, -0.12, -0.1, -0.9);
      da(g, "#4a3d28", -0.3, 0, -0.08, 0, -0.13, -0.5);
      break;
    case "co": {
      elip(g, 0.06, -0.01, 0.1, 0.02, "rgba(24,22,10,.4)");
      net(g, "#4a3a22", 0.028, -0.2, 0, -0.2, -0.99);
      const s = Math.sin((k * Math.PI) / 2) * 0.03;
      g.fillStyle = m.co;
      g.beginPath();
      g.moveTo(-0.19, -0.97);
      g.quadraticCurveTo(0, -1 + s, 0.12, -0.94 - s);
      g.quadraticCurveTo(0.2, -0.9 + s, 0.29, -0.92 + s);
      g.lineTo(0.29, -0.68 + s);
      g.quadraticCurveTo(0.1, -0.64 - s, -0.19, -0.7);
      g.fill();
      break;
    }
    case "khoi": {
      const r = g.createRadialGradient(0, -0.5, 0.05, 0, -0.5, 0.5);
      r.addColorStop(0, "rgba(232,226,212,.62)");
      r.addColorStop(0.6, "rgba(214,206,188,.3)");
      r.addColorStop(1, "rgba(200,192,172,0)");
      g.fillStyle = r;
      g.fillRect(-0.5, -1, 1, 1);
      break;
    }
    case "lua": {
      const r = g.createRadialGradient(0, -0.5, 0.02, 0, -0.5, 0.5);
      r.addColorStop(0, "rgba(255,250,214,1)");
      r.addColorStop(0.35, "rgba(255,190,80,.9)");
      r.addColorStop(1, "rgba(230,90,20,0)");
      g.fillStyle = r;
      g.fillRect(-0.5, -1, 1, 1);
      break;
    }
  }
}

const kho = new Map<string, Hinh>();

/** `pha` 0–3: khung bước chân; `lat`: quay mặt sang trái. */
export function layHinh(loai: LoaiHinh, phe: MauPhe, pha: number, lat: boolean, nac: number): Hinh {
  const khoa = `${loai}|${phe}|${pha}|${lat ? 1 : 0}|${nac}`;
  const co = kho.get(khoa);
  if (co) return co;
  const h = CO[nac];
  const w = Math.max(3, Math.round(h * CO_HINH[loai].tl * 1.12));
  const q = 4;
  const lon = document.createElement("canvas");
  lon.width = w * q;
  lon.height = h * q;
  const g = lon.getContext("2d");
  const nho = document.createElement("canvas");
  nho.width = w;
  nho.height = h;
  const gn = nho.getContext("2d", { willReadFrequently: true });
  if (!g || !gn) throw new Error("Trình duyệt không cấp canvas 2D");
  g.translate((w * q) / 2, h * q * 0.985);
  // Đơn vị vẽ: 1 = chiều cao hình.
  g.scale(lat ? -h * q * 0.97 : h * q * 0.97, h * q * 0.97);
  ve(g, loai, phe, pha);
  gn.imageSmoothingQuality = "high";
  gn.drawImage(lon, 0, 0, w, h);
  const hinh = { w, h, px: gn.getImageData(0, 0, w, h).data };
  lon.width = 0;
  kho.set(khoa, hinh);
  return hinh;
}
