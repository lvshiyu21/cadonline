export type CadRuntimeMode = "official" | "local" | "local-server";
export type CadOpenStrategy = "cloud" | "browser" | "local-server";
export type CadSaveStrategy = "cloud" | "browser" | "local-server";
export type CadExportStrategy =
  | "backend-with-auth"
  | "backend-direct"
  | "browser"
  | "local-server";

declare const __CAD_BUILD_TARGET__: CadRuntimeMode;

const runtimeMode = __CAD_BUILD_TARGET__;

const modeStrategies: Record<
  CadRuntimeMode,
  {
    enableAI: boolean;
    enableCloudOpen: boolean;
    enableAuthDependentFlows: boolean;
    enableSiteShellFeatures: boolean;
    openStrategy: CadOpenStrategy;
    saveStrategy: CadSaveStrategy;
    exportStrategy: CadExportStrategy;
  }
> = {
  official: {
    enableAI: true,
    enableCloudOpen: true,
    enableAuthDependentFlows: true,
    enableSiteShellFeatures: true,
    openStrategy: "cloud",
    saveStrategy: "cloud",
    exportStrategy: "backend-with-auth",
  },
  local: {
    enableAI: false,
    enableCloudOpen: false,
    enableAuthDependentFlows: false,
    enableSiteShellFeatures: false,
    openStrategy: "browser",
    saveStrategy: "browser",
    exportStrategy: "browser",
  },
  "local-server": {
    enableAI: false,
    enableCloudOpen: false,
    enableAuthDependentFlows: false,
    enableSiteShellFeatures: false,
    openStrategy: "local-server",
    saveStrategy: "local-server",
    exportStrategy: "local-server",
  },
};

const derived = modeStrategies[runtimeMode];

export const cadBuildCapabilities = {
  runtimeMode,
  buildTarget: runtimeMode,
  isOfficialBuild: runtimeMode === "official",
  isLocalBuild: runtimeMode !== "official",
  isLocalServerBuild: runtimeMode === "local-server",
  ...derived,
} as const;

export function isLocalBuild(): boolean {
  return cadBuildCapabilities.isLocalBuild;
}
