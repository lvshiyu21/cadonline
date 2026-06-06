<template>
  <Teleport to="body">
    <div v-if="isVisible" class="dialog-overlay" @click="close">
      <div class="linetype-panel" @click.stop>
        <!-- 标题栏 -->
        <div class="panel-header">
          <span class="panel-title">线型管理器</span>
          <button class="panel-close" @click="close">
            <svg viewBox="0 0 16 16" width="14" height="14">
              <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <!-- 全局线型比例 -->
        <div class="scale-row">
          <span class="scale-label">全局比例因子</span>
          <input
            class="scale-input"
            type="number"
            min="0.001"
            max="1000"
            step="0.1"
            v-model.number="ltScale"
            @change="applyScale"
          />
          <button class="btn-apply" @click="applyScale">应用</button>
        </div>

        <!-- 当前图层线型提示 -->
        <div class="current-row">
          <span class="current-label">当前图层线型：</span>
          <span class="current-value">{{ currentLayerLinetype || 'Continuous' }}</span>
          <button class="btn-set-current" :disabled="!selected || selected === currentLayerLinetype" @click="setAsCurrent">
            置为当前
          </button>
        </div>

        <!-- 线型列表 -->
        <div class="lt-header">
          <span class="lt-col lt-col-cur"></span>
          <span class="lt-col lt-col-name">名称</span>
          <span class="lt-col lt-col-preview">外观</span>
          <span class="lt-col lt-col-desc">说明</span>
        </div>
        <div class="lt-list">
          <div
            v-for="lt in linetypes"
            :key="lt.name"
            class="lt-row"
            :class="{ selected: selected === lt.name }"
            @click="selected = lt.name"
            @dblclick="setAsCurrent"
          >
            <span class="lt-col lt-col-cur">
              <svg v-if="lt.name === currentLayerLinetype || (lt.name === 'Continuous' && !currentLayerLinetype)"
                viewBox="0 0 10 10" width="10" height="10">
                <polyline points="1,5 4,8 9,2" fill="none" stroke="#4caf50" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="lt-col lt-col-name">{{ lt.label }}</span>
            <span class="lt-col lt-col-preview">
              <svg viewBox="0 0 80 10" width="80" height="10">
                <line x1="0" y1="5" x2="80" y2="5"
                  stroke="#ccc" stroke-width="1.2"
                  :stroke-dasharray="lt.dash || 'none'"
                />
              </svg>
            </span>
            <span class="lt-col lt-col-desc">{{ lt.desc }}</span>
          </div>
        </div>

        <div class="panel-footer">
          <button class="btn-ok" @click="close">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { mxCadMap } from '@cad/lib/webcanvas';
import type { CADModule } from '@cad/types/cad';

interface LinetypeItem {
  name: string;
  label: string;
  dash: string;
  desc: string;
}

const props = defineProps<{
  cadMap?: mxCadMap | null;
  cadModule?: CADModule | null;
  currentLayer?: string;
}>();

const emit = defineEmits<{
  (e: 'set-layer-linetype', layerName: string, linetype: string): void;
}>();

const isVisible = ref(false);
const selected = ref('Continuous');
const ltScale = ref(1.0);
const currentLayerLinetype = ref('Continuous');

// 标准线型定义
const STANDARD_LINETYPES: LinetypeItem[] = [
  { name: 'Continuous', label: 'Continuous', dash: 'none', desc: '实线' },
  { name: 'DASHED',     label: 'DASHED',     dash: '6 3',  desc: '虚线' },
  { name: 'DASHED2',    label: 'DASHED2',    dash: '3 1.5',desc: '虚线 (.5x)' },
  { name: 'DASHEDX2',   label: 'DASHEDX2',   dash: '12 6', desc: '虚线 (2x)' },
  { name: 'DOTTED',     label: 'DOTTED',     dash: '1 4',  desc: '点线' },
  { name: 'DOTTED2',    label: 'DOTTED2',    dash: '1 2',  desc: '点线 (.5x)' },
  { name: 'DOTTEDX2',   label: 'DOTTEDX2',  dash: '1 8',  desc: '点线 (2x)' },
  { name: 'DASHDOT',    label: 'DASHDOT',    dash: '8 3 1 3', desc: '点划线' },
  { name: 'DASHDOT2',   label: 'DASHDOT2',   dash: '4 1.5 1 1.5', desc: '点划线 (.5x)' },
  { name: 'DASHDOTX2',  label: 'DASHDOTX2',  dash: '16 6 2 6', desc: '点划线 (2x)' },
  { name: 'DIVIDE',     label: 'DIVIDE',     dash: '8 3 1 3 1 3', desc: '双点划线' },
  { name: 'DIVIDE2',    label: 'DIVIDE2',    dash: '4 1.5 1 1.5 1 1.5', desc: '双点划线 (.5x)' },
  { name: 'DIVIDEX2',   label: 'DIVIDEX2',   dash: '16 6 2 6 2 6', desc: '双点划线 (2x)' },
  { name: 'CENTER',     label: 'CENTER',     dash: '16 4 2 4', desc: '中心线' },
  { name: 'CENTER2',    label: 'CENTER2',    dash: '8 2 1 2', desc: '中心线 (.5x)' },
  { name: 'CENTERX2',   label: 'CENTERX2',   dash: '32 8 4 8', desc: '中心线 (2x)' },
  { name: 'PHANTOM',    label: 'PHANTOM',    dash: '16 4 2 4 2 4', desc: '虚幻线' },
  { name: 'PHANTOM2',   label: 'PHANTOM2',   dash: '8 2 1 2 1 2', desc: '虚幻线 (.5x)' },
  { name: 'PHANTOMX2',  label: 'PHANTOMX2',  dash: '32 8 4 8 4 8', desc: '虚幻线 (2x)' },
];

const linetypes = computed<LinetypeItem[]>(() => {
  if (!props.cadMap) return STANDARD_LINETYPES;
  try {
    const db = props.cadMap.database?.();
    if (!db) return STANDARD_LINETYPES;
    const lts = db.lineTypes?.();
    if (!lts || lts.size() === 0) return STANDARD_LINETYPES;

    const result: LinetypeItem[] = [...STANDARD_LINETYPES];
    const existingNames = new Set(STANDARD_LINETYPES.map(l => l.name.toUpperCase()));
    for (let i = 0; i < lts.size(); i++) {
      const lt = lts.get(i);
      if (!lt) continue;
      try {
        const name = lt.name() || '';
        if (!existingNames.has(name.toUpperCase())) {
          result.push({ name, label: name, dash: '6 3', desc: lt.description?.() || '' });
          existingNames.add(name.toUpperCase());
        }
      } catch { /* skip */ }
    }
    return result;
  } catch {
    return STANDARD_LINETYPES;
  }
});

function readCurrentLayerLinetype() {
  if (!props.cadMap) return;
  try {
    const db = props.cadMap.database?.();
    if (!db) return;
    const layerName = props.currentLayer || '0';
    const layer = db.getLayer?.(layerName);
    if (layer) {
      currentLayerLinetype.value = layer.linetype || 'Continuous';
      selected.value = currentLayerLinetype.value;
    }
  } catch { /* ignore */ }
}

function open() {
  if (props.cadMap) {
    try {
      const db = props.cadMap.database?.();
      if (db) ltScale.value = db.lineTypeScale?.() ?? 1.0;
    } catch { /* ignore */ }
  }
  readCurrentLayerLinetype();
  isVisible.value = true;
}

function close() {
  isVisible.value = false;
}

function applyScale() {
  if (!props.cadMap) return;
  try {
    const db = props.cadMap.database?.();
    if (db) {
      db.setLineTypeScale?.(ltScale.value);
      props.cadMap.regen?.();
    }
  } catch (e) {
    console.warn('设置线型比例失败:', e);
  }
}

function setAsCurrent() {
  if (!selected.value || !props.cadMap) return;
  const layerName = props.currentLayer || '0';
  emit('set-layer-linetype', layerName, selected.value);
  currentLayerLinetype.value = selected.value;
}

defineExpose({ open, close });
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.linetype-panel {
  background: #252526;
  border: 1px solid #3e3e42;
  border-radius: 4px;
  width: 560px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  color: #ccc;
}
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid #3e3e42;
  background: #2d2d2d;
}
.panel-title { font-size: 13px; font-weight: 500; color: #e0e0e0; }
.panel-close {
  background: none;
  border: none;
  color: #858585;
  cursor: pointer;
  padding: 2px;
  border-radius: 3px;
  display: flex;
  align-items: center;
}
.panel-close:hover { background: #5a1a1a; color: #e0e0e0; }

.scale-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid #3e3e42;
  background: #2d2d2d;
}
.scale-label { color: #aaa; flex-shrink: 0; }
.current-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-bottom: 1px solid #3e3e42;
  background: #252526;
}
.current-label { color: #aaa; flex-shrink: 0; font-size: 11px; }
.current-value { color: #e0e0e0; flex: 1; font-size: 11px; }
.btn-set-current {
  background: #0e639c;
  border: none;
  border-radius: 2px;
  color: #fff;
  padding: 3px 10px;
  cursor: pointer;
  font-size: 12px;
  flex-shrink: 0;
}
.btn-set-current:hover:not(:disabled) { background: #1177bb; }
.btn-set-current:disabled { background: #3e3e42; color: #666; cursor: default; }
.scale-input {
  width: 80px;
  background: #3c3c3c;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  color: #ccc;
  padding: 2px 6px;
  font-size: 12px;
}
.scale-input:focus { outline: none; border-color: #0078d4; }
.btn-apply {
  background: #0e639c;
  border: none;
  border-radius: 2px;
  color: #fff;
  padding: 3px 10px;
  cursor: pointer;
  font-size: 12px;
}
.btn-apply:hover { background: #1177bb; }

.lt-header {
  display: flex;
  padding: 4px 12px;
  background: #2d2d2d;
  border-bottom: 1px solid #3e3e42;
  color: #858585;
  font-size: 11px;
}
.lt-list {
  flex: 1;
  overflow-y: auto;
}
.lt-list::-webkit-scrollbar { width: 6px; }
.lt-list::-webkit-scrollbar-track { background: #1e1e1e; }
.lt-list::-webkit-scrollbar-thumb { background: #3e3e42; border-radius: 3px; }

.lt-row {
  display: flex;
  align-items: center;
  padding: 5px 12px;
  border-bottom: 1px solid #2a2a2a;
  cursor: pointer;
}
.lt-row:hover { background: #2a2d2e; }
.lt-row.selected { background: #094771; border-left: 2px solid #0e639c; }

.lt-col { display: flex; align-items: center; }
.lt-col-cur   { width: 20px; flex-shrink: 0; }
.lt-col-name  { width: 120px; flex-shrink: 0; color: #e0e0e0; }
.lt-col-preview { width: 100px; flex-shrink: 0; }
.lt-col-desc  { flex: 1; color: #888; }

.panel-footer {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px;
  border-top: 1px solid #3e3e42;
  background: #2d2d2d;
}
.btn-ok {
  background: #0e639c;
  border: none;
  border-radius: 2px;
  color: #fff;
  padding: 4px 16px;
  cursor: pointer;
  font-size: 12px;
}
.btn-ok:hover { background: #1177bb; }
</style>
