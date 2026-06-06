/**
 * WebAssembly 模块加载器
 * 用于加载 webcanvas WASM 模块
 */

import wasmUrl from '@cad/lib/webcanvas.wasm?url';
import type { MainModule } from '@cad/lib/webcanvas';

// CADModule 类型映射到 webcanvas.d.ts 的 MainModule
export type CADModule = MainModule;

/**
 * 加载 WASM 模块
 * wasm 通过 ?url 导入，生产构建会带内容 hash，避免浏览器长期缓存旧版本
 */
export async function loadCADModule(): Promise<CADModule> {
  try {
    // 路径必须是字面量，Vite 才能打包为带 hash 的 chunk；变量路径会退化为运行时请求 dist/lib/
    const moduleFactory = await import('../lib/webcanvas.js');
    const Module = await moduleFactory.default({
      locateFile: (file: string, scriptDirectory: string) => {
        if (file.endsWith('.wasm')) {
          return wasmUrl;
        }
        return scriptDirectory + file;
      },
    });
    return Module as CADModule;
  } catch (error) {
    console.error('加载 WASM 模块失败:', error);
    throw new Error(`无法加载 WASM 模块: ${error}`);
  }
}

 

/**
 * 读取文件为 ArrayBuffer
 */
export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

