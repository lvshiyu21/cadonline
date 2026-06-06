/**
 * API 根地址（不含 /api；请求路径为 /api/v1/...）。
 * 优先级：VITE_API_BASE → window.YC_API_BASE → 生产环境用当前页域名 → 开发默认「空串」走同源（由 Vite 将 /api/v1、/api/ai、其余 /api 分别代理到 Java / AI 网关 / CAD 服务）。
 */
export function getApiBase(): string {
  const env = import.meta.env.VITE_API_BASE;
  const explicit = typeof env === "string" && env.trim().length > 0 ? env.trim() : "";

  const win = typeof window !== "undefined" ? window : undefined;
  const injected =
    win &&
    typeof (win as Window & { YC_API_BASE?: string }).YC_API_BASE === "string" &&
    (win as Window & { YC_API_BASE?: string }).YC_API_BASE!.trim().length > 0
      ? (win as Window & { YC_API_BASE?: string }).YC_API_BASE!.trim()
      : "";

  let base =
    explicit ||
    injected ||
    (import.meta.env.PROD && win ? win.location.origin : "");

  if (!base) {
    base = import.meta.env.DEV ? "" : "http://localhost:8080";
  }

  base = base.replace(/\/+$/, "");
  // 基址不要带 /api，否则会打成 /api/api/v1/...
  if (base.endsWith("/api")) {
    base = base.slice(0, -4);
  }
  return base;
}
