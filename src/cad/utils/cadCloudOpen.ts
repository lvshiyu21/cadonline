/**
 * 与官网 `useWebcad.getCadCloudOpenUrl` 行为一致：
 * 新开标签打开 CAD（hash 路由 `#/cad`），并带上 `fileCode`。
 */

function resolveCadAppBaseHref(): string {
  const w = typeof window !== "undefined" ? window : undefined;
  if (w && (w as Window & { YC_CAD_DEMO_URL?: string }).YC_CAD_DEMO_URL) {
    const base = String((w as Window & { YC_CAD_DEMO_URL?: string }).YC_CAD_DEMO_URL).replace(/\/?$/, "");
    try {
      const u = new URL(base, w.location.href);
      u.search = "";
      return u.href.replace(/\?$/, "");
    } catch {
      const q = base.indexOf("?");
      return q >= 0 ? base.slice(0, q) : base;
    }
  }
  if (!w?.location?.href) return "";
  return w.location.href.split("#")[0].split("?")[0];
}

/** 云盘打开：完整编辑器 + `fileCode`，不带 `mode=viewer` */
export function getCadCloudOpenUrl(fileCode: string, displayName?: string): string {
  const basePage = resolveCadAppBaseHref();
  const params = new URLSearchParams();
  params.set("fileCode", fileCode);
  if (displayName) params.set("name", displayName.slice(0, 240));
  return `${basePage}#/cad?${params.toString()}`;
}
