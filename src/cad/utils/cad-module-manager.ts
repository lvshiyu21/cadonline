/**
 * CAD 模块管理器
 * 单例模式，确保整个应用只加载一次 CAD 模块
 */

import { MainModule } from '@cad/lib/webcanvas';
import { CADModule, loadCADModule } from './wasm-loader';
import { cadEventBus } from './cadEventBus';
import { CADApplicationCallback } from './cadApplicationCallback';
import { loadCadRuntimeBaseFont } from './cad-font-loader';
 

/**
 * 继承 CADApplicationCallback，将回调事件转发到 cadEventBus
 */
class UICADCallback extends CADApplicationCallback {
  protected onShowMessage(message: string): void {
    cadEventBus.emit('output', message);
  }
  protected onSetCommandPrompt(prompt: string): void {
    super.onSetCommandPrompt(prompt); // 保留 inputType 判断逻辑
    cadEventBus.emit('prompt', prompt);
  }
  protected onResetPrompt(): void {
    super.onResetPrompt();
    cadEventBus.emit('prompt', '');
  }
}

/** public 下字体：相对当前页面解析，与 CADViewer 内逻辑一致 */
function resolvePublicAssetUrl(path: string): string {
  const name = path.replace(/^\//, '');
  return new URL(name, document.baseURI).href;
}

class CADModuleManager {
  private static instance: CADModuleManager | null = null;
  private modulePromise: Promise<CADModule> | null = null;
  private moduleInstance: MainModule | null = null;
  private cadCallback: UICADCallback | null = null;

  /** JsModule.initApp 全局只需成功执行一次；重复进入 CAD 页若再次 initApp 会长时间卡住（WebGPU 等） */
  private jsRuntimeReadyPromise: Promise<void> | null = null;
  /** 字体 fetch + initFonts 同样只需一次 */
  private fontsInitPromise: Promise<void> | null = null;

  private constructor() {}

  /**
   * 获取单例实例
   */
  static getInstance(): CADModuleManager {
    if (!CADModuleManager.instance) {
      CADModuleManager.instance = new CADModuleManager();
    }
    return CADModuleManager.instance;
  }


  /**
   * 获取 CAD 模块实例
   * 如果已经加载，返回已加载的实例
   * 如果正在加载，返回同一个 Promise
   * 如果未加载，开始加载
   */
  async getModule(): Promise<CADModule> {
    // 如果已经有实例，直接返回
    if (this.moduleInstance) {
      return this.moduleInstance;
    }

    // 如果正在加载，返回同一个 Promise
    if (this.modulePromise) {
      return this.modulePromise;
    }

    // 开始加载
    this.modulePromise = loadCADModule().then((module) => {
      this.moduleInstance = module;

      // 使用 UICADCallback 注册回调（构造函数内部已调用 setCallback）
      this.cadCallback = new UICADCallback(module);

      return module;
    });

    return this.modulePromise;
  }

  /**
   * 获取已加载的模块实例（如果已加载）
   * 如果未加载，返回 null
   */
  getModuleSync(): CADModule | null {
    return this.moduleInstance;
  }

  getCadCallback(): UICADCallback | null {
    return this.cadCallback;
  }

  /**
   * 在 WASM initApp 完成后初始化 CAD 回调
   * 某些绑定（如 mxApplicationCallback.implement）在 initApp 前不可用
   */
  initCadCallback(): UICADCallback | null {
    if (!this.moduleInstance) {
      return null;
    }
    if (this.cadCallback) {
      return this.cadCallback;
    }
    try {
      this.cadCallback = new UICADCallback(this.moduleInstance);
      return this.cadCallback;
    } catch (error) {
      console.error('[cad-module-manager] 初始化 CAD 回调失败:', error);
      return null;
    }
  }

  /**
   * 检查模块是否已加载
   */
  isLoaded(): boolean {
    return this.moduleInstance !== null;
  }

  /**
   * 确保 WASM Js 运行时已完成 initApp（单例级，整页生命周期内只跑一次）
   */
  ensureJsRuntimeReady(module: CADModule): Promise<void> {
    if (!this.jsRuntimeReadyPromise) {
      this.jsRuntimeReadyPromise = new Promise<void>((resolve, reject) => {
        try {
          module.JsModule.initApp(() => resolve());
        } catch (e) {
          reject(e);
        }
      }).catch((err) => {
        this.jsRuntimeReadyPromise = null;
        return Promise.reject(err);
      });
    }
    return this.jsRuntimeReadyPromise;
  }

  /**
   * 加载 simsun 并调用 initFonts（单例级只尝试一次，失败仅打日志）
   */
  ensureFontsInitialized(module: CADModule): Promise<void> {
    if (!this.fontsInitPromise) {
      this.fontsInitPromise = (async () => {
        try {
          const fontUrl = resolvePublicAssetUrl('simsun.ttf');
          const fontResponse = await fetch(fontUrl);
          if (fontResponse.ok) {
            const fontArrayBuffer = await fontResponse.arrayBuffer();
            await module.JsModule.initFonts(fontArrayBuffer);
          } else {
            await loadCadRuntimeBaseFont(module);
          }
        } catch (error) {
          console.error('[cad-module-manager] 加载基础字体失败:', error);
        }
      })();
    }
    return this.fontsInitPromise;
  }
}

// 导出单例实例的获取函数
export function getCADModule(): Promise<CADModule> {
  return CADModuleManager.getInstance().getModule();
}

// 导出同步获取函数
export function getCADModuleSync(): CADModule | null {
  return CADModuleManager.getInstance().getModuleSync();
}

// 导出 CAD 回调实例（用于 handleUserString / handleUserPoint）
export function getCadCallback(): UICADCallback | null {
  return CADModuleManager.getInstance().getCadCallback();
}

/**
 * 在 WASM initApp 完成后调用，确保回调实现可用
 */
export function initCadCallback(): UICADCallback | null {
  return CADModuleManager.getInstance().initCadCallback();
}

/** initApp 仅首次 await；之后瞬间 resolve */
export function ensureJsRuntimeReady(module: CADModule): Promise<void> {
  return CADModuleManager.getInstance().ensureJsRuntimeReady(module);
}

/** 字体仅首次加载 */
export function ensureFontsInitialized(module: CADModule): Promise<void> {
  return CADModuleManager.getInstance().ensureFontsInitialized(module);
}

/** 浏览器兼容性检测（JSPI + WebGPU），返回缺失项列表，空数组表示兼容 */
export function checkBrowserCompatibility(): string[] {
  const missing: string[] = [];
  if (typeof (WebAssembly as any).Suspending !== 'function') {
    missing.push('WebAssembly JSPI（Promise Integration）');
  }
  if (!(navigator as any).gpu) {
    missing.push('WebGPU');
  }
  return missing;
}
