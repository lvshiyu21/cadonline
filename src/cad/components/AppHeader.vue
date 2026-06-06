<template>
  <header class="app-header">
    <!-- 关于弹窗 -->
    <div v-if="showAbout" class="about-overlay" @click.self="showAbout = false">
      <div class="about-dialog">
        <div class="about-header">
          <div class="about-logo">
            <svg width="28" height="28" viewBox="0 0 16 16" fill="none" stroke="#0078D7" stroke-width="1.5">
              <path d="M2 8h12M8 2v12M4 4l8 8M12 4l-8 8"/>
            </svg>
            <span class="about-title">{{ appTitle }}</span>
          </div>
          <button class="about-close" @click="showAbout = false">×</button>
        </div>
        <div class="about-body">
          <p class="about-version">版本 1.0.0 &nbsp;·&nbsp; 基于 WebAssembly 技术</p>
          <div class="about-section">
            <div class="about-section-title">产品简介</div>
            <p>{{ appTitle }} 是一款运行于浏览器端的专业 CAD 设计平台，基于 C++ 核心引擎通过 WebAssembly 编译，无需安装任何客户端软件，即可在浏览器中实现完整的 CAD 绘图与编辑能力。</p>
          </div>
          <div class="about-section">
            <div class="about-section-title">核心功能</div>
            <ul>
              <li>支持 DWG / DXF 格式文件的读取与渲染</li>
              <li>完整的绘图工具：直线、圆、圆弧、椭圆、多段线、矩形等</li>
              <li>图层管理：新建、删除、冻结、锁定、颜色与线型配置</li>
              <li>标注工具：线性标注、对齐标注，支持样式自定义</li>
              <li>修改工具：移动、复制、旋转、删除，支持撤销 / 重做</li>
              <li>捕捉、正交模式、网格显示</li>
              <li>实时坐标显示，精准定位每一个设计点</li>
              <li v-if="enableAI">AI 设计助手：通过自然语言描述自动生成 CAD 图形代码并执行</li>
            </ul>
          </div>
          <div class="about-section">
            <div class="about-section-title">技术架构</div>
            <ul>
              <li>渲染引擎：C++ mxcadmap 核心，WebAssembly 编译，高性能矢量渲染</li>
              <li>前端框架：Vue 3 + TypeScript + Vite</li>
              <li v-if="enableAI">AI 能力：接入 DeepSeek 等大模型（OpenAI 兼容），支持自然语言转 CAD 指令</li>
            </ul>
          </div>
        </div>
        <div class="about-footer">
          <button class="about-btn" @click="showAbout = false">关闭</button>
        </div>
      </div>
    </div>
    <!-- 更新说明 -->
    <div v-if="showChangelog" class="changelog-overlay" @click.self="showChangelog = false">
      <div class="changelog-dialog">
        <div class="changelog-header">
          <span class="changelog-title">更新说明</span>
          <button type="button" class="changelog-close" aria-label="关闭" @click="showChangelog = false">×</button>
        </div>
        <pre v-if="changelogLoading" class="changelog-scroll changelog-muted">正在加载更新说明…</pre>
        <pre v-else class="changelog-scroll">{{ changelogError || changelogText }}</pre>
        <div class="changelog-footer">
          <button type="button" class="changelog-btn" @click="showChangelog = false">关闭</button>
        </div>
      </div>
    </div>
    <div class="header-left">
      <div class="logo-container">
        <svg class="logo-icon" width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="#0078D7" stroke-width="1.5">
          <path d="M2 8h12M8 2v12M4 4l8 8M12 4l-8 8"/>
        </svg>
        <span class="logo-text">{{ appTitle }}</span>
      </div>
      <nav class="menu-nav" @mouseleave="closeMenu">
        <div
          v-for="(menu, idx) in menus"
          :key="menu.label"
          class="menu-item"
          @click.stop="toggleMenu(idx)"
          @mouseenter="hoverMenu(idx)"
        >
          <span class="menu-item-label">
            {{ menu.label }}
            <svg class="menu-arrow" :class="{ open: activeMenu === idx }" width="8" height="8" viewBox="0 0 8 8" fill="currentColor"><path d="M1 2.5l3 3 3-3"/></svg>
          </span>
          <div v-if="activeMenu === idx" class="menu-dropdown" @click.stop>
            <template v-for="(item, i) in menu.items" :key="i">
              <div v-if="item.type === 'divider'" class="menu-divider"></div>
              <div v-else class="menu-dropdown-item" @click="handleAction(item.action)">
                <span>{{ item.label }}</span>
                <span v-if="item.shortcut" class="shortcut">{{ item.shortcut }}</span>
              </div>
            </template>
          </div>
        </div>
      </nav>
    </div>
    <div class="header-right">
      <a
        v-if="portalBarVisible"
        :href="portalCenterHref"
        class="portal-account"
        title="返回个人中心"
      >
        <span class="portal-account-avatar" aria-hidden="true">{{ portalAvatarChar }}</span>
        <span class="portal-account-text">
          <span class="portal-account-name">{{ portalDisplayLabel }}</span>
          <span class="portal-account-sub">个人中心</span>
        </span>
      </a>
    </div>
    <input ref="fileInputRef" type="file" accept=".dwg,.dxf" style="display:none" @change="handleFileChange" />
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from '@cad/utils/ycApi';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';

const UPDATES_TXT_URL = `${import.meta.env.BASE_URL}updates.txt`;
const portalCenterHref = '#/center';
const enableAI = cadBuildCapabilities.enableAI;
const enableAuthDependentFlows = cadBuildCapabilities.enableAuthDependentFlows;
const enableSiteShellFeatures = cadBuildCapabilities.enableSiteShellFeatures;
const runtimeMode = cadBuildCapabilities.runtimeMode;

const appTitle = computed(() => {
  if (runtimeMode === 'local') return '宇星本地CAD';
  if (runtimeMode === 'local-server') return '宇星本地服务CAD';
  return '宇星在线CAD';
});

const portalBarVisible = ref(false);
const portalDisplayName = ref('');
const portalFetchFailed = ref(false);

const portalDisplayLabel = computed(() => {
  if (portalDisplayName.value) return portalDisplayName.value;
  if (portalFetchFailed.value) return '个人中心';
  return '加载中…';
});

const portalAvatarChar = computed(() => {
  const n = (portalDisplayName.value || '用').trim();
  return n.charAt(0) || '用';
});

async function fetchPortalProfile() {
  const token = localStorage.getItem(YC_ACCESS_TOKEN_KEY);
  if (!token) return;
  const base = getYcApiBase();
  try {
    const res = await fetch(`${base}/api/v1/me`, {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (!res.ok) {
      portalFetchFailed.value = true;
      return;
    }
    const body = (await res.json()) as {
      success?: boolean;
      data?: { nickname?: string | null; username?: string };
    };
    if (!body?.success || !body.data) {
      portalFetchFailed.value = true;
      return;
    }
    const d = body.data;
    portalDisplayName.value = (d.nickname || d.username || '用户').trim() || '用户';
  } catch {
    portalFetchFailed.value = true;
  }
}

onMounted(() => {
  if (!enableAuthDependentFlows) {
    return;
  }
  const token = localStorage.getItem(YC_ACCESS_TOKEN_KEY);
  if (!token) return;
  /** 已登录：CAD 顶栏显示用户信息并可用 SPA 返回个人中心（hash 路由下不再依赖 window.location.search 中的 fileCode） */
  portalBarVisible.value = true;
  void fetchPortalProfile();
});

interface Props {
  status?: string;
  initialized?: boolean;
  executeCommand?: (commandName: string) => Promise<void>;
}

const props = withDefaults(defineProps<Props>(), {
  status: '就绪',
  initialized: false,
});

const emit = defineEmits<{
  (e: 'open-file'): void;
  (e: 'zoom-in'): void;
  (e: 'zoom-out'): void;
  (e: 'fit'): void;
  (e: 'reset'): void;
  (e: 'draw-line'): void;
  (e: 'file-selected', file: File): void;
  (e: 'new'): void;
  (e: 'save'): void;
  (e: 'export'): void;
  (e: 'pan'): void;
  (e: 'undo'): void;
  (e: 'redo'): void;
  (e: 'draw-circle'): void;
  (e: 'draw-arc'): void;
  (e: 'draw-rectangle'): void;
  (e: 'draw-ellipse'): void;
  (e: 'draw-hatch'): void;
  (e: 'move'): void;
  (e: 'rotate'): void;
  (e: 'trim'): void;
  (e: 'copy'): void;
  (e: 'mirror'): void;
  (e: 'stretch'): void;
  (e: 'scale'): void;
  (e: 'fillet'): void;
  (e: 'array'): void;
  (e: 'text'): void;
  (e: 'table'): void;
  (e: 'annotation'): void;
  (e: 'layer-properties'): void;
  (e: 'open-layer-properties'): void;
  (e: 'color'): void;
  (e: 'linetype'): void;
  (e: 'open-linetype'): void;
  (e: 'lineweight'): void;
  (e: 'paste'): void;
  (e: 'cut'): void;
  (e: 'copyclip'): void;
  (e: 'open-ai-dialog'): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const activeMenu = ref<number | null>(null);
const showAbout = ref(false);
const showChangelog = ref(false);
const changelogText = ref('');
const changelogLoading = ref(false);
const changelogError = ref('');

async function openChangelog() {
  showChangelog.value = true;
  changelogLoading.value = true;
  changelogError.value = '';
  changelogText.value = '';
  try {
    const res = await fetch(UPDATES_TXT_URL, { cache: 'no-store' });
    if (!res.ok) {
      changelogError.value = `无法加载更新说明（HTTP ${res.status}）。请确认已部署 public/updates.txt。`;
      return;
    }
    changelogText.value = await res.text();
  } catch {
    changelogError.value = '无法加载更新说明，请检查网络或稍后重试。';
  } finally {
    changelogLoading.value = false;
  }
}

interface MenuItem {
  label?: string;
  action?: string;
  shortcut?: string;
  type?: string;
}

const menus = computed(() => {
  const items = [
  { label: '文件', items: [
    { label: '新建', action: 'new', shortcut: '' },
    { label: '打开', action: 'open-file', shortcut: '' },
    { label: '保存', action: 'save', shortcut: '' },
    { label: '导出...', action: 'export', shortcut: '' },
  ] as MenuItem[] },
  { label: '编辑', items: [
    { label: '撤销', action: 'undo', shortcut: '' },
    { label: '重做', action: 'redo', shortcut: '' },
    { type: 'divider' },
    { label: '剪切', action: 'cut', shortcut: '' },
    { label: '复制', action: 'copyclip', shortcut: '' },
    { label: '粘贴', action: 'paste', shortcut: '' },
    { type: 'divider' },
    { label: '删除', action: 'delete', shortcut: '' },
  ] as MenuItem[] },
  { label: '视图', items: [
    { label: '放大', action: 'zoom-in' },
    { label: '缩小', action: 'zoom-out' },
    { label: '适合窗口', action: 'fit' },
  ] as MenuItem[] },
  { label: '绘图', items: [
    { label: '直线', action: 'line', shortcut: '' },
    { label: '多段线', action: 'pline', shortcut: '' },
    { label: '圆', action: 'circle', shortcut: '' },
    { label: '圆弧', action: 'arc', shortcut: '' },
    { label: '矩形', action: 'rectangle', shortcut: '' },
    { label: '椭圆', action: 'ellipse', shortcut: '' },
    { type: 'divider' },
    { label: '创建块', action: 'block' },
    { label: '插入块', action: 'insert' },
    { type: 'divider' },
    { label: '填充', action: 'hatch' },
    { label: '表格', action: 'table' },
  ] as MenuItem[] },
  { label: '修改', items: [
    { label: '移动', action: 'move', shortcut: '' },
    { label: '旋转', action: 'rotate', shortcut: '' },
    { label: '修剪', action: 'trim', shortcut: '' },
    { label: '复制', action: 'copy', shortcut: '' },
    { label: '镜像', action: 'mirror', shortcut: '' },
    { label: '延伸', action: 'extend', shortcut: '' },
    { label: '缩放', action: 'scale', shortcut: '' },
    { label: '圆角', action: 'fillet', shortcut: '' },
    { label: '阵列', action: 'arraypath', shortcut: '' },
  ] as MenuItem[] },
  { label: '格式', items: [
    { label: '图层', action: 'layer-properties' },
    { label: '线型', action: 'linetype' },
  ] as MenuItem[] },
  { label: '注释', items: [
    { label: '文字', action: 'text', shortcut: '' },
    { label: '多行文字', action: 'mtext' },
    { type: 'divider' },
    { label: '线性标注', action: 'dimLinear', shortcut: '' },
    { label: '对齐标注', action: 'dimaligned', shortcut: '' },
    { label: '角度标注', action: 'dimangular', shortcut: '' },
    { label: '直径标注', action: 'dimdiameter', shortcut: '' },
    { label: '半径标注', action: 'dimradius', shortcut: '' },
  ] as MenuItem[] },
  { label: '实用工具', items: [
    { label: '测量长度', action: 'dist', shortcut: '' },
    { label: '测量面积', action: 'area', shortcut: '' },
    { label: '相似度搜索', action: 'findsimilar', shortcut: '' },
  ] as MenuItem[] },
  ];

  if (enableSiteShellFeatures) {
    items.push({
      label: '技术支持',
      items: [{ label: '二次开发帮助', action: 'secondary-dev-help' }] as MenuItem[],
    });
  }

  const helpItems: MenuItem[] = [];
  if (enableAI) {
    helpItems.push({ label: 'AI 设计助手', action: 'open-ai-dialog' });
  }
  helpItems.push({ label: '更新说明', action: 'changelog' });
  helpItems.push({ label: `关于 ${appTitle.value}`, action: 'about' });
  items.push({ label: '帮助', items: helpItems });

  return items;
});

function toggleMenu(idx: number) {
  activeMenu.value = activeMenu.value === idx ? null : idx;
}

function hoverMenu(idx: number) {
  if (activeMenu.value !== null) {
    activeMenu.value = idx;
  }
}

function closeMenu() {
  activeMenu.value = null;
}

async function handleAction(action?: string) {
  if (!action) return;
  activeMenu.value = null;

  if (action === 'open-file') {
    fileInputRef.value?.click();
    return;
  }
  if (action === 'fit') { emit('fit'); return; }
  if (action === 'reset') { emit('reset'); return; }
  if (action === 'zoom-in') { emit('zoom-in'); return; }
  if (action === 'zoom-out') { emit('zoom-out'); return; }
  if (action === 'layer-properties') { emit('open-layer-properties'); return; }
  if (action === 'linetype') { emit('open-linetype'); return; }
  if (action === 'open-ai-dialog') { emit('open-ai-dialog'); return; }
  if (action === 'about') { showAbout.value = true; return; }
  if (action === 'changelog') { void openChangelog(); return; }
  if (action === 'secondary-dev-help') {
    if (enableSiteShellFeatures) {
      window.location.hash = '#/support/secondary-dev';
    }
    return;
  }
  if (action === 'export') { emit('export'); return; }

  if (props.executeCommand) {
    await props.executeCommand(action);
  }
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    emit('file-selected', file);
    target.value = '';
  }
}
</script>

<style scoped>
.app-header {
  height: 40px;
  background: #2D2D3F;
  border-bottom: 1px solid #4b5563;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 200;
  flex-shrink: 0;
  user-select: none;
}
.header-left { display: flex; align-items: center; gap: 24px; }
.logo-container { display: flex; align-items: center; gap: 8px; }
.logo-text { font-weight: 600; font-size: 12px; letter-spacing: 0.1em; color: #E0E0E0; }
.logo-icon { flex-shrink: 0; }
.menu-nav { display: flex; gap: 2px; position: relative; }
.menu-item {
  position: relative; font-size: 13px; cursor: pointer;
  padding: 6px 10px; border-radius: 4px; color: #d4d4d4;
}
.menu-item:hover { background: #3a3a55; color: #fff; }
.menu-item-label { display: flex; align-items: center; gap: 3px; white-space: nowrap; }
.menu-arrow { opacity: 0.6; transition: transform 0.15s; flex-shrink: 0; stroke: currentColor; fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.menu-arrow.open { transform: rotate(180deg); opacity: 1; }
.menu-dropdown {
  position: absolute; top: 100%; left: 0;
  background: #2D2D3F; border: 1px solid #4b5563;
  border-radius: 4px; box-shadow: 0 8px 24px rgba(0,0,0,.4);
  min-width: 200px; padding: 4px 0; z-index: 300;
}
.menu-dropdown-item {
  padding: 6px 14px; cursor: pointer; font-size: 13px;
  display: flex; align-items: center; justify-content: space-between;
  color: #d4d4d4;
}
.menu-dropdown-item:hover { background: #3a3a55; color: #fff; }
.shortcut { color: #6b7280; font-size: 11px; margin-left: 24px; }
.menu-divider { border-top: 1px solid #4b5563; margin: 4px 0; }
.header-right { display: flex; align-items: center; gap: 12px; }
.sync-status {
  display: flex; align-items: center; gap: 4px;
  font-size: 12px; color: #9ca3af;
  background: rgba(0,0,0,.3); padding: 2px 8px; border-radius: 4px;
}
.share-btn {
  background: #0078D7; color: white; font-size: 12px;
  padding: 4px 12px; border-radius: 4px; border: none; cursor: pointer;
}
.share-btn:hover { background: #005a9e; }

.portal-account {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border-radius: 6px;
  text-decoration: none;
  color: #d4d4d4;
  border: 1px solid transparent;
  max-width: 220px;
}
.portal-account:hover {
  background: #3a3a55;
  border-color: #4b5563;
  color: #fff;
}
.portal-account-avatar {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #4b5563, #374151);
  border: 1px solid #6b7280;
  font-size: 12px;
  font-weight: 600;
  color: #e5e7eb;
}
.portal-account-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  line-height: 1.2;
}
.portal-account-name {
  font-size: 13px;
  font-weight: 500;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.portal-account-sub {
  font-size: 10px;
  color: #9ca3af;
  margin-top: 1px;
}
.portal-account:hover .portal-account-sub {
  color: #cbd5e1;
}

.user-avatar {
  width: 28px; height: 28px; background: #4b5563;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  border: 1px solid #6b7280; color: #d4d4d4;
}

/* 关于弹窗 */
.about-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.6);
  display: flex; align-items: center; justify-content: center; z-index: 9999;
}
.about-dialog {
  background: #252538; border: 1px solid #4b5563; border-radius: 8px;
  width: 520px; max-width: 90vw; max-height: 85vh;
  display: flex; flex-direction: column;
  box-shadow: 0 8px 32px rgba(0,0,0,.5);
}
.about-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #4b5563;
}
.about-logo { display: flex; align-items: center; gap: 10px; }
.about-title { font-size: 16px; font-weight: 700; color: #E0E0E0; letter-spacing: .05em; }
.about-close {
  background: none; border: none; color: #9ca3af; font-size: 22px;
  cursor: pointer; width: 28px; height: 28px; display: flex;
  align-items: center; justify-content: center; border-radius: 4px;
}
.about-close:hover { background: #3a3a55; color: #E0E0E0; }
.about-body {
  padding: 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 16px;
}
.about-body::-webkit-scrollbar { width: 6px; }
.about-body::-webkit-scrollbar-track { background: #1a1a2c; }
.about-body::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 3px; }
.about-version { font-size: 12px; color: #6b7280; margin: 0; }
.about-section { display: flex; flex-direction: column; gap: 8px; }
.about-section-title {
  font-size: 11px; font-weight: 600; color: #0078D7;
  text-transform: uppercase; letter-spacing: .08em;
}
.about-section p { font-size: 13px; color: #c8ccd4; line-height: 1.7; margin: 0; }
.about-section ul {
  margin: 0; padding-left: 16px;
  display: flex; flex-direction: column; gap: 5px;
}
.about-section ul li { font-size: 13px; color: #c8ccd4; line-height: 1.6; }
.about-footer {
  padding: 12px 20px; border-top: 1px solid #4b5563;
  display: flex; justify-content: flex-end;
}
.about-btn {
  padding: 6px 20px; background: #0078D7; color: white;
  border: none; border-radius: 4px; font-size: 13px; cursor: pointer;
}
.about-btn:hover { background: #005fa3; }

/* 更新说明 */
.changelog-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.6);
  display: flex; align-items: center; justify-content: center; z-index: 9999;
}
.changelog-dialog {
  background: #252538; border: 1px solid #4b5563; border-radius: 8px;
  width: 480px; max-width: 90vw;
  display: flex; flex-direction: column;
  box-shadow: 0 8px 32px rgba(0,0,0,.5);
}
.changelog-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 18px; border-bottom: 1px solid #4b5563; flex-shrink: 0;
}
.changelog-title { font-size: 15px; font-weight: 600; color: #E0E0E0; }
.changelog-close {
  background: none; border: none; color: #9ca3af; font-size: 22px;
  cursor: pointer; width: 28px; height: 28px; display: flex;
  align-items: center; justify-content: center; border-radius: 4px;
}
.changelog-close:hover { background: #3a3a55; color: #E0E0E0; }
.changelog-scroll {
  margin: 0;
  padding: 16px 18px;
  max-height: min(420px, 55vh);
  overflow-y: scroll;
  overflow-x: hidden;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.65;
  color: #c8ccd4;
  white-space: pre-wrap;
  word-break: break-word;
  background: #1a1a2c;
  border: none;
  resize: none;
  outline: none;
  user-select: text;
}
.changelog-scroll::-webkit-scrollbar { width: 8px; }
.changelog-scroll::-webkit-scrollbar-track { background: #151525; border-radius: 4px; }
.changelog-scroll::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 4px; }
.changelog-scroll::-webkit-scrollbar-thumb:hover { background: #6b7280; }
.changelog-muted { color: #6b7280; font-style: italic; }
.changelog-footer {
  padding: 12px 18px; border-top: 1px solid #4b5563;
  display: flex; justify-content: flex-end; flex-shrink: 0;
}
.changelog-btn {
  padding: 6px 20px; background: #0078D7; color: white;
  border: none; border-radius: 4px; font-size: 13px; cursor: pointer;
}
.changelog-btn:hover { background: #005fa3; }
</style>
