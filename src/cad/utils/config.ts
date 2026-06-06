export interface AppConfig {
  serverUrl: string;
}

/** 无 config.js 或未设置 serverUrl 时的默认：直连本机 CAD（与旧行为一致） */
const DEFAULT_CONFIG: AppConfig = {
  serverUrl: 'http://127.0.0.1:10020',
};

export function getAppConfig(): AppConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_CONFIG;
  }

  const globalConfig = (window as Window & { CAD_CONFIG?: Partial<typeof DEFAULT_CONFIG> }).CAD_CONFIG || {};
  return {
    ...DEFAULT_CONFIG,
    ...globalConfig,
  };
}

/** 后端根 URL；空字符串表示走同源 `/api`（依赖 Vite 代理或网关反代） */
export function getServerUrl(): string {
  const raw = getAppConfig().serverUrl;
  if (raw === undefined || raw === null) return DEFAULT_CONFIG.serverUrl;
  const s = String(raw).trim();
  if (s === '') return '';
  return s.replace(/\/+$/, '');
}

