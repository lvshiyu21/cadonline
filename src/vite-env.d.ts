/// <reference types="vite/client" />

import "vue-router";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    /** 需要的权限码，如 feedback:read */
    requiresAuthority?: string;
  }
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __CAD_BUILD_TARGET__: "official" | "local" | "local-server";

interface Window {
  YC_API_BASE?: string;
  YC_CAD_DEMO_URL?: string;
  /** CAD：`window.CAD_CONFIG`，见 `public/cad-config.js` */
  CAD_CONFIG?: {
    serverUrl?: string;
    fontCdnBaseUrl?: string;
    fontManifestApiUrl?: string;
  };
  YC_PORTAL_CENTER?: string;
}

declare module "*.md?raw" {
  const src: string;
  export default src;
}
