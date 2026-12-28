// Thư viện thành phần OpenUI của trang: câu trả lời trong «Hỏi sử liệu» là một
// chương trình OpenUI Lang ghép từ các thành phần này.
import { action, createLibrary, defineComponent, resolveStateField, type ActionPlan } from "@openuidev/lang-core";
import { reactive } from "@openuidev/lang-core/runtime";
import { z } from "zod/v4";
import type { ThanhPhan } from "./gan";

function el(the: string, lop: string, ...con: (Node | string)[]): HTMLElement {
  const n = document.createElement(the);
  if (lop) n.className = lop;
  n.append(...con);
  return n;
}
const dn = <T extends z.ZodObject>(name: string, description: string, props: T, component: ThanhPhan) =>
  defineComponent({ name, description, props, component });

const Doan = dn("Doan", "Một đoạn văn", z.object({ chu: z.string() }), (p) => el("p", "oui-doan", String(p.chu ?? "")));

const SoLieu = dn("SoLieu", "Một con số có nhãn", z.object({ nhan: z.string(), so: z.union([z.number(), z.string()]) }), (p) =>
  el("div", "oui-so", el("b", "", String(p.so ?? "")), el("span", "", p.nhan)),
);

const HangSo = dn("HangSo", "Các con số đứng cạnh nhau", z.object({ con: z.array(SoLieu.ref) }), (p, { con }) => el("div", "oui-hang-so", ...con(p.con)));

const DongDuLieu = z.object({
  loai: z.string(),
  ten: z.string(),
  nam: z.string(),
  so: z.number(),
  mo: z.string(),
  dia: z.string(),
  nut: z.string(),
});

const DanhSach = dn(
  "DanhSach",
  "Thẻ kết quả; mỗi dòng: loai, ten, nam (chữ), so (năm dạng số), mo (mô tả), dia (địa chỉ trong trang), nut (chữ trên nút)",
  z.object({ dong: z.array(DongDuLieu), khiMo: action().optional() }),
  (p) => {
    const o = el("ul", "oui-ds");
    for (const d of (p.dong ?? []) as z.infer<typeof DongDuLieu>[]) {
      const b = el("button", "oui-the", el("em", "", d.loai), el("b", "", d.ten), ...(d.nam ? [el("small", "", d.nam)] : []), el("span", "", d.mo), el("i", "", d.nut));
      b.setAttribute("type", "button");
      b.dataset.dia = d.dia;
      o.append(el("li", "", b));
    }
    return o.childElementCount ? o : el("p", "oui-doan", "Không có mục nào trong nhóm này.");
  },
);

const TrucNam = dn("TrucNam", "Các mốc đặt trên một trục năm", z.object({ dong: z.array(DongDuLieu) }), (p) => {
  const ds = ((p.dong ?? []) as z.infer<typeof DongDuLieu>[]).filter((d) => d.so !== 0);
  if (ds.length < 2) return el("span", "");
  const a = Math.min(...ds.map((d) => d.so));
  const b = Math.max(...ds.map((d) => d.so));
  const truc = el("div", "oui-truc");
  truc.setAttribute("aria-hidden", "true");
  for (const d of ds) {
    const c = el("i", "");
    c.style.left = `${b > a ? ((d.so - a) / (b - a)) * 100 : 50}%`;
    c.title = `${d.nam}: ${d.ten}`;
    truc.append(c);
  }
  const nhan = (n: number): string => (n < 0 ? `${-n} TCN` : String(n));
  truc.append(el("span", "", nhan(a)), el("span", "", nhan(b)));
  return truc;
});

const ChonNhom = dn(
  "ChonNhom",
  "Hàng nút chọn một giá trị, gắn hai chiều với một biến $",
  z.object({ ten: z.string(), luaChon: z.array(z.string()), giaTri: reactive(z.string().optional()) }),
  (p, { view }) => {
    const f = resolveStateField<string>(p.ten, p.giaTri, view.store, view.evaluationContext, (n) => view.getFieldValue(undefined, n), (n, v) => view.setFieldValue(undefined, "ChonNhom", n, v));
    const o = el("div", "oui-nhom");
    o.setAttribute("role", "group");
    o.setAttribute("aria-label", p.ten);
    for (const c of p.luaChon as string[]) {
      const b = el("button", "nv-ky", c);
      b.setAttribute("type", "button");
      b.dataset.oui = `${p.ten}:${c}`;
      b.setAttribute("aria-pressed", String((f.value ?? p.luaChon[0]) === c));
      b.addEventListener("click", () => f.setValue(c));
      o.append(b);
    }
    return o;
  },
);

const Nut = dn("Nut", "Nút chạy một hành động", z.object({ nhan: z.string(), khiBam: action().optional() }), (p, { view }) => {
  const b = el("button", "nv-nut nv-nut-chinh", p.nhan);
  b.setAttribute("type", "button");
  b.addEventListener("click", () => view.triggerAction(p.nhan, undefined, p.khiBam as ActionPlan));
  return b;
});

const Trang = dn(
  "Trang",
  "Gốc: câu trả lời có tiêu đề",
  z.object({ tieuDe: z.string(), con: z.array(z.union([Doan.ref, HangSo.ref, DanhSach.ref, TrucNam.ref, ChonNhom.ref, Nut.ref])) }),
  (p, { con }) => el("article", "oui-trang", el("h3", "", p.tieuDe), ...con(p.con)),
);

export const thuVien = createLibrary<ThanhPhan>({ root: "Trang", components: [Trang, Doan, HangSo, SoLieu, DanhSach, TrucNam, ChonNhom, Nut] });
