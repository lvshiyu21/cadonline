<template>
  <header class="ribbon-toolbar">
    <!-- 标题栏 -->
    <div class="ribbon-titlebar">
      <div class="titlebar-left">
        <h1>{{ appTitle }}</h1>
      </div>
    </div>
    
    <!-- Ribbon 内容区 -->
    <div class="ribbon-content">
      <div class="ribbon-groups">
        <div
          v-for="tab in tabs"
          :key="tab.id"
          class="ribbon-group"
          :class="`group-${tab.id}`"
        >
          <div class="group-content">
            <template v-for="(item, index) in getAllItems(tab)" :key="item.id">
              <button
                class="ribbon-button"
                :class="{ large: item.large === true }"
                :style="getButtonStyle(getAllItems(tab), index)"
                :disabled="!initialized && item.requiresInit"
                :title="item.tooltip || item.label"
                @click="handleButtonClick(item.action)"
              >
                <span v-if="item.iconSvg" class="button-icon" :style="item.iconStyle" v-html="item.iconSvg"></span>
                <span v-else-if="item.icon" class="button-icon" :style="item.iconStyle">{{ item.icon }}</span>
                <span class="button-label">{{ item.label }}</span>
              </button>
            </template>
          </div>
          <div class="group-label">{{ tab.label }}</div>
        </div>
      </div>
    </div>
    
    <input
      ref="fileInputRef"
      type="file"
      accept=".dwg,.dxf"
      style="display: none"
      @change="handleFileChange"
    />
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';

interface Props {
  status?: string;
  initialized?: boolean;
  executeCommand?: (commandName: string) => Promise<void>;
}

interface Emits {
  (e: 'open-file'): void;
  (e: 'zoom-in'): void;
  (e: 'zoom-out'): void;
  (e: 'fit'): void;
  (e: 'reset'): void;
  (e: 'draw-line'): void;
  (e: 'file-selected', file: File): void;
  // 文件操作
  (e: 'new'): void;
  (e: 'save'): void;
  (e: 'export'): void;
  (e: 'pan'): void;
  (e: 'undo'): void;
  (e: 'redo'): void;
  // 绘图工具
  (e: 'pline'): void;
  (e: 'circle'): void;
  (e: 'arc'): void;
  (e: 'rectangle'): void;
  (e: 'ellipse'): void;
  (e: 'hatch'): void;
  // 修改工具
  (e: 'move'): void;
  (e: 'rotate'): void;
  (e: 'trim'): void;
  (e: 'copy'): void;
  (e: 'mirror'): void;
  (e: 'stretch'): void;
  (e: 'scale'): void;
  (e: 'fillet'): void;
  (e: 'array'): void;
  // 注释工具
  (e: 'text'): void;
  (e: 'table'): void;
  (e: 'annotation'): void;
  // 图层工具
  (e: 'layer-properties'): void;
  (e: 'open-layer-properties'): void;
  // 特性
  (e: 'color'): void;
  (e: 'linetype'): void;
  (e: 'lineweight'): void;
  // 剪贴板
  (e: 'paste'): void;
  (e: 'cut'): void;
  (e: 'copyclip'): void;
  // AI助手
  (e: 'open-ai-dialog'): void;
}

interface RibbonItem {
  id: string;
  label: string;
  icon?: string;
  iconSvg?: string;
  action: string;
  requiresInit: boolean;
  tooltip?: string;
  large?: boolean;
  iconStyle?: string;
}

interface RibbonGroup {
  label?: string;
  items: RibbonItem[];
}

interface RibbonTab {
  id: string;
  label: string;
  groups: RibbonGroup[];
}

const props = withDefaults(defineProps<Props>(), {
  status: '就绪',
  initialized: false,
});

const emit = defineEmits<Emits>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const runtimeMode = cadBuildCapabilities.runtimeMode;
const appTitle = computed(() => {
  if (runtimeMode === 'local') return '宇星本地CAD';
  if (runtimeMode === 'local-server') return '宇星本地服务CAD';
  return '宇星在线CAD';
});

// Ribbon 标签页配置
const tabs = computed<RibbonTab[]>(() => {
  const items: RibbonTab[] = [
    {
    id: 'file',
    label: '文件',
    groups: [
      {
        items: [
          {
            id: 'new',
            label: '新建',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 2h7l3 3v9H3V2z"/>
              <path d="M10 2v3h3"/>
            </svg>`,
            action: 'new',
            requiresInit: false,
            tooltip: '新建文件',
          },
          {
            id: 'open',
            label: '打开',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 6h3.5l1.5-2h4v2"/>
              <path d="M2 6v8h11l2-6H2z"/>
            </svg>`,
            action: 'open-file',
            requiresInit: false,
            tooltip: '打开文件',
          },
          {
            id: 'save',
            label: '保存',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 2h9l3 3v9H2V2z"/>
              <rect x="5" y="2" width="4" height="3.5"/>
              <rect x="4" y="9" width="8" height="5"/>
            </svg>`,
            action: 'save',
            requiresInit: true,
            tooltip: '保存文件',
          },
          {
            id: 'redo',
            label: '重做',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 8a5 5 0 1 1-1.2-3.3"/>
              <path d="M14 4l-2.2 3L9 4.5"/>
            </svg>`,
            action: 'redo',
            requiresInit: true,
            tooltip: '重做',
          },
          {
            id: 'undo',
            label: '撤销',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 8a5 5 0 1 0 1.2-3.3"/>
              <path d="M2 4l2.2 3L7 4.5"/>
            </svg>`,
            action: 'undo',
            requiresInit: true,
            tooltip: '撤销',
          },
          {
            id: 'export',
            label: '导出...',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 2v8M5 7l3 3 3-3"/>
              <path d="M2 12h12"/>
            </svg>`,
            action: 'export',
            requiresInit: true,
            tooltip: '导出...',
          },
        ],
      },
    ],
  },
    {
    id: 'draw',
    label: '绘图',
    groups: [
      {
        items: [
          {
            id: 'line',
            label: '直线',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <line x1="2" y1="14" x2="14" y2="2"/>
            </svg>`,
            action: 'line',
            requiresInit: true,
            tooltip: '绘制直线',
          },
          {
            id: 'polyline',
            label: '多段线',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="2,13 6,4 10,10 14,3"/>
            </svg>`,
            action: 'pline',
            requiresInit: true,
            tooltip: '绘制多段线',
          },
          {
            id: 'circle',
            label: '圆',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2">
              <circle cx="8" cy="8" r="6"/>
            </svg>`,
            action: 'circle',
            requiresInit: true,
            tooltip: '绘制圆',
            iconStyle: 'font-size: 20px;',
          },
          {
            id: 'arc',
            label: '圆弧',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <path d="M2 13 A8 8 0 0 1 14 5"/>
            </svg>`,
            action: 'arc',
            requiresInit: true,
            tooltip: '绘制圆弧',
          },
          {
            id: 'rectangle',
            label: '矩形',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="12" height="8"/>
            </svg>`,
            action: 'rectangle',
            requiresInit: true,
            tooltip: '绘制矩形',
          },
          {
            id: 'ellipse',
            label: '椭圆',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2">
              <ellipse cx="8" cy="8" rx="6" ry="4"/>
            </svg>`,
            action: 'ellipse',
            requiresInit: true,
            tooltip: '绘制椭圆',
          },
          {
            id: 'hatch',
            label: '填充',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <rect x="2" y="2" width="12" height="12"/>
              <line x1="2" y1="6" x2="6" y2="2"/>
              <line x1="2" y1="10" x2="10" y2="2"/>
              <line x1="2" y1="14" x2="14" y2="2"/>
              <line x1="6" y1="14" x2="14" y2="6"/>
              <line x1="10" y1="14" x2="14" y2="10"/>
            </svg>`,
            action: 'hatch',
            requiresInit: true,
            tooltip: '图案填充',
          },
          {
            id: 'table',
            label: '表格',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="2" width="12" height="12"/>
              <line x1="2" y1="6" x2="14" y2="6"/>
              <line x1="2" y1="10" x2="14" y2="10"/>
              <line x1="7" y1="6" x2="7" y2="14"/>
            </svg>`,
            action: 'table',
            requiresInit: true,
            tooltip: '创建表格',
            large: true,
          },
        ],
      },
    ],
  },
    {
    id: 'modify',
    label: '修改',
    groups: [
      {
        items: [
          {
            id: 'move',
            label: '移动',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 2v12M2 8h12"/>
              <path d="M6 4l2-2 2 2M6 12l2 2 2-2M4 6l-2 2 2 2M12 6l2 2-2 2"/>
            </svg>`,
            action: 'move',
            requiresInit: true,
            tooltip: '移动对象',
          },
          {
            id: 'rotate',
            label: '旋转',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M13 8A5 5 0 1 1 9 3.1"/>
              <path d="M9 1v3h3"/>
            </svg>`,
            action: 'rotate',
            requiresInit: true,
            tooltip: '旋转对象',
          },
          {
            id: 'trim',
            label: '修剪',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <line x1="2" y1="5" x2="14" y2="11"/>
              <line x1="2" y1="11" x2="6.5" y2="8.5"/>
              <line x1="9.5" y1="7.5" x2="14" y2="5" opacity="0.35" stroke-dasharray="1.5 1.2"/>
            </svg>`,
            action: 'trim',
            requiresInit: true,
            tooltip: '修剪对象',
          },
          {
            id: 'copy',
            label: '复制',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="5" y="5" width="9" height="9" rx="0.5"/>
              <path d="M5 11H2V2h9v3"/>
            </svg>`,
            action: 'copy',
            requiresInit: true,
            tooltip: '复制对象',
          },
          {
            id: 'mirror',
            label: '镜像',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="1" x2="8" y2="15" stroke-dasharray="2 1.5"/>
              <polyline points="3,4 1,8 3,12"/>
              <polyline points="13,4 15,8 13,12"/>
            </svg>`,
            action: 'mirror',
            requiresInit: true,
            tooltip: '镜像对象',
          },
          {
            id: 'stretch',
            label: '拉伸',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="5" width="5" height="6"/>
              <line x1="9" y1="8" x2="14" y2="8"/>
              <path d="M12 6l2 2-2 2"/>
            </svg>`,
            action: 'stretch',
            requiresInit: true,
            tooltip: '拉伸对象',
          },
          {
            id: 'scale',
            label: '缩放',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="1" y="7" width="6" height="6"/>
              <rect x="5" y="3" width="10" height="10" opacity="0.45"/>
              <line x1="1" y1="7" x2="5" y2="3"/>
              <line x1="7" y1="7" x2="15" y2="3"/>
              <line x1="7" y1="13" x2="15" y2="13"/>
            </svg>`,
            action: 'scale',
            requiresInit: true,
            tooltip: '缩放对象',
          },
          {
            id: 'fillet',
            label: '圆角',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <line x1="2" y1="14" x2="2" y2="6"/>
              <line x1="2" y1="14" x2="10" y2="14"/>
              <path d="M2 6 Q2 2 6 2"/>
              <line x1="6" y1="2" x2="14" y2="2"/>
            </svg>`,
            action: 'fillet',
            requiresInit: true,
            tooltip: '创建圆角',
          },
          {
            id: 'array',
            label: '阵列',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="1" y="1" width="4" height="4"/>
              <rect x="7" y="1" width="4" height="4" opacity="0.5"/>
              <rect x="1" y="7" width="4" height="4" opacity="0.5"/>
              <rect x="7" y="7" width="4" height="4" opacity="0.5"/>
              <path d="M5.5 3h1.5M5.5 9h1.5M3 5.5v1.5M9 5.5v1.5" stroke-width="1" opacity="0.7"/>
              <path d="M12 5v6M9 12h6" stroke-width="1" opacity="0.45"/>
            </svg>`,
            action: 'array',
            requiresInit: true,
            tooltip: '阵列对象',
          },
        ],
      },
    ],
  },
    {
    id: 'annotate',
    label: '注释',
    groups: [
      {
        items: [
          {
            id: 'text',
            label: '文本',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="2" y1="3" x2="14" y2="3"/>
              <line x1="8" y1="3" x2="8" y2="13"/>
              <line x1="5" y1="13" x2="11" y2="13"/>
            </svg>`,
            action: 'text',
            requiresInit: true,
            tooltip: '创建文本',
            large: true,
          },
          {
            id: 'dimLinear',
            label: '线性',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="2" y1="8" x2="14" y2="8"/>
              <line x1="2" y1="5" x2="2" y2="11"/>
              <line x1="14" y1="5" x2="14" y2="11"/>
            </svg>`,
            action: 'dimLinear',
            requiresInit: true,
            tooltip: '线性标注',
            large: true,
          },
          {
            id: 'dimaligned',
            label: '对齐',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="2" y1="13" x2="14" y2="13"/>
              <line x1="2" y1="11" x2="2" y2="15"/>
              <line x1="14" y1="11" x2="14" y2="15"/>
              <line x1="8" y1="4" x2="8" y2="11"/>
              <path d="M5 7l3-4 3 4"/>
            </svg>`,
            action: 'dimaligned',
            requiresInit: true,
            tooltip: '对齐标注',
            large: true,
          },
          {
            id: 'dimangular',
            label: '角度',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="10" y2="5"/>
              <line x1="3" y1="12" x2="13" y2="12"/>
              <path d="M6 12 A4 4 0 0 0 9.2 7.5"/>
            </svg>`,
            action: 'dimangular',
            requiresInit: true,
            tooltip: '角度标注',
          },
          {
            id: 'dimdiameter',
            label: '直径',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="8" r="5"/>
              <line x1="3" y1="8" x2="13" y2="8"/>
              <line x1="2" y1="4" x2="2" y2="6"/>
              <line x1="14" y1="4" x2="14" y2="6"/>
            </svg>`,
            action: 'dimdiameter',
            requiresInit: true,
            tooltip: '直径标注',
          },
          {
            id: 'dimradius',
            label: '半径',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="8" r="5"/>
              <line x1="8" y1="8" x2="12" y2="5"/>
            </svg>`,
            action: 'dimradius',
            requiresInit: true,
            tooltip: '半径标注',
          },
          {
            id: 'annotation',
            label: '批注',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 2h12v9H9l-3 3v-3H2V2z"/>
              <line x1="5" y1="6" x2="11" y2="6"/>
              <line x1="5" y1="8.5" x2="9" y2="8.5"/>
            </svg>`,
            action: 'annotation',
            requiresInit: true,
            tooltip: '创建批注',
            large: true,
          },
          {
            id: 'insert',
            label: '插入块',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="2" width="12" height="12" rx="1"/>
              <rect x="5" y="5" width="6" height="6" opacity="0.6"/>
            </svg>`,
            action: 'insert',
            requiresInit: true,
            tooltip: '插入块',
          },
        ],
      },
    ],
  },
    {
    id: 'layer',
    label: '图层',
    groups: [
      {
        items: [
          {
            id: 'layer-properties',
            label: '图层特性',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="2" y1="4" x2="14" y2="4"/>
              <line x1="2" y1="8" x2="14" y2="8"/>
              <line x1="2" y1="12" x2="14" y2="12"/>
              <circle cx="5" cy="4" r="1.2" fill="currentColor" stroke="none"/>
              <circle cx="5" cy="8" r="1.2" fill="currentColor" stroke="none"/>
              <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/>
            </svg>`,
            action: 'layer-properties',
            requiresInit: true,
            tooltip: '图层特性管理器',
            large: true,
          },
        ],
      },
    ],
  },
    {
    id: 'properties',
    label: '特性',
    groups: [
      {
        items: [
          {
            id: 'color',
            label: '颜色',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="7" r="5"/>
              <path d="M5.5 9.5 Q8 5 10.5 9.5" fill="currentColor" stroke="none"/>
              <line x1="8" y1="12" x2="8" y2="15"/>
            </svg>`,
            action: 'color',
            requiresInit: true,
            tooltip: '设置颜色',
          },
          {
            id: 'linetype',
            label: '线型',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <line x1="2" y1="5" x2="14" y2="5"/>
              <line x1="2" y1="8" x2="5" y2="8" stroke-dasharray="2 2"/>
              <line x1="5" y1="8" x2="10" y2="8" stroke-dasharray="2 2"/>
              <line x1="10" y1="8" x2="14" y2="8" stroke-dasharray="2 2"/>
              <line x1="2" y1="11" x2="4" y2="11"/>
              <line x1="6" y1="11" x2="8" y2="11"/>
              <line x1="10" y1="11" x2="14" y2="11"/>
            </svg>`,
            action: 'linetype',
            requiresInit: true,
            tooltip: '设置线型',
          },
          {
            id: 'lineweight',
            label: '线宽',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round">
              <line x1="2" y1="4" x2="14" y2="4" stroke-width="0.8"/>
              <line x1="2" y1="8" x2="14" y2="8" stroke-width="2"/>
              <line x1="2" y1="12.5" x2="14" y2="12.5" stroke-width="3.5"/>
            </svg>`,
            action: 'lineweight',
            requiresInit: true,
            tooltip: '设置线宽',
          },
        ],
      },
    ],
  },
    {
    id: 'utilities',
    label: '实用工具',
    groups: [
      {
        items: [
          {
            id: 'dist',
            label: '测长度',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="2" y1="12" x2="12" y2="4"/>
              <line x1="10" y1="4" x2="12" y2="4"/>
              <line x1="12" y1="4" x2="12" y2="6"/>
            </svg>`,
            action: 'dist',
            requiresInit: true,
            tooltip: '测量长度 (DIST)',
            large: true,
          },
          {
            id: 'area',
            label: '测面积',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="8,2 14,6 12,13 4,13 2,6"/>
            </svg>`,
            action: 'area',
            requiresInit: true,
            tooltip: '测量面积 (AREA)',
            large: true,
          },
          {
            id: 'findsimilar',
            label: '相似度搜索',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6.5" cy="6.5" r="4"/>
              <path d="M10 10l4 4"/>
              <rect x="2" y="2" width="5" height="3" rx="0.3" opacity="0.85"/>
              <rect x="3.5" y="3.5" width="5" height="3" rx="0.3" opacity="0.5"/>
            </svg>`,
            action: 'findsimilar',
            requiresInit: true,
            tooltip: '相似度搜索 (FINDSIMILAR)',
            large: true,
          },
        ],
      },
    ],
  },
    {
    id: 'clipboard',
    label: '剪贴板',
    groups: [
      {
        items: [
          {
            id: 'paste',
            label: '粘贴',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="5" width="9" height="10" rx="0.5"/>
              <path d="M4 8H2V2h9v3"/>
              <line x1="6" y1="9" x2="11" y2="9"/>
              <line x1="6" y1="11.5" x2="11" y2="11.5"/>
            </svg>`,
            action: 'paste',
            requiresInit: true,
            tooltip: '粘贴',
          },
          {
            id: 'cut',
            label: '剪切',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
              <circle cx="4" cy="12" r="2"/>
              <circle cx="4" cy="4" r="2"/>
              <line x1="6" y1="10.5" x2="14" y2="3"/>
              <line x1="6" y1="5.5" x2="14" y2="13"/>
            </svg>`,
            action: 'cut',
            requiresInit: true,
            tooltip: '剪切',
          },
          {
            id: 'copyclip',
            label: '复制',
            iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="5" y="5" width="9" height="9" rx="0.5"/>
              <path d="M5 11H2V2h9v3"/>
            </svg>`,
            action: 'copyclip',
            requiresInit: true,
            tooltip: '复制到剪贴板',
          },
        ],
      },
    ],
  },
  ];

  if (cadBuildCapabilities.enableAI) {
    items.push({
      id: 'ai',
      label: 'AI助手',
      groups: [
        {
          items: [
            {
              id: 'ai-chat',
              label: 'AI代码',
              iconSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 2h10v7H8l-2.5 2.5V9H1V2z"/>
                <path d="M4 5.5l1-1.5 1 1.5" stroke-width="1.1"/>
                <line x1="5" y1="4" x2="5" y2="7" stroke-width="1.1"/>
                <path d="M10 5h5v6h-2.5L11 13.5V11H10V5z" opacity="0.55"/>
              </svg>`,
              action: 'open-ai-dialog',
              requiresInit: false,
              tooltip: '使用AI自然语言生成命令代码',
            },
          ],
        },
      ],
    });
  }

  return items;
});

function getAllItems(tab: RibbonTab): RibbonItem[] {
  // 如果 tab 只有一个 group，直接返回该 group 的 items
  // 如果 tab 有多个 group，合并所有 items
  let items: RibbonItem[];
  if (tab.groups.length === 1) {
    items = tab.groups[0].items;
  } else {
    items = tab.groups.flatMap(group => group.items);
  }
  
  // 重新排列 items，确保每列要么3行要么1行（不允许2行）
  const result: RibbonItem[] = [];
  let i = 0;
  
  while (i < items.length) {
    const remaining = items.length - i;
    
    if (remaining >= 3) {
      // 取3个，形成一列
      result.push(items[i]);
      result.push(items[i + 1]);
      result.push(items[i + 2]);
      i += 3;
    } else if (remaining === 2) {
      // 如果剩余2个，将它们分别单独成列（每个1行）
      result.push(items[i]);
      result.push(items[i + 1]);
      i += 2;
    } else {
      // 剩余1个，单独成列
      result.push(items[i]);
      i += 1;
    }
  }
  
  return result;
}

function getButtonStyle(items: RibbonItem[], index: number): { gridColumn?: string; gridRow?: string } {
  const item = items[index];
  const isLarge = item.large === true;
  
  if (isLarge) {
    // 大图标：每列只有一行，放在中间行（第2行）
    return {
      gridColumn: `${index + 1}`,
      gridRow: '2',
    };
  }
  
  // 小图标：每列3行，从上到下排列
  const total = items.length;
  const fullColumns = Math.floor(total / 3);
  const remainder = total % 3;
  
  let col: number;
  let row: number;
  
  if (index < fullColumns * 3) {
    // 前面的完整列（每列3个）
    col = Math.floor(index / 3) + 1;
    row = (index % 3) + 1;
  } else {
    // 处理剩余的部分：从上到下排列
    const offset = fullColumns * 3;
    const relativeIndex = index - offset;
    
    if (remainder === 2) {
      // 剩余2个，放在同一列，从上到下
      col = fullColumns + 1;
      row = relativeIndex + 1; // 第1行和第2行
    } else {
      // 剩余1个，放在第1行
      col = fullColumns + 1;
      row = 1;
    }
  }
  
  return {
    gridColumn: `${col}`,
    gridRow: `${row}`,
  };
}

async function handleButtonClick(action: string) {
  // 特殊处理：打开文件
  if (action === 'open-file') {
    handleOpenFile();
    return;
  }

  if (action === 'fit') {
    emit('fit');
    return;
  }
  if (action === 'reset') {
    emit('reset');
    return;
  }

  // 图层特性弹框
  if (action === 'layer-properties') {
    emit('open-layer-properties');
    return;
  }

  // AI对话框
  if (action === 'open-ai-dialog') {
    emit('open-ai-dialog');
    return;
  }

  // 导出 - 由父组件监听 @export 打开导出对话框
  if (action === 'export') {
    emit('export');
    return;
  }

  // 其他操作直接使用 action 作为命令名执行
  if (props.executeCommand) {
    await props.executeCommand(action);
  } else {
    console.warn('executeCommand 函数未提供');
  }
}

function handleOpenFile() {
  fileInputRef.value?.click();
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    emit('file-selected', file);
    // 清空 input，允许重复加载同一文件
    target.value = '';
  }
}
</script>

<style scoped>
.ribbon-toolbar {
  background: #1e1e1e;
  border-bottom: 1px solid #3e3e42;
  user-select: none;
}

/* 标题栏 */
.ribbon-titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px;
  background: #252526;
  border-bottom: 1px solid #3e3e42;
  height: 32px;
}

.titlebar-left h1 {
  font-size: 14px;
  font-weight: 500;
  color: #cccccc;
  margin: 0;
}




/* Ribbon 内容区 */
.ribbon-content {
  background: #1e1e1e;
  min-height: 90px;
  padding: 8px 12px;
}

.ribbon-groups {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.ribbon-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 20px;
  padding-bottom: 18px;
  border-right: 1px solid #3e3e42;
  min-width: 0;
  position: relative;
  height: 110px;
}

.ribbon-group:last-child {
  border-right: none;
}

.group-label {
  font-size: 10px;
  color: #858585;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  text-align: center;
  position: absolute;
  bottom: 0;
  left: 4px;
  right: 4px;
  height: 16px;
  line-height: 16px;
}

.group-content {
  display: grid;
  grid-template-rows: repeat(3, auto);
  grid-auto-columns: 72px;
  gap: 3px;
  width: 100%;
  min-width: 0;
}


/* Ribbon 按钮 */
.ribbon-button {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding: 4px 8px;
  width: 100%;
  background: transparent;
  color: #ffffff;
  border: 1px solid transparent;
  border-radius: 2px;
  cursor: pointer;
  font-size: 11px;
  transition: all 0.2s;
  gap: 6px;
  box-sizing: border-box;
  min-height: 24px;
}

.ribbon-button.large {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  min-height: 50px;
  gap: 3px;
}

.ribbon-button:hover:not(:disabled) {
  background: #2d2d30;
  border-color: #3e3e42;
  color: #ffffff;
}

.ribbon-button:active:not(:disabled) {
  background: #007acc;
  border-color: #007acc;
}

.ribbon-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.button-icon {
  font-size: 14px;
  line-height: 1;
  flex-shrink: 0;
  width: 16px;
  text-align: center;
}

.ribbon-button.large .button-icon {
  font-size: 20px;
  margin-bottom: 2px;
}

.button-label {
  font-size: 11px;
  text-align: left;
  white-space: nowrap;
}

.ribbon-button.large .button-label {
  text-align: center;
  font-size: 11px;
}

/* 各模块独立宽度控制 */
.group-ai .group-content {
  grid-auto-columns: 58px; /* 调整此处控制 AI助手 模块宽度 */
}

@media (max-width: 768px) {
  .ribbon-groups {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .ribbon-group {
    border-right: none;
    border-bottom: 1px solid #3e3e42;
    padding-bottom: 12px;
  }
  
  .ribbon-group:last-child {
    border-bottom: none;
  }
  
  .group-content {
    grid-template-columns: 1fr;
  }
  
  .ribbon-button {
    padding: 6px 10px;
  }
}
</style>
