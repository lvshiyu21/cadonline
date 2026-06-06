/**
 * CAD 查看器 Composable
 * 封装 mxcadmap 的使用逻辑
 */

import { ref, onUnmounted, type Ref } from 'vue';
import axios from 'axios';
import pako from 'pako';
import type { CADModule, mxCadMap, ViewerState } from '@cad/types/cad';

export function useCADViewer(canvasRef: Ref<HTMLCanvasElement | null>) {
  const state = ref<ViewerState>({
    isLoading: false,
    status: '正在初始化...',
    currentFile: null,
    layers: [],
    selectedShape: null,
  });

  let Module: CADModule | null = null;
  let map: mxCadMap | null = null;
  let animationFrameId: number | null = null;
  let isRendering = false;
  let currentScale = 1.0;
  let currentOffset = { x: 0, y: 0 };

   
  /**
   * 启动渲染
   */
  function startRender() {
    if (!map || !canvasRef.value) return;
    if (isRendering) return;

    try {
      // 绑定 Canvas
      map.bindCanvas(`#${canvasRef.value.id}`,canvasRef.value.clientWidth,canvasRef.value.clientHeight);

      // 启动渲染循环
      isRendering = true;
      renderFrame();
    } catch (error) {
      console.error('启动渲染失败:', error);
      state.value.status = `启动渲染失败: ${error}`;
    }
  }

  /**
   * 渲染循环
   */
  function renderFrame() {
    if (!map || !isRendering) return;

    // 调用 frame() 方法渲染一帧
    map.frame();

    // 继续下一帧
    animationFrameId = requestAnimationFrame(renderFrame);
  }

  /**
   * 停止渲染循环
   */
  function stopRender() {
    isRendering = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  /**
   * 加载 DWG 文件
   */
  async function loadDWGFile(file: File, serverUrl: string = 'http://localhost:10020') {
    if (!map || !Module) {
      throw new Error('查看器未初始化');
    }

    try {
      // 记录数据加载开始时间
      const loadStartTime = performance.now();
      
      state.value.isLoading = true;
      state.value.status = `正在上传文件: ${file.name}`;

      // 创建 FormData 并上传文件到服务器
      const formData = new FormData();
      formData.append('file', file);

      // 上传文件并获取响应
      const response = await axios.post(`${serverUrl}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'arraybuffer',
      });

      // 从响应头获取文件名
      const filename = response.headers['x-filename'] || file.name;

      state.value.status = '正在解压缩数据...';

      // 解压缩响应数据
      const geoData = pako.ungzip(response.data);

      // 获取 ArrayBuffer
      const geoBytes = geoData instanceof Uint8Array ? geoData : new Uint8Array(geoData);
      const arrayBuffer = geoBytes.buffer.slice(
        geoBytes.byteOffset,
        geoBytes.byteOffset + geoBytes.byteLength
      );

      state.value.status = '正在加载图形数据...';

      // 分配 WASM 内存并复制数据
      const dataPtr = Module._malloc(BigInt(arrayBuffer.byteLength));
      const heapU8 = Module.HEAPU8;
      if (!heapU8 || !heapU8.buffer) {
        return;
      }

      const dataHeap = new Uint8Array(heapU8.buffer, Number(dataPtr), arrayBuffer.byteLength);
      dataHeap.set(new Uint8Array(arrayBuffer));

      // 加载数据到 mxCadMap
      map.loadDwgBuffer(BigInt(Number(dataPtr)), arrayBuffer.byteLength);

      // 释放内存
      Module._free(dataPtr);

      // 记录数据加载完成时间
      const loadEndTime = performance.now();
      const loadTime = (loadEndTime - loadStartTime) / 1000; // 转换为秒
      console.log(`[性能统计] 数据加载时间: ${loadTime.toFixed(2)}秒`);
      
      // 将数据加载时间输出到命令行信息栏
      state.value.status = `[性能统计] 数据加载时间: ${loadTime.toFixed(2)}秒`;

      // 记录渲染开始时间
      const renderStartTime = performance.now();

      // 重新生成图形数据
      map.regen();

      const renderEndTime = performance.now();
      const renderTime = (renderEndTime - renderStartTime) / 1000; // 转换为秒
      const totalTime = loadTime + renderTime;
      
      console.log(`[性能统计] 渲染时间: ${renderTime.toFixed(2)}秒`);
      console.log(`[性能统计] 总耗时: ${totalTime.toFixed(2)}秒`);

      // 使用延迟确保每条性能统计信息都能被输出到命令行信息栏
      await new Promise<void>((resolve) => {
        setTimeout(() => {
          state.value.status = `[性能统计] 渲染时间: ${renderTime.toFixed(2)}秒`;
          setTimeout(() => {
            state.value.status = `[性能统计] 总耗时: ${totalTime.toFixed(2)}秒`;
            resolve();
          }, 50);
        }, 50);
      });

      state.value.currentFile = filename;
      state.value.status = `文件加载成功: ${filename}`;
      state.value.isLoading = false;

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
      state.value.status = `加载文件失败: ${error}`;
      state.value.isLoading = false;
      throw error;
    }
  }

  /**
   * 缩放
   */
  function zoom(factor: number) {
    if (!map || !Module || !canvasRef.value) return;

    const center = new Module.mxPoint(canvasRef.value.width / 2, canvasRef.value.height / 2);
    currentScale *= factor;
    map.setViewScale(center, currentScale);
  }

  /**
   * 平移
   */
  function pan(dx: number, dy: number) {
    if (!map || !Module) return;

    const offset = new Module.mxPoint(dx, dy);
    map.setTranslate(offset);
    currentOffset.x += dx;
    currentOffset.y += dy;
  }

  /**
   * 重置视图
   */
  function resetView() {
    if (!map || !Module || !canvasRef.value) return;

    currentScale = 1.0;
    currentOffset = { x: 0, y: 0 };

    const center = new Module.mxPoint(canvasRef.value.width / 2, canvasRef.value.height / 2);
    map.setViewScale(center, 1.0);

    const resetOffset = new Module.mxPoint(-currentOffset.x, -currentOffset.y);
    map.setTranslate(resetOffset);

    currentOffset = { x: 0, y: 0 };
  }

  /**
   * 重新生成图形
   */
  function regen() {
    if (!map) return;
    map.regen();
    state.value.status = '图形已重新生成';
  }

  /**
   * 处理窗口大小变化
   */
  function handleResize(width: number, height: number) {
    if (!map || !canvasRef.value || !isRendering) return;

    map.resize(width, height);
    map.regen();
  }

  /**
   * 适应窗口 - 将视图缩放到适合所有图形
   */
  function fit() {
    if (!map) return;

    const extents = map.shapesExtents();
    if (extents && extents.width > 0 && extents.height > 0) {
      map.zoomToRect(extents);
      map.regen();
    }
  }

  /**
   * 绘制线命令
   */
  async function drawLine() {
    await executeCommand('line');
  }

  /**
   * 执行命令
   */
  async function executeCommand(commandName: string) {
    if (!map || !Module) {
      console.warn('CAD 模块未初始化');
      return;
    }
   
    try {
      const commandFactory = Module.mxCommandFactory.instance();
      if (!commandFactory) {
        return;
      }
      if(commandName=='new')
      {
        map.clear();
        state.value.currentFile = null;
        state.value.status = '新建文件完成';
        return;
      }
    
      const attributes = new Module.mxVariant();
      await commandFactory.execCommand(commandName, map, attributes);
      state.value.status = `执行命令: ${commandName}`;
    } catch (error) {
      console.error(`执行命令 ${commandName} 失败:`, error);
      state.value.status = `执行命令失败: ${error}`;
    }
  }

  // 清理资源
  onUnmounted(() => {
    stopRender();
  });

  return {
    state,
    startRender,
    stopRender,
    loadDWGFile,
    zoom,
    pan,
    resetView,
    regen,
    handleResize,
    fit,
    drawLine,
    executeCommand,
    getMap: () => map, // 暴露 map 实例
    getModule: () => Module, // 暴露 Module 实例
  };
}

