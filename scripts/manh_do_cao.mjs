// Tải mảnh độ cao, mảnh bản đồ về kho trên đĩa và đọc ảnh PNG; dùng chung cho các
// script dựng nền địa hình.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";

const ghi = (f, d) => {
  writeFileSync(`${f}.tam`, d);
  renameSync(`${f}.tam`, f);
};

let dangTai = 0;
const cho = [];
/** Nội dung của `url`, giữ ở `kho/ten`; mảnh không tồn tại trả về bộ đệm rỗng. */
export async function taiManh(kho, url, ten) {
  const f = path.join(kho, ten);
  if (existsSync(f)) return readFileSync(f);
  if (dangTai >= 24) await new Promise((r) => cho.push(r));
  dangTai++;
  try {
    for (let lan = 0; ; lan++) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
        if (r.status === 404 || r.status === 204) {
          ghi(f, Buffer.alloc(0));
          return Buffer.alloc(0);
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const b = Buffer.from(await r.arrayBuffer());
        ghi(f, b);
        return b;
      } catch (e) {
        if (lan >= 3) throw new Error(`${url}: ${e.message}`);
        await new Promise((r) => setTimeout(r, 400 * 2 ** lan));
      }
    }
  } finally {
    dangTai--;
    cho.shift()?.();
  }
}

/** Giải nén PNG RGB/RGBA 8 bit không đan dòng → mảng RGB. */
export function docPng(b) {
  let o = 8;
  let w = 0;
  let h = 0;
  let kenh = 3;
  const idat = [];
  while (o < b.length) {
    const n = b.readUInt32BE(o);
    const t = b.toString("latin1", o + 4, o + 8);
    const d = b.subarray(o + 8, o + 8 + n);
    if (t === "IHDR") {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      if (d[8] !== 8 || (d[9] !== 2 && d[9] !== 6) || d[12]) throw new Error("PNG lạ");
      kenh = d[9] === 6 ? 4 : 3;
    } else if (t === "IDAT") idat.push(d);
    o += 12 + n;
  }
  const r = inflateSync(Buffer.concat(idat));
  const dong = w * kenh;
  const ra = new Uint8Array(dong * h);
  for (let y = 0; y < h; y++) {
    const loc = r[y * (dong + 1)];
    for (let x = 0; x < dong; x++) {
      const v = r[y * (dong + 1) + 1 + x];
      const a = x >= kenh ? ra[y * dong + x - kenh] : 0;
      const t = y ? ra[(y - 1) * dong + x] : 0;
      const c = y && x >= kenh ? ra[(y - 1) * dong + x - kenh] : 0;
      let p = 0;
      if (loc === 1) p = a;
      else if (loc === 2) p = t;
      else if (loc === 3) p = (a + t) >> 1;
      else if (loc === 4) {
        const q = a + t - c;
        const pa = Math.abs(q - a);
        const pb = Math.abs(q - t);
        const pc = Math.abs(q - c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? t : c;
      }
      ra[y * dong + x] = v + p;
    }
  }
  return { w, h, kenh, px: ra };
}
