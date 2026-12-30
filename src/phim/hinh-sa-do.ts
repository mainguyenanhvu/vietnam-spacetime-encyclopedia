// Hình dựng theo tư liệu cho sa đồ tĩnh: dùng chung mô hình 3D và khoá hình của phim.
import { docTran, hinhCuaPt } from "./kich-ban";
import { CONG_TRINH } from "./hinh-cong-trinh";
import { napHinhTran } from "./hinh-dung";
import { quetAnh, type LuoiSan } from "./khoi-luoi";
import { coHinh, laCongTrinh, luoiCongTrinh, luoiCua } from "./mo-hinh-phim";

/** Độ nét của ảnh so với đơn vị khung vẽ. */
const NET = 2;
const DOC = 0.5;

/** Ghép vài hình thành một ảnh; mỗi mục là [lưới, x, y, điểm ảnh cho một mét]. */
function ghep(ds: { l: LuoiSan; x: number; y: number; ti: number; goc: number }[]): { url: string; x: number; y: number; w: number; h: number } | null {
  const anh = ds.map((d) => ({ ...d, a: quetAnh(d.l, d.goc, DOC, d.ti * NET) }));
  const x0 = Math.min(...anh.map((d) => d.x * NET - d.a.ox));
  const y0 = Math.min(...anh.map((d) => d.y * NET - d.a.oy));
  const c = document.createElement("canvas");
  c.width = Math.ceil(Math.max(...anh.map((d) => d.x * NET - d.a.ox + d.a.w)) - x0);
  c.height = Math.ceil(Math.max(...anh.map((d) => d.y * NET - d.a.oy + d.a.h)) - y0);
  const g = c.getContext("2d");
  if (!g) return null;
  for (const { a, x, y } of anh.sort((p, q) => p.y - q.y)) {
    const t = document.createElement("canvas");
    t.width = a.w;
    t.height = a.h;
    t.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(a.px), a.w, a.h), 0, 0);
    g.drawImage(t, x * NET - a.ox - x0, y * NET - a.oy - y0);
  }
  return { url: c.toDataURL(), x: x0 / NET, y: y0 / NET, w: c.width / NET, h: c.height / NET };
}

/**
 * Thay ký hiệu của từng phần tử bằng hình dựng. Ký hiệu cũ (tròn và thoi, gạch chéo và
 * ca-rô) thu nhỏ đặt ở góc, vì đó là dấu phân biệt phe không dựa vào màu.
 */
export async function ganHinhSaDo(svg: SVGSVGElement, ho: unknown, id: string, diaDiem: string): Promise<boolean> {
  const hinh = await napHinhTran(id);
  if (!hinh || !svg.isConnected) return false;
  const tran = docTran(ho, null, hinh);
  let co = false;
  for (const p of tran.phanTu) {
    const khoi = svg.querySelector<SVGGElement>(`.sd-layer[data-key="${CSS.escape(p.id)}"] > .sd-khoi`);
    if (!khoi) continue;
    const rieng = hinh.pt[p.id]?.khoa ?? "";
    // Trụ sở, làng, phố ghi là công sự trong hồ sơ: dấu địa điểm đúng hơn hàng cọc rào.
    if (rieng === "khong-ve") {
      khoi.innerHTML = diaDiem;
      continue;
    }
    const phe = p.ben === "ta" ? "xanh" : tran.noiChien ? "vang" : "do";
    let a: ReturnType<typeof ghep> = null;
    if (p.kieu === "co") {
      if (p.ben !== "ta" || !coHinh(hinh.co)) continue;
      const l = luoiCua(hinh.co, "", phe, 1, 0).luoi;
      a = ghep([{ l, x: 0, y: 0, ti: 62 / l.cao, goc: 0.4 }]);
    } else if (laCongTrinh(rieng)) {
      // Quả đồi của sa đồ là nét vẽ địa hình riêng: ở đây chỉ dựng công sự.
      const khoa = rieng === "nui-cu-diem" ? "cu-diem" : rieng;
      if (!CONG_TRINH[khoa]) continue;
      const l = luoiCongTrinh(khoa, id);
      a = ghep([{ l, x: 0, y: 0, ti: Math.min(58 / l.r, 84 / l.cao), goc: 2.5 }]);
    } else if (p.kieu === "quan" || p.kieu === "thuyen" || coHinh(rieng)) {
      const { mh, loai } = hinhCuaPt(tran, p);
      if (!mh) continue;
      const nguoi = loai === "giao" || loai === "sung";
      const goc = p.ben === "dich" ? -1.1 : 1.1;
      const cho = nguoi ? [[0, -10], [-20, 1], [20, 1], [-10, 13], [11, 13]] : [[0, 0]];
      a = ghep(cho.map(([x, y], i) => {
        const l = luoiCua(mh.khoa, mh.tp, phe, 1, i).luoi;
        return { l, x, y, ti: nguoi ? 40 / l.cao : Math.min(46 / l.r, 74 / l.cao), goc };
      }));
    }
    if (!a) continue;
    const anh = document.createElementNS("http://www.w3.org/2000/svg", "image");
    for (const [k, v] of Object.entries({ href: a.url, x: a.x, y: a.y, width: a.w, height: a.h })) anh.setAttribute(k, String(v));
    if (p.ben && p.kieu !== "cong-su" && p.kieu !== "co") {
      const dau = document.createElementNS("http://www.w3.org/2000/svg", "g");
      dau.setAttribute("transform", `translate(${(a.x + a.w - 6).toFixed(1)},${(a.y + a.h - 8).toFixed(1)}) scale(0.4)`);
      dau.append(...khoi.childNodes);
      khoi.replaceChildren(anh, dau);
    } else khoi.replaceChildren(anh);
    co = true;
  }
  return co;
}
