<template>
  <div class="yc-cad-app-root" :class="{ 'viewer-mode': isViewerMode }">
    <AppHeader
      v-if="!isViewerMode"
      :status="status"
      :initialized="initialized"
      :execute-command="handleExecuteCommand"
      @open-file="handleOpenFile"
      @export="showExportDialog = true"
      @zoom-in="handleZoomIn"
      @zoom-out="handleZoomOut"
      @fit="handleFit"
      @reset="handleReset"
      @draw-line="handleDrawLine"
      @file-selected="handleFileSelected"
      @open-layer-properties="handleOpenLayerProperties"
      @open-linetype="() => linetypeDialogRef?.open()"
      @open-ai-dialog="handleOpenAIDialog"
    />

    <main class="main-content">
      <ToolSidebar
        v-if="!isViewerMode"
        :initialized="initialized"
        :execute-command="handleExecuteCommand"
        @fit="handleFit"
        @reset="handleReset"
        @zoom-in="handleZoomIn"
        @zoom-out="handleZoomOut"
      />

      <CanvasViewer
        ref="canvasViewerRef"
        :cloud-file-code="cloudFileCode"
        :execute-command="handleExecuteCommand"
        :show-command-line="!isViewerMode"
        @state-update="handleStateUpdate"
        @file-loaded="handleFileLoaded"
        @entities-changed="handleEntitiesChanged"
        @coord-update="handleCoordUpdate"
        @document-new="handleDocumentNew"
      />

      <RightPanel
        v-if="!isViewerMode"
        ref="rightPanelRef"
        :layers="layers"
        :line-types="lineTypes"
        :cad-map="cadMap"
        :cad-module="cadModule"
        :execute-command="handleExecuteCommand"
        :show-layer-properties="showLayerProperties"
        @toggle-layer="handleToggleLayer"
        @refresh-layers="handleRefreshLayers"
        @isolate-layer="handleIsolateLayer"
        @add-layer="handleAddLayer"
        @delete-layer="handleDeleteLayer"
        @set-active-layer="handleSetActiveLayer"
        @toggle-frozen="handleToggleFrozen"
        @toggle-locked="handleToggleLocked"
        @change-layer-color="handleChangeLayerColor"
        @change-linetype="handleChangeLayerLinetype"
        @change-lineweight="handleChangeLayerLineweight"
        @change-transparency="handleChangeLayerTransparency"
        @change-layer-name="handleChangeLayerName"
        @toggle-all-layers="handleToggleAllLayers"
        @update:show-layer-properties="showLayerProperties = $event"
        @close-attribute="handleCloseAttribute"
        @update-property="handleUpdateProperty"
        @refresh-layers-from-attribute="handleRefreshLayersFromAttribute"
        @sync-layer-color="handleSyncLayerColor"
      />
    </main>

    <StatusBar
      v-if="!isViewerMode"
      :current-layer="currentLayerName"
      :coord-x="coordX"
      :coord-y="coordY"
      :ortho="orthoEnabled"
      :snap="snapEnabled"
      :grid="gridEnabled"
      @toggle-ortho="handleToggleOrtho"
      @toggle-snap="handleToggleSnap"
      @toggle-grid="handleToggleGrid"
      @open-snap-settings="handleOpenSnapSettings"
    />

    <DialogLinetype
      v-if="!isViewerMode"
      ref="linetypeDialogRef"
      :cad-map="cadMap"
      :cad-module="cadModule"
      :current-layer="currentLayerName"
      @set-layer-linetype="handleChangeLayerLinetype"
    />

    <ExportDialog
      v-if="!isViewerMode"
      v-model="showExportDialog"
      @confirm="handleExportConfirm"
    />

    <InsertBlockDialog
      v-if="!isViewerMode"
      v-model="showInsertBlockDialog"
      :cad-map="cadMap"
      :cad-module="cadModule"
      @confirm="handleInsertBlockConfirm"
    />

    <SnapSettingsDialog
      v-if="!isViewerMode"
      v-model="showSnapSettingsDialog"
      :initial-state="snapSettingsInitial"
      @confirm="handleSnapSettingsConfirm"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, nextTick, computed, watch, onMounted, onUnmounted } from 'vue';
import AppHeader from './components/AppHeader.vue';
import ToolSidebar from './components/ToolSidebar.vue';
import CanvasViewer from './components/CanvasViewer.vue';
import RightPanel from './components/RightPanel.vue';
import StatusBar from './components/StatusBar.vue';
import DialogLinetype from './components/DialogLinetype.vue';
import ExportDialog from './components/ExportDialog.vue';
import InsertBlockDialog from './components/InsertBlockDialog.vue';
import SnapSettingsDialog from './components/SnapSettingsDialog.vue';
import type { SnapModesState } from '@cad/constants/snap-settings';
import type { Layer } from './types/cad';
import type { ExportOptions } from '@cad/types/export';
import type { CADModule, mxCadMap } from './types/cad';
import { getServerUrl } from './utils/config';
import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from '@cad/utils/ycApi';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';
import { useCadRuntimeParams } from '@cad/composables/useCadRuntimeParams';

const { getParam } = useCadRuntimeParams();
const runtimeMode = cadBuildCapabilities.runtimeMode;
const enableAI = cadBuildCapabilities.enableAI;
const enableCloudOpen = cadBuildCapabilities.enableCloudOpen;
const modeParam = getParam('mode');
const urlParam = getParam('url');
const sampleParam = getParam('sample');
const sampleFileParam = getParam('sampleFile');
const dwgParam = getParam('dwg');
const fileCodeParam = getParam('fileCode');
const nameParam = getParam('name');
const shareParam = getParam('share');

const canvasViewerRef = ref<InstanceType<typeof CanvasViewer> | null>(null);
const rightPanelRef = ref<InstanceType<typeof RightPanel> | null>(null);
const linetypeDialogRef = ref<InstanceType<typeof DialogLinetype> | null>(null);
const showExportDialog = ref(false);
const showInsertBlockDialog = ref(false);
const showSnapSettingsDialog = ref(false);
const snapSettingsInitial = ref<SnapModesState | null>(null);
const showLayerProperties = ref(false);
const cadModule = shallowRef<CADModule | null>(null);
const cadMap = shallowRef<mxCadMap | null>(null);

// 状态管理
const status = ref('正在初始化...');
const isLoading = ref(false);
const initialized = ref(false);
const layers = ref<Layer[]>([]);
const lineTypes = ref<{ name: string; value: string }[]>([]);
const lastStatus = ref('');

// ========== 查看器模式（iframe / hash 路由 `#/cad?mode=viewer`）==========
const isViewerMode = computed(() => modeParam.value === 'viewer');
const viewerFileUrl = urlParam;
/** 防止 URL 自动加载 / sample 自动加载 / postMessage 重复触发 */
const viewerFileLoaded = ref(false);

/** 主页面参数：从后端加载 DWG/DXF（C++ GET /api/upload/loadSample；同源时走 Java 匿名转发） */
const sampleFileFromUrl = computed(() =>
  sampleParam.value || sampleFileParam.value || dwgParam.value
);

/** 云盘：`#/cad?fileCode=` — 请求 /api/v1/files/{fileCode}/webcad */
const FILE_CODE_RE = /^[A-Za-z0-9]{20}$/;
const cloudFileCode = computed(() => {
  if (!enableCloudOpen) return '';
  const raw = fileCodeParam.value;
  return FILE_CODE_RE.test(raw) ? raw : '';
});
const cloudFileNameHint = nameParam;

/** sample：配置了独立 C++ 地址则直连；否则走业务后端匿名接口（避免同源 /api 落到 Java 时出现「需要登录」） */
function buildSampleLoadUrl(sampleFileName: string): string {
  const q = new URLSearchParams({ file: sampleFileName }).toString();
  const cppBase = getServerUrl().trim();
  if (cppBase !== '') {
    return `${cppBase.replace(/\/+$/, '')}/api/upload/loadSample?${q}`;
  }
  const apiBase = getYcApiBase().replace(/\/+$/, '');
  return `${apiBase}/api/v1/public/cad/load-sample?${q}`;
}

/** 分享：`#/cad?share=` — GET /api/v1/public/shares/:token/webcad */
const shareTokenRaw = computed(() => (enableCloudOpen ? shareParam.value : ''));

/** gzip WebCAD 响应（与 loadGzip 入参一致） */
type WebcadGzipPayload = { buf: ArrayBuffer; display: string };

/** 与 WASM 初始化并行：同一 key 只发一次 HTTP，initialized 后再 loadGzip */
const webcadFetchInflight = new Map<string, Promise<WebcadGzipPayload>>();

function webcadInflightKey(kind: 'cloud' | 'share', a: string, hint: string) {
  return `${kind}:${a}:${hint}`;
}

async function fetchCloudWebcadPayload(fileCode: string, nameHint: string): Promise<WebcadGzipPayload> {
  const token =
    typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
  if (!token) {
    throw new Error('打开云图纸需要登录，请关闭本页后返回官网用户中心登录再试。');
  }
  const apiBase = getYcApiBase();
  const url = `${apiBase}/api/v1/files/${encodeURIComponent(fileCode)}/webcad`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/octet-stream',
      Authorization: 'Bearer ' + token,
    },
  });
  if (res.status === 401) {
    localStorage.removeItem(YC_ACCESS_TOKEN_KEY);
    throw new Error('登录已过期，请返回官网重新登录');
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `HTTP ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  const hdr =
    res.headers.get('X-Filename') ||
    res.headers.get('x-filename') ||
    String(nameHint || 'drawing.dwg').replace(/\.(dwg|dxf)$/i, '') + '.webcad';
  const display = nameHint || hdr;
  return { buf, display };
}

async function fetchShareWebcadPayload(token: string, nameHint: string): Promise<WebcadGzipPayload> {
  const apiBase = getYcApiBase();
  const url = `${apiBase}/api/v1/public/shares/${encodeURIComponent(token)}/webcad`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/octet-stream',
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `HTTP ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  const hdr =
    res.headers.get('X-Filename') ||
    res.headers.get('x-filename') ||
    String(nameHint || 'drawing.dwg').replace(/\.(dwg|dxf)$/i, '') + '.webcad';
  const display = nameHint || hdr;
  return { buf, display };
}

function ensureCloudWebcadFetched(fileCode: string, nameHint: string): Promise<WebcadGzipPayload> {
  const key = webcadInflightKey('cloud', fileCode, nameHint);
  let p = webcadFetchInflight.get(key);
  if (!p) {
    p = fetchCloudWebcadPayload(fileCode, nameHint).finally(() => {
      webcadFetchInflight.delete(key);
    });
    webcadFetchInflight.set(key, p);
  }
  return p;
}

function ensureShareWebcadFetched(token: string, nameHint: string): Promise<WebcadGzipPayload> {
  const key = webcadInflightKey('share', token, nameHint);
  let p = webcadFetchInflight.get(key);
  if (!p) {
    p = fetchShareWebcadPayload(token, nameHint).finally(() => {
      webcadFetchInflight.delete(key);
    });
    webcadFetchInflight.set(key, p);
  }
  return p;
}

/** 路由就绪即预取，与画布 WASM 初始化重叠，缩短首屏总耗时 */
watch(
  () => [shareTokenRaw.value, cloudFileCode.value, cloudFileNameHint.value] as const,
  ([share, fc, hint]) => {
    if (share) {
      void ensureShareWebcadFetched(share, hint).catch(() => {});
      return;
    }
    if (fc && FILE_CODE_RE.test(fc)) {
      const t = typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
      if (t) void ensureCloudWebcadFetched(fc, hint).catch(() => {});
    }
  },
  { immediate: true }
);

async function loadShareWebcadByToken(token: string, nameHint: string) {
  try {
    status.value = '正在加载分享图纸，请稍候…';
    isLoading.value = true;
    canvasViewerRef.value?.setFetchOverlay?.(true, '正在加载分享图纸，请稍候…');
    const { buf, display } = await ensureShareWebcadFetched(token, nameHint);
    canvasViewerRef.value?.setFetchOverlay?.(false);
    await canvasViewerRef.value?.loadGzipWebCadBuffer(buf, display);
    status.value = `已打开分享: ${display}`;
  } catch (e) {
    console.error('[Share] 分享链接加载失败:', e);
    status.value = '分享图纸加载失败: ' + (e as Error).message;
  } finally {
    isLoading.value = false;
    canvasViewerRef.value?.setFetchOverlay?.(false);
  }
}

async function loadCloudWebcadByFileCode(fileCode: string, nameHint: string) {
  try {
    status.value = '正在从云端读取并转换图纸，请稍候…';
    isLoading.value = true;
    canvasViewerRef.value?.setFetchOverlay?.(true, '正在从云端读取并转换图纸，请稍候…');
    const { buf, display } = await ensureCloudWebcadFetched(fileCode, nameHint);
    canvasViewerRef.value?.setFetchOverlay?.(false);
    await canvasViewerRef.value?.loadGzipWebCadBuffer(buf, display);
    status.value = `已打开: ${display}`;
  } catch (e) {
    console.error('[ViewerMode] 云 fileCode 加载失败:', e);
    status.value = '加载失败: ' + (e as Error).message;
  } finally {
    isLoading.value = false;
    canvasViewerRef.value?.setFetchOverlay?.(false);
  }
}

/** postMessage 嵌入：父页已下载的 gzip WebCAD 缓冲 */
async function loadCloudWebcadGzipBuffer(data: ArrayBuffer, displayName: string) {
  status.value = '正在加载云图纸…';
  isLoading.value = true;
  try {
    await canvasViewerRef.value?.loadGzipWebCadBuffer(data, displayName);
    status.value = `已打开: ${displayName}`;
  } catch (e) {
    console.error('[ViewerMode] WebCAD gzip 加载失败:', e);
    status.value = '加载失败: ' + (e as Error).message;
  } finally {
    isLoading.value = false;
  }
}

// ========== 查看器模式：postMessage（嵌入）或 URL fileCode（云盘） ==========
function handlePostMessage(event: MessageEvent) {
  if (!event.data) return;

  if (event.data.type === 'cad-webcad-gzip') {
    const { data, displayName } = event.data as { data: ArrayBuffer; displayName?: string };
    if (!data || !data.byteLength) {
      console.error('[ViewerMode] cad-webcad-gzip 接收到空数据');
      return;
    }
    const name = displayName || 'cloud.dwg';
    viewerFileLoaded.value = true;
    if (!initialized.value) {
      const stop = watch(initialized, (ready) => {
        if (ready) {
          stop();
          void loadCloudWebcadGzipBuffer(data, name);
        }
      });
    } else {
      void loadCloudWebcadGzipBuffer(data, name);
    }
    return;
  }

  // 安全校验：忽略非预期来源
  if (event.data.type !== 'cad-file-data') return;

  const { data, fileName } = event.data as { data: ArrayBuffer; fileName: string };
  if (!data || !data.byteLength) {
    console.error('[ViewerMode] postMessage 接收到空数据');
    return;
  }

  console.log(`[ViewerMode] postMessage 接收文件: ${fileName}, 大小: ${(data.byteLength / 1024 / 1024).toFixed(2)}MB`);

  // 标记为已加载，防止 URL 方式的 watch 重复触发
  viewerFileLoaded.value = true;

  // 等待 WASM 初始化完成后加载
  if (!initialized.value) {
    const stop = watch(initialized, (ready) => {
      if (ready) {
        stop();
        doLoadFile(data, fileName);
      }
    });
  } else {
    doLoadFile(data, fileName);
  }
}

function doLoadFile(data: ArrayBuffer, fileName: string) {
  try {
    status.value = '正在加载 CAD 文件...';
    isLoading.value = true;
    const file = new File([data], fileName || 'file.dwg', { type: '' });
    canvasViewerRef.value?.loadFile(file);
  } catch (e) {
    console.error('[ViewerMode] 文件加载失败:', e);
    status.value = '文件加载失败: ' + (e as Error).message;
  } finally {
    isLoading.value = false;
  }
}

watch(
  isViewerMode,
  (v) => {
    if (v) window.addEventListener('message', handlePostMessage);
    else window.removeEventListener('message', handlePostMessage);
  },
  { immediate: true }
);

// 当前图层名（用于状态栏显示）
const currentLayerName = computed(() => {
  const current = layers.value.find(l => l.isCurrent);
  return current?.name || '0';
});

// 状态栏 — 坐标 & 功能开关
const coordX = ref('0.0000');
const coordY = ref('0.0000');
const orthoEnabled = ref(false);
/** 捕捉：对应引擎 mxSnapSettings.snapenable（对象捕捉总开关） */
const snapEnabled = ref(true);
const gridEnabled = ref(true);

function handleCoordUpdate(coord: { x: string; y: string }) {
  coordX.value = coord.x;
  coordY.value = coord.y;
}

function handleToggleOrtho() {
  orthoEnabled.value = !orthoEnabled.value;
  canvasViewerRef.value?.setOrtho(orthoEnabled.value);
}
function handleToggleSnap() {
  snapEnabled.value = !snapEnabled.value;
  canvasViewerRef.value?.setSnap(snapEnabled.value);
}

function handleOpenSnapSettings() {
  snapSettingsInitial.value = canvasViewerRef.value?.getSnapModesState() ?? null;
  showSnapSettingsDialog.value = true;
}

function handleSnapSettingsConfirm(state: SnapModesState) {
  canvasViewerRef.value?.applySnapModesState(state);
}
function handleToggleGrid() {
  gridEnabled.value = !gridEnabled.value;
  canvasViewerRef.value?.setGrid(gridEnabled.value);
}

// 快捷键：F7 网格 / F8 正交 / F9 捕捉
function handleGlobalKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'F7') { e.preventDefault(); handleToggleGrid(); }
  else if (e.key === 'F8') { e.preventDefault(); handleToggleOrtho(); }
  else if (e.key === 'F9') { e.preventDefault(); handleToggleSnap(); }
}

onMounted(() => { window.addEventListener('keydown', handleGlobalKeyDown); });
onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown);
  window.removeEventListener('message', handlePostMessage);
});

// 获取 attributeBoxRef（通过 RightPanel 暴露）
const attributeBoxRef = computed(() => rightPanelRef.value?.attributeBoxRef);

// 更新 CAD 模块和地图实例
function updateCADInstances() {
  if (canvasViewerRef.value) {
    const module = canvasViewerRef.value.getModule?.();
    const map = canvasViewerRef.value.getMap?.();
    if (module) cadModule.value = module;
    if (map) cadMap.value = map;
  }
}

/** 新建/删除实体等导致 map 或数据库变化时，同步父级引用与图层列表 */
function handleEntitiesChanged() {
  updateCADInstances();
  loadLayers();
}

/** 新建图纸：先清空属性面板再刷新线型，避免 lineList 被清空后未随 props 恢复 */
function handleDocumentNew() {
  rightPanelRef.value?.clearAttributePanel?.();
  loadLineTypes();
}

function getCommandLine() {
  return canvasViewerRef.value?.getCommandLine?.() ?? null;
}

// 监听子组件的状态变化
function handleStateUpdate(state: { status: string; isLoading: boolean }) {
  // 如果状态发生变化，添加到命令行输出
  const commandLine = getCommandLine();
  if (state.status !== lastStatus.value && commandLine) {
    if (state.status !== '正在初始化...') {
      commandLine.addOutput(state.status, 'output');
    }
    lastStatus.value = state.status;
  }
  
  status.value = state.status;
  isLoading.value = state.isLoading;
  const wasInitialized = initialized.value;
  initialized.value = !state.isLoading && state.status !== '正在初始化...';

  // 当初始化完成时，更新 CAD 模块和地图实例
  if (initialized.value && !wasInitialized) {
    // 初始化刚完成，延迟一下确保 Module 和 map 都已准备好
    setTimeout(() => {
      updateCADInstances();
      loadLayers(); // 加载默认图层 0
    }, 100);
  } else if (initialized.value) {
    // 已经初始化，直接更新
    updateCADInstances();
  }
}

function handleOpenFile() {
  // 这个事件会被 Toolbar 组件处理
}

function handleFileSelected(file: File) {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.loadFile(file);
  }
}

// ========== 初始化完成后：查看器 URL / 后端 sample 文件 自动加载（仅一次）==========
watch(initialized, async (ready) => {
  if (!ready || viewerFileLoaded.value) return;

  if (!enableCloudOpen && (fileCodeParam.value || shareParam.value)) {
    viewerFileLoaded.value = true;
    status.value =
      runtimeMode === 'local-server'
        ? 'local-server 版本不支持 fileCode/share 云图纸参数，请使用本地服务打开图纸。'
        : '本地离线版不支持 fileCode/share 云图纸参数，请使用“打开”加载本地图纸。';
    return;
  }

  // 0) ?share= 分享链接（只读，无需登录）
  if (shareTokenRaw.value) {
    viewerFileLoaded.value = true;
    await loadShareWebcadByToken(shareTokenRaw.value, cloudFileNameHint.value);
    return;
  }

  // 1) ?fileCode= 云盘打开（20 位文件码）
  if (cloudFileCode.value) {
    viewerFileLoaded.value = true;
    await loadCloudWebcadByFileCode(cloudFileCode.value, cloudFileNameHint.value);
    return;
  }

  // 2) 查看器模式 + 远程 url
  if (isViewerMode.value && viewerFileUrl.value) {
    viewerFileLoaded.value = true;
    try {
      status.value = '正在下载 CAD 文件...';
      isLoading.value = true;
      const resp = await fetch(viewerFileUrl.value);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      let fileName = 'file.dwg';
      try {
        const urlPath = new URL(viewerFileUrl.value).pathname;
        const extracted = urlPath.split('/').pop();
        if (extracted && /\.(dwg|dxf)$/i.test(extracted)) {
          fileName = decodeURIComponent(extracted);
        }
      } catch { /* ignore */ }
      const file = new File([blob], fileName, { type: '' });
      console.log(`[ViewerMode] 文件已下载: ${fileName}, 大小: ${(blob.size / 1024 / 1024).toFixed(2)}MB`);
      canvasViewerRef.value?.loadFile(file);
    } catch (e) {
      console.error('[ViewerMode] 文件加载失败:', e);
      status.value = '文件加载失败: ' + (e as Error).message;
    } finally {
      isLoading.value = false;
    }
    return;
  }

  if (sampleFileFromUrl.value && !/\.(dwg|dxf)$/i.test(sampleFileFromUrl.value)) {
    console.warn('[SampleLoad] 需要 .dwg 或 .dxf 扩展名:', sampleFileFromUrl.value);
    viewerFileLoaded.value = true;
    return;
  }

  // 3) ?sample=xxx.dwg：CAD 服务端程序根目录/samples/
  if (sampleFileFromUrl.value) {
    const sampleName = sampleFileFromUrl.value;
    viewerFileLoaded.value = true;
    const apiUrl = buildSampleLoadUrl(sampleName);
    try {
      status.value = `正在加载示例图纸: ${sampleName} …`;
      isLoading.value = true;
      canvasViewerRef.value?.setFetchOverlay?.(
        true,
        `正在下载示例「${sampleName}」，请稍候…`
      );
      const resp = await fetch(apiUrl);
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(errText || `HTTP ${resp.status}`);
      }
      const buf = await resp.arrayBuffer();
      console.log(`[SampleLoad] ${apiUrl} -> ${sampleName}, ${(buf.byteLength / 1024 / 1024).toFixed(2)}MB`);
      canvasViewerRef.value?.setFetchOverlay?.(false);
      await canvasViewerRef.value?.loadGzipWebCadBuffer(buf, sampleName);
      status.value = `已打开示例: ${sampleName}`;
    } catch (e) {
      console.error('[SampleLoad] 失败:', e);
      const msg = (e as Error).message || String(e);
      const hint =
        msg === 'Failed to fetch'
          ? `（请确认：1) CAD 后端已启动；2) https 页面不能请求 http，请把 cad-config.js 里 serverUrl 设为空并配置网关反代 /api，或改为 https 后端地址）`
          : '';
      status.value = '样例文件加载失败: ' + msg + hint;
    } finally {
      isLoading.value = false;
      canvasViewerRef.value?.setFetchOverlay?.(false);
    }
  }
});

function handleZoomIn() {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.zoom(1 / 1.2);
  }
}

function handleZoomOut() {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.zoom(1.2);
  }
}

function handleFit() {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.fit();
  }
}

function handleReset() {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.resetView();
  }
}

function handleDrawLine() {
  if (canvasViewerRef.value) {
    canvasViewerRef.value.drawLine();
  }
}

async function handleExecuteCommand(commandName: string) {
  if (commandName === 'insert') {
    showInsertBlockDialog.value = true;
    return;
  }
  if (canvasViewerRef.value && canvasViewerRef.value.executeCommand) {
    await canvasViewerRef.value.executeCommand(commandName);
  }
}

function handleToggleLayer(layerName: string, visible: boolean) {
  if (canvasViewerRef.value && canvasViewerRef.value.setLayerVisible) {
    canvasViewerRef.value.setLayerVisible(layerName, visible);
  }
  loadLayers();
}

function handleRefreshLayers() {
  loadLayers();
}

function handleRefreshLayersFromAttribute() {
  loadLayers();
}

// 同步更新图层颜色（当右侧修改实体颜色时，同步更新该实体所在图层的颜色）
function handleSyncLayerColor(layerName: string, color: string) {
  if (!canvasViewerRef.value?.setLayerColor) return;
  canvasViewerRef.value.setLayerColor(layerName, color);
}

function handleIsolateLayer(layerName: string) {
  if (canvasViewerRef.value) {
    const allLayers = canvasViewerRef.value.loadLayers?.() || [];
    allLayers.forEach(layer => {
      if (layer.name !== layerName) {
        canvasViewerRef.value?.setLayerVisible(layer.name, false);
      }
    });
    loadLayers();
  }
}

function handleAddLayer(layerName: string) {
  if (!canvasViewerRef.value?.createLayer) return;
  const success = canvasViewerRef.value.createLayer(layerName);
  if (success) {
    getCommandLine()?.addOutput(`已创建图层: ${layerName}`, 'output');
    loadLayers();
  } else {
    getCommandLine()?.addOutput(`创建图层失败，图层 "${layerName}" 可能已存在`, 'error');
  }
}

function handleDeleteLayer(layerName: string) {
  if (!canvasViewerRef.value?.deleteLayer) return;
  const success = canvasViewerRef.value.deleteLayer(layerName);
  if (success) {
    getCommandLine()?.addOutput(`已删除图层: ${layerName}`, 'output');
    loadLayers();
  } else {
    getCommandLine()?.addOutput(`删除图层失败: ${layerName}`, 'error');
  }
}

function handleSetActiveLayer(layerName: string) {
  if (!canvasViewerRef.value?.setCurrentLayer) return;
  canvasViewerRef.value.setCurrentLayer(layerName);
  getCommandLine()?.addOutput(`当前图层已设置为: ${layerName}`, 'output');
  loadLayers();
}

function handleToggleFrozen(layerName: string, frozen: boolean) {
  if (!canvasViewerRef.value?.setLayerFrozen) return;
  canvasViewerRef.value.setLayerFrozen(layerName, frozen);
  loadLayers();
}

function handleToggleLocked(layerName: string, locked: boolean) {
  if (!canvasViewerRef.value?.setLayerLocked) return;
  canvasViewerRef.value.setLayerLocked(layerName, locked);
  loadLayers();
}

/**
 * 左侧图层颜色修改：
 * updateLayerColor() → C++ setLayerColor + regen → Vue 更新图层列表
 * → 左侧颜色方块变化 → 检查并更新右侧属性面板 → 画布自动重绘
 */
async function handleChangeLayerColor(layerName: string, color: string) {
  if (!canvasViewerRef.value?.setLayerColor) return;

  // C++ setLayerColor + regen
  canvasViewerRef.value.setLayerColor(layerName, color);
  // Vue 更新图层列表（左侧颜色方块同步）
  loadLayers();

  // 等待 Vue DOM 更新完成后，检查并更新右侧属性面板颜色显示
  await nextTick();
  if (attributeBoxRef.value?.isVisible) {
    attributeBoxRef.value.refreshColor();
  }
}

function handleChangeLayerLinetype(layerName: string, linetype: string) {
  console.log('[App] handleChangeLayerLinetype:', layerName, '->', linetype);
  if (!canvasViewerRef.value?.setLayerLinetype) return;
  canvasViewerRef.value.setLayerLinetype(layerName, linetype);
  loadLayers();
}

function handleChangeLayerLineweight(layerName: string, lineweight: string) {
  if (!canvasViewerRef.value?.setLayerLineweight) return;
  // 将字符串转换为数字（lineweight 存储的是毫米值）
  const lineweightNum = parseFloat(lineweight) || 0;
  canvasViewerRef.value.setLayerLineweight(layerName, lineweightNum);
  loadLayers();
}

function handleChangeLayerTransparency(layerName: string, transparency: number) {
  // TODO: 透明度修改需要后端支持
  console.log('透明度修改:', layerName, transparency);
}

function handleChangeLayerName(oldName: string, newName: string) {
  if (!canvasViewerRef.value?.setLayerName) return;
  canvasViewerRef.value.setLayerName(oldName, newName);
  loadLayers();
}

function handleToggleAllLayers(visible: boolean) {
  if (!canvasViewerRef.value?.setAllLayersVisible) return;
  canvasViewerRef.value.setAllLayersVisible(visible);
  loadLayers();
}

function handleFileLoaded(layerList: Layer[]) {
  layers.value = layerList;
  // 加载线型列表
  loadLineTypes();
}

function loadLineTypes() {
  if (canvasViewerRef.value && canvasViewerRef.value.loadLineTypes) {
    try {
      const types = canvasViewerRef.value.loadLineTypes();
      lineTypes.value = types;
    } catch (error) {
      console.error('加载线型失败:', error);
    }
  }
}

function loadLayers() {
  if (canvasViewerRef.value && canvasViewerRef.value.loadLayers) {
    try {
      const layerList = canvasViewerRef.value.loadLayers();
      layers.value = layerList;
    } catch (error) {
      console.error('加载图层失败:', error);
    }
  }
}

function handleCloseAttribute() {
  // AttributeBox 现在自己管理选中状态，这里不需要做任何事情
  // 但保留函数以兼容事件
}

function handleUpdateProperty(_property: string, _value: string | number | boolean) {
  // TODO: 实现属性更新功能
  // AttributeBox 现在自己管理选中状态，属性更新应该在 AttributeBox 内部处理
  // 如果需要同步到 CAD 图形，可能需要通过 CAD 模块的 API
}

function handleOpenLayerProperties() {
  showLayerProperties.value = true;
}

function handleOpenAIDialog() {
  if (enableAI) {
    rightPanelRef.value?.openAITab();
  }
}

async function handleExportConfirm(options: ExportOptions) {
  if (!canvasViewerRef.value?.exportToFile) return;
  try {
    await canvasViewerRef.value.exportToFile(options);
    getCommandLine()?.addOutput(`导出成功: ${options.fileName}.${options.exportType.toLowerCase()}`, 'output');
  } catch (e) {
    getCommandLine()?.addOutput(`导出失败: ${e}`, 'error');
  }
}

async function handleInsertBlockConfirm(blockName: string) {
  if (!canvasViewerRef.value?.executeInsertBlock) return;
  try {
    await canvasViewerRef.value.executeInsertBlock(blockName);
    getCommandLine()?.addOutput(`已插入块: ${blockName}`, 'output');
  } catch (e) {
    getCommandLine()?.addOutput(`插入块失败: ${e}`, 'error');
  }
}
</script>

<style>
:root {
  /* 图层图标色彩 token */
  --icon-active: #4fc3f7;       /* 冻结/锁定/隐藏 — 限制态 */
  --icon-active-deep: #039be5;  /* 限制态描边加深 */
  --icon-open: #ffc107;         /* 解冻/解锁/显示 — 开放态 */
  --icon-open-deep: #ff9800;    /* 开放态描边加深 */
}

.yc-cad-app-root {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  font-family: 'Inter', 'PingFang SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #1E1E2F;
  color: #E0E0E0;
}

.yc-cad-app-root *,
.yc-cad-app-root *::before,
.yc-cad-app-root *::after {
  box-sizing: border-box;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  min-height: 0; /* 允许flex子元素缩小 */
}

/* 查看器模式：CanvasViewer 铺满整个视口，隐藏多余 UI */
.yc-cad-app-root.viewer-mode .main-content {
  /* ToolSidebar / RightPanel 已通过 v-if 隐藏，CanvasViewer 自动撑满 */
}
</style>
