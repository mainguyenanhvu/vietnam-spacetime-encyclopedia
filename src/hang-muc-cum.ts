// Hiện các hạng mục của một cụm di tích trên bản đồ. Đường Trường Sơn có hạng mục ở nhiều
// tỉnh, một điểm đại diện không cho thấy điều đó. Chỉ vẽ điểm: không nguồn nào trong kho
// cho toạ độ tuyến đường nên không nối các điểm thành đường.
import type { GeoJSONSource, Map as MlMap } from "maplibre-gl";
import { vePhuDiem } from "./ban-do-thay-the";
import "./hang-muc-cum.css";
import { FONT_LABEL, textFont } from "./map-fonts";
import { dongPopup } from "./popup";
import { arr, num, rec, str } from "./types/parse";
import { esc } from "./util/html";

interface Diem {
  ten: string;
  lon: number;
  lat: number;
}

/** Hạng mục cùng một xã nằm chung một điểm neo nên gộp thành một nhãn. */
function gopTheoXa(ds: Array<{ ten: string; lon: number | null; lat: number | null }>): Diem[] {
  const nhom = new Map<string, Diem & { so: number }>();
  for (const d of ds) {
    if (d.lon === null || d.lat === null) continue;
    const k = `${d.lon},${d.lat}`;
    const co = nhom.get(k);
    if (co) co.so++;
    else nhom.set(k, { ten: d.ten, lon: d.lon, lat: d.lat, so: 1 });
  }
  return [...nhom.values()].map(({ so, ...d }) => (so > 1 ? { ...d, ten: `${d.ten} và ${so - 1} hạng mục khác` } : d));
}

export function nutHangMuc(ten: string, ds: Array<{ ten: string; lon: number | null; lat: number | null }>): string {
  const diem = gopTheoXa(ds);
  if (diem.length < 2) return "";
  const neo = ds.filter((d) => d.lon !== null).length;
  return (
    `<p class="pu-tp-luu-y"><button type="button" class="pu-tp-nut" data-hang-muc="${esc(JSON.stringify(diem))}" data-ten="${esc(ten)}">Hiện trên bản đồ</button> ` +
    `${neo} trong ${ds.length} hạng mục có vị trí, đặt ở tâm xã hoặc phường.</p>`
  );
}

const LOP = "hang-muc-cum";

function veWebGL(map: MlMap, ds: Diem[]): void {
  const data: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: ds.map((d) => ({ type: "Feature", properties: { ten: d.ten }, geometry: { type: "Point", coordinates: [d.lon, d.lat] } })),
  };
  const co = map.getSource(LOP) as GeoJSONSource | undefined;
  if (co) {
    co.setData(data);
    return;
  }
  map.addSource(LOP, { type: "geojson", data });
  // Nằm dưới nhãn Hoàng Sa, Trường Sa.
  const truoc = map.getLayer("chu-quyen-labels") ? "chu-quyen-labels" : undefined;
  map.addLayer({ id: LOP, type: "circle", source: LOP, paint: { "circle-radius": 6, "circle-color": "#0f766e", "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } }, truoc);
  map.addLayer({
    id: `${LOP}-nhan`,
    type: "symbol",
    source: LOP,
    layout: { "text-field": ["get", "ten"], ...textFont(FONT_LABEL), "text-size": 12, "text-offset": [0, 1.1], "text-anchor": "top" },
    paint: { "text-color": "#134e4a", "text-halo-color": "#fffaf0", "text-halo-width": 1.6 },
  }, truoc);
}

export function noiHangMuc(map: MlMap, coWebGL: boolean): void {
  const ve = (ds: Diem[]): void => (coWebGL ? veWebGL(map, ds) : vePhuDiem("hang-muc", ds));
  const the = document.createElement("div");
  the.id = "hang-muc-dang-hien";
  the.hidden = true;
  the.innerHTML = `<span></span><button type="button">Ẩn khỏi bản đồ</button>`;
  document.getElementById("app")?.appendChild(the);
  the.querySelector("button")?.addEventListener("click", () => {
    the.hidden = true;
    ve([]);
  });
  document.addEventListener("click", (e) => {
    const nut = (e.target as Element | null)?.closest?.<HTMLButtonElement>("button[data-hang-muc]");
    if (!nut) return;
    const ds = arr(JSON.parse(nut.dataset.hangMuc ?? "[]"), (r) => ({ ten: str(rec(r).ten), lon: num(rec(r).lon) ?? 0, lat: num(rec(r).lat) ?? 0 }));
    // Popup che mất chính các điểm vừa vẽ; thẻ ở mép dưới giữ tên cụm và nút ẩn.
    dongPopup();
    const chu = the.querySelector("span");
    if (chu) chu.textContent = `${nut.dataset.ten ?? ""}: ${ds.length} điểm hạng mục`;
    the.hidden = false;
    ve(ds);
    const lon = ds.map((d) => d.lon);
    const lat = ds.map((d) => d.lat);
    map.fitBounds([[Math.min(...lon), Math.min(...lat)], [Math.max(...lon), Math.max(...lat)]], { padding: 90, maxZoom: 11, duration: 600 });
  });
}
