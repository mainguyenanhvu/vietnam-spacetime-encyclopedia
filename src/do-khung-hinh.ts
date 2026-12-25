// Chuyển động lặp trong khung SVG lớn buộc trình duyệt vẽ lại cả khung ở mỗi
// khung hình. Đo 2026-12-25 ở sa đồ Bạch Đằng 1288, Chrome dựng hình bằng CPU:
// 27 khung trong 3 giây khi không có WebGL, 65 khi WebGL chạy bằng phần mềm
// (Microsoft Basic Render Driver). Trường hợp sau không mang lớp `khong-webgl`
// nên không đoán trước được: phải đếm khung hình trên máy người xem.

const LOP = "chuyen-dong-nhe";
// Cổng `verify:khunghinh` đòi 30 khung hình mỗi giây. Ngưỡng ở đây là 45 vì
// WebGL phần mềm đo 21 đến 36 khi chuyển động lặp chạy: với ngưỡng 30, một
// giây đo được 31 làm phép đo dừng và chuyển động lặp chạy tiếp ở 21.
const NGUONG_MOI_GIAY = 45;
let dangDo = false;

/** Đếm khung hình trong 1 giây; `null` khi tab bị ẩn (rAF dừng, số đếm vô nghĩa). */
function demMotGiay(): Promise<number | null> {
  return new Promise((xong) => {
    let n = 0;
    let daXong = false;
    const ket = (v: number | null): void => {
      if (daXong) return;
      daXong = true;
      xong(v);
    };
    const t0 = performance.now();
    const f = (t: number): void => {
      n++;
      if (t - t0 < 1000) requestAnimationFrame(f);
      else ket(document.hidden ? null : n);
    };
    requestAnimationFrame(f);
    window.setTimeout(() => ket(document.hidden ? null : n), 3000);
  });
}

/** Số giây theo dõi sau mỗi lần mở. Hành trình đo 42, 59, 47, 34, 22, 24, 27
 *  khung hình ở bảy giây đầu (WebGL phần mềm): mô hình 3D nạp xong ở giây thứ
 *  tư mới kéo số khung xuống, nên đo một lần ở giây thứ hai là bỏ sót. */
const SO_GIAY_THEO_DOI = 10;

/**
 * Gọi khi một màn hình có chuyển động lặp vừa mở. Hai giây liên tiếp dưới
 * ngưỡng thì gắn `chuyen-dong-nhe` lên <html>; CSS của sa đồ và hành trình
 * tắt chuyển động lặp theo lớp đó cho tới khi tải lại trang.
 */
export function giamChuyenDongNeuMayCham(): void {
  const goc = document.documentElement;
  if (dangDo || goc.classList.contains(LOP) || goc.classList.contains("khong-webgl")) return;
  dangDo = true;
  // 1 giây đầu là lúc panel dựng nội dung và giải mã ảnh, không tính.
  window.setTimeout(() => {
    void (async () => {
      let chamLienTiep = 0;
      for (let i = 0; i < SO_GIAY_THEO_DOI && chamLienTiep < 2; i++) {
        const n = await demMotGiay();
        if (n === null) break;
        chamLienTiep = n < NGUONG_MOI_GIAY ? chamLienTiep + 1 : 0;
      }
      if (chamLienTiep >= 2) {
        goc.classList.add(LOP);
        // Hành trình nghe sự kiện này để gỡ ô mô hình 3D đang chạy vòng vẽ.
        window.dispatchEvent(new Event(LOP));
      }
      dangDo = false;
    })();
  }, 1000);
}
