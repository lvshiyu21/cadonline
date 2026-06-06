/**
 * 官网 Vue（hash 路由）个人中心地址。
 * 合并后 CAD 与官网同入口 `index.html`，个人中心为 `#/center`。
 */
export function getOfficialCenterHref(): string {
  if (typeof window === "undefined") return "#/center";
  const custom = (window as Window & { YC_PORTAL_CENTER?: string }).YC_PORTAL_CENTER;
  if (typeof custom === "string" && custom.trim()) return custom.trim();
  const base = window.location.href.split("#")[0].split("?")[0];
  return `${base}#/center`;
}
