// Bản đồ định vị nhỏ của Việt Nam, dùng chung cho sa đồ (battle.ts) và hành
// trình lịch sử (journey.ts).
//
// Silhouette 34 tỉnh + 5 đảo/quần đảo chủ quyền, sinh sẵn bởi
// scripts/build_minimap_vn.mjs từ ranh giới thật. Chỉ dùng để ĐỊNH VỊ minh hoạ,
// không dùng làm ranh giới.
//
// 🔴 Bất biến #1: mô-đun nào vẽ bản đồ này cũng phải vẽ đủ `dao[]` và ghi nhãn
// hai mục «Quần đảo Hoàng Sa», «Quần đảo Trường Sa».

const MINIMAP_URL = `${import.meta.env.BASE_URL}data/geo/vn-minimap.json`;

export interface BanDoNho {
  w: number;
  h: number;
  tinh: { slug: string; ten: string; d: string }[];
  dao: { ten: string; d: string; x: number; y: number }[];
}

// Hằng chiếu PHẢI khớp scripts/build_minimap_vn.mjs: silhouette được chiếu
// lúc build, còn điểm định vị chiếu lúc chạy — hai phép chiếu lệch nhau là
// điểm rơi sai tỉnh mà không lỗi nào nổ ra.
const MM_LON_MIN = 101.8;
const MM_LAT_MIN = 4.6;
const MM_LAT_MAX = 23.7;
const MM_K = 560 / (MM_LAT_MAX - MM_LAT_MIN);
const MM_CO_LAT = Math.cos((((MM_LAT_MIN + MM_LAT_MAX) / 2) * Math.PI) / 180);

/** Kinh độ, vĩ độ → toạ độ trong khung `w×h` của bản đồ nhỏ (1 chữ số thập phân). */
export function chieuBanDoNho(lon: number, lat: number): [number, number] {
  return [
    Math.round((lon - MM_LON_MIN) * MM_K * MM_CO_LAT * 10) / 10,
    Math.round((MM_LAT_MAX - lat) * MM_K * 10) / 10,
  ];
}

let banDo: BanDoNho | undefined;

/**
 * Trả `null` khi nạp hỏng để màn hình gọi nó vẫn dựng được. Chỉ lưu lượt nạp
 * thành công: một lượt mạng hỏng mà lưu lại thì bản đồ nhỏ (kèm nhãn Hoàng Sa,
 * Trường Sa) vắng mặt tới khi tải lại trang.
 */
export async function napBanDoNho(): Promise<BanDoNho | null> {
  if (banDo) return banDo;
  try {
    const res = await fetch(MINIMAP_URL);
    if (!res.ok) throw new Error(String(res.status));
    banDo = (await res.json()) as BanDoNho;
    return banDo;
  } catch {
    return null;
  }
}
