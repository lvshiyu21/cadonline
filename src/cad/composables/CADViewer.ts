/**
 * CAD 查看器类
 * 封装 mxcadmap 的使用逻辑
 */

import { reactive, type Ref } from 'vue';
import axios from 'axios';
import pako from 'pako';
import {
  ensureFontsInitialized,
  ensureJsRuntimeReady,
  getCADModule,
} from '@cad/utils/cad-module-manager';
import { ensureDatabaseFontsLoaded } from '@cad/utils/cad-font-loader';
import { registerCustomCommands, setSaveCommandContext } from '@cad/utils/mxcommands';
import { CADModule, readFileAsArrayBuffer } from '@cad/utils/wasm-loader';
import type { LineWeight, mxCadMap, mxEventObject, SwigDirector_mxIEventListener } from '@cad/lib/webcanvas';
import { getServerUrl } from '@cad/utils/config';
import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from '@cad/utils/ycApi';
import { emitCadMapSelectChange, emitCadMapClearSelection } from '@cad/utils/cad-map-selection-bridge';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';
import { getCadCloudOpenUrl } from '@cad/utils/cadCloudOpen';
import { uploadDrawingToCloud } from '@cad/utils/uploadCloudDrawing';

/** 与后端 /api/upload/newproject 默认 template 参数一致 */
const DEFAULT_NEW_PROJECT_TEMPLATE = 'standrad.dwg';
const LOCAL_LOAD_RENDER_DELAY_MS = 50;
const LOCAL_SERVICE_UNAVAILABLE_HINT = '本地 CAD 服务不可达，请确认本地 webviewer/C++ 服务已启动。';

export interface ViewerState {
  isLoading: boolean;
  status: string;
  currentFile: string | null;
}

/**
 * CAD 查看器类
 */
export class CADViewer {
  private canvasRef: Ref<HTMLCanvasElement | null>;
  public state: ViewerState;

  private Module: CADModule | null = null;
  private map: mxCadMap | null = null;
  private animationFrameId: number | null = null;
  private isRendering = false;
  private currentLayer: string = '0';
  private currentScale: number = 1.0;
  /** 从路由传入：云盘打开时的 20 位 fileCode，保存时走 Java 写 MinIO */
  private cloudFileCode: string | null = null;
  /** 挂在 mxCadMap 上，统一转发 select_change / clear_selection */
  private mapEventsListener: SwigDirector_mxIEventListener | null = null;

  constructor(canvasRef: Ref<HTMLCanvasElement | null>) {
    this.canvasRef = canvasRef;
    this.state = reactive<ViewerState>({
      isLoading: false,
      status: '正在初始化...',
      currentFile: null,
    });
  }

  /**
   * 初始化查看器
   * @param callback 初始化完成后的回调函数
   */
  async initialize(callback?: () => void): Promise<boolean> {
    try {
      this.state.isLoading = true;
      this.state.status = '正在加载 WebAssembly 模块...';
      this.Module = await getCADModule();
      if (!this.Module) {
        return false;
      }

      // initApp / 字体在模块管理器中单例化，避免 SPA 再次进入 CAD 时重复初始化 WebGPU 与重复 fetch 字体
      await ensureJsRuntimeReady(this.Module);
      registerCustomCommands(this.Module);
      await ensureFontsInitialized(this.Module);

      // 创建 mxCadMap 实例
      this.map = this.Module.mxCadMap.createObject();

      if (!this.map) {
        return false;
      }
      this.map.setBackgroundColor(this.Module.mxColor.fromRgb(30, 30, 47));

      // 从后端加载默认模板（失败则保持空白图纸）,带上账号之后不需要了.
      // await this.loadNewProjectTemplate();

      // 确保存在默认图层 0（模板通常已有 0；无模板时补全）
      this.ensureDefaultLayer();

      this.attachMapEventListeners();

      this.state.status = '初始化完成';
      this.state.isLoading = false;

      // 调用回调函数
      if (callback) {
        callback();
      }

      return true;
    } catch (error) {
      console.error('初始化失败:', error);
      this.state.status = `初始化失败: ${error}`;
      this.state.isLoading = false;
      throw error;
    }
  }

  /**
   * 绑定当前 canvas 并应用与首次启动一致的 snap 默认设置
   */
  private bindCanvasAndSnapDefaults(): void {
    if (!this.map || !this.canvasRef.value || !this.Module) return;
    this.map.bindCanvas(
      `#${this.canvasRef.value.id}`,
      this.canvasRef.value.clientWidth,
      this.canvasRef.value.clientHeight
    );
    try {
      const snapSettings = this.Module.mxSnapSettings.instance();
      if (snapSettings) {
        snapSettings.setFlag(this.Module.SnapMode.Grid, false);
        snapSettings.snapenable = true;
      }
    } catch {
      /* ignore */
    }
  }

  /**
   * 启动渲染
   */
  startRender(): void {
    if (!this.map || !this.canvasRef.value) return;
    if (this.isRendering) return;

    try {
      this.bindCanvasAndSnapDefaults();

      // 启动渲染循环
      this.isRendering = true;
      this.renderFrame();
    } catch (error) {
      console.error('启动渲染失败:', error);
      this.state.status = `启动渲染失败: ${error}`;
    }
  }

  private detachMapEventListenersFromMap(map: mxCadMap | null): void {
    if (!map || map.isDeleted() || !this.mapEventsListener) return;
    try {
      map.removeListener(this.mapEventsListener, 'select_change');
    } catch {
      /* ignore */
    }
    try {
      map.removeListener(this.mapEventsListener, 'clear_selection');
    } catch {
      /* ignore */
    }
  }

  private ensureMapEventsListenerImpl(): void {
    if (!this.Module || this.mapEventsListener) return;
    type ListenerFactory = typeof this.Module.mxIEventListener & {
      implement: (impl: { invoke: (evt: mxEventObject | null) => void }) => SwigDirector_mxIEventListener;
    };
    this.mapEventsListener = (this.Module.mxIEventListener as ListenerFactory).implement({
      invoke: (evt: mxEventObject | null) => {
        if (!evt) return;
        const map = this.map;
        if (!map || map.isDeleted()) return;
        const name = evt.eventName();
        if (name === 'select_change') {
          emitCadMapSelectChange({ map, event: evt });
        } else if (name === 'clear_selection') {
          emitCadMapClearSelection({ map, event: evt });
        }
      },
    });
  }

  /** 在当前 this.map 上注册与选择相关的事件（select_change、clear_selection） */
  private attachMapEventListeners(): void {
    if (!this.map || !this.Module || this.map.isDeleted()) return;
    this.ensureMapEventsListenerImpl();
    if (!this.mapEventsListener) return;
    try {
      this.map.addListener('select_change', this.mapEventsListener);
    } catch (e) {
      console.warn('mxCadMap 注册 select_change 失败:', e);
    }
    try {
      this.map.addListener('clear_selection', this.mapEventsListener);
    } catch (e) {
      console.warn('mxCadMap 注册 clear_selection 失败:', e);
    }
  }

  /**
   * 渲染循环
   */
  private renderFrame(): void {
    if (!this.map || !this.isRendering) return;

    // 调用 frame() 方法渲染一帧
    this.map.frame();

    // 继续下一帧
    this.animationFrameId = requestAnimationFrame(() => this.renderFrame());
  }

  /**
   * 停止渲染循环
   */
  stopRender(): void {
    this.isRendering = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * 解压后端返回的 gzip WebCAD 载荷为几何字节块
   */
  private ungzipWebCadPayload(compressed: ArrayBuffer): Uint8Array {
    return pako.ungzip(new Uint8Array(compressed));
  }

  /**
   * 将已解压的几何数据写入当前 mxCadMap（不含 regen / 视图）
   */
  private loadGeoDataIntoMap(geoData: Uint8Array): void {
    if (!this.map || !this.Module) {
      throw new Error('查看器未初始化');
    }
    const dataPtr = this.Module._malloc(BigInt(geoData.byteLength));
    const heapU8 = this.Module.HEAPU8;
    if (!heapU8 || !heapU8.buffer) {
      throw new Error('WASM 堆不可用');
    }
    const dataHeap = new Uint8Array(heapU8.buffer, Number(dataPtr), geoData.byteLength);
    dataHeap.set(geoData);
    this.map.loadDwgBuffer(dataPtr as unknown as bigint, geoData.byteLength);
    this.Module._free(dataPtr);
  }

  /** regen 并按视口记录缩放到视图范围 */
  private regenAndZoomToViewBounds(): void {
    if (!this.map) return;
    this.map.regen();
    const viewBounds = this.map.database()?.viewPortRecord().viewBounds();
    if (viewBounds) {
      this.map.zoomToRect(viewBounds);
    }
  }

  /**
   * 从后端拉取新建工程用的模板 DWG（gzip WebCAD），与 /api/upload 返回格式一致。
   * @returns 是否成功加载模板
   */
  async loadNewProjectTemplate(options?: {
    serverUrl?: string;
    /** 对应后端 query 参数 template，默认 standard.dwg */
    template?: string;
  }): Promise<boolean> {
    if (!this.map || !this.Module) {
      return false;
    }
    const base = options?.serverUrl ?? getServerUrl();
    const template = options?.template ?? DEFAULT_NEW_PROJECT_TEMPLATE;
    const url = `${base}/api/upload/newproject?template=${encodeURIComponent(template)}`;

    try {
      this.state.status = '正在加载默认模板...';
      const response = await axios.post(url, null, {
        responseType: 'arraybuffer',
        timeout: 120000,
      });

      const filename =
        (response.headers['x-filename'] as string | undefined) || template;

      this.state.status = '正在解压缩模板数据...';
      const geoData = this.ungzipWebCadPayload(response.data as ArrayBuffer);

      this.state.status = '正在加载模板图形...';
      this.loadGeoDataIntoMap(geoData);
      this.regenAndZoomToViewBounds();

      this.state.currentFile = filename;
      this.state.status = `模板已加载: ${filename}`;
      return true;
    } catch (e) {
      console.warn('加载默认模板失败，使用空白图纸:', e);
      this.state.currentFile = null;
      return false;
    }
  }

  /**
   * 直接加载 gzip 的 WebCAD 二进制（与 POST /api/upload、GET /api/upload/loadSample 响应体一致），
   * 解压后经 map.loadDwgBuffer 写入当前图，不经过 FormData 再上传。
   */
  async loadGzipWebCadBuffer(compressed: ArrayBuffer, displayName?: string): Promise<void> {
    if (!this.map || !this.Module) {
      throw new Error('查看器未初始化');
    }
    try {
      this.state.isLoading = true;
      this.state.status = '正在解压缩数据...';
      const geoData = this.ungzipWebCadPayload(compressed);
      this.state.status = '正在加载图形数据...';
      this.loadGeoDataIntoMap(geoData);
      this.regenAndZoomToViewBounds();
      const name = displayName ?? 'sample';
      this.state.currentFile = name;
      this.state.status = `文件加载成功: ${name}`
    } catch (error) {
      console.error('加载 WebCAD 缓冲区失败:', error);
      this.state.status = `加载失败: ${error}`;
      throw error;
    } finally {
      this.state.isLoading = false;
    }
  }

  /**
   * 按运行模式打开文件。
   * 返回 true 表示图纸已加载到当前查看器；false 表示已交由外部链路处理（如官网版新开标签）。
   */
  async openFile(file: File, serverUrl?: string): Promise<boolean> {
    switch (cadBuildCapabilities.openStrategy) {
      case 'browser':
        await this.loadDWGFileFromLocalBuffer(file);
        return true;
      case 'local-server':
        await this.loadDWGFileViaLocalService(file, serverUrl);
        return true;
      case 'cloud':
        await this.openFileViaCloud(file);
        return false;
      default:
        throw new Error(`未知打开策略: ${String(cadBuildCapabilities.openStrategy)}`);
    }
  }

  /**
   * 兼容旧调用方，委托到统一打开策略。
   */
  async loadDWGFile(file: File, serverUrl?: string): Promise<void> {
    await this.openFile(file, serverUrl);
  }

  private async openFileViaCloud(file: File): Promise<void> {
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
    if (!token) {
      throw new Error('打开本地图纸需要先登录。请从官网用户中心登录后再试。');
    }

    this.state.isLoading = true;
    this.state.status = `正在上传到云盘: ${file.name}`;
    try {
      const item = await uploadDrawingToCloud(file, token);
      const displayName = item.originalName || file.name;
      const openUrl = getCadCloudOpenUrl(item.fileCode, displayName);
      const openedWindow = window.open(openUrl, '_blank');
      if (!openedWindow) {
        throw new Error('无法打开新窗口，请允许本站弹窗后重试。');
      }
      this.state.status = '已在新标签页打开图纸';
    } finally {
      this.state.isLoading = false;
    }
  }

  private async loadDWGFileViaLocalService(file: File, serverUrl?: string): Promise<void> {
    if (!this.map || !this.Module) {
      throw new Error('查看器未初始化');
    }
    try {
      const loadStartTime = performance.now();
      this.state.isLoading = true;
      this.state.status = `正在上传文件: ${file.name}`;

      // 创建 FormData 并上传文件到服务器
      const formData = new FormData();
      // DXF 与 DWG 均直接上传，不压缩
      formData.append('file', file);

      // 上传文件并获取响应（不手动设置 Content-Type，由 axios 自动带 boundary）
      const response = await axios.post(`${serverUrl || getServerUrl()}/api/upload`, formData, {
        responseType: 'arraybuffer',
      });

 

      // 从响应头获取文件名
      const filename = response.headers['x-filename'] || file.name;

      this.state.status = '正在解压缩数据...';

      const geoData = this.ungzipWebCadPayload(response.data as ArrayBuffer);

      this.state.status = '正在加载图形数据...';
      this.loadGeoDataIntoMap(geoData);

      // 记录数据加载完成时间
      const loadEndTime = performance.now();
      const loadTime = (loadEndTime - loadStartTime) / 1000; // 转换为秒
      console.log(`[性能统计] 数据加载时间: ${loadTime.toFixed(2)}秒`);

      // 将数据加载时间输出到命令行信息栏
      this.state.status = `[性能统计] 数据加载时间: ${loadTime.toFixed(2)}秒`;

      // 记录渲染开始时间
      const renderStartTime = performance.now();

      this.regenAndZoomToViewBounds();

      const renderEndTime = performance.now();
      const renderTime = (renderEndTime - renderStartTime) / 1000; // 转换为秒
      const totalTime = loadTime + renderTime;

      console.log(`[性能统计] 渲染时间: ${renderTime.toFixed(2)}秒`);
      console.log(`[性能统计] 总耗时: ${totalTime.toFixed(2)}秒`);

      // 使用延迟确保每条性能统计信息都能被输出到命令行信息栏
      await new Promise<void>((resolve) => {
        setTimeout(() => {
          this.state.status = `[性能统计] 渲染时间: ${renderTime.toFixed(2)}秒`;
          setTimeout(() => {
            this.state.status = `[性能统计] 总耗时: ${totalTime.toFixed(2)}秒`;
            resolve();
          }, 50);
        }, 50);
      });

      this.state.currentFile = filename;
      this.state.status = `文件加载成功: ${filename}`;
      this.state.isLoading = false;

      // 等待一下，确保"文件加载成功"消息被输出
      await new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 50);
      });


      // TODO: 加载图层信息
      // state.value.layers = loadLayersFromMap();
    } catch (error) {
      console.error('加载文件失败:', error);
      const message = this.formatOpenServiceError(error);
      this.state.status = `加载文件失败: ${message}`;
      this.state.isLoading = false;
      throw new Error(message);
    }
  }

  private formatOpenServiceError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        return LOCAL_SERVICE_UNAVAILABLE_HINT;
      }
      if (typeof error.response.data === 'string') {
        return error.response.data;
      }
      if (error.response.statusText) {
        return error.response.statusText;
      }
    }
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return String(error);
  }

  private async loadDWGFileFromLocalBuffer(file: File): Promise<void> {
    if (!this.map || !this.Module) {
      throw new Error('查看器未初始化');
    }

    try {
      const loadStartTime = performance.now();
      this.state.isLoading = true;
      this.state.status = `正在读取文件: ${file.name}`;
      const fileData = await readFileAsArrayBuffer(file);
      const parseStartTime = performance.now();
      this.state.status = '正在解析 DWG 数据...';

      const dataPtr = this.Module._malloc(BigInt(fileData.byteLength)) as unknown as bigint;
      const heapU8 = this.Module.HEAPU8;
      if (!heapU8 || !heapU8.buffer) {
        throw new Error('WASM 堆不可用');
      }

      const dataHeap = new Uint8Array(heapU8.buffer, Number(dataPtr), fileData.byteLength);
      dataHeap.set(new Uint8Array(fileData));

      let loadOK = false;
      try {
        loadOK = await Promise.resolve(this.map.loadDwgFileBuffer(dataPtr, fileData.byteLength));
      } finally {
        this.Module._free(dataPtr);
      }

      if (!loadOK) {
        throw new Error('DWG 解析失败');
      }

      const loadEndTime = performance.now();
      const parseTime = (loadEndTime - parseStartTime) / 1000;
      const readTime = (parseStartTime - loadStartTime) / 1000;
      this.state.status = `[性能统计] 文件读取时间: ${readTime.toFixed(2)}秒`;

      const database = this.map.database();
      if (database) {
        this.state.status = '正在加载图纸字体资源...';
        await ensureDatabaseFontsLoaded(this.Module, database);
      }

      const renderStartTime = performance.now();
      await Promise.resolve(this.map.regen());
      const viewBounds = database?.viewPortRecord().viewBounds();
      if (viewBounds) {
        this.map.zoomToRect(viewBounds);
      }

      const renderEndTime = performance.now();
      const renderTime = (renderEndTime - renderStartTime) / 1000;
      const totalTime = readTime + parseTime + renderTime;

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          this.state.status = `[性能统计] 渲染时间: ${renderTime.toFixed(2)}秒`;
          setTimeout(() => {
            this.state.status = `[性能统计] 数据解析时间: ${parseTime.toFixed(2)}秒`;
            setTimeout(() => {
              this.state.status = `[性能统计] 总耗时: ${totalTime.toFixed(2)}秒`;
              resolve();
            }, LOCAL_LOAD_RENDER_DELAY_MS);
          }, LOCAL_LOAD_RENDER_DELAY_MS);
        }, LOCAL_LOAD_RENDER_DELAY_MS);
      });

      this.state.currentFile = file.name;
      this.state.status = `文件加载成功: ${file.name}`;
    } catch (error) {
      console.error('加载本地图纸失败:', error);
      this.state.status = `加载文件失败: ${error}`;
      throw error;
    } finally {
      this.state.isLoading = false;
    }
  }

   
 

  /**
   * 云盘打开时由父组件设置，与 URL `?fileCode=` 一致；未设置时「保存」仍走本机 C++ 导出下载。
   */
  setCloudFileCode(code: string | null): void {
    this.cloudFileCode = code && /^[A-Za-z0-9]{20}$/.test(code) ? code : null;
  }

  /**
   * 处理窗口大小变化
   */
  handleResize(width: number, height: number): void {
    if (!this.map || !this.canvasRef.value || !this.isRendering) return;

    this.map.resize(width, height);
    this.map.regen();
  }

  /**
   * 适应窗口 - 将视图缩放到适合所有图形
   */
  fit(): void {
    if (!this.map) return;

    const extents = this.map.shapesExtents();
    if (extents && extents.width > 0 && extents.height > 0) {
      this.map.zoomToRect(extents);
      this.map.regen();
    }
  }

  

  /**
   * 执行命令
   */
  async executeCommand(commandName: string): Promise<void> {
    if (!this.map || !this.Module) {
      console.warn('CAD 模块未初始化');
      return;
    }

    try {
      const commandFactory = this.Module.mxCommandFactory.instance();
      if (!commandFactory) {
        return;
      }


      if (commandName === 'save') {
        setSaveCommandContext({
          currentFile: this.state.currentFile,
          cloudFileCode: this.cloudFileCode,
          setCurrentFile: (fileName) => {
            this.state.currentFile = fileName;
          },
          onComplete: (status) => { this.state.status = status; },
          setLoading: (loading) => { this.state.isLoading = loading; },
        });
        const attrs = new this.Module.mxVariant();
        await commandFactory.execCommand('save', this.map, attrs);
        return;
      }

      if (commandName === 'new') {
        commandFactory.resume();
        // 新建：直接清空当前 CAD 图纸内容
        (this.map as unknown as { clear?: () => void }).clear?.();
        this.currentLayer = '0';
        this.state.status = '新建文件完成';
        this.state.currentFile = null;
        return;
      }

      const attributes = new this.Module.mxVariant();

      await commandFactory.execCommand(commandName, this.map, attributes);

      this.map.showMessage(`执行命令: ${commandName}`)
    } catch (error) {
      console.error(`执行命令 ${commandName} 失败:`, error);
      this.map.showMessage(`执行命令失败: ${error}`)
    }
  }

  /**
   * 插入块：先弹出对话框选择块，确定后调用此方法执行 insert 命令并注入块名
   */
  async executeInsertBlock(blockName: string): Promise<void> {
    if (!this.map || !this.Module) {
      this.state.status = 'CAD 模块未初始化';
      return;
    }
    const commandFactory = this.Module.mxCommandFactory.instance();
    if (!commandFactory) return;

    const attrs = new this.Module.DVariantMap();
    const block_name_variant = this.Module.mxVariant.fromString(blockName);
    attrs.set('name', block_name_variant);
    const variant_map = this.Module.mxVariant.fromMap(attrs);
    await commandFactory.execCommand('insert', this.map, variant_map);
  }

  /**
   * 确保存在默认图层 0
   */
  private ensureDefaultLayer(): void {
    if (!this.map || !this.Module) return;
    const database = this.map.database();
    if (!database) return;

    const existing = database.getLayer('0');
    if (!existing) {
      const layer = this.Module.mxLayer.createObject('0');
      if (layer) {
        layer.color = this.Module.mxColor.fromRgb(255, 255, 255);
        layer.off = false;
        layer.frozen = false;
        layer.lock = false;
        database.addLayer(layer);
      }
    } else {
      // 图层 0 已存在时，检查其 RGB 颜色：如果是 (0,0,0)（ACI 索引 7 的原始值），
      // 说明 WASM 用了白/黑自适应色，强制改为白色以便侧边栏正确显示
      const rgb = database.layerRgbColor('0');
      if (rgb) {
        const r = rgb.red();
        const g = rgb.green();
        const b = rgb.blue();
        if (r === 0 && g === 0 && b === 0) {
          existing.color = this.Module.mxColor.fromRgb(255, 255, 255);
          database.modLayer('0');
        }
      }
    }
  }

  /**
   * 创建新图层
   * @param name 图层名称
   * @param colorHex 颜色（十六进制，如 '#ff0000'），默认白色
   * @returns 是否成功
   */
  createLayer(name: string, colorHex?: string): boolean {
    if (!this.map || !this.Module) return false;
    const database = this.map.database();
    if (!database) return false;

    if (database.getLayer(name)) return false; // 已存在

    const layer = this.Module.mxLayer.createObject(name);
    if (!layer) return false;

    if (colorHex && /^#[0-9a-fA-F]{6}$/.test(colorHex)) {
      const r = parseInt(colorHex.slice(1, 3), 16);
      const g = parseInt(colorHex.slice(3, 5), 16);
      const b = parseInt(colorHex.slice(5, 7), 16);
      layer.color = this.Module.mxColor.fromRgb(r, g, b);
    } else {
      layer.color = this.Module.mxColor.fromRgb(255, 255, 255);
    }
    layer.off = false;
    layer.frozen = false;
    layer.lock = false;
    database.addLayer(layer);
    this.map.regen();
    return true;
  }

  /**
   * 删除图层（不能删除图层 0）
   * @param name 图层名称
   * @returns 是否成功
   */
  deleteLayer(name: string): boolean {
    if (name === '0') return false;
    if (!this.map || !this.Module) return false;
    const database = this.map.database();
    if (!database) return false;

    database.removeLayer(name);
    if (this.currentLayer === name) {
      this.currentLayer = '0';
    }
    this.map.regen();
    return true;
  }

  /**
   * 获取当前图层名称
   */
  getCurrentLayer(): string {
    return this.currentLayer;
  }

  /**
   * 设置当前图层
   * @param name 图层名称
   */
  setCurrentLayer(name: string): void {
    if (!name) return;

    // 同步到底层 CAD 引擎的激活图层，保证新建实体等操作使用该图层
    if (this.map) {
      const database = this.map.database();
      const layer = database?.getLayer(name);
      if (!layer) {
        console.warn(`图层不存在，无法设置为当前图层: ${name}`);
        return;
      }
      this.map.setActiveLayerName(name);
    }

    this.currentLayer = name;
  }

  /**
   * 获取 map 实例
   */
  getMap(): mxCadMap | null {
    return this.map;
  }

  /**
   * 获取 Module 实例
   */
  getModule(): CADModule | null {
    return this.Module;
  }

  /**
   * 导出为 PNG/PDF/SVG，调用后端 exportPng/exportPDF/exportSvg 接口
   */
  async exportToFile(
    options: { exportType: 'PNG' | 'PDF' | 'SVG'; fileName: string; width: number; height: number; backgroundColor: string; isBlackWhite: boolean },
    serverUrl?: string
  ): Promise<void> {
    if (!this.map) {
      this.state.status = '导出失败：地图实例未初始化';
      throw new Error('地图实例未初始化');
    }

    const buffer = this.map.saveDwgBuffer();
    if (!buffer || (ArrayBuffer.isView(buffer) && buffer.byteLength === 0)) {
      this.state.status = '导出失败：无绘图数据可导出';
      throw new Error('无绘图数据可导出');
    }

    const arr = ArrayBuffer.isView(buffer) ? new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength) : new Uint8Array(buffer);
    const compressed = pako.gzip(arr);
    const baseName = (options.fileName || 'drawing').replace(/\.[^.]+$/, '');
    const webcadFilename = baseName + '.webcad';

    const formData = new FormData();
    formData.append('file', new Blob([compressed], { type: 'application/octet-stream' }), webcadFilename);
    formData.append('ismodify', 'true');

    const hexToRgbInt = (hex: string): number => {
      const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
      if (!m) return 0xffffff;
      return (parseInt(m[1], 16) << 16) | (parseInt(m[2], 16) << 8) | parseInt(m[3], 16);
    };

    const cppBase = serverUrl || getServerUrl();
    const apiBase = getYcApiBase().replace(/\/+$/, '');
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
    const useOfficialExport = cadBuildCapabilities.exportStrategy === 'backend-with-auth';
    const useLocalServiceExport = cadBuildCapabilities.exportStrategy === 'local-server';
    const viaJava = useOfficialExport && !!(token && apiBase);

    try {
      this.state.isLoading = true;
      this.state.status = `正在导出 ${options.exportType}...`;

      if (cadBuildCapabilities.exportStrategy === 'browser') {
        throw new Error(`纯本地离线版暂不支持浏览器端导出 ${options.exportType}，请使用 local-server 版本。`);
      }

      const authHeaders = viaJava ? { Authorization: `Bearer ${token}` } : undefined;

      if (options.exportType === 'PDF') {
        formData.append('pdf_width', String(options.width));
        formData.append('pdf_height', String(options.height));
        const exportUrl = viaJava
          ? `${apiBase}/api/v1/cad/export/pdf`
          : `${cppBase}/api/upload/exportPDF`;
        const response = await axios.post(exportUrl, formData, {
          responseType: 'blob',
          headers: authHeaders,
        });
        const filename = response.headers['x-filename'] || baseName + '.pdf';
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
      } else if (options.exportType === 'SVG') {
        formData.append('svg_width', String(options.width));
        formData.append('svg_height', String(options.height));
        const exportUrl = viaJava
          ? `${apiBase}/api/v1/cad/export/svg`
          : `${cppBase}/api/upload/exportSvg`;
        const response = await axios.post(exportUrl, formData, {
          responseType: 'blob',
          headers: authHeaders,
        });
        const filename = response.headers['x-filename'] || baseName + '.svg';
        const blob = new Blob([response.data], { type: 'image/svg+xml' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
      } else {
        formData.append('png_width', String(options.width));
        formData.append('png_height', String(options.height));
        formData.append('isblackwhite', options.isBlackWhite ? 'true' : 'false');
        formData.append('background_color', String(hexToRgbInt(options.backgroundColor)));
        const extents = this.map.shapesExtents();
        if (extents && extents.width > 0 && extents.height > 0) {
          const minPt = extents.getMinimum();
          const maxPt = extents.getMaximum();
          formData.append('minx', String(minPt.x));
          formData.append('maxx', String(maxPt.x));
          formData.append('miny', String(minPt.y));
          formData.append('maxy', String(maxPt.y));
        }
        const exportUrl = viaJava
          ? `${apiBase}/api/v1/cad/export/png`
          : `${cppBase}/api/upload/exportPng`;
        const response = await axios.post(exportUrl, formData, {
          responseType: 'blob',
          headers: authHeaders,
        });
        const filename = response.headers['x-filename'] || baseName + '.png';
        const blob = new Blob([response.data], { type: 'image/png' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
      }

      this.state.status = `导出成功: ${baseName}`;
    } catch (error: unknown) {
      let errMsg = String(error);
      if (axios.isAxiosError(error) && !error.response && useLocalServiceExport) {
        errMsg = LOCAL_SERVICE_UNAVAILABLE_HINT;
      } else if (axios.isAxiosError(error) && error.response?.data) {
        try {
          const data = error.response.data;
          errMsg = typeof data === 'string' ? data : new TextDecoder().decode(data instanceof ArrayBuffer ? data : new Uint8Array(data as ArrayBuffer));
        } catch {
          errMsg = error.response?.statusText || errMsg;
        }
      } else if (error instanceof Error && error.message) {
        errMsg = error.message;
      }
      this.state.status = `导出失败: ${errMsg}`;
      throw new Error(errMsg);
    } finally {
      this.state.isLoading = false;
    }
  }

  /**
   * 加载图层列表
   * @returns 图层信息数组
   */
  loadLayers(): Array<{ name: string; visible: boolean; color: string; isCurrent: boolean; locked: boolean; frozen: boolean }> {
    if (!this.map || !this.Module) {
      return [];
    }

    try {
      const database = this.map.database();

      if (!database) {
        return [];
      }

      const layers = database.layers();

      if (!layers || layers.size() === 0) {
        return [];
      }

      const layerList: Array<{ name: string; visible: boolean; color: string; isCurrent: boolean; locked: boolean; frozen: boolean }> = [];

      for (let i = 0; i < layers.size(); i++) {
        const layer = layers.get(i);

        if (!layer) continue;

        try {
          // 直接调用 layer.name() 方法（参考 AttributeBox.vue 中的实现）
          const name = layer.name;

          if (!name) {
            continue;
          }

          // 获取图层的RGB颜色
          const layerColor = database.layerRgbColor(name);
          let colorHex = '#ffffff';

          if (layerColor) {
            // 获取 RGB 值 - 注意这里的方法调用方式
            const red = layerColor.red();
            const green = layerColor.green();
            const blue = layerColor.blue();
            colorHex = `#${Number(red).toString(16).padStart(2, '0')}${Number(green).toString(16).padStart(2, '0')}${Number(blue).toString(16).padStart(2, '0')}`;
          }

          // 检查图层是否可见 - 使用 any 类型来访问可能的属性
          // 获取 lock 和 frozen 状态
          const locked = layer.lock || false;
          const frozen = layer.frozen || false;
          const isCurrent = name === this.currentLayer;

          // 通过 off 属性判断可见性（off=true 表示图层关闭/不可见）
          let visible = true;
          try {
            visible = !layer.off;
          } catch (e) {
            visible = true;
          }

          layerList.push({
            name,
            visible,
            color: colorHex,
            isCurrent,
            locked,
            frozen,
          });
        } catch (error) {
          console.warn(`获取图层信息失败:`, error);
        }
      }

      return layerList;
    } catch (error) {
      console.error('加载图层列表失败:', error);
      return [];
    }
  }

  /**
   * 加载线型列表
   * @returns 线型信息数组
   */
  loadLineTypes(): { name: string; value: string }[] {
    // 基础选项：始终提供 ByLayer / ByBlock / Continuous
    const baseDefaults = [
      { name: 'ByLayer', value: '' },
      { name: 'ByBlock', value: 'ByBlock' },
      { name: '连续', value: 'Continuous' },
    ];

    if (!this.map || !this.Module) {
      return baseDefaults;
    }

    try {
      const database = this.map.database();
      if (!database) {
        return baseDefaults;
      }

      const linetypes = database.lineTypes();
      const result: { name: string; value: string }[] = [...baseDefaults];
      const addedNames = new Set<string>(baseDefaults.map(d => d.value.toUpperCase()));
      const available = new Set<string>();

      if (linetypes && linetypes.size() > 0) {
        for (let i = 0; i < linetypes.size(); i++) {
          const lt = linetypes.get(i);
          try {
            const ltName = lt?.name();
            if (ltName) available.add(ltName.toUpperCase());
          } catch { /* ignore */ }
        }
      }

      // 仅当数据库存在时才加入常用默认线型，避免 UI 选到不存在的线型
      const optionalDefaults = [
        { name: 'Dashed', value: 'Dashed' },
        { name: 'Center', value: 'Center' },
        { name: 'Phantom', value: 'Phantom' },
      ];
      optionalDefaults.forEach(lt => {
        if (available.has(lt.value.toUpperCase()) && !addedNames.has(lt.value.toUpperCase())) {
          result.push(lt);
          addedNames.add(lt.value.toUpperCase());
        }
      });

      // 追加其余数据库线型
      if (linetypes && linetypes.size() > 0) {
        for (let i = 0; i < linetypes.size(); i++) {
          const lt = linetypes.get(i);
          if (!lt) continue;
          try {
            const ltName = lt.name();
            if (ltName && !addedNames.has(ltName.toUpperCase())) {
              result.push({ name: ltName, value: ltName });
              addedNames.add(ltName.toUpperCase());
            }
          } catch (e) {
            console.warn('获取线型信息失败:', e);
          }
        }
      }

      return result;
    } catch (error) {
      console.error('加载线型列表失败:', error);
      return baseDefaults;
    }
  }

  /**
   * 切换图层可见性
   * @param layerName 图层名称
   */
  toggleLayerVisibility(layerName: string): void {
    if (!this.map || !this.Module) {
      return;
    }

    try {
      const database = this.map.database();
      if (!database) {
        return;
      }

      const layer = database.getLayer(layerName);
      if (!layer) {
        console.warn(`图层不存在: ${layerName}`);
        return;
      }

      // 调用 modLayer 来修改图层属性
      database.modLayer(layerName);

      // 刷新显示
      this.map.regen();
    } catch (error) {
      console.error(`切换图层可见性失败:`, error);
    }
  }

  /**
   * 设置图层可见性
   * @param layerName 图层名称
   * @param visible 是否可见
   */
  setLayerVisible(layerName: string, visible: boolean): void {
    if (!this.map || !this.Module) return;

    try {
      const database = this.map.database();
      if (!database) return;

      const layer = database.getLayer(layerName);
      if (!layer) {
        console.warn(`图层不存在: ${layerName}`);
        return;
      }

      // off=true 表示图层不可见，off=false 表示图层可见
      layer.off = !visible;
      database.modLayer(layerName);
      this.map.regen();
    } catch (error) {
      console.error(`设置图层可见性失败:`, error);
    }
  }

  /**
   * 批量设置所有图层可见性，最后只 regen 一次
   */
  setAllLayersVisible(visible: boolean): void {
    if (!this.map || !this.Module) return;
    try {
      const database = this.map.database();
      if (!database) return;
      const layerList = this.loadLayers();
      for (const layer of layerList) {
        if (layer.frozen) continue;
        const layerObj = database.getLayer(layer.name);
        if (!layerObj) continue;
        layerObj.off = !visible;
      }
      // 所有图层修改完成后，统一提交并重绘一次
      this.map.regen();
    } catch (error) {
      console.error('批量设置图层可见性失败:', error);
    }
  }

  /**
   * 设置图层锁定状态
   * @param layerName 图层名称  
   * @param locked 是否锁定
   */
  setLayerLocked(layerName: string, locked: boolean): void {
    if (!this.map || !this.Module) return;

    try {
      const database = this.map.database();
      if (!database) return;

      const layer = database.getLayer(layerName);
      if (!layer) return;

      layer.lock = locked;
      database.modLayer(layerName);
      this.map.regen();
    } catch (error) {
      console.error(`设置图层锁定失败:`, error);
    }
  }

  /**
   * 设置图层冻结状态
   * @param layerName 图层名称
   * @param frozen 是否冻结
   */
  setLayerFrozen(layerName: string, frozen: boolean): void {
    if (!this.map || !this.Module) return;

    try {
      const database = this.map.database();
      if (!database) return;

      const layer = database.getLayer(layerName);
      if (!layer) return;

      layer.frozen = frozen;
      database.modLayer(layerName);
      this.map.regen();
    } catch (error) {
      console.error(`设置图层冻结失败:`, error);
    }
  }

  /**
   * 设置图层颜色
   * @param layerName 图层名称
   * @param colorHex 颜色（十六进制，如 '#ff0000'）
   */
  setLayerColor(layerName: string, colorHex: string): void {
    if (!this.map || !this.Module) return;

    try {
      const database = this.map.database();
      if (!database) {
        return;
      }

      const layer = database.getLayer(layerName);
      if (!layer) {
        return;
      }

      if (/^#[0-9a-fA-F]{6}$/.test(colorHex)) {
        const r = parseInt(colorHex.slice(1, 3), 16);
        const g = parseInt(colorHex.slice(3, 5), 16);
        const b = parseInt(colorHex.slice(5, 7), 16);

        // 设置图层颜色
        layer.color = this.Module.mxColor.fromRgb(r, g, b);
        database.modLayer(layerName);
        this.map.regen();
      }
    } catch (error) {
      console.error(`设置图层颜色失败:`, error);
    }
  }

  /**
   * 设置图层线型
   * @param layerName 图层名称
   * @param linetype 线型名称
   */
  setLayerLinetype(layerName: string, linetype: string): void {
    console.log('[CADViewer] setLayerLinetype called:', layerName, linetype);
    if (!this.map || !this.Module) {
      console.log('[CADViewer] map or Module is null');
      return;
    }

    try {
      const database = this.map.database();
      console.log('[CADViewer] database:', !!database);
      if (!database) {
        return;
      }

      const layer = database.getLayer(layerName);
      console.log('[CADViewer] layer:', !!layer);
      if (!layer) {
        console.log('[CADViewer] layer not found');
        return;
      }

      // 标准化输入：ByLayer 用空字符串，ByBlock 保持大小写一致
      const upper = (linetype || '').toUpperCase();
      let targetLt = upper === 'BYLAYER' ? '' : (upper === 'BYBLOCK' ? 'ByBlock' : linetype);

      // 如果数据库有线型列表，尝试匹配实际存在的线型名称（忽略大小写）
      const lts = database.lineTypes?.();
      if (lts && lts.size() > 0 && targetLt) {
        for (let i = 0; i < lts.size(); i++) {
          const lt = lts.get(i);
          try {
            const name = lt?.name();
            if (name && name.toUpperCase() === upper) {
              targetLt = name; // 用数据库里的规范名称
              break;
            }
          } catch { /* ignore */ }
        }
      }

      // 如果数据库没有对应线型且用户选了非空线型，回退到连续
      if (targetLt && lts && lts.size() > 0) {
        const hasMatch = (() => {
          for (let i = 0; i < lts.size(); i++) {
            const lt = lts.get(i);
            try {
              const name = lt?.name();
              if (name && name.toUpperCase() === targetLt.toUpperCase()) return true;
            } catch { /* ignore */ }
          }
          return false;
        })();
        if (!hasMatch) {
          console.warn('[CADViewer] line type not found in database, fallback to Continuous:', targetLt);
          targetLt = 'Continuous';
        }
      }

      // 使用 getLineType 做最终校验，确保渲染端确实有该线型定义
      if (targetLt) {
        const ltObj = database.getLineType?.(targetLt);
        if (!ltObj) {
          console.warn('[CADViewer] getLineType failed, fallback to Continuous:', targetLt);
          targetLt = 'Continuous';
        } else {
          // 以数据库内的规范名称为准
          const normalized = ltObj.name?.();
          if (normalized) {
            targetLt = normalized;
          }
        }
      }

      // 如果全局线型比例异常（过大/过小），重置到 0.1，避免虚线显示为实线或一个超长 dash 覆盖整段
      const currentLtScale = database.lineTypeScale?.();
      if (typeof currentLtScale === 'number') {
        if (currentLtScale <= 0 || currentLtScale > 5) {
          try {
            database.setLineTypeScale?.(0.1);
            console.log('[CADViewer] lineTypeScale was', currentLtScale, 'reset to 0.1 (clamped)');
          } catch (_e) {
            console.warn('[CADViewer] failed to clamp lineTypeScale');
          }
        }
      }

      layer.linetype = targetLt;
      database.modLayer(layerName);
      this.map.regen();
      console.log('[CADViewer] layer.linetype now:', layer.linetype);
      console.log('[CADViewer] setLayerLinetype done');
    } catch (error) {
      console.error(`设置图层线型失败:`, error);
    }
  }

  /**
   * 设置图层线宽
   * @param layerName 图层名称
   * @param lineweight 线宽值（毫米，如 0.5 表示 0.5mm）
   */
  setLayerLineweight(layerName: string, lineweight: number): void {
    if (!this.map || !this.Module) return;

    try {
      const database = this.map.database();
      if (!database) return;

      const layer = database.getLayer(layerName);
      if (!layer) return;

      // 线宽使用枚举值
      const lineweightMap: Record<string, string> = {
        '-3': 'kLnWtByLwDefault',
        '-2': 'kLnWtByBlock',
        '-1': 'kLnWtByLayer',
        '0': 'kLnWt000',
        '5': 'kLnWt005',
        '9': 'kLnWt009',
        '13': 'kLnWt013',
        '15': 'kLnWt015',
        '18': 'kLnWt018',
        '20': 'kLnWt020',
        '25': 'kLnWt025',
        '30': 'kLnWt030',
        '35': 'kLnWt035',
        '40': 'kLnWt040',
        '50': 'kLnWt050',
        '53': 'kLnWt053',
        '60': 'kLnWt060',
        '70': 'kLnWt070',
        '80': 'kLnWt080',
        '90': 'kLnWt090',
        '100': 'kLnWt100',
        '106': 'kLnWt106',
        '120': 'kLnWt120',
        '140': 'kLnWt140',
        '158': 'kLnWt158',
        '200': 'kLnWt200',
        '211': 'kLnWt211',
      };

      const enumKey = lineweightMap[String(lineweight)];
      if (enumKey && this.Module.LineWeight) {
        layer.lineweight = (this.Module.LineWeight as Record<string, LineWeight>)[enumKey];
      } else {
        layer.lineweight = lineweight as unknown as LineWeight; // Emscripten enum，无法静态转换
      }

      database.modLayer(layerName);
      this.map.regen();
    } catch (error) {
      console.error(`设置图层线宽失败:`, error);
    }
  }

  /**
   * 设置图层名称
   * @param oldName 旧图层名称
   * @param newName 新图层名称
   */
  setLayerName(oldName: string, newName: string): void {
    if (!this.map || !this.Module) return;
    if (oldName === newName) return;

    try {
      const database = this.map.database();
      if (!database) {
        return;
      }

      const layer = database.getLayer(oldName);
      if (!layer) {
        return;
      }

      layer.name = newName;
      database.modLayer(oldName);

      // 如果修改的是当前图层，更新当前图层名称
      if (this.currentLayer === oldName) {
        this.currentLayer = newName;
      }

      this.map.regen();
    } catch (error) {
      console.error(`设置图层名称失败:`, error);
    }
  }

  /**
   * 缩放视图（围绕图形中心点）
   */
  zoom(factor: number): void {
    if (!this.map || !this.Module || !this.canvasRef.value) return;

    const extents = this.map.viewExtents();
    let center_x=extents.topLeft().x + extents.width / 2;
    let center_y=extents.topLeft().y + extents.height / 2;

    this.currentScale *= factor;
    this.map.setViewScale(new this.Module.mxPoint(center_x,center_y), this.currentScale);
  }

  /**
   * 重置视图
   */
  resetView(): void {
    if (!this.map || !this.Module || !this.canvasRef.value) return;

    this.currentScale = 1.0;
    const center = new this.Module.mxPoint(this.canvasRef.value.width / 2, this.canvasRef.value.height / 2);
    this.map.setViewScale(center, 1.0);
    const zeroOffset = new this.Module.mxPoint(0, 0);
    this.map.setTranslate(zeroOffset);
  }

  /**
   * 绘制线命令
   */
  async drawLine(): Promise<void> {
    await this.executeCommand('line');
  }

  /**
   * 清理资源
   */
  dispose(): void {
    this.detachMapEventListenersFromMap(this.map);
    if (this.mapEventsListener && !this.mapEventsListener.isDeleted()) {
      try {
        this.mapEventsListener.delete();
      } catch {
        /* ignore */
      }
    }
    this.mapEventsListener = null;
    this.stopRender();
  }
}
