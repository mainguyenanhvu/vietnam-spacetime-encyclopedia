// Thư mục bản đồ Việt Nam ở Thư viện Quốc gia Pháp (BnF) — thu và lọc.
//
// Chạy:  node scripts/build_thu_muc_ban_do_bnf.mjs [--tho <thư mục XML đã thu>]
//
// Nguồn: Catalogue général de la BnF, dịch vụ SRU chính thức, không cần khoá
//   https://catalogue.bnf.fr/api/SRU   (tài liệu: api.bnf.fr/fr/api-sru-catalogue-general)
// Giấy phép siêu dữ liệu: Licence Ouverte / Open Licence (Etalab), điều kiện là
//   giữ dấu nguồn (ARK của bản ghi) và ngày lấy — nên mỗi mục mang `nguon` + file
//   mang `ngay_thu`. (bnf.fr/fr/conditions-de-reutilisations-des-donnees-de-la-bnf)
//
// Chỉ chép SIÊU DỮ LIỆU thư mục, nguyên văn. Ảnh quét ở Gallica không sao về:
// mục có bản số hoá chỉ mang đường dẫn tới trang của thư viện.
//
// 🔴 Đề mục chủ đề của BnF (vùng 607) KHÔNG được ghi ra file công khai: bộ đề
// mục đó xếp Biển Đông và hai quần đảo dưới tên gọi trái với bất biến chủ quyền
// của dự án. Đề mục chỉ dùng ở đây để lọc và gắn thẻ địa danh tiếng Việt.
//
// Bản ghi bị hoãn (biên giới, sau 1954, không năm…) ghi kèm lý do vào
// docs/research/bnf-ban-do-viet-nam-cho-soat.json — hoãn để soát tay, không xoá.
// Hải đồ đến hết 1954 chỉ công bố thông tin thư mục (loai «hai-do»), không dẫn
// tới bản quét vì chưa ai đọc mặt giấy.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RA = join(ROOT, "public", "data", "media", "thu-muc-ban-do-bnf.json");
const HOAN = join(ROOT, "docs", "research", "bnf-ban-do-viet-nam-cho-soat.json");
const TRUY_VAN = 'bib.subject all "Viêt Nam" and bib.doctype all "e"';
const NAM_CUOI = 1954;

const iTho = process.argv.indexOf("--tho");
const THO_NGOAI = iTho > 0 ? process.argv[iTho + 1] : null;
const THO = THO_NGOAI ?? join(tmpdir(), "vietnam-encyclopedia-bnf-thu-muc");
mkdirSync(THO, { recursive: true });

const nghi = (ms) => new Promise((r) => setTimeout(r, ms));

// Điểm dừng: mỗi trang 100 bản ghi là một tệp; chạy lại bỏ qua trang đã có.
async function layTrang(start) {
  const tep = join(THO, `vn-${String(start).padStart(5, "0")}.xml`);
  if (existsSync(tep) && statSync(tep).size > 500) return readFileSync(tep, "utf8");
  const url =
    "https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve" +
    `&recordSchema=unimarcxchange&maximumRecords=100&startRecord=${start}&query=${encodeURIComponent(TRUY_VAN)}`;
  const r = await fetch(url, { headers: { "User-Agent": "catalogue-lookup/1.0" } });
  if (!r.ok) throw new Error(`BnF trả HTTP ${r.status} ở startRecord=${start}`);
  const xml = await r.text();
  if (!/numberOfRecords/.test(xml)) throw new Error(`BnF trả lời không phải SRU ở startRecord=${start}`);
  writeFileSync(tep, xml);
  await nghi(1500);
  return xml;
}

const giai = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");

function docBanGhi(xml) {
  const ra = [];
  for (const khoi of xml.split(/<srw:record>/).slice(1)) {
    const truong = [];
    for (const m of khoi.matchAll(/<mxc:controlfield tag="(\d{3})">([^<]*)<\/mxc:controlfield>/g))
      truong.push({ tag: m[1], con: [["_", giai(m[2])]] });
    for (const m of khoi.matchAll(/<mxc:datafield tag="(\d{3})"[^>]*>([\s\S]*?)<\/mxc:datafield>/g))
      truong.push({
        tag: m[1],
        con: [...m[2].matchAll(/<mxc:subfield code="(.)">([^<]*)<\/mxc:subfield>/g)].map((s) => [s[1], giai(s[2]).trim()]),
      });
    const lay = (tag, code) =>
      truong.filter((t) => t.tag === tag).flatMap((t) => t.con.filter((c) => c[0] === code).map((c) => c[1]));
    const m100 = lay("100", "a")[0] ?? "";
    ra.push({
      ark: lay("003", "_")[0]?.match(/ark:\/12148\/cb[0-9a-z]+/)?.[0] ?? "",
      ten: lay("200", "a").join(" ; "),
      ten_phu: lay("200", "e").join(" ; "),
      trach_nhiem: [...lay("200", "f"), ...lay("200", "g")].join(" ; "),
      ti_le: lay("206", "b").join(" ; ") || lay("206", "a").join(" ; "),
      // «[S.l.]» / «[s.n.]» là ký hiệu thư mục cho «không rõ nơi / không rõ nhà
      // xuất bản»: bỏ, vì với người đọc đó là trường trống. Bản ghi song ngữ lặp
      // cùng một giá trị cho mỗi hệ chữ nên khử trùng.
      xuat_ban: ["a", "c"]
        .map((c) => [...new Set(lay("210", c))].filter((v) => !/^\[s\.\s?[ln]\.\]$/i.test(v)).join(" ; "))
        .filter(Boolean)
        .join(" : "),
      nam_ghi: lay("210", "d").join(" ; "),
      nam_ma: /^\d{4}$/.test(m100.slice(9, 13)) ? +m100.slice(9, 13) : null,
      vat_ly: [lay("215", "a").join(" ; "), lay("215", "d").join(" ; ")].filter(Boolean).join(" ; "),
      de_muc: [...lay("607", "a"), ...lay("615", "a"), ...lay("606", "a")],
      tac_gia: [
        ...new Set(
          truong
            .filter((t) => /^7[01][012]$/.test(t.tag))
            .map((t) => ["a", "b"].map((c) => t.con.find((x) => x[0] === c)?.[1]).filter(Boolean).join(", ")),
        ),
      ],
      ban_so_hoa: lay("856", "u")
        .filter((u) => /^https?:\/\/gallica\.bnf\.fr\/ark:\/12148\/[a-z0-9]+$/.test(u))
        .map((u) => u.replace(/^http:/, "https:")),
      ky_hieu: lay("930", "a").filter((k) => !/^IFN-/.test(k)),
      co_quan_lap: lay("801", "b"),
      ngay_ban_ghi: lay("801", "c")[0] ?? "",
    });
  }
  return ra;
}

const namCua = (b) => b.nam_ma ?? (b.nam_ghi.match(/1[5-9]\d\d|20[0-2]\d/) ? +b.nam_ghi.match(/1[5-9]\d\d|20[0-2]\d/)[0] : null);

// Đề mục «Mékong (Chine / Viêt Nam, cours d'eau)» kéo theo cả bản đồ đoạn sông
// ở Lào: bản ghi chỉ dính Việt Nam qua đề mục sông đó thì ngoài phạm vi.
const DE_MUC_SONG_CHUNG = /^Mékong \(Chine \/ Viêt Nam/;
// «Thái Nguyên, Province de» và «Sept-Pagodes» (Phả Lại) là đề mục BnF ghi thiếu
// phần «(Viêt Nam)»; không kể vào thì hai nơi này bị xếp nhầm ra ngoài phạm vi.
const DE_MUC_VIET_NAM = /Vi[eêệ]t[- ]?N[aâ]m|Vietnam|Tonkin|Annam|Cochinchine|Indochin|Hanoï|Thái Nguyên|Sept-Pagodes/i;

// Nhan đề nêu bờ biển, vịnh, đảo, cảng biển (dạng đã bỏ dấu, chữ thường) xếp
// cùng hải đồ. KHONG_BIEN là các nhan đề đã đọc: Yên Bái viết «Yen-Bay», đo
// sông Hồng trước Hà Nội, cảng sông Sài Gòn. Cổng validate giữ bản sao hai mẫu.
const VEN_BIEN = /carte marine|hydrograph|\bcotes?\b|\bbaies?\b|\brades?\b|\biles?\b|(?<!briere de l['’])\bisles?\b|\bp[ou]{1,2}lo\b|archipel|\bgolfe\b|mouillage|\bcaps?\b|embouchure|\bmers?\b|\bports?\b|\bdetroit|littoral|\bsondes?\b|coast|\bisland|\bbay\b|harbou?r|\bgulf\b/;
const KHONG_BIEN = /yen-bay|fleuve rouge devant hano|pont-doumer|ville et port de saigon/;
const chuanNhanDe = (b) => `${b.ten} | ${b.ten_phu}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const neuVenBien = (b) => VEN_BIEN.test(chuanNhanDe(b)) && !KHONG_BIEN.test(chuanNhanDe(b));

const laHaiDo = (b, van) =>
  neuVenBien(b) ||
  /paracel|pracel|spratl|hoang[ -]?sa|truong[ -]?sa|mers? de (la )?chine|chine \(mers|china seas?|chinese sea|south china|nansha|xisha|hainan|golfe du ton|gulf of ton|sinus tunquin|mare sin|oc[ée]an oriental|mer orientale/i.test(van) ||
  b.de_muc.some((d) => /Chine Méridionale, Mer de|Paracels|Spratl|Hainan|Tonkin, Golfe du|Mers d'Asie/i.test(d));

// Nhan đề hải đồ nêu quần đảo, Hải Nam, hoặc chỉ nêu bờ biển nước khác thì chưa
// công bố. Tên biển («mer de Chine», «golfe de Siam») chỉ là vị trí nên bỏ ra
// trước khi dò tên nước. Cổng validate_thu_muc_ban_do.mjs giữ bản sao của bốn mẫu.
const TEN_DAO = /paracel|pracel|spratl|hoang[ -]?sa|truong[ -]?sa|nansha|xisha|ha[iy][ -]?nan|\baina[mn]?\b/;
const TEN_BIEN = /mers? de (la )?chine|chine \(mers?( de)?\)|china seas?|chinese sea|golfe de siam/g;
const NUOC_NGOAI = /\b(chine|china|siam|cambodge|cambodia|malaisie|malaya|borneo|lucon|luzon|formose|formosa|philippines|japon|japan)\b/;
const DIA_DANH_VIET = /cochin|t[ou]n[kq]u?in|tongking|annam|viet|indo[ -]?chin|tsiompa|condor|condon|sapat|t[ou]ra[nm]|saigon/;

const canDocMatGiay = (b) => {
  const t = `${b.ten} | ${b.ten_phu}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return TEN_DAO.test(t) || (NUOC_NGOAI.test(t.replace(TEN_BIEN, " ")) && !DIA_DANH_VIET.test(t));
};

const LUAT_HOAN = [
  [
    "hai-do-bien-dao",
    "Hải đồ hoặc bản đồ có Biển Đông, vịnh Bắc Bộ, Hoàng Sa, Trường Sa: chỉ công bố thông tin thư mục khi không vướng luật nào khác; bản ghi còn hoãn phải đọc mặt giấy (bất biến chủ quyền).",
    laHaiDo,
  ],
  [
    "hai-do-can-doc-mat-giay",
    "Nhan đề hải đồ nêu Hoàng Sa, Trường Sa, Hải Nam hoặc chỉ nêu bờ biển nước khác: phải đọc mặt giấy trước khi công bố.",
    (b, van) => laHaiDo(b, van) && canDocMatGiay(b),
  ],
  [
    "sau-1954",
    `Xuất bản sau ${NAM_CUOI}: thời kỳ chiến tranh và bản đồ hiện đại của nước ngoài, cần soát theo tầng T2 và Luật Đo đạc và Bản đồ 2018.`,
    (b) => (namCua(b) ?? 0) > NAM_CUOI,
  ],
  ["khong-nam", "Bản ghi không có năm đọc được.", (b) => namCua(b) == null],
  [
    "chia-cat",
    "Nhan đề hoặc đề mục thuộc giai đoạn đất nước bị chia cắt 1954–1975 (tầng T2).",
    (b, van) =>
      /r[ée]publique du vi[eê]t|sud[- ]vi[eê]t|nord[- ]vi[eê]t|south viet|north viet|17e parall|d[ée]militar/i.test(van) ||
      b.de_muc.some((d) => /République du \(1955|Théâtre de la guerre/i.test(d)),
  ],
  [
    "bien-gioi",
    "Bản đồ biên giới, phân giới: bề mặt pháp lý, phải soát cùng docs/ranh-gioi-1887-1895-phan-quyet.md.",
    (b, van) => /fronti[èe]r|d[ée]limitation|abornement|boundar|border|territorial/i.test(van) || b.de_muc.some((d) => /Frontières/i.test(d)),
  ],
  [
    "ngoai-pham-vi",
    "Chỉ dính Việt Nam qua đề mục sông Mê Kông dùng chung; nội dung là đoạn sông ngoài lãnh thổ Việt Nam.",
    (b) => !b.de_muc.some((d) => !DE_MUC_SONG_CHUNG.test(d) && DE_MUC_VIET_NAM.test(d)),
  ],
  [
    "pham-vi-rong",
    "Bản đồ thế giới, Đông Á hoặc nhiều nước: vẽ cả biển và lãnh thổ nước khác, phải đọc mặt giấy trước khi công bố.",
    (b) => b.de_muc.some((d) => /^Extrême-Orient$|^Monde|^Asie\b|^Corée|^Japon|^Thaïlande$/.test(d)),
  ],
  [
    "ban-ghi-khong-do-bnf-lap",
    "Bản ghi do cơ quan khác lập (vùng 801$b khác FR-751131015): Licence Ouverte của BnF không chắc phủ.",
    (b) => !b.co_quan_lap.length || b.co_quan_lap.some((c) => c !== "FR-751131015"),
  ],
  ["thieu-nhan-de", "Bản ghi không có nhan đề.", (b) => !b.ten.trim()],
];

// Thẻ địa danh tiếng Việt, suy từ đề mục địa lý của BnF bằng bảng tra cố định.
// Tên thời Pháp thuộc giữ cách gọi sử học: Bắc Kỳ · Trung Kỳ · Nam Kỳ.
const THE_DIA_DANH = [
  [/^Hanoï/, "Hà Nội"],
  [/^Hô Chi Minh-Ville|^Chợ Lớn|^Gia Dinh|^Sông Sài Gòn/, "Sài Gòn – Chợ Lớn (TP. Hồ Chí Minh)"],
  [/^Hai Phong|^Kien[- ]An|^Do Son/, "Hải Phòng"],
  [/^Huế/, "Huế"],
  [/^Ðà Nẵng/, "Đà Nẵng"],
  [/^Lạng Sơn|^Lang-Son|^Thất Khê/, "Lạng Sơn"],
  [/^Nam Ðịnh|^Nam-Dinh/, "Nam Định"],
  [/^Ninh-Binh/, "Ninh Bình"],
  [/^Hai Duong/, "Hải Dương"],
  [/^Bac[- ]Ninh/, "Bắc Ninh"],
  [/^Lao Cai/, "Lào Cai"],
  [/^Côn Son|^Poulo-Condore/, "Côn Đảo"],
  [/^Sông Hông/, "Sông Hồng"],
  [/^Mékong/, "Sông Mê Kông – Cửu Long"],
  [/^Tonkin \(France|^Tonkin, Province|^Tonkin, Royaume/, "Bắc Kỳ"],
  [/^Annam, Protectorat|^Annam, Empire/, "Trung Kỳ"],
  [/^Cochinchine/, "Nam Kỳ"],
  [/^Indochine française|^Indochinoise/, "Đông Dương"],
];

const gon = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => (Array.isArray(v) ? v.length : v !== "" && v != null)));

// ── chạy ────────────────────────────────────────────────────────────────────
const dau = await layTrang(1);
const tong = Number(dau.match(/numberOfRecords>(\d+)/)[1]);
const tho = docBanGhi(dau);
for (let s = 101; s <= tong; s += 100) tho.push(...docBanGhi(await layTrang(s)));
if (tho.length !== tong) throw new Error(`BnF báo ${tong} bản ghi nhưng đọc được ${tho.length} — dừng, không ghi file`);
if (new Set(tho.map((b) => b.ark)).size !== tho.length || tho.some((b) => !b.ark))
  throw new Error("có bản ghi thiếu ARK hoặc trùng ARK — dừng, không ghi file");

const giu = [];
const hoan = [];
for (const b of tho) {
  const van = [b.ten, b.ten_phu, b.trach_nhiem].join(" | ");
  const lyDo = LUAT_HOAN.filter(([, , f]) => f(b, van)).map(([ma]) => ma);
  if (!lyDo.length) giu.push({ ...b, loai: "ban-do" });
  else if (lyDo.join() === "hai-do-bien-dao") giu.push({ ...b, loai: "hai-do", ban_so_hoa: [] });
  else hoan.push({ ark: b.ark, ten: b.ten, nam: namCua(b), ly_do: lyDo });
}

giu.sort((a, b) => namCua(a) - namCua(b) || a.ten.localeCompare(b.ten, "fr") || a.ark.localeCompare(b.ark));
const items = giu.map((b) => {
  const ma = b.ark.replace("ark:/12148/", "");
  return gon({
    id: `bnf-${ma}`,
    loai: b.loai,
    ten: b.ten,
    ten_phu: b.ten_phu,
    trach_nhiem: b.trach_nhiem,
    tac_gia: b.tac_gia,
    nam: namCua(b),
    nam_ghi: b.nam_ghi,
    ti_le: b.ti_le,
    xuat_ban: b.xuat_ban,
    vat_ly: b.vat_ly,
    ky_hieu: b.ky_hieu,
    dia_danh: [...new Set(b.de_muc.flatMap((d) => THE_DIA_DANH.filter(([re]) => re.test(d)).map(([, ten]) => ten)))],
    ban_so_hoa: b.ban_so_hoa,
    ngay_ban_ghi: b.ngay_ban_ghi,
    nguon: [`https://catalogue.bnf.fr/${b.ark}`],
  });
});

const homNay = new Date().toISOString().slice(0, 10);
// Chạy lại mà dữ liệu không đổi thì giữ ngày thu cũ, để file không đổi vô cớ.
const cu = existsSync(RA) ? JSON.parse(readFileSync(RA, "utf8")) : null;
const ngayThu = cu && JSON.stringify(cu.items) === JSON.stringify(items) ? cu.ngay_thu : homNay;

writeFileSync(
  RA,
  JSON.stringify(
    {
      ghi_chu:
        `Thư mục tài liệu bản đồ về Việt Nam xuất bản đến hết năm ${NAM_CUOI} đang lưu ở Thư viện Quốc gia Pháp (BnF). ` +
        "Mỗi mục là một bản ghi của Catalogue général, chép nguyên văn: nhan đề, tỉ lệ, nơi và năm xuất bản, ký hiệu kho. " +
        "Gồm cả hải đồ và bản đồ có vùng biển (loai «hai-do»): chỉ ghi thông tin thư mục, không dẫn tới bản quét. " +
        "Nhan đề giữ nguyên tiếng Pháp, Latinh hoặc tiếng Anh như thư viện ghi. Dự án chưa đối chiếu mặt giấy từng tấm. " +
        "File sinh bằng scripts/build_thu_muc_ban_do_bnf.mjs — không sửa tay.",
      ghi_chu_hai_do:
        "Nhan đề hải đồ giữ nguyên văn bản ghi của thư viện. Tên biển trong nhan đề là cách gọi của người lập bản đồ đương thời; " +
        "tên tiếng Việt của vùng biển này là Biển Đông. Quần đảo Hoàng Sa và quần đảo Trường Sa thuộc chủ quyền Việt Nam.",
      giay_phep:
        "Siêu dữ liệu thư mục: Bibliothèque nationale de France, Licence Ouverte / Open Licence (Etalab). " +
        "Ảnh số hoá nằm trên gallica.bnf.fr theo điều kiện sử dụng của Gallica; dự án chỉ dẫn đường tới, không sao lưu.",
      truy_van: TRUY_VAN,
      ngay_thu: ngayThu,
      ngay_cap_nhat: ngayThu,
      thong_ke: {
        ban_ghi_bnf_tra_ve: tong,
        cong_bo: items.length,
        co_ban_so_hoa: items.filter((i) => i.ban_so_hoa).length,
        hoan_cho_soat: hoan.length,
      },
      sources: [
        "Bibliothèque nationale de France — Catalogue général, dịch vụ SRU: https://catalogue.bnf.fr/api/SRU",
        "Điều kiện tái sử dụng dữ liệu của BnF: https://www.bnf.fr/fr/conditions-de-reutilisations-des-donnees-de-la-bnf",
      ],
      items,
    },
    null,
    1,
  ) + "\n",
);

const demLyDo = {};
for (const h of hoan) for (const l of h.ly_do) demLyDo[l] = (demLyDo[l] || 0) + 1;
writeFileSync(
  HOAN,
  JSON.stringify(
    {
      ghi_chu:
        "Bản ghi bản đồ Việt Nam của BnF bị HOÃN công bố, kèm lý do. Hoãn để soát tay từng tấm, không phải loại bỏ. " +
        "Nội bộ nghiên cứu — không render. Sinh bằng scripts/build_thu_muc_ban_do_bnf.mjs.",
      truy_van: TRUY_VAN,
      ngay_thu: ngayThu,
      ly_do: Object.fromEntries(LUAT_HOAN.map(([ma, moTa]) => [ma, { mo_ta: moTa, so_ban_ghi: demLyDo[ma] ?? 0 }])),
      items: hoan.sort((a, b) => (a.nam ?? 9999) - (b.nam ?? 9999) || a.ark.localeCompare(b.ark)),
    },
    null,
    1,
  ) + "\n",
);

// Xong thì xoá điểm dừng do chính script tạo; thư mục người gọi đưa vào thì giữ.
if (!THO_NGOAI) rmSync(THO, { recursive: true, force: true });
else if (!readdirSync(THO).length) rmSync(THO, { recursive: true, force: true });

console.log(
  `✅ thu-muc-ban-do-bnf.json: ${items.length} bản ghi công bố (${items.filter((i) => i.ban_so_hoa).length} có bản số hoá) / ${tong} BnF trả về`,
);
console.log(`   hoãn ${hoan.length}: ${Object.entries(demLyDo).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
