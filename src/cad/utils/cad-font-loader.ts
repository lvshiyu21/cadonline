import type { CADModule } from "./wasm-loader";
import type { mxDwgDatabase, mxTextStyle } from "@/cad/lib/webcanvas";

const DEFAULT_FONT_CDN_BASE_URL = "https://cdn.jsdelivr.net/gh/mlightcad/cad-data/fonts/";
const DEFAULT_FONT_MANIFEST_API_URL = "https://api.github.com/repos/mlightcad/cad-data/contents/fonts";
const DEFAULT_BROWSER_FONT_FALLBACK = "simsun.ttf";
const DEFAULT_SHX_FONT_FALLBACK = "tssdeng.shx";
const DEFAULT_BIGFONT_FALLBACK = "tssdchn.shx";

type FontManifestEntry =
  | string
  | {
      key?: string;
      name: string;
      type?: string;
    };

type FontManifestState = {
  map: Map<string, string>;
  loaded: boolean;
};

type LoadedFontResult = {
  browserFonts: number;
  shxFonts: number;
};

let manifestPromise: Promise<FontManifestState> | null = null;
const browserFontCache = new Set<string>();
const shxFontCache = new Set<string>();
const missingFontCache = new Set<string>();

type CadWindowConfig = {
  fontCdnBaseUrl?: string;
  fontManifestApiUrl?: string;
};

function getCadWindowConfig(): CadWindowConfig {
  return (window as Window & { CAD_CONFIG?: CadWindowConfig }).CAD_CONFIG ?? {};
}

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "") + "/";
}

function getFontCdnBaseUrl(): string {
  const configured = getCadWindowConfig().fontCdnBaseUrl?.trim();
  return configured ? normalizeBaseUrl(configured) : DEFAULT_FONT_CDN_BASE_URL;
}

function getFontManifestApiUrl(): string {
  const configured = getCadWindowConfig().fontManifestApiUrl?.trim();
  return configured || DEFAULT_FONT_MANIFEST_API_URL;
}

function normalizeFontKey(name: string): string {
  return name.trim().toLowerCase();
}

function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, "");
}

async function getFontManifest(): Promise<FontManifestState> {
  if (!manifestPromise) {
    manifestPromise = (async () => {
      const map = new Map<string, string>();
      try {
        const response = await fetch(getFontManifestApiUrl(), { cache: "force-cache" });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const entries = (await response.json()) as FontManifestEntry[];
        for (const entry of entries) {
          if (typeof entry === "string") {
            map.set(normalizeFontKey(entry), entry);
            continue;
          }

          if (!entry?.name) {
            continue;
          }

          if (entry.type && entry.type !== "file") {
            continue;
          }

          const manifestKey = entry.key?.trim() ? normalizeFontKey(entry.key) : normalizeFontKey(entry.name);
          map.set(manifestKey, entry.name);
          map.set(normalizeFontKey(entry.name), entry.name);
        }
        return { map, loaded: true };
      } catch (error) {
        console.warn("[cad-font-loader] 加载字体清单失败，将回退到文件名猜测:", error);
        return { map, loaded: false };
      }
    })();
  }
  return manifestPromise;
}

async function resolveRemoteFontFilename(name: string, extensions: string[]): Promise<string | null> {
  const trimmed = name.trim();
  if (!trimmed) {
    return null;
  }

  const manifestState = await getFontManifest();
  const manifest = manifestState.map;
  const rawCandidates = new Set<string>([
    trimmed,
    stripExtension(trimmed),
    normalizeFontKey(trimmed),
    stripExtension(normalizeFontKey(trimmed)),
  ]);

  for (const candidate of [...rawCandidates]) {
    for (const ext of extensions) {
      rawCandidates.add(candidate.endsWith(ext) ? candidate : `${candidate}${ext}`);
    }
  }

  for (const candidate of rawCandidates) {
    const resolved = manifest.get(normalizeFontKey(candidate));
    if (resolved) {
      return resolved;
    }
  }

  if (manifestState.loaded) {
    return null;
  }

  for (const candidate of rawCandidates) {
    if (/\.[^.]+$/.test(candidate)) {
      return candidate;
    }
  }

  return null;
}

async function fetchFontArrayBuffer(fileName: string): Promise<ArrayBuffer | null> {
  const cacheKey = normalizeFontKey(fileName);
  if (missingFontCache.has(cacheKey)) {
    return null;
  }

  try {
    const response = await fetch(`${getFontCdnBaseUrl()}${encodeURIComponent(fileName)}`, {
      cache: "force-cache",
      mode: "cors",
    });
    if (!response.ok) {
      missingFontCache.add(cacheKey);
      return null;
    }
    return await response.arrayBuffer();
  } catch (error) {
    console.warn(`[cad-font-loader] 加载远程字体失败: ${fileName}`, error);
    missingFontCache.add(cacheKey);
    return null;
  }
}

async function loadBrowserFontFamily(familyName: string, fileName: string): Promise<boolean> {
  const normalizedFamily = familyName.trim();
  if (!normalizedFamily) {
    return false;
  }

  const cacheKey = `${normalizeFontKey(normalizedFamily)}|${normalizeFontKey(fileName)}`;
  if (browserFontCache.has(cacheKey)) {
    return true;
  }

  const buffer = await fetchFontArrayBuffer(fileName);
  if (!buffer) {
    return false;
  }

  const fontFace = new FontFace(normalizedFamily, buffer, {
    style: "normal",
    weight: "400",
    display: "swap",
  });
  try {
    await fontFace.load();
    document.fonts.add(fontFace);
    browserFontCache.add(cacheKey);
    return true;
  } catch (error) {
    console.warn(`[cad-font-loader] 浏览器字体注册失败: ${normalizedFamily}`, error);
    return false;
  }
}

async function ensureBrowserFont(style: mxTextStyle): Promise<boolean> {
  const filename = style.filename?.trim?.() ?? "";
  const fontname = style.fontname?.trim?.() ?? "";
  const requestedName = filename || fontname;
  if (!requestedName) {
    return false;
  }

  const resolvedFile = await resolveRemoteFontFilename(requestedName, [".ttf", ".woff", ".woff2", ".otf"]);
  const finalFile = resolvedFile ?? DEFAULT_BROWSER_FONT_FALLBACK;
  if (!resolvedFile && normalizeFontKey(requestedName) !== normalizeFontKey(DEFAULT_BROWSER_FONT_FALLBACK)) {
    console.warn(`[cad-font-loader] 字体 ${requestedName} 未找到，已回退到 ${DEFAULT_BROWSER_FONT_FALLBACK}`);
  }

  const aliases = new Set(
    [requestedName, stripExtension(requestedName), fontname, stripExtension(fontname), filename, stripExtension(filename)].filter(Boolean)
  );

  let loaded = false;
  for (const alias of aliases) {
    const ok = await loadBrowserFontFamily(alias, finalFile);
    loaded = loaded || ok;
  }
  return loaded;
}

async function ensureShxFont(
  module: CADModule,
  database: mxDwgDatabase,
  requestedName: string,
  fallbackFileName: string
): Promise<boolean> {
  const resolvedFile = await resolveRemoteFontFilename(requestedName, [".shx"]);
  const finalFile = resolvedFile ?? fallbackFileName;
  if (!resolvedFile && normalizeFontKey(requestedName) !== normalizeFontKey(fallbackFileName)) {
    console.warn(`[cad-font-loader] SHX 字体 ${requestedName} 未找到，已回退到 ${fallbackFileName}`);
  }

  const cacheKey = normalizeFontKey(finalFile);
  if (shxFontCache.has(cacheKey)) {
    return true;
  }

  const buffer = await fetchFontArrayBuffer(finalFile);
  if (!buffer) {
    return false;
  }

  const dataPtr = module._malloc(BigInt(buffer.byteLength)) as unknown as bigint;
  try {
    const target = new Uint8Array(module.HEAPU8.buffer, Number(dataPtr), buffer.byteLength);
    target.set(new Uint8Array(buffer));
    database.setShxFileBlob(finalFile, dataPtr, buffer.byteLength);
    shxFontCache.add(cacheKey);
    return true;
  } finally {
    module._free(dataPtr);
  }
}

export async function loadCadRuntimeBaseFont(module: CADModule): Promise<void> {
  const response = await fetch(`${getFontCdnBaseUrl()}simsun.ttf`, {
    cache: "force-cache",
    mode: "cors",
  });
  if (!response.ok) {
    throw new Error(`无法加载远程字体 simsun.ttf: HTTP ${response.status}`);
  }
  const fontArrayBuffer = await response.arrayBuffer();
  await module.JsModule.initFonts(fontArrayBuffer);
}

export async function ensureDatabaseFontsLoaded(
  module: CADModule,
  database: mxDwgDatabase | null
): Promise<LoadedFontResult> {
  if (!database) {
    return { browserFonts: 0, shxFonts: 0 };
  }

  const styles = database.textStyles();
  let browserFonts = 0;
  let shxFonts = 0;
  const touchedShxStyles: mxTextStyle[] = [];

  for (let i = 0; i < styles.size(); i += 1) {
    const style = styles.get(i);
    if (!style) {
      continue;
    }

    const fileName = style.filename?.trim?.() ?? "";
    const bigFontName = style.bigFontFileName()?.trim?.() ?? "";
    const isShxStyle = style.isshxfont || fileName.toLowerCase().endsWith(".shx") || !!bigFontName;

    if (isShxStyle) {
      let loaded = false;
      if (fileName) {
        loaded = (await ensureShxFont(module, database, fileName, DEFAULT_SHX_FONT_FALLBACK)) || loaded;
      }
      if (bigFontName) {
        loaded = (await ensureShxFont(module, database, bigFontName, DEFAULT_BIGFONT_FALLBACK)) || loaded;
      }
      if (loaded) {
        shxFonts += 1;
        touchedShxStyles.push(style);
      }
    } else {
      const loaded = await ensureBrowserFont(style);
      if (loaded) {
        browserFonts += 1;
      }
    }
  }

  if (touchedShxStyles.length > 0) {
    database.clearShxStyleCache();
    for (const style of touchedShxStyles) {
      style.initShapeShx(database);
    }
  }

  return { browserFonts, shxFonts };
}
