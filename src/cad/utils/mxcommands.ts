/**
 * 自定义命令定义和注册
 * 参考 cpp/xddesign/src/mxcommands.cpp
 * 
 * 使用方法：
 * ```typescript
 * import { registerCustomCommands } from '@cad/utils/mxcommands';
 * 
 * const Module = await getCADModule();
 * registerCustomCommands(Module);
 * ```
 */

import type { mxCadMap, mxVariant, mxPoint } from '@cad/lib/webcanvas';
import axios from 'axios';
import pako from 'pako';
import { getCADModuleSync } from './cad-module-manager';
import { CadUtils } from './CadUtils';
import { CADModule } from './wasm-loader.js';
import { invalidateCadCommandCache } from '@cad/constants/cad-commands';
import { cadEventBus } from './cadEventBus';
import { getServerUrl } from './config';
import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from './ycApi';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';

/** 与路由/App 中云盘文件码一致（20 位字母数字） */
const CLOUD_FILE_CODE_RE = /^[A-Za-z0-9]{20}$/;
const WASM_EXPORT_DIR = '/tmp/cad-exports';
const LOCAL_SERVICE_UNAVAILABLE_HINT = '本地 CAD 服务不可达，请确认本地 webviewer/C++ 服务已启动。';

type SaveFilePickerWindow = Window & {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
};

function normalizeDwgFileName(fileName: string | null | undefined): string {
  const rawName = (fileName || 'drawing.dwg').trim() || 'drawing.dwg';
  const normalized = rawName.toLowerCase().endsWith('.dwg') ? rawName : `${rawName}.dwg`;
  return normalized.replace(/[\\/:*?"<>|]+/g, '_');
}

async function writeBlobToLocal(blob: Blob, fileName: string): Promise<void> {
  const pickerWindow = window as SaveFilePickerWindow;
  if (typeof pickerWindow.showSaveFilePicker === 'function') {
    const filePicker = await pickerWindow.showSaveFilePicker({
      suggestedName: fileName,
      types: [
        {
          description: 'DWG drawing',
          accept: {
            'application/acad': ['.dwg'],
          },
        },
      ],
    });
    const writable = await filePicker.createWritable();
    await writable.write(blob);
    await writable.close();
    return;
  }

  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function saveLocalDwgFromDatabase(map: mxCadMap): Promise<void> {
  const Module = getCADModuleSync();
  if (!Module) {
    throw new Error('CAD 模块未初始化');
  }

  const database = map.database();
  if (!database) {
    throw new Error('当前图纸数据库不可用');
  }

  const fileName = normalizeDwgFileName(saveCommandContext.currentFile);
  const exportPath = `${WASM_EXPORT_DIR}/${fileName}`;
  try {
    Module.FS.mkdirTree(WASM_EXPORT_DIR, 0o777);
  } catch {
    // ignore
  }

  const pathInfo = Module.FS.analyzePath(exportPath, true);
  if (pathInfo.exists) {
    Module.FS.unlink(exportPath);
  }

  const saved = database.saveFile(Module.DwgSaveType.kDwg, exportPath, Module.DwgVersion.Dwg2018);
  if (!saved) {
    throw new Error('底层 DWG 导出失败');
  }

  const exportedBytes = Module.FS.readFile(exportPath) as Uint8Array;
  if (!exportedBytes || exportedBytes.length === 0) {
    throw new Error('导出的 DWG 文件为空');
  }

  const blob = new Blob([exportedBytes], { type: 'application/acad' });
  await writeBlobToLocal(blob, fileName);
  saveCommandContext.currentFile = fileName;
  saveCommandContext.setCurrentFile?.(fileName);
}

function buildCompressedWebcadFormData(map: mxCadMap): { formData: FormData; webcadFilename: string } {
  const webcadBuffer = map.saveDwgBuffer();
  const bufLen =
    webcadBuffer &&
    (ArrayBuffer.isView(webcadBuffer)
      ? webcadBuffer.byteLength
      : (webcadBuffer as ArrayBuffer).byteLength);
  if (!webcadBuffer || bufLen === 0) {
    throw new Error('导出失败：无绘图数据可导出');
  }

  const arr = ArrayBuffer.isView(webcadBuffer)
    ? new Uint8Array(webcadBuffer.buffer, webcadBuffer.byteOffset, webcadBuffer.byteLength)
    : new Uint8Array(webcadBuffer);
  const compressedWebcad = pako.gzip(arr);
  const webcadFilename =
    saveCommandContext.cachedWebcadFilename ||
    saveCommandContext.currentFile ||
    'drawing.webcad';

  const formData = new FormData();
  const webcadBlob = new Blob([compressedWebcad], { type: 'application/octet-stream' });
  formData.append('file', webcadBlob, webcadFilename);
  formData.append('ismodify', 'true');
  formData.append('dwgversion', 'DWG2013');
  return { formData, webcadFilename };
}

async function saveViaLocalServer(map: mxCadMap, formData: FormData, serverUrl?: string): Promise<void> {
  const fileName = normalizeDwgFileName(saveCommandContext.currentFile);
  await axios.post(`${serverUrl || getServerUrl()}/api/upload/savewebcad`, formData);
  saveCommandContext.currentFile = fileName;
  saveCommandContext.setCurrentFile?.(fileName);
  map.showMessage(`已保存到本地服务: ${fileName}`);
  saveCommandContext.onComplete(`已保存到本地服务: ${fileName}`);
}

function formatSaveRequestError(error: unknown, preferLocalServiceHint = false): string {
  if (axios.isAxiosError(error)) {
    if (!error.response && preferLocalServiceHint) {
      return LOCAL_SERVICE_UNAVAILABLE_HINT;
    }
    if (error.response?.data) {
      try {
        const data = error.response.data;
        if (typeof data === 'string') {
          return data;
        }
        if (data instanceof ArrayBuffer) {
          return new TextDecoder().decode(data);
        }
        if (typeof Blob !== 'undefined' && data instanceof Blob) {
          return '[Blob error response]';
        }
        return new TextDecoder().decode(data instanceof Uint8Array ? data : new Uint8Array(data));
      } catch {
        return error.response.statusText || String(error);
      }
    }
    return error.message || String(error);
  }
  return error instanceof Error ? error.message : String(error);
}

/**
 * 示例选择命令：newselect
 * 使用前端 CadUtils.getFeature 实现一次简单拾取，并打印结果
 */
/**
 * Save 命令的调用上下文（用于传递 currentFile 和状态回调）
 * 由 CADViewer 在调用前设置
 */
let saveCommandContext: {
  currentFile: string | null;
  cachedWebcadFilename?: string | null;
  serverUrl?: string;
  /** 云盘图纸保存：非空时走 Java `/api/v1/files/{fileCode}/save`，不写回 DWG 到浏览器 */
  cloudFileCode?: string | null;
  setCurrentFile?: (fileName: string) => void;
  onComplete: (status: string) => void;
  setLoading?: (loading: boolean) => void;
} = {
  currentFile: null,
  onComplete: () => {},
};

export function setSaveCommandContext(ctx: {
  currentFile: string | null;
  cachedWebcadFilename?: string | null;
  serverUrl?: string;
  cloudFileCode?: string | null;
  setCurrentFile?: (fileName: string) => void;
  onComplete: (status: string) => void;
  setLoading?: (loading: boolean) => void;
}): void {
  saveCommandContext = ctx;
}

/**
 * 保存 DWG 命令
 * 通过服务端导出 DWG 文件并触发下载
 */
async function saveCommand(map: mxCadMap | null, _variant: mxVariant): Promise<void> {
  if (!map) {
    return;
  }

  const { serverUrl, setLoading, cloudFileCode } = saveCommandContext;

  if (cadBuildCapabilities.saveStrategy === 'browser') {
    try {
      setLoading?.(true);
      map.showMessage('正在保存本地图纸...');
      await saveLocalDwgFromDatabase(map);
      map.showMessage(`DWG 文件已保存: ${saveCommandContext.currentFile || 'drawing.dwg'}`);
      saveCommandContext.onComplete(`DWG 保存成功: ${saveCommandContext.currentFile || 'drawing.dwg'}`);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      map.showMessage(`保存 DWG 失败: ${errMsg}`);
      saveCommandContext.onComplete(`保存 DWG 失败: ${errMsg}`);
    } finally {
      setLoading?.(false);
    }
    return;
  }

  let formData: FormData;
  try {
    formData = buildCompressedWebcadFormData(map).formData;
  } catch (error) {
    map.showMessage(error instanceof Error ? error.message : String(error));
    return;
  }

  if (cadBuildCapabilities.saveStrategy === 'local-server') {
    try {
      setLoading?.(true);
      map.showMessage('正在保存到本地服务...');
      await saveViaLocalServer(map, formData, serverUrl);
    } catch (error) {
      const errMsg = formatSaveRequestError(error, true);
      map.showMessage(`保存到本地服务失败: ${errMsg}`);
      saveCommandContext.onComplete(`保存到本地服务失败: ${errMsg}`);
    } finally {
      setLoading?.(false);
    }
    return;
  }

  const code = cloudFileCode && CLOUD_FILE_CODE_RE.test(cloudFileCode) ? cloudFileCode : null;
  if (code) {
    try {
      setLoading?.(true);
      map.showMessage('正在保存到云端…');
      const apiBase = getYcApiBase().replace(/\/+$/, '');
      const token =
        typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
      if (!token) {
        map.showMessage('保存到云端需要先登录');
        return;
      }
      await axios.post(`${apiBase}/api/v1/files/${encodeURIComponent(code)}/save`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      map.showMessage('已保存到云端');
      saveCommandContext.onComplete('已保存到云端');
      return;
    } catch (error: unknown) {
      let errMsg = formatSaveRequestError(error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        try {
          localStorage.removeItem(YC_ACCESS_TOKEN_KEY);
        } catch {
          /* ignore */
        }
        errMsg = '登录已过期，请重新登录后再保存';
      }
      map.showMessage(`保存到云端失败: ${errMsg}`);
      saveCommandContext.onComplete(`保存到云端失败: ${errMsg}`);
      return;
    } finally {
      setLoading?.(false);
    }
  }

  try {
    setLoading?.(true);
    map.showMessage('正在导出 DWG 文件...');

    const apiBase = getYcApiBase().replace(/\/+$/, '');
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
    const url1 =
      token && apiBase
        ? `${apiBase}/api/v1/cad/export/dwg`
        : `${serverUrl || getServerUrl()}/api/upload/exportDwg`;
    const response = await axios.post(url1, formData, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    const dwgFilename = response.headers['x-filename'] || 'export.dwg';
    const dwgBlob = new Blob([response.data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(dwgBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = dwgFilename;
    a.click();
    URL.revokeObjectURL(url);

    map.showMessage(`DWG 文件已导出: ${dwgFilename}`);
    saveCommandContext.onComplete(`DWG 文件已导出: ${dwgFilename}`);
  } catch (error: unknown) {
    const errMsg = formatSaveRequestError(error);
    map.showMessage(`导出 DWG 失败: ${errMsg}`);
    saveCommandContext.onComplete(`导出 DWG 失败: ${errMsg}`);
  } finally {
    setLoading?.(false);
  }
}

async function newSelectCommand(map: mxCadMap | null, _variant: mxVariant): Promise<void> {
  if (!map) return;

  const Module = getCADModuleSync();
  if (!Module) return;

  const factory = Module.mxCommandFactory.instance();
  if (!factory) {
    console.error('[Command] newselect: CommandFactory 不可用');
    return;
  }

  try {
    // 让用户在图上点一个位置，作为拾取点
    factory.getPoint('指定拾取点:');
    const pointResult = await factory.go();
    const status = pointResult.status();
    if (status.value !== Module.CommandStatus.eOK.value) {
      return;
    }

    const mapPosVariant = pointResult.value();
    const mapPos: mxPoint = mapPosVariant.toPoint();

    // 使用 CadUtils 在此点附近做拾取
    const picked = CadUtils.getFeature(map, mapPos);
    if (!picked) {
      console.log('[Command] newselect: 未选中任何对象');
      return;
    }
    let clone_shape=picked.clone();

    if (!clone_shape) {
      console.error('[Command] newselect: 克隆对象失败');
      return;
    }

    clone_shape.color = Module.mxColor.fromRgb(255, 0, 0);
    
    //高亮对象;
    map.addOverlayShape(clone_shape);
   
    const typeName = picked.shapeTypeName?.() ?? '<unknown>';
    console.log('[Command] newselect: 选中对象类型 =', typeName);
  } catch (error) {
    console.error('[Command] newselect: 执行失败', error);
  }
}
 

 

 

 

/**
 * 注册所有自定义命令
 * @param Module CAD 模块实例
 */
export function registerCustomCommands(Module: CADModule): void {
  const moduleWithFlag = Module as CADModule & { __customCommandsRegistered?: boolean };
  if (moduleWithFlag.__customCommandsRegistered) {
    return;
  }

  if (!Module.mxCommandFactory || typeof Module.mxCommandFactory.instance !== 'function') {
    console.warn('[mxcommands] CommandFactory 尚未就绪，跳过命令注册');
    return;
  }

  const factory = Module.mxCommandFactory.instance();
  if (!factory) {
    console.error('[mxcommands] CommandFactory 实例不可用');
    return;
  }
  const defaultCommandFlags = new Module.CommandFlags(Module.CommandFlag.CommandNone.value);

  const customCommands: Array<{ name: string; fn: typeof newSelectCommand; desc: string }> = [
    { name: 'newselect', fn: newSelectCommand, desc: '选择图元' },
    { name: 'save', fn: saveCommand, desc: '保存图纸' },
  ];

  for (const { name, fn, desc } of customCommands) {
    factory.registerCommand(name, fn, desc, defaultCommandFlags);
    factory.findCommand(name)?.setDesc(desc);
  }
  moduleWithFlag.__customCommandsRegistered = true;

  invalidateCadCommandCache();
  cadEventBus.emit('commands-changed', '');

  console.log('[mxcommands] 自定义命令注册完成');
}

 
