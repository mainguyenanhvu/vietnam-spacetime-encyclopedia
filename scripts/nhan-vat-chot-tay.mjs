// Bảng chốt tay cho danh bạ nhân vật (build_nhan_vat.mjs đọc).
//
// Suy vai trò, giới tính, thời kỳ bằng mẫu chữ từng cho kết quả sai về nhân vật
// lớn: «Thủ tướng» khớp «tướng», «Thái sư» khớp «sư», «Bà chúa thơ Nôm» khớp
// «chúa» (soát 2026-12-25). Mục của figures/danh-nhan.json không có trường
// `loai`, nên vai của từng mục khai ở đây; thiếu thì build dừng.

const nhom = (vai, ds) => ds.trim().split(/\s+/).map((id) => [id, vai]);
/** figures/danh-nhan.json#id → vai */
export const VAI_DANH_NHAN = Object.fromEntries([
  ...nhom("vua", "khanh-hoa-po-klong-garai khanh-hoa-po-rome hue-minh-mang"),
  ...nhom("tuong", "dong-nai-tran-thuong-xuyen dong-nai-nguyen-duc-ung hue-nguyen-tri-phuong hung-yen-nguyen-binh quang-ngai-tran-van-tra quang-ngai-nguyen-chanh cao-bang-le-quang-ba"),
  ...nhom("nu-tuong", "lai-chau-nang-han"),
  ...nhom("thu-linh", `tuyen-quang-vu-van-uyen tuyen-quang-vu-van-mat dien-bien-hoang-cong-chat phu-tho-nguyen-danh-phuong dong-thap-truong-dinh
    bac-ninh-hoang-hoa-tham ha-tinh-phan-dinh-phung hung-yen-nguyen-thien-thuat thai-nguyen-doi-can thai-nguyen-luong-ngoc-quyen tuyen-quang-vuong-chinh-duc
    dak-lak-y-jut-eban tay-ninh-phan-xich-long dong-thap-vo-duy-duong-thien-ho-duong tay-ninh-do-tuong-phong tay-ninh-do-tuong-tu ca-mau-do-thua-tu lang-son-hoang-van-han`),
  ...nhom("quan", "hung-yen-tran-thu-do ninh-binh-truong-han-sieu ha-tinh-nguyen-bieu ca-mau-mac-thien-tu dak-lak-luong-van-chanh an-giang-thoai-ngoc-hau da-nang-hoang-dieu"),
  ...nhom("hoc-gia", "quang-tri-duong-van-an quang-tri-nguyen-ham-ninh"),
  ...nhom("van-nghe", `bac-ninh-han-thuyen hue-ung-binh-thuc-gia-thi da-nang-phan-khoi ha-noi-tan-da ninh-binh-tran-te-xuong an-giang-dong-ho ca-mau-bac-ba-phi can-tho-bui-huu-nghia
    can-tho-phan-van-tri ha-tinh-huy-can dong-nai-ly-van-sam can-tho-tran-kiet-tuong an-giang-son-nam can-tho-luu-huu-phuoc hue-to-huu son-la-cam-bieu dak-lak-y-moan lao-cai-lo-ngan-sun`),
  ...nhom("khoa-hoc", "khanh-hoa-alexandre-yersin"),
  ...nhom("chi-si", `nghe-an-ho-chi-minh quang-ngai-pham-van-dong an-giang-ton-duc-thang bac-ninh-nguyen-van-cu bac-ninh-ngo-gia-tu dak-lak-tran-phu dong-thap-nguyen-sinh-sac
    nghe-an-le-hong-phong quang-ninh-vu-van-hieu quang-tri-le-duan son-la-to-hieu tay-ninh-vo-van-tan tuyen-quang-vuong-chi-thanh quang-ngai-nguyen-nghiem
    quang-ngai-truong-quang-trong lam-dong-ho-ta-bang thanh-pho-ho-chi-minh-ho-huan-nghiep thanh-pho-ho-chi-minh-phan-van-hum ninh-binh-truong-chinh hung-yen-nguyen-duc-canh
    vinh-long-vo-van-kiet phu-tho-kim-ngoc thai-nguyen-hoang-truong-minh can-tho-mai-van-bo`),
  ...nhom("anh-hung-llvt", "quang-tri-nguyen-thi-suot-me-suot gia-lai-anh-hung-nup quang-ninh-hoang-minh-dao cao-bang-duong-mac-thach can-tho-le-binh dong-nai-dieu-ong"),
  ...nhom("khac", "lang-son-than-cong-tai dong-thap-doan-minh-huyen tay-ninh-pham-cong-tac"),
]);

const QS = "danh-nhan-quan-su-co-trung-dai";
/** «lớp#id» → vai, khi vai suy từ `loai` của lớp không đúng với người đó. */
export const VAI_LOP = {
  [`${QS}#le-loi`]: "vua", [`${QS}#ngo-quyen`]: "vua", [`${QS}#an-tu-cong-chua`]: "vua", [`${QS}#dang-van-siem`]: "khac",
  [`${QS}#chau-thi-te`]: "khac", "danh-nhan-cac-trieu#cong-chua-ngoc-van": "vua",
  [`${QS}#quang-trung`]: "vua", [`${QS}#nguyen-nhac-thai-duc`]: "vua", [`${QS}#nguyen-lu-dong-dinh-vuong`]: "vua",
  "danh-nhan-van-hoa-can-hien-dai#huynh-tan-phat": "chi-si",
};

/**
 * Một người ở nhiều tệp. Phần tử đầu là hồ sơ chính. Chỉ ghi khi hai mục cùng
 * nói về một người; người trùng họ tên thì không ghi.
 */
export const CUNG_NGUOI = [
  ["to-nghe-danh-than#thanh-hoang-cao-lo", "danh-nhan#bac-ninh-cao-lo"],
  [`${QS}#khuc-thua-du`, "danh-nhan#hai-phong-khuc-thua-du"],
  ["danh-nhan-cac-trieu#tran-nhan-tong", "danh-nhan#quang-ninh-tran-nhan-tong"],
  [`${QS}#le-lai`, "danh-nhan#thanh-hoa-le-lai"],
  ["khoa-bang-danh-nhan#nguyen-hien", "danh-nhan#ninh-binh-nguyen-hien"],
  ["danh-nhan-cac-trieu#tue-tinh", "danh-nhan#hai-phong-tue-tinh"],
  ["thien-su-cao-tang#phap-loa", "danh-nhan#hai-phong-thien-su-phap-loa"],
  [`${QS}#tran-hung-dao`, "danh-nhan#ninh-binh-tran-hung-dao"],
  [`${QS}#le-loi`, "danh-nhan#thanh-hoa-le-loi", "danh-nhan#lai-chau-le-thai-to-le-loi"],
  ["khoa-bang-danh-nhan#le-ich-moc", "danh-nhan#hai-phong-le-ich-moc"],
  ["danh-nhan-cac-trieu#nguyen-thi-lo", "danh-nhan#hung-yen-nguyen-thi-lo"],
  ["khoa-bang-danh-nhan#luong-the-vinh", "danh-nhan#ninh-binh-luong-the-vinh"],
  ["khoa-bang-danh-nhan#vu-huu", "danh-nhan#hai-phong-vu-huu"],
  ["danh-nhan-cac-trieu#ho-xuan-huong", "danh-nhan#nghe-an-ho-xuan-huong"],
  ["khoa-bang-danh-nhan#giap-hai", "danh-nhan#bac-ninh-giap-hai"],
  ["khoa-bang-danh-nhan#nguyen-thi-due", "danh-nhan#hai-phong-nguyen-thi-due"],
  ["danh-nhan-cac-trieu#nguyen-gia-thieu", "danh-nhan#bac-ninh-nguyen-gia-thieu"],
  ["danh-nhan-cac-trieu#doan-thi-diem", "danh-nhan#hung-yen-doan-thi-diem"],
  ["khoa-bang-danh-nhan#ngo-thi-nham", "danh-nhan#ha-noi-ngo-thi-nham"],
  ["danh-nhan#ha-tinh-phan-dinh-phung", "khoa-bang-danh-nhan#phan-dinh-phung-khoa-bang"],
  ["khoa-bang-danh-nhan#tran-quy-cap", "danh-nhan#da-nang-tran-quy-cap"],
  ["khoa-bang-danh-nhan#dao-tan", "danh-nhan#gia-lai-dao-tan"],
  ["anh-hung-can-hien-dai#nguyen-son", "danh-nhan#ha-noi-nguyen-son"],
  ["anh-hung-can-hien-dai#kim-dong", "danh-nhan#cao-bang-kim-dong"],
  ["danh-nhan-van-hoa-can-hien-dai#han-mac-tu", "danh-nhan#quang-tri-han-mac-tu"],
  ["nghe-nhan-di-san#nhac-khi-le-tai-khi", "danh-nhan#ca-mau-le-tai-khi"],
  ["danh-nhan-van-hoa-can-hien-dai#ngo-tat-to", "danh-nhan#ha-noi-ngo-tat-to"],
  ["chi-si-cach-mang#chisi-nguyen-trong-loi", "danh-nhan#lam-dong-nguyen-trong-loi"],
  ["chi-si-cach-mang#chisi-nguyen-quy-anh", "danh-nhan#lam-dong-nguyen-quy-anh"],
  ["anh-hung-can-hien-dai#lo-van-gia", "danh-nhan#son-la-lo-van-gia"],
  ["anh-hung-can-hien-dai#ly-tu-trong", "danh-nhan#ha-tinh-ly-tu-trong"],
  ["danh-nhan-van-hoa-can-hien-dai#truong-vinh-ky", "danh-nhan#thanh-pho-ho-chi-minh-truong-vinh-ky"],
  ["anh-hung-can-hien-dai#tran-dai-nghia", "danh-nhan#vinh-long-tran-dai-nghia"],
  ["anh-hung-can-hien-dai#dong-sy-nguyen", "danh-nhan#quang-tri-dong-si-nguyen"],
  ["danh-nhan-van-hoa-can-hien-dai#van-cao", "danh-nhan#hai-phong-van-cao"],
  ["danh-nhan-van-hoa-can-hien-dai#xuan-dieu", "danh-nhan#ha-tinh-xuan-dieu"],
  ["anh-hung-can-hien-dai#nguyen-van-troi", "danh-nhan#da-nang-nguyen-van-troi"],
  ["danh-nhan-van-hoa-can-hien-dai#ton-that-tung", "danh-nhan#hue-ton-that-tung"],
  ["anh-hung-can-hien-dai#dam-quang-trung", "danh-nhan#cao-bang-dam-quang-trung"],
  ["danh-nhan-van-hoa-can-hien-dai#nam-cao", "danh-nhan#ninh-binh-nam-cao"],
  ["anh-hung-can-hien-dai#to-vinh-dien", "danh-nhan#dien-bien-to-vinh-dien"],
  ["anh-hung-can-hien-dai#phan-dinh-giot", "danh-nhan#dien-bien-phan-dinh-giot"],
  ["anh-hung-can-hien-dai#vo-thi-sau", "danh-nhan#thanh-pho-ho-chi-minh-vo-thi-sau"],
  ["anh-hung-can-hien-dai#hoang-sao", "danh-nhan#lao-cai-hoang-sao"],
  ["anh-hung-can-hien-dai#cu-chinh-lan", "danh-nhan#nghe-an-cu-chinh-lan"],
  ["anh-hung-can-hien-dai#nguyen-viet-xuan", "danh-nhan#phu-tho-nguyen-viet-xuan"],
  ["anh-hung-can-hien-dai#la-van-cau", "danh-nhan#cao-bang-la-van-cau"],
  ["anh-hung-can-hien-dai#luong-dinh-cua", "danh-nhan#can-tho-luong-dinh-cua"],
  ["anh-hung-can-hien-dai#tran-van-on", "danh-nhan#thanh-pho-ho-chi-minh-tran-van-on"],
  ["thien-su-cao-tang#khuong-viet", "thien-su-cao-tang#khuong-viet-ngo-chan-luu"],
  ["anh-hung-can-hien-dai#be-van-dan", "anh-hung-can-hien-dai#ah-be-van-dan"],
  ["danh-nhan-dan-toc-thieu-so#pi-nang-tac", "danh-nhan-dan-toc-thieu-so#dtts-pinang-tac"],
  ["danh-nhan-dan-toc-thieu-so#a-xau-gie-trieng", "anh-hung-can-hien-dai#a-xau"],
  ["anh-hung-can-hien-dai#son-ton-anh-hung-khmer", "danh-nhan-dan-toc-thieu-so#son-ton"],
  ["anh-hung-can-hien-dai#vu-huu-le-ky-su-sang-che", "tri-thuc-khoa-hoc-tk20#vu-huu-le"],
  ["tri-thuc-khoa-hoc-tk20#pham-dinh-duan", "anh-hung-can-hien-dai#pham-dinh-duan-tho-mo-than"],
  ["tri-thuc-khoa-hoc-tk20#tran-manh-bao", "anh-hung-can-hien-dai#tran-manh-bao-giong-lua"],
  ["danh-nhan-dan-toc-thieu-so#danh-sol-khmer", "nghe-nhan-di-san#nghe-nhan-danh-som"],
  ["danh-nhan-dan-toc-thieu-so#kra-jan-ha-lieng-co-ho", "nghe-nhan-di-san#nghe-nhan-kra-jan-ha-lieng"],
  ["danh-nhan-dan-toc-thieu-so#phan-thi-pho-giay", "nghe-nhan-di-san#phan-thi-pho"],
  ["danh-nhan-dan-toc-thieu-so#ma-lim-chu-ru", "nghe-nhan-di-san#ma-lim"],
  ["danh-nhan-dan-toc-thieu-so#ya-ba-chu-ru", "nghe-nhan-di-san#ya-ba"],
  ["danh-nhan-dan-toc-thieu-so#k-brel-co-ho", "nghe-nhan-di-san#nghe-nhan-k-brel"],
  ["danh-nhan-dan-toc-thieu-so#dieu-k-boi-co-ho", "nghe-nhan-di-san#nghe-nhan-dieu-k-boi"],
  ["danh-nhan-dan-toc-thieu-so#hu-thi-xuan-si-la", "nghe-nhan-di-san#hu-thi-xuan"],
  ["huyen-su-khai-quoc#quan-lon-de-tam-lanh-giang", "thanh-hoang-danh-than#quan-lon-de-tam-den-lanh-giang"],
  ["anh-hung-can-hien-dai#nguyen-cong-tuong", "nhan-vat-bo-sung#nguyen-cong-tuong"],
  ["anh-hung-can-hien-dai#le-xuan-senh", "nhan-vat-bo-sung#le-xuan-senh"],
  ["anh-hung-can-hien-dai#cao-tat-dac-pha-bom-con-co", "nhan-vat-bo-sung#cao-tat-dac"],
  ["to-nghe-danh-than#to-nghe-kim-hoan-dinh-cong", "to-nghe-danh-than#to-nghe-kim-hoan-le-chau"],
];

/** Năm hiện trên thẻ, khi hồ sơ chính chỉ ghi năm đỗ hoặc các mục ghi khác nhau. */
export const NAM = {
  "khoa-bang-danh-nhan#nguyen-hien": "1234–1256", "khoa-bang-danh-nhan#le-ich-moc": "1458–1538", "khoa-bang-danh-nhan#luong-the-vinh": "1441–1496",
  "khoa-bang-danh-nhan#vu-huu": "1437–1511", "khoa-bang-danh-nhan#giap-hai": "1517–1586", "khoa-bang-danh-nhan#nguyen-thi-due": "1574–1654",
  "khoa-bang-danh-nhan#ngo-thi-nham": "1746–1803", "khoa-bang-danh-nhan#tran-quy-cap": "1870–1908", "khoa-bang-danh-nhan#dao-tan": "1845–1907",
  "chi-si-cach-mang#chisi-nguyen-trong-loi": "1881–1911", "chi-si-cach-mang#chisi-nguyen-quy-anh": "1883–1938",
  "anh-hung-can-hien-dai#lo-van-gia": "1918–1943; có tài liệu ghi sinh năm 1919",
  "nghe-nhan-di-san#nhac-khi-le-tai-khi": "1870–1948; có tài liệu ghi mất năm 1924",
  [`${QS}#le-lai`]: "1355–1418; có tài liệu ghi mất năm 1419", [`${QS}#le-loi`]: "1385–1433", [`${QS}#tran-hung-dao`]: "?–1300",
};

/** «lớp#id» → thời kỳ, khi trường niên đại của mục không đủ để suy. */
export const KY = {
  "huyen-su-khai-quoc#an-duong-vuong": "au-lac-nam-viet", "huyen-su-khai-quoc#my-chau": "au-lac-nam-viet",
  "huyen-su-khai-quoc#mau-lieu-hanh": "mac-le-trung-hung", "khoa-bang-danh-nhan#ngo-thi-nham": "tay-son",
  "khoa-bang-danh-nhan#le-ich-moc": "lam-son-le-so", "khoa-bang-danh-nhan#tran-quy-cap": "chong-phap",
  "to-nghe-danh-than#thanh-hoang-cao-lo": "au-lac-nam-viet",
};

/** Tên không có chữ «Thị», «Bà»… nhưng mục nói về phụ nữ. */
export const LA_NU = new Set(`duong-phuong-lan ly-chieu-hoang duc-tien-chua-dong-lao to-nghe-dan-co-te-nguyen-thao-lam henriette-bui-quang-chieu sung-seo-pla thanh-nga
  dang-thuy-tram ho-kan-lich y-buong y-trieng kpa-o nghe-nhan-h-san-eban ma-lim ma-lim-chu-ru touneh-ma-bio nguyen-thuy-hien nguyen-hoang-ngan van-ngoc-tu-judo le-tu-chinh-dien-kinh
  hai-ba-trung ho-xuan-huong nu-nguyen-viet-hong dam-lien`.trim().split(/\s+/));
/** Tên có chữ trùng dấu hiệu trên nhưng mục nói về nam giới. */
export const LA_NAM = new Set("ngu-lang-dai-vuong ba-anh-em-ho-ly-ba-trieu le-chan-tong dinh-van-mau le-van-duyet hue-ung-binh-thuc-gia-thi to-nghe-dong-xuong-ghe-pham-van-thuong".split(" "));
