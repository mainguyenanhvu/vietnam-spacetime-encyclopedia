// Hình minh hoạ cách điệu cho nhân vật không có ảnh tư liệu.
//
// Vẽ theo trang phục của vai và thời kỳ; KHÔNG vẽ nét mặt: gương mặt cụ thể sẽ
// thành một khẳng định về dung mạo mà không nguồn nào ghi. Cùng một `ma` luôn
// cho cùng một hình.

export interface ChanDung {
  ma: string;
  /** id vai và thời kỳ trong _index/nhan-vat.json */
  vai: string;
  thoiKy: string;
  nu: boolean;
}

function bam(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Màu nền [sáng, đậm] theo thời kỳ. */
const NEN: Record<string, [string, string]> = {
  "huyen-su": ["#f3d9a0", "#c98b3a"],
  "au-lac-nam-viet": ["#dcd3a6", "#8f8a4a"],
  "bac-thuoc": ["#f0c9a8", "#b5603a"],
  "tu-chu": ["#cfe0d0", "#5c8a72"],
  ly: ["#f2dca6", "#bd8b2e"],
  "tran-ho": ["#c9dbe6", "#4f7f9c"],
  "lam-son-le-so": ["#d5e3bd", "#6f8f45"],
  "mac-le-trung-hung": ["#e6d3e2", "#8c6087"],
  "tay-son": ["#f6c3b2", "#b9432f"],
  nguyen: ["#f5dfa3", "#c29322"],
  "chong-phap": ["#d9d6cb", "#7c7763"],
  "khang-chien": ["#cfe0c4", "#5d8a55"],
  "hien-dai": ["#cde1ee", "#4a86ad"],
  "chua-ro": ["#dedad2", "#8c857a"],
};

const DA = ["#e9b98f", "#dfa97d", "#d49a6c", "#efc6a0"];
const TOC = "#2a211d";
const HIEN_DAI = new Set(["chong-phap", "khang-chien", "hien-dai", "chua-ro"]);

const ve = (d: string, mau: string, them = ""): string => `<path d="${d}" fill="${mau}"${them}/>`;
const net = (d: string, mau: string, day = 2): string =>
  `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sao = (x: number, y: number, r: number, mau = "#ffd54a"): string => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const g = (Math.PI * i) / 5 - Math.PI / 2;
    const b = i % 2 ? r * 0.42 : r;
    return `${(x + b * Math.cos(g)).toFixed(1)},${(y + b * Math.sin(g)).toFixed(1)}`;
  });
  return `<polygon points="${p.join(" ")}" fill="${mau}"/>`;
};

/** Thân áo: vai rộng `r`, cổ giao lĩnh hoặc cổ đứng. */
const than = (mau: string, vien: string, giaoLinh = true, r = 40): string =>
  ve(`M${60 - r} 124c0-22 12-31 26-34l14-4h0l14 4c14 3 26 12 26 34z`.replace("h0", ""), mau) +
  (giaoLinh
    ? ve("M48 86 63 112 58 124H50L42 88z", vien) + ve("M72 86 57 108 64 124H70L78 88z", vien, ' opacity=".92"')
    : ve("M48 86q12 9 24 0l2 6q-14 11-28 0z", vien) + net("M60 95v29", vien, 1.6));

const dau = (da: string): string =>
  ve("M52 72h16v17q-8 7-16 0z", da) + ve("M52 80q8 7 16 0v4q-8 7-16 0z", "#000", ' opacity=".12"') +
  `<ellipse cx="60" cy="58" rx="16.5" ry="20" fill="${da}"/>` +
  `<circle cx="43.500" cy="60" r="3.600" fill="${da}"/><circle cx="76.500" cy="60" r="3.600" fill="${da}"/>`;
const bongMat = ve("M60 38c11 0 16.500 9 16.500 20S69 78 60 78c7-5 10-12 10-20s-3-15-10-20z", "#000", ' opacity=".07"');

const tocNgan = (k: number): string =>
  k % 2
    ? ve("M42 57c-3-20 8-26 19-26s21 7 17 26c-2-7-4-11-8-13-8 3-18 2-23 1-3 3-4 7-5 12z", TOC)
    : ve("M42 58c-4-22 9-28 20-27 12 1 19 9 16 27-1-8-4-12-7-14-6-1-9-5-11-5-3 5-9 6-13 6-3 3-4 8-5 13z", TOC);
const tocNu = (mau = TOC): string =>
  ve("M40 64c-3-24 8-34 20-34s23 10 20 34c-1 6-3 9-4 11 1-12-1-22-7-28-7 5-15 7-21 7-3 5-4 13-4 21-2-3-3-6-4-11z", mau);
const bui = ve("M50 31a10 8 0 1 1 20 0z", TOC);

const giap = (mau: string, vang: string): string => {
  let v = "";
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 9; x++)
      v += `<path d="M${22 + x * 9 + (y % 2) * 4} ${94 + y * 8}q4.500 7 9 0" fill="none" stroke="${vang}" stroke-width="1.200" opacity=".75"/>`;
  return (
    ve("M20 124c0-22 12-31 26-34l14-3 14 3c14 3 26 12 26 34z", mau) + v +
    ve("M18 108q2-17 22-19-6 9-7 22-9 3-15-3z", vang) + ve("M102 108q-2-17-22-19 6 9 7 22 9 3 15-3z", vang) +
    ve("M47 87q13 10 26 0l3 7q-16 12-32 0z", "#8f1d1d")
  );
};

function trangPhuc(c: ChanDung, h: number, da: string): string {
  const moi = HIEN_DAI.has(c.thoiKy);
  const ao = ["#6b3a2a", "#3f4d5e", "#4a5a3c", "#5b3a56"][h % 4];
  const dauTran = dau(da) + bongMat;
  switch (c.vai) {
    case "vua":
      return c.nu
        ? than("#b8322a", "#e8b84a") + tocNu() + dauTran + ve("M42 47q18-15 36 0l-3-5q-15-10-30 0z", TOC) +
            ve("M41 45q3-15 9-9 3-14 10-14t10 14q6-6 9 9-19-12-38 0z", "#e8b84a") + `<circle cx="60" cy="31" r="3" fill="#c22f2f"/>`
        : than("#e0a92e", "#a3271f") + dauTran + ve("M43 48h34v-9H43z", "#7a1c17") + ve("M34 35h52l3 5H31z", "#2b201b") +
            [36, 42, 48, 72, 78, 84].map((x) => net(`M${x} 41v9`, "#e8b84a", 1.6)).join("") + `<circle cx="60" cy="44" r="3" fill="#e8b84a"/>` +
            `<circle cx="60" cy="109" r="8" fill="none" stroke="#a3271f" stroke-width="2"/>`;
    case "tuong":
      if (moi)
        return than("#4d6440", "#3a4d31", false) + ve("M45 91l10 5-9 7z", "#c22f2f") + ve("M75 91l-10 5 9 7z", "#c22f2f") + dauTran + tocNgan(h) +
          ve("M39 45q21-22 42 0l1 5H38z", "#4d6440") + ve("M37 49q23-6 46 0l-2 4q-21-5-42 0z", "#2f3f28") + sao(60, 42, 5);
      return giap("#8b2f25", "#d9a441") + dauTran + ve("M41 56c-3-22 9-29 19-29s22 7 19 29l-6-9q-13-5-26 0z", "#a9782c") +
        ve("M41 49q19-9 38 0v5q-19-9-38 0z", "#e8c069") + ve("M58 27q-2-13 4-19 7 4 0 19z", "#c22f2f") + `<circle cx="60" cy="44" r="3.500" fill="#c22f2f"/>`;
    case "nu-tuong":
      return giap("#a8322c", "#e2b04a") + tocNu() + dauTran + bui + ve("M42 47q18-13 36 0v5q-18-12-36 0z", "#e2b04a") +
        `<circle cx="60" cy="43" r="3.200" fill="#c22f2f"/>` + net("M66 27 80 18", "#e2b04a", 2.4);
    case "thu-linh":
      return than(ao, "#e9dcc0") + (c.nu ? tocNu() : "") + dauTran + (c.nu ? "" : tocNgan(h)) + ve("M41 50q19-11 38 0v-7q-19-12-38 0z", "#b5332a") +
        ve("M77 46l12-6-3 9 6 5-14-3z", "#b5332a");
    case "quan":
      if (moi) return than("#2f3b4a", "#f4f1ea", false) + ve("M57 95h6l2 20-5 6-5-6z", "#a3271f") + dauTran + (c.nu ? tocNu() : tocNgan(h));
      return than("#2f5d7c", "#e9dcc0") + `<rect x="47" y="102" width="26" height="22" fill="#d9a441"/><path d="M52 116q8-12 16 0" fill="none" stroke="#a3271f" stroke-width="2"/>` +
        dauTran + ve("M43 50q17-9 34 0V36q-6-3-8-10H51q-2 7-8 10z", "#1f1a18") + ve("M43 40Q24 33 20 41q8 6 23 5z", "#1f1a18") + ve("M77 40q19-7 23 1-8 6-23 5z", "#1f1a18");
    case "tang-ni":
      return than("#c9782a", "#8a4a16") + ve("M20 124c1-19 14-30 30-34l22 34z", "#a3541c") + dauTran +
        [0, 1, 2, 3, 4].map((i) => `<circle cx="${50 + i * 5}" cy="${104 + (i % 4 ? 3 : 0) + (i === 2 ? 2 : 0)}" r="2.600" fill="#5b2f16"/>`).join("");
    case "nhan-vat-truyen-thuyet":
      return than("#8a5a2b", "#e9c98c") + (c.nu ? tocNu() : ve("M42 60c-4 14-2 22-6 28l12-6zM78 60c4 14 2 22 6 28l-12-6z", TOC)) + dauTran +
        [-34, -20, -7, 7, 20, 34].map((g, i) => `<path d="M57 42Q54 20 60 6q6 14 3 36z" fill="${["#d9a441", "#b5432f", "#3f7f6d"][i % 3]}" transform="rotate(${g} 60 48)"/>`).join("") +
        ve("M42 48q18-11 36 0v-6q-18-11-36 0z", "#7a4a1e") + `<circle cx="60" cy="41" r="3" fill="#f3d58a"/>` + net("M46 94q14 14 28 0", "#3f7f6d", 3);
    case "me-vnah":
      return than(["#5a4636", "#4b4453", "#3f4c46"][h % 3], "#d8cdb8", false) + tocNu("#b9b4ad") + dauTran + ve("M43 47c4-10 30-11 34 0-8-4-26-4-34 0z", "#b9b4ad") +
        khanRan() + sao(82, 106, 5) + ve("M79 98h6v4h-6z", "#c22f2f");
    case "anh-hung-llvt": {
      const mu = h % 3 === 0
        ? ve("M33 50q27-11 54 0l-4 5q-23-9-46 0z", "#6f8a55") + ve("M42 49q1-18 18-18t18 18q-18-8-36 0z", "#809c64")
        : ve("M35 50q25-10 50 0l-3 4q-22-8-44 0z", "#5f7546") + ve("M41 48q2-19 19-19t19 19q-19-8-38 0z", "#728a57") + `<circle cx="60" cy="40" r="5" fill="#c22f2f"/>` + sao(60, 40, 3.600);
      return than("#6b8553", "#546b41", false) + (c.nu ? tocNu() : tocNgan(h)) + dauTran + mu + (h % 3 === 0 ? khanRan() : ve("M46 91l9 4-8 6z", "#c22f2f") + ve("M74 91l-9 4 8 6z", "#c22f2f"));
    }
    case "thieu-nien":
      return than("#f4f1ea", "#d9d2c3", false) + (c.nu ? tocNu() : "") + dauTran + tocNgan(h) + ve("M45 88q15 11 30 0l2 5q-14 9-14 9l5 16-8-8-8 8 5-16-14-9z", "#c9302c");
    case "khoa-hoc":
      if (moi) return than("#f3f3ef", "#cfd6d8", false) + ve("M54 91h12l-6 30z", "#7ba0b5") + dauTran + (c.nu ? tocNu() : tocNgan(h)) + kinh();
      break;
    case "the-thao":
      return than("#c9302c", "#ffd54a", false) + sao(60, 110, 8) + dauTran + (c.nu ? tocNu() + bui : tocNgan(h));
    case "nghe-nhan":
      return than(["#6b4a2f", "#7a3b32", "#39515a"][h % 3], "#e3cfa6") + (c.nu ? tocNu() : "") + dauTran + khanVan("#3a2c28") + net("M30 112h14M76 112h14", "#e3cfa6", 2);
    default:
      break;
  }
  if (moi && (c.vai !== "chi-si" || h % 2 === 0))
    return than(["#38424f", "#59503f", "#41525a"][h % 3], "#f4f1ea", c.nu) + dauTran + (c.nu ? tocNu() : tocNgan(h)) + (c.vai === "hoc-gia" || h % 4 === 0 ? kinh() : "");
  return than(["#2b2b33", "#3b3350", "#2f4038"][h % 3], "#ece4d4", false) + (c.nu ? tocNu() : "") + dauTran + khanVan("#1f1c22");
}
const khanVan = (mau: string): string =>
  ve("M41 51c-2-16 8-20 19-20s21 4 19 20q-19-12-38 0z", mau) + net("M42 45q18-12 36 0M44 39q16-9 32 0", "#ffffff44", 1.4);
const khanRan = (): string =>
  ve("M43 86q17 14 34 0l4 8q-21 16-42 0z", "#f1ede4") + net("M44 90q16 13 32 0M48 88l2 11M55 92l1 10M63 92v10M71 89l-1 10", "#2d2a2a", 1.5) + ve("M70 97l12 24h-9l-9-22z", "#f1ede4") + net("M71 104l6-2M74 111l6-2M77 118l5-2", "#2d2a2a", 1.5);
const kinh = (): string =>
  `<g fill="#ffffff55" stroke="#2a2422" stroke-width="1.500"><circle cx="53" cy="58" r="5.500"/><circle cx="67" cy="58" r="5.500"/><path d="M58.500 58h3" fill="none"/></g>`;

/** Trả thẻ `<svg>` vuông; mã gốc không chứa chuỗi lấy từ dữ liệu. */
export function svgChanDung(c: ChanDung): string {
  const h = bam(c.ma);
  const [sang, dam] = NEN[c.thoiKy] ?? NEN["chua-ro"];
  const tia = Array.from({ length: 14 }, (_, i) => `<path d="M60 56 56.500 -14h7z" transform="rotate(${(i * 360) / 14} 60 56)"/>`).join("");
  return (
    `<svg class="cd" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect width="120" height="120" fill="${sang}"/>` +
    `<g fill="${dam}" opacity=".2">${tia}</g><g fill="none" stroke="${dam}" opacity=".4"><circle cx="60" cy="56" r="42" stroke-width="1.500"/><circle cx="60" cy="56" r="50" stroke-width="4" stroke-dasharray="2 4"/></g>` +
    trangPhuc(c, h, DA[(h >>> 5) % DA.length]) +
    `</svg>`
  );
}
