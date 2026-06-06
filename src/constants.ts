export const LS_KEY = "YC_ACCESS_TOKEN";
export const STORAGE_CAP = 100 * 1024 * 1024;

/** 与后端 OAuth 回调 replaceState 保持一致 */
export const HASH_CENTER = "#/center";

export interface SampleItem {
  name: string;
  file: string;
  thumb: string;
}

/**
 * 示例 DWG 与缩略图放在项目 `public/samples/` 下，构建后与站点根路径同级。
 * `file` / `thumb` 均为相对于 public 的路径。
 */
export const SAMPLE_ITEMS: SampleItem[] = [
  { name: "楼座结构详图.dwg", file: "samples/楼座结构详图.dwg", thumb: "samples/楼座结构详图.jpg" },
  { name: "屋面动力平面图.dwg", file: "samples/屋面动力平面图.dwg", thumb: "samples/屋面动力平面图.jpg" },
  { name: "防火分区图.dwg", file: "samples/防火分区图.dwg", thumb: "samples/防火分区图.jpg" },
];
