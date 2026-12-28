/** Chép địa chỉ `#<dia>` của trang vào bộ nhớ tạm và báo kết quả ngay trên nút. */
export async function chepLienKet(nut: HTMLElement, dia: string): Promise<void> {
  const url = `${location.origin}${location.pathname}#${dia}`;
  const chu = nut.querySelector<HTMLElement>("[data-chu]") ?? nut;
  const cu = (nut.dataset.nhanCu ??= chu.textContent ?? "");
  try {
    await navigator.clipboard.writeText(url);
    chu.textContent = "Đã chép liên kết";
  } catch {
    // Trang nhúng hoặc trình duyệt cũ không cho ghi bộ nhớ tạm: địa chỉ vẫn nằm
    // trên thanh địa chỉ.
    chu.textContent = "Chép từ thanh địa chỉ";
  }
  window.setTimeout(() => {
    chu.textContent = cu;
  }, 2200);
}
