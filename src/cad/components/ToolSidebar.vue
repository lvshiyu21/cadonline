<template>
  <aside class="sidebar">
    <template v-for="(group, gi) in toolGroups" :key="gi">
      <div
        v-for="tool in group"
        :key="tool.action"
        class="tool-btn"
        :class="{
          active: !tool.isAction && activeTool === tool.action,
          disabled: !initialized && tool.requiresInit
        }"
        :title="tool.tooltip"
        @click="handleClick(tool)"
      >
        <span class="tool-icon" v-html="tool.icon"></span>
        <span class="tool-tooltip">{{ tool.tooltip }}</span>
      </div>
      <div v-if="gi < toolGroups.length - 1" class="tool-divider"></div>
    </template>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  initialized?: boolean;
  executeCommand?: (commandName: string) => Promise<void>;
}

const props = withDefaults(defineProps<Props>(), { initialized: false });

const emit = defineEmits<{
  (e: 'fit'): void;
  (e: 'reset'): void;
  (e: 'zoom-in'): void;
  (e: 'zoom-out'): void;
}>();

const activeTool = ref('select');

interface ToolDef {
  action: string;
  tooltip: string;
  icon: string;
  requiresInit: boolean;
  isAction?: boolean;
}

const I = (d: string) => `<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const toolGroups: ToolDef[][] = [
  // 选择
  [{ action: 'select', tooltip: '选择工具：选择或框选对象', icon: I('<path d="M3 2l2 12 3-4 4-1z"/><line x1="8" y1="10" x2="13" y2="15"/>'), requiresInit: false }],
  // 绘图
  [
    { action: 'line', tooltip: '直线工具：绘制单条线段', icon: I('<line x1="2" y1="14" x2="14" y2="2"/>'), requiresInit: true },
    { action: 'pline', tooltip: '多段线工具：连续绘制折线', icon: I('<polyline points="2,13 6,4 10,10 14,3"/>'), requiresInit: true },
    { action: 'rectangle', tooltip: '矩形工具：绘制矩形', icon: I('<rect x="2" y="4" width="12" height="8"/>'), requiresInit: true },
    { action: 'circle', tooltip: '圆工具：绘制圆', icon: I('<circle cx="8" cy="8" r="6"/>'), requiresInit: true },
    { action: 'arc', tooltip: '圆弧工具：绘制圆弧', icon: I('<path d="M2 13 A8 8 0 0 1 14 5"/>'), requiresInit: true },
    { action: 'ellipse', tooltip: '椭圆工具：绘制椭圆', icon: I('<ellipse cx="8" cy="8" rx="6" ry="4"/>'), requiresInit: true },
  ],
  // 标注 / 文字
  [
    { action: 'dimLinear', tooltip: '线性标注工具：标注两点距离', icon: I('<line x1="2" y1="12" x2="14" y2="12"/><line x1="4" y1="4" x2="4" y2="14"/><line x1="12" y1="4" x2="12" y2="14"/><text x="8" y="10" text-anchor="middle" font-size="5" fill="currentColor" stroke="none">100</text>'), requiresInit: true },
    { action: 'text', tooltip: '文字工具：创建单行文字', icon: I('<text x="4" y="12" font-size="11" fill="currentColor" stroke="none" font-weight="bold">T</text>'), requiresInit: true },
  ],
  // 修改
  [
    { action: 'move', tooltip: '移动工具：移动选中对象', icon: I('<path d="M8 2v12M2 8h12"/><path d="M6 4l2-2 2 2M6 12l2 2 2-2M4 6l-2 2 2 2M12 6l2 2-2 2"/>'), requiresInit: true },
    { action: 'copy', tooltip: '复制工具：复制当前选中对象', icon: I('<rect x="5" y="5" width="8" height="8"/><rect x="3" y="3" width="8" height="8"/>'), requiresInit: true, isAction: true },
    { action: 'delete', tooltip: '删除工具：删除当前选中对象', icon: I('<path d="M3 4h10M5 4V3h6v1M6 4v8M10 4v8M4 4l1 10h6l1-10"/>'), requiresInit: true, isAction: true },
  ],
  // 撤销/重做
  [
    { action: 'undo', tooltip: '撤销工具：撤销上一步操作', icon: I('<path d="M3 7c0-2.8 2.2-5 5-5 1.6 0 3 .7 4 1.8"/><polyline points="3,3 3,7 7,7"/><path d="M13 9a5 5 0 0 1-5 5" stroke-dasharray="2 1.5"/>'), requiresInit: true, isAction: true },
    { action: 'redo', tooltip: '重做工具：恢复上一步撤销', icon: I('<path d="M13 7c0-2.8-2.2-5-5-5-1.6 0-3 .7-4 1.8"/><polyline points="13,3 13,7 9,7"/><path d="M3 9a5 5 0 0 0 5 5" stroke-dasharray="2 1.5"/>'), requiresInit: true, isAction: true },
  ],
  // 视图
  [
    { action: 'fit', tooltip: '全部缩放工具：显示全部图形', icon: I('<polyline points="2,6 2,2 6,2"/><polyline points="10,2 14,2 14,6"/><polyline points="14,10 14,14 10,14"/><polyline points="6,14 2,14 2,10"/><rect x="5" y="5" width="6" height="6" rx="0.5" stroke-width="1"/>'),  requiresInit: false, isAction: true },
  ],
];

async function handleClick(tool: ToolDef) {
  if (!props.initialized && tool.requiresInit) return;
  if (!tool.isAction) {
    activeTool.value = tool.action;
  }
  if (tool.action === 'fit') { emit('fit'); return; }
  if (tool.action === 'reset') { emit('reset'); return; }
  if (tool.action === 'zoom-in') { emit('zoom-in'); return; }
  if (tool.action === 'zoom-out') { emit('zoom-out'); return; }
  if (props.executeCommand) {
    await props.executeCommand(tool.action);
  }
}
</script>

<style scoped>
.sidebar {
  width: 52px;
  background: linear-gradient(180deg, #252538 0%, #1e1e30 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
  gap: 2px;
  overflow-y: auto;
  overflow-x: visible;
  flex-shrink: 0;
  position: relative;
  z-index: 20;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.3);
  /* 不展示滚动条，仍可用滚轮 / 触控板滚动 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.sidebar::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.tool-btn {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  background: transparent;
  color: #8b95a8;
  transition: background 0.15s, color 0.15s, border-color 0.15s, box-shadow 0.15s;
  position: relative;
}

.tool-btn:hover {
  background: rgba(99, 120, 255, 0.12);
  color: #c8ccd4;
  border-color: rgba(99, 120, 255, 0.25);
  z-index: 1001;
}

.tool-btn.active {
  background: rgba(0, 120, 215, 0.25);
  color: #60a5fa;
  border-color: rgba(0, 120, 215, 0.5);
  box-shadow: 0 0 8px rgba(0, 120, 215, 0.3), inset 0 1px 0 rgba(255,255,255,0.08);
}

.tool-btn.active .tool-icon svg {
  filter: drop-shadow(0 0 3px rgba(96, 165, 250, 0.6));
}

.tool-btn.disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.tool-btn.disabled:hover {
  background: transparent;
  color: #8b95a8;
  border-color: transparent;
  box-shadow: none;
}

.tool-btn.disabled:hover .tool-tooltip {
  display: none;
}

.tool-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* tooltip */
.tool-tooltip {
  display: none;
  position: absolute;
  left: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
  background: #1a1b2e;
  border: 1px solid rgba(99, 120, 255, 0.3);
  color: #d1d5db;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 6px;
  white-space: nowrap;
  z-index: 9999;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0,0,0,0.2);
}

/* tooltip 左侧小箭头 */
.tool-tooltip::before {
  content: '';
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-right-color: rgba(99, 120, 255, 0.3);
}

.tool-tooltip::after {
  content: '';
  position: absolute;
  right: calc(100% - 1px);
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-right-color: #1a1b2e;
}

.tool-btn:hover .tool-tooltip {
  display: block;
}

.tool-divider {
  height: 1px;
  width: 28px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
  margin: 5px 0;
  flex-shrink: 0;
}
</style>
