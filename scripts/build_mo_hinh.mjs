// Sinh public/data/_index/mo-hinh.json — danh mục của màn «Mô hình 3D».
//
//   node scripts/build_mo_hinh.mjs [--kiem]     (--kiem: chỉ so với tệp trên đĩa)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MO_HINH, NHOM } from "./mo-hinh-chot.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const RA = join(DATA, "_index", "mo-hinh.json");
const kho = new Map();
const doc = (tep) => {
  if (!kho.has(tep)) kho.set(tep, JSON.parse(readFileSync(join(DATA, tep), "utf8")));
  return kho.get(tep);
};

/** Mục rút từ hồ sơ tỉnh ghi nguồn là chính hồ sơ đó: lấy nguồn của hồ sơ. */
const nguonThat = (n) => {
  const tinh = /^Hồ sơ tỉnh .*public\/data\/(provinces\/[a-z-]+\.json)/.exec(n)?.[1];
  return tinh ? doc(tinh).sources : [n];
};

export function dungMoHinh() {
  const nguoi = doc("_index/nhan-vat.json").nguoi;
  const items = MO_HINH.map(([id, ve, nhom, duong, t = {}]) => {
    const [tep, muc] = duong.split("#");
    const e = doc(`${tep}.json`).items.find((x) => x.id === muc);
    if (!e) throw new Error(`mô hình «${id}»: không có mục ${duong}`);
    if (!NHOM.some(([n]) => n === nhom)) throw new Error(`mô hình «${id}»: nhóm lạ «${nhom}»`);
    const maNguoi = t.nguoi ?? (nhom === "nhan-vat" ? muc : "");
    if (maNguoi && !nguoi.some((n) => n.id === maNguoi)) throw new Error(`mô hình «${id}»: danh bạ không có «${maNguoi}»`);
    if (t.tran && !existsSync(join(DATA, "battles", `${t.tran}.json`))) throw new Error(`mô hình «${id}»: không có sa đồ «${t.tran}»`);
    const moTa = t.moTa ?? (t.moTaTu ? e[t.moTaTu] : e.mo_ta ?? e.cong_trang ?? e.boi_canh ?? e.vi_sao_hay ?? e.ket_qua);
    const ra = {
      id, ve, nhom,
      ten: t.ten ?? e.ten ?? e.tieu_de,
      nam: t.nam ?? String(e.nam_hien_thi ?? e.thoi_ky ?? e.nam ?? ""),
      mo_ta: moTa,
      hinh: t.hinh ?? "",
      dia_diem: t.diaDiem ?? e.noi_luu_giu ?? e.dia_diem ?? e.noi_tho ?? "",
      nguon: [...(t.nguonThem ?? []), ...(e.nguon ?? e.sources ?? []).flatMap(nguonThat)],
    };
    if (Number.isFinite(e.lon) && Number.isFinite(e.lat)) Object.assign(ra, { lon: e.lon, lat: e.lat });
    if (maNguoi) ra.nguoi = maNguoi;
    if (t.tran) ra.tran = t.tran;
    if (tep === "literature/truyen-co-tich") ra.truyen = muc;
    return ra;
  });
  return JSON.stringify({
    ghi_chu: "Tệp sinh tự động bởi scripts/build_mo_hinh.mjs — sửa scripts/mo-hinh-chot.mjs hoặc mục gốc, không sửa tay.",
    nhom: NHOM.map(([id, ten]) => ({ id, ten })),
    items,
  }, null, 1) + "\n";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const moi = dungMoHinh();
  if (process.argv.includes("--kiem")) {
    if (!existsSync(RA) || readFileSync(RA, "utf8").replace(/\r\n/g, "\n") !== moi) {
      console.error("❌ _index/mo-hinh.json không khớp nguồn — chạy: node scripts/build_mo_hinh.mjs");
      process.exit(1);
    }
  } else {
    writeFileSync(RA, moi);
    console.log(`✅ _index/mo-hinh.json: ${MO_HINH.length} mô hình`);
  }
}
