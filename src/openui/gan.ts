// Vẽ một chương trình OpenUI Lang vào trang bằng DOM thường, không cần React.
import { isElementNode, type Library } from "@openuidev/lang-core";
import { createRendererRuntime, type RendererView } from "@openuidev/lang-core/runtime";

export interface NguCanh {
  view: RendererView;
  con(v: unknown): Node[];
}
// Kiểu của từng props do lược đồ zod trong thu-vien.ts giữ; ở đây chỉ chuyển tiếp.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ThanhPhan = (p: any, c: NguCanh) => Node;

export interface BanVe {
  dat(chuongTrinh: string): void;
  go(): void;
}

/** `mo` nhận địa chỉ trong trang (`#phim/…`); mọi địa chỉ khác bị bỏ qua. */
export function ganOpenUI(o: HTMLElement, thuVien: Library<ThanhPhan>, mo: (dia: string) => void): BanVe {
  const chay = createRendererRuntime({
    library: thuVien,
    callbacks: () => ({
      onError: (loi) => {
        if (loi.length) console.error("[openui]", loi);
      },
      onAction: (e) => {
        const u = e.type === "open_url" ? String(e.params?.url ?? "") : "";
        if (u.startsWith("#")) mo(u);
      },
    }),
    toolProvider: () => undefined,
  });
  let chu: string | null = null;
  let daGan = false;
  let hen = false;
  let het = false;

  const nut = (v: unknown, view: RendererView): Node[] => {
    if (v === null || v === undefined) return [];
    if (Array.isArray(v)) return v.flatMap((x) => nut(x, view));
    if (!isElementNode(v)) return typeof v === "object" ? [] : [document.createTextNode(String(v))];
    const tp = thuVien.components[v.typeName];
    return tp ? [tp.component(v.props, { view, con: (x) => nut(x, view) })] : [];
  };
  const ve = (): void => {
    if (het) return;
    chay.render(chu, false);
    if (daGan) chay.commit();
    else {
      daGan = true;
      chay.mount();
    }
    // Lượt ghi nhận ở trên mới gieo giá trị cho các biến `$`, nên đọc lại cây lần nữa.
    const { view, tree } = chay.render(chu, false);
    const ten = (document.activeElement as HTMLElement | null)?.dataset.oui;
    o.replaceChildren(...nut(tree.root, view));
    if (ten) o.querySelector<HTMLElement>(`[data-oui="${CSS.escape(ten)}"]`)?.focus();
  };
  const bo = chay.subscribe(() => {
    if (hen) return;
    hen = true;
    queueMicrotask(() => {
      hen = false;
      ve();
    });
  });
  return {
    dat(x) {
      chu = x;
      ve();
    },
    go() {
      het = true;
      bo();
      chay.unmount();
      o.replaceChildren();
    },
  };
}
