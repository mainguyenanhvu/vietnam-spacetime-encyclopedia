// Validator manifest ảnh + CỔNG LICENSE MEDIA (plan §9):
// - mỗi asset PHẢI có url https + nguon + giay_phep hợp lệ;
// - CHỈ chấp nhận ảnh tự do (public-domain/CC0/CC-BY/CC-BY-SA) hoặc ảnh minh
//   hoạ AI gốc (ai-generated). TUYỆT ĐỐI không chấp nhận ảnh có bản quyền
//   thương mại (kể cả "tái sinh" — đó là phái sinh, vi phạm SHTT);
// - ảnh CC-BY / CC-BY-SA bắt buộc có attribution (tác giả);
// - slug tỉnh phải khớp file trong public/data/provinces/.
// Chạy: node scripts/validate_media.mjs
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA = join(ROOT, "public", "data", "media", "images.json");
const PROV = join(ROOT, "public", "data", "provinces");

const LICENSES = new Set([
  "public-domain",
  "cc0",
  "cc-by",
  "cc-by-sa",
  "ai-generated",
]);
const ATTRIBUTION_REQUIRED = new Set(["cc-by", "cc-by-sa"]);
const MUC = new Set([
  "dac-san",
  "kien-truc",
  "trang-phuc",
  "danh-thang",
  "le-hoi",
  "san-vat",
]);

let errors = 0;
const fail = (where, msg) => {
  console.error(`❌ ${where}: ${msg}`);
  errors++;
};

if (!existsSync(MEDIA)) {
  console.log("ℹ️ public/data/media/images.json chưa có — bỏ qua.");
  process.exit(0);
}

const slugs = new Set(
  readdirSync(PROV)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(".json", "")),
);

const { items } = JSON.parse(readFileSync(MEDIA, "utf8"));
const seen = new Set();
for (const it of items) {
  const w = `media/${it.id ?? "(thiếu id)"}`;
  if (!it.id) fail(w, "thiếu id");
  if (it.id && seen.has(it.id)) fail(w, "id trùng");
  seen.add(it.id);
  if (!MUC.has(it.muc)) fail(w, `muc "${it.muc}" không hợp lệ`);
  if (!slugs.has(it.slug)) fail(w, `slug tỉnh "${it.slug}" không tồn tại`);
  if (!it.ten) fail(w, "thiếu ten");
  if (typeof it.url !== "string" || !/^https:\/\//.test(it.url))
    fail(w, "url phải là https://…");
  if (!LICENSES.has(it.giay_phep))
    fail(w, `giay_phep "${it.giay_phep}" không thuộc {${[...LICENSES].join("|")}}`);
  if (ATTRIBUTION_REQUIRED.has(it.giay_phep) && !it.tac_gia)
    fail(w, `giấy phép ${it.giay_phep} bắt buộc ghi tác giả (tac_gia)`);
  if (it.giay_phep !== "ai-generated" && (!it.nguon || !it.nguon.length))
    fail(w, "thiếu nguon[] (trừ ảnh ai-generated)");
}

// --- Bản đồ cổ chứng minh chủ quyền (public/data/media/ban-do-co.json)
// Đây là nội dung chủ quyền, sẽ bị soi kỹ nhất trong dự án — cổng chặt hơn:
// mỗi mục phải có nguồn NGOÀI wiki, và ảnh (nếu có) phải nằm trên
// upload.wikimedia.org vì CSP của trang chặn mọi host ảnh khác. Mục không có
// ảnh vẫn hợp lệ nhưng phải nói rõ bản gốc đang ở đâu, để không ai tưởng là
// quên mà đi tìm lại từ đầu.
const BAN_DO = join(ROOT, "public", "data", "media", "ban-do-co.json");
if (existsSync(BAN_DO)) {
  const NHOM = new Set(["viet-nam", "phuong-tay", "trung-quoc"]);
  const isWiki = (s) => /wikipedia\.org|wikimedia\.org/i.test(String(s));
  const VAN_NOI_BO =
    /WebFetch|WebSearch|\bcurl\b|User-Agent|\bCSP\b|\bIIIF\b|\bmanifest\b|HTTP \d{3}|nguồn đã tra|^Chưa xác định|[Cc]hưa tìm được bản scan|chưa gắn|đừng mở lại|\((?:soát|gắn|tra|kiểm) 20\d\d-\d\d-\d\d\)|🔎/;
  const bd = JSON.parse(readFileSync(BAN_DO, "utf8")).items ?? [];
  const idSeen = new Set();
  for (const b of bd) {
    const w = `ban-do-co/${b.id ?? "?"}`;
    if (!b.id) fail(w, "thiếu id");
    else if (idSeen.has(b.id)) fail(w, "id trùng");
    else idSeen.add(b.id);
    if (!b.ten || !b.tac_gia) fail(w, "thiếu ten/tac_gia");
    if (!b.mo_ta) fail(w, "thiếu mo_ta");
    if (!NHOM.has(b.nhom)) fail(w, `nhom "${b.nhom}" không thuộc {${[...NHOM].join("|")}}`);
    // Hai host được phép, khớp đúng `img-src` trong index.html. Thêm host ở
    // đây mà quên CSP thì ảnh chết câm: không lỗi build, không lỗi cổng, chỉ
    // là một ô trống trên trang.
    const laCommons = /^https:\/\/upload\.wikimedia\.org\//.test(b.anh ?? "");
    const laGallica = /^https:\/\/gallica\.bnf\.fr\/iiif\/ark:\/12148\//.test(b.anh ?? "");
    if (b.anh && !laCommons && !laGallica)
      fail(w, "ảnh phải nằm trên upload.wikimedia.org hoặc gallica.bnf.fr/iiif (CSP chặn host khác)");
    // Điều khoản Gallica (đọc nguyên văn 2026-09-19 tại
    // gallica.bnf.fr/edit/und/conditions-dutilisation-des-contenus-de-gallica):
    // «La réutilisation non commerciale de ces contenus est libre et gratuite
    //  dans le respect de la législation en vigueur et notamment du maintien de
    //  la mention de source des contenus telle que précisée ci-après :
    //  "Source gallica.bnf.fr / Bibliothèque nationale de France"».
    // Ghi công là ĐIỀU KIỆN của giấy phép, không phải phép lịch sự — nên nó là
    // cổng, không phải quy ước. Bỏ quên một dòng ghi công là dùng sai giấy phép.
    if (laGallica && !/Source gallica\.bnf\.fr \/ Biblioth[eè]que nationale de France/.test(b.anh_nguon ?? ""))
      fail(w, "ảnh Gallica phải có anh_nguon chứa đúng chuỗi ghi công BnF bắt buộc");
    if (laGallica && !/[?&]|\/full\/\d+,\/0\/native\.jpg$/.test(b.anh ?? ""))
      fail(w, "ảnh Gallica phải trỏ bản IIIF có khai bề rộng (…/full/<rộng>,/0/native.jpg) — bản full nặng hàng chục MB");
    if (!b.anh && !b.anh_ghi_chu)
      fail(w, "không có ảnh thì phải ghi anh_ghi_chu nói rõ bản gốc ở đâu");
    // Trường người đọc thấy không được mang văn của quy trình biên tập. Ca gốc
    // 2026-12-24: 8 mục in ra «Lưu giữ tại: Chưa xác định cụ thể qua nguồn đã
    // tra», và thư viện in nguyên `anh_ghi_chu` có cả tên công cụ tra cứu.
    // Trạng thái tra cứu ghi ở `anh_ghi_chu` / `ghi_chu_bien_tap` (không render).
    for (const [truong, v] of [
      ["mo_ta", b.mo_ta],
      ["y_nghia_chu_quyen", b.y_nghia_chu_quyen],
      ["noi_luu_giu", b.noi_luu_giu],
      ["pham_vi", b.pham_vi],
      ...(b.diem_neo ?? []).map((n, i) => [`diem_neo[${i}].ghi_chu`, n.ghi_chu]),
    ]) {
      const lot = VAN_NOI_BO.exec(v ?? "");
      if (lot) fail(w, `${truong} hiện ra cho người đọc nhưng chứa văn nội bộ «${lot[0]}»`);
    }
    if (!Array.isArray(b.nguon) || !b.nguon.length) fail(w, "thiếu nguon[]");
    else if (!b.nguon.some((s) => !isWiki(s)))
      fail(w, "cần ít nhất 1 nguồn NGOÀI Wikipedia");
    // georef: 4 góc [lon,lat] để phủ ảnh lên bản đồ tương tác. Chỉ tấm CÓ ảnh
    // mới georef được, và phải khai căn cứ đo + ghi chú «xấp xỉ» — một tấm phủ
    // sai lệch âm thầm còn hại hơn không phủ.
    if (b.georef) {
      const g = b.georef;
      if (!b.anh) fail(w, "georef mà không có anh — không có gì để phủ");
      if (!Array.isArray(g.goc) || g.goc.length !== 4)
        fail(w, "georef.goc phải là 4 góc [lon,lat] (TB, ĐB, ĐN, TN)");
      else
        for (const [i, c] of g.goc.entries()) {
          if (!Array.isArray(c) || typeof c[0] !== "number" || typeof c[1] !== "number")
            fail(w, `georef.goc[${i}] phải là [lon,lat] số`);
          else if (c[0] < 95 || c[0] > 125 || c[1] < 0 || c[1] > 30)
            fail(w, `georef.goc[${i}] (${c[0]}, ${c[1]}) ngoài khung Đông Nam Á mở rộng`);
        }
      if (g.do_chinh_xac !== "xap-xi")
        fail(w, "georef.do_chinh_xac hiện chỉ chấp nhận 'xap-xi' — chưa tấm nào đạt mức trắc địa");
      if (!g.can_cu) fail(w, "georef thiếu can_cu (đo lưới thế nào)");
      if (!g.ghi_chu) fail(w, "georef thiếu ghi_chu cảnh báo độ chính xác");
    }
  }
  console.log(`✅ ban-do-co.json: ${bd.length} bản đồ (${bd.filter((b) => b.anh).length} có ảnh)`);

  // --- Điểm neo: khớp địa danh trên bản đồ cổ với vị trí thật ngày nay ------
  // Đây là chỗ dễ bịa nhất trong cả dự án — một toạ độ sai biến tư liệu chủ
  // quyền thành thứ phản chứng. Nên cổng đòi ĐỦ trường, toạ độ nằm trong khung
  // Biển Đông – Đông Dương, và độ tin cậy phải khai rõ.
  const TIN_CAY = new Set(["cao", "trung", "thap"]);
  let soNeo = 0;
  for (const b of bd) {
    for (const [i, n] of (b.diem_neo ?? []).entries()) {
      const w = `ban-do-co/${b.id}/diem_neo[${i}]`;
      soNeo++;
      if (!n.ten_xua) fail(w, "thiếu ten_xua (địa danh GHI TRÊN bản đồ cổ)");
      if (!n.ten_nay) fail(w, "thiếu ten_nay (nơi đó là gì ngày nay)");
      if (!n.ghi_chu) fail(w, "thiếu ghi_chu — phải nói rõ căn cứ khớp vị trí");
      if (typeof n.lat !== "number" || typeof n.lon !== "number")
        fail(w, "lat/lon phải là số");
      else if (n.lat < 5 || n.lat > 26 || n.lon < 100 || n.lon > 120)
        fail(w, `toạ độ (${n.lat}, ${n.lon}) nằm ngoài khung Biển Đông – Đông Dương`);
      if (!TIN_CAY.has(n.do_tin_cay))
        fail(w, `do_tin_cay "${n.do_tin_cay}" không thuộc {cao|trung|thap}`);
    }
  }

  // --- Lớp phủ sinh ra có còn khớp bản gốc không ----------------------------
  // Cùng lối canh của validate_catalog_freshness.mjs: tệp sinh tự động thì
  // phải sinh lại chứ không sửa tay, và cổng có nhiệm vụ bắt lúc quên.
  const LOP = join(ROOT, "public", "data", "overlays", "ban-do-co.json");
  if (!existsSync(LOP)) {
    fail("ban-do-co", "thiếu overlays/ban-do-co.json — chạy node scripts/build_ban_do_co_overlay.mjs");
  } else {
    const { dungTep } = await import("./build_ban_do_co_overlay.mjs");
    const dangCo = readFileSync(LOP, "utf8");
    const phaiLa = JSON.stringify(dungTep(JSON.parse(readFileSync(BAN_DO, "utf8"))), null, 2) + "\n";
    if (dangCo !== phaiLa)
      fail(
        "ban-do-co",
        "overlays/ban-do-co.json LỆCH bản gốc media/ban-do-co.json — chạy lại node scripts/build_ban_do_co_overlay.mjs",
      );
    else console.log(`✅ overlays/ban-do-co.json khớp bản gốc: ${soNeo} điểm neo`);
  }
}

if (errors) {
  console.error(`\n❌ ${errors} lỗi manifest ảnh.`);
  process.exit(1);
}
console.log(`\n✅ Manifest ảnh hợp lệ: ${items.length} asset (đủ license + nguồn).`);
