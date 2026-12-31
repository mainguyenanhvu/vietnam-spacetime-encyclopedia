// Ray điều hướng: mười lăm khu vực của trang luôn hiện tên. Trước 2026-12-25 bảy khu
// vực nằm sau menu «Khám phá», người mới không biết là có.
import { svgNet, type TenNet } from "./bieu-tuong";
import { moManHinh, dongManHinh, manDangMo } from "./man-hinh";
import { hideAllPanels } from "./panels";
import { dongTrangDau } from "./trang-dau";
import { dongDongThoiGian } from "./dong-thoi-gian";

interface Muc {
  id: string;
  ten: string;
  hinh: TenNet;
  /** Phần tử có mặt (và không `hidden`) nghĩa là khu vực đang mở. */
  dau: string;
  mo: () => void;
}

const bam = (id: string) => (): void => document.getElementById(id)?.click();

const MUC: Muc[] = [
  { id: "trang-dau", ten: "Trang đầu", hinh: "nha", dau: "#td-lop", mo: bam("trang-dau-btn") },
  { id: "ban-do", ten: "Bản đồ", hinh: "ban-do", dau: "", mo: () => undefined },
  { id: "hoi", ten: "Hỏi sử liệu", hinh: "tim-kiem", dau: ".mh-hoi", mo: () => moManHinh("hoi") },
  { id: "nhan-vat", ten: "Nhân vật", hinh: "nguoi", dau: ".mh-nhan-vat", mo: () => moManHinh("nhan-vat") },
  { id: "hoc", ten: "Học sử", hinh: "mu-hoc", dau: ".mh-hoc, .mh-thi", mo: () => moManHinh("hoc") },
  { id: "vi-sao", ten: "Vì sao?", hinh: "hoi", dau: ".mh-vi-sao", mo: () => moManHinh("vi-sao") },
  { id: "truyen", ten: "Truyện tranh", hinh: "truyen", dau: ".mh-truyen", mo: () => moManHinh("truyen") },
  { id: "mo-hinh", ten: "Mô hình 3D", hinh: "khoi", dau: ".mh-mo-hinh, .mh-bao-tang, .mh-trang-phuc", mo: () => moManHinh("mo-hinh") },
  { id: "ban-do-xua", ten: "Bản đồ xưa", hinh: "anh", dau: ".mh-ban-do-xua", mo: () => moManHinh("ban-do-xua") },
  { id: "pho-xua", ten: "Phố xưa", hinh: "pho", dau: ".mh-pho-xua", mo: () => moManHinh("pho-xua") },
  { id: "thoi-gian", ten: "Dòng thời gian", hinh: "thoi-gian", dau: ".dtg-lop", mo: bam("dtg-btn") },
  { id: "sa-do", ten: "Sa đồ trận", hinh: "kiem", dau: "#battle-panel:not([hidden])", mo: bam("battle-btn") },
  { id: "phim", ten: "Phim sa bàn", hinh: "phim", dau: ".mh-phim", mo: () => moManHinh("phim") },
  { id: "hanh-trinh", ten: "Hành trình", hinh: "duong-di", dau: "#journey-panel:not([hidden])", mo: bam("journey-btn") },
  { id: "thu-vien", ten: "Thư viện", hinh: "sach", dau: "#library-panel:not([hidden])", mo: bam("library-btn") },
];

export function initRay(): void {
  const ray = document.createElement("nav");
  ray.className = "ray";
  ray.setAttribute("aria-label", "Các khu vực của trang");
  ray.innerHTML = MUC.map(
    (m) => `<button type="button" class="ray-muc" data-ray="${m.id}">${svgNet(m.hinh, 24)}<span>${m.ten}</span></button>`,
  ).join("");
  document.body.appendChild(ray);

  const capNhat = (): void => {
    const mo = MUC.find((m) => m.dau && document.querySelector(m.dau))?.id ?? "ban-do";
    for (const n of ray.querySelectorAll<HTMLElement>(".ray-muc"))
      if (n.dataset.ray === mo) {
        if (n.hasAttribute("aria-current")) continue;
        n.setAttribute("aria-current", "page");
        // Trên điện thoại ray cuộn ngang: mục đang mở phải nằm trong khung nhìn.
        ray.scrollTo({ left: n.offsetLeft - (ray.clientWidth - n.offsetWidth) / 2 });
      }
      else n.removeAttribute("aria-current");
  };

  ray.addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-ray]")?.dataset.ray;
    const m = MUC.find((x) => x.id === id);
    if (!m) return;
    if (m.dau && document.querySelector(m.dau) && id !== manDangMo()) return;
    dongTrangDau();
    dongDongThoiGian();
    dongManHinh();
    hideAllPanels();
    m.mo();
  });

  // Màn mở bằng nhiều đường (địa chỉ, thẻ ở trang đầu, phím Escape) nên trạng
  // thái đọc từ DOM thay vì ghi nhớ lượt bấm.
  new MutationObserver(capNhat).observe(document.body, { childList: true });
  const app = document.getElementById("app");
  if (app) new MutationObserver(capNhat).observe(app, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  capNhat();
}
