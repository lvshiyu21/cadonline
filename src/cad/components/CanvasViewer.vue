<template>
  <div class="canvas-area" @drop="handleDrop" @dragover.prevent @dragleave="handleDragLeave" @click="handleCanvasContainerClick">
    <!-- 全页阻塞遮罩：浏览器不兼容时盖住整个 CAD 页面 -->
    <Teleport to="body">
      <div
        v-if="compatMissing.length > 0"
        class="cad-compat-overlay"
        @wheel.prevent.stop
        @mousedown.stop
        @touchmove.prevent.stop
      >
        <div class="cad-compat-panel">
          <div class="cad-compat-icon">⚠️</div>
          <h2 class="cad-compat-title">浏览器不兼容</h2>
          <p class="cad-compat-detail">{{ compatMissing.join(' / ') }} 不支持</p>
          <p class="cad-compat-hint">{{ appTitle }} 编辑器需要以上特性，请更换以下浏览器后重新打开：</p>
          <div class="cad-compat-actions">
            <a href="https://www.microsoft.com/edge" class="cad-compat-btn-primary">下载 Edge</a>
            <a href="https://www.google.cn/chrome/" class="cad-compat-btn-secondary">下载 Chrome</a>
          </div>
        </div>
      </div>
    </Teleport>

    <canvas
      v-show="compatMissing.length === 0"
      ref="canvasRef"
      id="cad-canvas"
      :width="canvasWidth"
      :height="canvasHeight"
      tabindex="0"
      @click="handleCanvasClick"
      @contextmenu.prevent
      @mousemove="handleMouseMove"
      @keydown="handleCanvasKeyDown"
    ></canvas>

    <CommandLine
      v-if="showCommandLine"
      ref="commandLineRef"
      :execute-command="executeCommand"
    />

    <!-- 整页遮罩（Teleport 到 body）：加载时盖住顶栏、侧栏与画布 -->
    <Teleport to="body">
      <div
        v-if="state.isLoading || fetchOverlayActive"
        class="cad-page-loading-overlay"
        role="status"
        aria-live="polite"
        aria-busy="true"
        tabindex="-1"
        @wheel.prevent.stop
        @mousedown.stop
        @touchmove.prevent.stop
      >
        <div class="cad-page-loading-panel">
          <div class="cad-page-loading-spinner"></div>
          <p class="cad-page-loading-text">{{ loadingHint }}</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import CommandLine from '@cad/components/CommandLine.vue';
import { CADViewer } from '@cad/composables/CADViewer';
import { getCADModuleSync, checkBrowserCompatibility } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/utils/wasm-loader';
import {
  DEFAULT_SNAP_MODES_STATE,
  type SnapModesState,
} from '@cad/constants/snap-settings';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';


interface Emits {
  (e: 'state-update', state: { status: string; isLoading: boolean }): void;
  (e: 'file-loaded', layers: Array<{ name: string; visible: boolean; color: string }>): void;
  (e: 'entities-changed'): void;
  /** 新建图纸后 mxCadMap 已重建，用于清空属性面板等对旧 map/选中的引用 */
  (e: 'document-new'): void;
  (e: 'coord-update', coord: { x: string; y: string }): void;
}

const props = withDefaults(
  defineProps<{
    /** 云盘 `?fileCode=`，用于保存时走 Java 写 MinIO */
    cloudFileCode?: string;
    executeCommand?: (commandName: string) => Promise<void>;
    showCommandLine?: boolean;
  }>(),
  { cloudFileCode: '', showCommandLine: true }
);

const emit = defineEmits<Emits>();
let isComponentAlive = true;

function safeEmit(event: string, payload?: unknown): void {
  if (!isComponentAlive) {
    return;
  }
  if (payload === undefined) {
    emit(event as 'entities-changed');
    return;
  }
  emit(event as never, payload as never);
}

const canvasRef = ref<HTMLCanvasElement | null>(null);
const commandLineRef = ref<InstanceType<typeof CommandLine> | null>(null);
const canvasWidth = ref(800);
const canvasHeight = ref(600);

const viewer = new CADViewer(canvasRef);
const state = viewer.state;
const runtimeMode = cadBuildCapabilities.runtimeMode;
const appTitle =
  runtimeMode === 'local'
    ? '宇星本地CAD'
    : runtimeMode === 'local-server'
      ? '宇星本地服务CAD'
      : '宇星在线CAD';

watch(
  () => props.cloudFileCode,
  (v) => {
    viewer.setCloudFileCode(v && v.trim() ? v.trim() : null);
  },
  { immediate: true }
);

/** 云端 fetch / 外链下载阶段遮罩，与「正在上传到云盘」同款视口提示，且不触碰 state.isLoading（避免 App 侧 initialized 闪烁） */
const fetchOverlayActive = ref(false);
const fetchOverlayMessage = ref('');

const loadingHint = computed(() => {
  if (fetchOverlayActive.value) {
    return fetchOverlayMessage.value || '请稍候…';
  }
  return state.status || '加载中…';
});

const compatMissing = ref<string[]>([]);

function setFetchOverlay(active: boolean, message?: string) {
  fetchOverlayActive.value = active;
  if (message !== undefined) {
    fetchOverlayMessage.value = message;
  }
  if (!active) {
    fetchOverlayMessage.value = '';
  }
}

// 鼠标移动更新坐标
function handleMouseMove(e: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  // 尝试转换为 CAD 世界坐标
  try {
    const map = viewer.getMap();
    if (map) {
      const Module = getCADModuleSync();
      if (!Module) return;
      const screen = new Module.mxPoint(sx, sy);
      const pt = map.toMapPoint(screen);
      safeEmit('coord-update', { x: pt.x.toFixed(3), y: pt.y.toFixed(3) });
      return;
    }
  } catch { /* ignore */ }

  safeEmit('coord-update', { x: sx.toFixed(3), y: sy.toFixed(3) });
}

// 监听状态变化并通知父组件
watch(
  () => state,
  (newState) => {
    safeEmit('state-update', {
      status: newState.status,
      isLoading: newState.isLoading
    });
  },
  { deep: true, immediate: true }
);

 

// Del 键删除选中实体
async function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Delete' && !state.isLoading) {
    // 避免在输入框中触发
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    await viewer.executeCommand('delete');
    emit('entities-changed');
  }
}

/** 画布键盘输入：非命令状态下转发到浮动命令行 */
function handleCanvasKeyDown(e: KeyboardEvent) {
  if (!props.showCommandLine || state.isLoading) return;

  const tag = (e.target as HTMLElement)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  const cli = commandLineRef.value;
  if (!cli || cli.isCommandActive()) return;

  if (e.ctrlKey || e.altKey || e.metaKey) return;

  if (e.key.length === 1) {
    e.preventDefault();
    cli.focusAndType(e.key);
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    cli.handleBackspace();
  }
}

// 初始化
onMounted(async () => {
  // 浏览器兼容性检测
  compatMissing.value = checkBrowserCompatibility();
  if (compatMissing.value.length > 0) {
    return; // 不继续初始化，模板中显示警告
  }

  try {
    // 让加载遮罩先完成一帧绘制，避免长时间同步阻塞导致「白屏卡住」观感
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await viewer.initialize(() => {
      updateCanvasSize();
      viewer.startRender();
      window.addEventListener('resize', updateCanvasSize);
    });
    // 同步图层/线型到侧栏（含后端默认模板加载后的结果）
    try {
      const layerList = viewer.loadLayers();
    safeEmit('file-loaded', layerList);
    safeEmit('entities-changed');
  } catch (e) {
      console.warn('初始化后同步图层失败:', e);
    }
    // Del 键删除选中实体
    window.addEventListener('keydown', handleKeyDown);
  } catch (error) {
    console.error('Canvas 初始化失败:', error);
  }
});

onUnmounted(() => {
  isComponentAlive = false;
  window.removeEventListener('resize', updateCanvasSize);
  window.removeEventListener('keydown', handleKeyDown);
  viewer.dispose();
});

// 更新画布大小
function updateCanvasSize() {
  if (!canvasRef.value) return;

  const canvas = canvasRef.value;
  canvasWidth.value = canvas.clientWidth;
  canvasHeight.value = canvas.clientHeight;

  viewer.handleResize(canvasWidth.value, canvasHeight.value);
}

// 点击canvas时获得焦点
function handleCanvasClick(e: MouseEvent) {
  e.stopPropagation();
  if (canvasRef.value) {
    canvasRef.value.focus();
  }
}

// 点击canvas容器时获得焦点
function handleCanvasContainerClick(e: MouseEvent) {
  // 点击容器区域时，让canvas获得焦点
  const target = e.target as HTMLElement;
  // 如果点击的是canvas本身，handleCanvasClick已经处理了
  // 这里只处理点击容器其他区域的情况
  if (canvasRef.value && target !== canvasRef.value && target.tagName !== 'BUTTON' && target.tagName !== 'INPUT' && target.tagName !== 'A') {
    canvasRef.value.focus();
  }
}

// 让canvas获得焦点
function focusCanvas() {
  if (canvasRef.value) {
    canvasRef.value.focus();
  }
}


// 拖放文件
function handleDrop(e: DragEvent) {
  e.preventDefault();
  if (canvasRef.value) {
    canvasRef.value.style.border = 'none';
  }

  const file = e.dataTransfer?.files[0];
  if (file) {
    handleFileLoad(file);
  }
}

function handleDragLeave(e: DragEvent) {
  e.preventDefault();
  if (canvasRef.value) {
    canvasRef.value.style.border = 'none';
  }
}

async function handleFileLoad(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext !== 'dwg' && ext !== 'dxf') {
    alert('不支持的文件格式。请选择 .dwg 或 .dxf 文件。');
    return;
  }

  try {
    const openedInCurrentViewer = await viewer.openFile(file);
    if (openedInCurrentViewer) {
      const layerList = viewer.loadLayers();
      safeEmit('file-loaded', layerList);
      safeEmit('entities-changed');
    }
  } catch (error) {
    console.error('图纸加载失败:', error);
    alert(`加载失败：${error instanceof Error ? error.message : error}`);
  }
}

/** loadSample 等：响应体已是 gzip WebCAD，直接写入 map，不再走上传 */
async function handleLoadGzipWebCadBuffer(buffer: ArrayBuffer, displayName?: string) {
  try {
    await viewer.loadGzipWebCadBuffer(buffer, displayName);
    const layerList = viewer.loadLayers();
    safeEmit('file-loaded', layerList);
    safeEmit('entities-changed');
  } catch (error) {
    console.error('加载 WebCAD 数据失败:', error);
    alert(`加载失败：${error}`);
    throw error;
  }
}

// 获取 snapSettings 单例
function getSnapSettings() {
  try {
    const mod = viewer.getModule() as CADModule | null;
    return mod?.mxSnapSettings?.instance?.() ?? null;
  } catch { return null; }
}

// 正交模式
function setOrtho(enabled: boolean) {
  const s = getSnapSettings();
  if (s) s.orthogonalenable = enabled;
}
function getOrtho(): boolean {
  return getSnapSettings()?.orthogonalenable ?? false;
}

// 捕捉（mxSnapSettings.snapenable，对象捕捉总开关）
function setSnap(enabled: boolean) {
  const s = getSnapSettings();
  if (s) s.snapenable = enabled;
}
function getSnap(): boolean {
  return getSnapSettings()?.snapenable ?? false;
}

function getSnapModesState(): SnapModesState {
  const mod = viewer.getModule() as CADModule | null;
  const s = mod?.mxSnapSettings?.instance?.();
  if (!mod || !s) return { ...DEFAULT_SNAP_MODES_STATE };
  const SM = mod.SnapMode;
  return {
    intersections: s.isFlagOn(SM.Intersections),
    endPoints: s.isFlagOn(SM.EndPoints),
    middlePoints: s.isFlagOn(SM.MiddlePoints),
    pointsOnEntity: s.isFlagOn(SM.PointsOnEntity),
    snapExtension: s.isFlagOn(SM.SnapExtension),
    centerPoints: s.isFlagOn(SM.CenterPoints),
    grid: s.isFlagOn(SM.Grid),
    anchor: s.isFlagOn(SM.Anchor),
    perpendicular: s.isFlagOn(SM.Perpendicular),
    snapParallel: s.isFlagOn(SM.SnapParallel),
  };
}

function applySnapModesState(state: SnapModesState): void {
  const mod = viewer.getModule() as CADModule | null;
  const snap = mod?.mxSnapSettings?.instance?.();
  if (!mod || !snap) return;
  const SM = mod.SnapMode;
  snap.setFlag(SM.Intersections, state.intersections);
  snap.setFlag(SM.EndPoints, state.endPoints);
  snap.setFlag(SM.MiddlePoints, state.middlePoints);
  snap.setFlag(SM.PointsOnEntity, state.pointsOnEntity);
  snap.setFlag(SM.SnapExtension, state.snapExtension);
  snap.setFlag(SM.CenterPoints, state.centerPoints);
  snap.setFlag(SM.Grid, state.grid);
  snap.setFlag(SM.Anchor, state.anchor);
  snap.setFlag(SM.Perpendicular, state.perpendicular);
  snap.setFlag(SM.SnapParallel, state.snapParallel);
}

// 网格显示（控制后端引擎网格渲染）
function setGrid(enabled: boolean) {
  try {
    const map = viewer.getMap();
    if (map?.setGridVisible) map.setGridVisible(enabled);
  } catch { /* ignore */ }
}
function getGrid(): boolean {
  try {
    const map = viewer.getMap();
    if (map?.isGridVisible) return map.isGridVisible();
  } catch { /* ignore */ }
  return false;
}

// 暴露方法给父组件
defineExpose({
  loadFile: handleFileLoad,
  loadGzipWebCadBuffer: handleLoadGzipWebCadBuffer,
  fit: viewer.fit.bind(viewer),
  zoom: viewer.zoom.bind(viewer),
  resetView: viewer.resetView.bind(viewer),
  drawLine: viewer.drawLine.bind(viewer),
  executeCommand: async (cmd: string) => {
    await viewer.executeCommand(cmd);
    safeEmit('entities-changed');
    if (cmd === 'new' && viewer.getMap()) {
      safeEmit('document-new');
    }
  },
  focusCanvas,
  getMap: viewer.getMap.bind(viewer),
  getModule: viewer.getModule.bind(viewer),
  loadLayers: viewer.loadLayers.bind(viewer),
  loadLineTypes: viewer.loadLineTypes.bind(viewer),
  toggleLayerVisibility: viewer.toggleLayerVisibility.bind(viewer),
  setLayerVisible: viewer.setLayerVisible.bind(viewer),
  setAllLayersVisible: viewer.setAllLayersVisible.bind(viewer),
  setLayerLocked: viewer.setLayerLocked.bind(viewer),
  setLayerFrozen: viewer.setLayerFrozen.bind(viewer),
  createLayer: viewer.createLayer.bind(viewer),
  deleteLayer: viewer.deleteLayer.bind(viewer),
  getCurrentLayer: viewer.getCurrentLayer.bind(viewer),
  setCurrentLayer: viewer.setCurrentLayer.bind(viewer),
  setLayerColor: viewer.setLayerColor.bind(viewer),
  setLayerLinetype: viewer.setLayerLinetype.bind(viewer),
  setLayerLineweight: viewer.setLayerLineweight.bind(viewer),
  setLayerName: viewer.setLayerName.bind(viewer),
  // snap / ortho / grid
  setOrtho,
  getOrtho,
  setSnap,
  getSnap,
  getSnapModesState,
  applySnapModesState,
  setGrid,
  getGrid,
  exportToFile: viewer.exportToFile.bind(viewer),
  executeInsertBlock: viewer.executeInsertBlock.bind(viewer),
  setFetchOverlay,
  getCommandLine: () => commandLineRef.value,
});
</script>

<style scoped>
.canvas-area {
  flex: 1;
  position: relative;
  background-color: #1E1E2F;
  overflow: hidden;
  cursor: crosshair;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  background: #1E1E2F;
  outline: none;
  position: absolute;
  top: 0;
  left: 0;
}

canvas:focus {
  outline: none;
}

/* 整页加载遮罩：Teleport 到 document.body，fixed 铺满视口，盖住顶栏/侧栏 */
.cad-page-loading-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.5);
  pointer-events: auto;
  touch-action: none;
  user-select: none;
}

.cad-page-loading-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #e0e0e0;
  pointer-events: none;
  max-width: min(90vw, 24rem);
  text-align: center;
}

.cad-page-loading-text {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.45;
  word-break: break-word;
}

.cad-page-loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #4b5563;
  border-top-color: #0078d7;
  border-radius: 50%;
  animation: cad-page-loading-spin 1s linear infinite;
}

@keyframes cad-page-loading-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 全页兼容性阻塞遮罩（Teleport to body，fixed 铺满视口，盖住顶栏/侧栏/画布） */
.cad-compat-overlay {
  position: fixed;
  inset: 0;
  z-index: 10060;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  pointer-events: auto;
  touch-action: none;
  user-select: none;
}

.cad-compat-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 520px;
  padding: 24px;
  color: #e2e8f0;
}

.cad-compat-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.cad-compat-title {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 12px;
  color: #f8fafc;
}

.cad-compat-detail {
  font-size: 15px;
  color: #94a3b8;
  margin: 0 0 8px;
  line-height: 1.6;
}

.cad-compat-hint {
  font-size: 14px;
  color: #94a3b8;
  margin: 24px 0 16px;
  line-height: 1.6;
}

.cad-compat-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.cad-compat-btn-primary {
  display: inline-block;
  padding: 10px 28px;
  background: #38bdf8;
  color: #0f172a;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
}

.cad-compat-btn-secondary {
  display: inline-block;
  padding: 10px 28px;
  background: transparent;
  color: #38bdf8;
  border: 1px solid #38bdf8;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
}
</style>
