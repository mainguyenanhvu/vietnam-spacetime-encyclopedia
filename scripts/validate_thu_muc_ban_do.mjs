// Cổng cho public/data/media/thu-muc-ban-do-bnf.json (sinh bằng
// build_thu_muc_ban_do_bnf.mjs). Chạy: node scripts/validate_thu_muc_ban_do.mjs
//
// File đó chép siêu dữ liệu của một thư viện nước ngoài, nên cổng này giữ ba
// điều mà script sinh không tự bảo đảm được khi BnF đổi dữ liệu:
//  1. Không tên gọi biển, quần đảo nào trái bất biến chủ quyền lọt vào bản công
//     bố — kể cả qua đề mục chủ đề của BnF (không được có khoá `de_muc`).
//  2. Mọi mục có nguồn là đúng bản ghi BnF của nó; đường dẫn chỉ tới bnf.fr.
//  3. Phạm vi đã công bố (đến hết 1954) không bị nới lặng lẽ.
// Hải đồ (loai «hai-do») được giữ tên biển nguyên văn trong nhan đề, không nơi nào khác.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const iTep = process.argv.indexOf("--tep");
const TEP = iTep > 0 ? process.argv[iTep + 1] : join(ROOT, "public", "data", "media", "thu-muc-ban-do-bnf.json");

const CAM =
  /paracel|pracel|spratl|mers? de (la )?chine|chine \(mers|china seas?|chinese sea|south china|nansha|xisha|chine méridionale|mers d'asie|golfe du ton|gulf of ton/i;
// Bản sao bốn mẫu của canDocMatGiay() ở build_thu_muc_ban_do_bnf.mjs.
const TEN_DAO = /paracel|pracel|spratl|hoang[ -]?sa|truong[ -]?sa|nansha|xisha|ha[iy][ -]?nan|\baina[mn]?\b/;
const TEN_BIEN = /mers? de (la )?chine|chine \(mers?( de)?\)|china seas?|chinese sea|golfe de siam/g;
const NUOC_NGOAI = /\b(chine|china|siam|cambodge|cambodia|malaisie|malaya|borneo|lucon|luzon|formose|formosa|philippines|japon|japan)\b/;
const VEN_BIEN = /carte marine|hydrograph|\bcotes?\b|\bbaies?\b|\brades?\b|\biles?\b|(?<!briere de l['’])\bisles?\b|\bp[ou]{1,2}lo\b|archipel|\bgolfe\b|mouillage|\bcaps?\b|embouchure|\bmers?\b|\bports?\b|\bdetroit|littoral|\bsondes?\b|coast|\bisland|\bbay\b|harbou?r|\bgulf\b/;
const KHONG_BIEN = /yen-bay|fleuve rouge devant hano|pont-doumer|ville et port de saigon/;
const DIA_DANH_VIET = /cochin|t[ou]n[kq]u?in|tongking|annam|viet|indo[ -]?chin|tsiompa|condor|condon|sapat|t[ou]ra[nm]|saigon/;
const URL_BAN_GHI= /^https:\/\/catalogue\.bnf\.fr\/ark:\/12148\/cb[0-9a-z]+$/;
const URL_GALLICA = /^https:\/\/gallica\.bnf\.fr\/ark:\/12148\/[a-z0-9]+$/;
const KHOA = new Set([
  "id", "loai", "ten", "ten_phu", "trach_nhiem", "tac_gia", "nam", "nam_ghi", "ti_le", "xuat_ban",
  "vat_ly", "ky_hieu", "dia_danh", "ban_so_hoa", "ngay_ban_ghi", "nguon",
]);

const loi = [];
const j = JSON.parse(readFileSync(TEP, "utf8"));
const items = Array.isArray(j.items) ? j.items : [];
if (!items.length) loi.push("file không có mục nào");
if (!/Licence Ouverte/.test(j.giay_phep ?? "")) loi.push("thiếu dòng giấy phép Licence Ouverte (điều kiện tái sử dụng của BnF)");
if (!/^\d{4}-\d{2}-\d{2}$/.test(j.ngay_thu ?? "")) loi.push("thiếu ngay_thu dạng ISO (BnF buộc ghi ngày lấy dữ liệu)");

const daThay = new Set();
for (const b of items) {
  const w = `thu-muc-ban-do/${b.id ?? "?"}`;
  if (!b.id || daThay.has(b.id)) loi.push(`${w}: thiếu id hoặc trùng id`);
  daThay.add(b.id);
  for (const k of Object.keys(b)) if (!KHOA.has(k)) loi.push(`${w}: khoá lạ «${k}» — đề mục chủ đề của BnF không được ghi ra file công khai`);
  if (typeof b.ten !== "string" || !b.ten.trim()) loi.push(`${w}: thiếu nhan đề`);
  if (!Number.isInteger(b.nam) || b.nam > 1954) loi.push(`${w}: năm «${b.nam}» ngoài phạm vi đã công bố (đến hết 1954)`);
  if (b.loai !== "ban-do" && b.loai !== "hai-do") loi.push(`${w}: loai «${b.loai}» phải là ban-do hoặc hai-do`);
  if (b.loai === "hai-do" && b.ban_so_hoa) loi.push(`${w}: hải đồ chưa đọc mặt giấy không được dẫn tới bản số hoá`);
  if (!Array.isArray(b.nguon) || b.nguon.length !== 1 || !URL_BAN_GHI.test(b.nguon[0]))
    loi.push(`${w}: nguon phải là đúng một đường dẫn bản ghi catalogue.bnf.fr`);
  else if (b.id !== `bnf-${b.nguon[0].split("/").pop()}`) loi.push(`${w}: id không khớp ARK trong nguon`);
  for (const u of b.ban_so_hoa ?? []) if (!URL_GALLICA.test(u)) loi.push(`${w}: ban_so_hoa «${u}» không phải đường dẫn gallica.bnf.fr`);
  const lot = CAM.exec(JSON.stringify(b.loai === "hai-do" ? { ...b, ten: "", ten_phu: "" } : b));
  if (lot) loi.push(`${w}: chứa «${lot[0]}» — bản ghi hải đồ / biển đảo phải nằm ở danh sách hoãn, không ở bản công bố`);
  const nhanDe = `${b.ten} | ${b.ten_phu ?? ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (TEN_DAO.test(nhanDe) || (NUOC_NGOAI.test(nhanDe.replace(TEN_BIEN, " ")) && !DIA_DANH_VIET.test(nhanDe)))
    loi.push(`${w}: nhan đề «${b.ten.slice(0, 80)}» nêu quần đảo, Hải Nam hoặc chỉ bờ biển nước khác — phải đọc mặt giấy trước khi công bố`);
  if (b.loai === "ban-do" && VEN_BIEN.test(nhanDe) && !KHONG_BIEN.test(nhanDe))
    loi.push(`${w}: nhan đề «${b.ten.slice(0, 80)}» nêu bờ biển, vịnh, đảo hoặc cảng biển — phải xếp loai «hai-do», không dẫn bản số hoá`);
}

if (items.some((b) => b.loai === "hai-do") && !/Hoàng Sa.*Trường Sa.*chủ quyền Việt Nam/.test(j.ghi_chu_hai_do ?? ""))
  loi.push("có hải đồ nhưng thiếu ghi_chu_hai_do khẳng định chủ quyền Hoàng Sa, Trường Sa");

const tk = j.thong_ke ?? {};
if (tk.cong_bo !== items.length) loi.push(`thong_ke.cong_bo = ${tk.cong_bo} nhưng file có ${items.length} mục`);
const soHoa = items.filter((b) => b.ban_so_hoa?.length).length;
if (tk.co_ban_so_hoa !== soHoa) loi.push(`thong_ke.co_ban_so_hoa = ${tk.co_ban_so_hoa} nhưng đếm được ${soHoa}`);

if (loi.length) {
  for (const l of loi.slice(0, 40)) console.error(`❌ ${l}`);
  if (loi.length > 40) console.error(`… và ${loi.length - 40} lỗi nữa`);
  process.exit(1);
}
console.log(`✅ thu-muc-ban-do-bnf.json: ${items.length} bản ghi (${soHoa} có bản số hoá), đủ nguồn BnF, tên biển chỉ nằm trong nhan đề hải đồ.`);
