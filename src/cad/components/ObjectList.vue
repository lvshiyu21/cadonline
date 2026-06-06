<template>
  <div class="object-list-panel">
    <!-- 加载遮罩 -->
    <div v-if="loading" class="loading-mask">
      <div class="loading-spinner"></div>
      <span class="loading-text">加载中...</span>
    </div>

    <h3 class="section-title">对象列表</h3>
    <div class="btn-group">
      <button class="btn btn-danger" title="删除选中" @click="confirmDelete()">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h10M5 4V3h6v1M6 4v8M10 4v8M4 4l1 10h6l1-10"/></svg>
        删除
      </button>
      <button class="btn" @click="toggleSelectAll">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="12" height="12" rx="1"/><path d="M5 8l2 2 4-4"/></svg>
        {{ isAllSelected ? '取消全选' : '全选' }}
      </button>
    </div>

    <!-- 搜索过滤 -->
    <div class="search-box">
      <input
        v-model="searchText"
        type="text"
        class="search-input"
        placeholder="搜索对象..."
      />
    </div>

    <!-- 对象列表 -->
    <div v-if="filteredObjects.length > 0" class="object-list">
      <div
        v-for="obj in filteredObjects"
        :key="obj.index"
        class="object-item"
        :class="{ selected: selectedIndices.has(obj.index) }"
        @click="toggleSelect(obj.index, $event)"
      >
        <span class="object-item-icon" v-html="getTypeIcon(obj.type)"></span>
        <span class="object-item-name">{{ obj.displayName }}</span>
        <span class="layer-badge" :style="{ background: obj.layerColor + '22', color: obj.layerColor }">{{ obj.layer }}</span>
        <span class="object-item-del" title="删除" @click.stop="confirmDelete(obj.index)">×</span>
      </div>
    </div>
    <div v-else class="empty-hint">暂无对象</div>

    <!-- 统计 -->
    <div v-if="objects.length > 0" class="object-stats">
      共 {{ objects.length }} 个对象
      <span v-if="selectedIndices.size > 0">，已选 {{ selectedIndices.size }} 个</span>
    </div>

    <!-- 删除确认框 -->
    <Teleport to="body">
      <div v-if="confirmState.visible" class="confirm-mask" @click.self="cancelConfirm">
        <div class="confirm-dialog">
          <div class="confirm-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>
            </svg>
          </div>
          <div class="confirm-title">确认删除</div>
          <div class="confirm-msg">{{ confirmState.message }}</div>
          <div class="confirm-actions">
            <button class="confirm-btn confirm-cancel" @click="cancelConfirm">取消</button>
            <button class="confirm-btn confirm-ok" @click="doConfirm">删除</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, toRaw, nextTick } from 'vue';
import { getCADModule } from '@cad/utils/cad-module-manager';
import { subscribeCadMapSelectChange, subscribeCadMapClearSelection } from '@cad/utils/cad-map-selection-bridge';
import type { CADModule, mxCadMap } from '@cad/types/cad';
import type { mxShapesEventObject, mxDwgDatabase } from '@cad/lib/webcanvas';

interface Props {
  cadMap?: mxCadMap | null;
}

const props = withDefaults(defineProps<Props>(), { cadMap: null });

interface ObjectInfo {
  index: number;
  type: string;
  displayName: string;
  layer: string;
  layerColor: string;
}

const Module = ref<CADModule | null>(null);
const objects = ref<ObjectInfo[]>([]);
const selectedIndices = ref<Set<number>>(new Set());
const searchText = ref('');
const loading = ref(false);
let unsubscribeSelectChange: (() => void) | null = null;
let unsubscribeClearSelection: (() => void) | null = null;

// 确认框状态
const confirmState = ref<{ visible: boolean; message: string; action: (() => void) | null }>({
  visible: false, message: '', action: null,
});

function confirmDelete(singleIndex?: number) {
  if (singleIndex !== undefined) {
    confirmState.value = {
      visible: true,
      message: '确定要删除该对象吗？',
      action: () => deleteSingle(singleIndex),
    };
  } else {
    if (selectedIndices.value.size === 0) return;
    confirmState.value = {
      visible: true,
      message: `确定要删除选中的 ${selectedIndices.value.size} 个对象吗？`,
      action: () => deleteSelected(),
    };
  }
}

function doConfirm() {
  confirmState.value.action?.();
  confirmState.value = { visible: false, message: '', action: null };
}

function cancelConfirm() {
  confirmState.value = { visible: false, message: '', action: null };
}

// 类型名称映射
const typeNameMap: Record<string, string> = {
  eNone: '无', eBlock: '块', eLine: '直线', eArc: '圆弧',
  eCircle: '圆', eEllipse: '椭圆', ePolyline: '多段线',
  ePolygon: '多边形', eSpline: '样条曲线', eText: '文本',
  eBlockReference: '块引用', eImage: '图像', eRectangle: '矩形',
  eHatch: '填充', eDimAligned: '对齐标注', eDimRotated: '旋转标注',
  eDimAngular2L: '角度标注', eDimAngular3P: '角度标注',
  eMText: '多行文本', eDimRadial: '半径标注',
  eDimDiametric: '直径标注', eDimOrdinate: '坐标标注',
  ePoint: '点',
  eLeader: '引线', eMLeader: '多重引线',
  eAttributeDefinition: '属性定义', eAttribute: '属性',
};

// 类型图标
const typeIconMap: Record<string, string> = {
  eLine: '<line x1="2" y1="14" x2="14" y2="2"/>',
  ePolyline: '<polyline points="2,13 6,4 10,10 14,3"/>',
  eCircle: '<circle cx="8" cy="8" r="6"/>',
  eArc: '<path d="M2 13 A8 8 0 0 1 14 5"/>',
  eEllipse: '<ellipse cx="8" cy="8" rx="6" ry="4"/>',
  ePoint: '<circle cx="8" cy="8" r="2"/>',
  eText: '<text x="4" y="12" font-size="11" fill="currentColor" stroke="none" font-weight="bold">T</text>',
  eMText: '<text x="3" y="12" font-size="10" fill="currentColor" stroke="none">MT</text>',
  eBlockReference: '<rect x="3" y="3" width="10" height="10" rx="1"/><path d="M6 6h4M8 6v4"/>',
  eHatch: '<rect x="3" y="3" width="10" height="10"/><line x1="3" y1="7" x2="13" y2="7"/><line x1="3" y1="11" x2="13" y2="11"/>',
};

function getTypeIcon(type: string): string {
  const d = typeIconMap[type] || '<rect x="3" y="3" width="10" height="10" rx="2"/>';
  return `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
}

function getLayerColor(db: mxDwgDatabase, layerName: string): string {
  try {
    const c = db.layerRgbColor(layerName);
    if (c) {
      const r = c.red().toString(16).padStart(2, '0');
      const g = c.green().toString(16).padStart(2, '0');
      const b = c.blue().toString(16).padStart(2, '0');
      return `#${r}${g}${b}`;
    }
  } catch { /* ignore */ }
  return '#9ca3af';
}

const filteredObjects = computed(() => {
  if (!searchText.value) return objects.value;
  const q = searchText.value.toLowerCase();
  return objects.value.filter(o =>
    o.displayName.toLowerCase().includes(q) ||
    o.layer.toLowerCase().includes(q) ||
    o.type.toLowerCase().includes(q)
  );
});

// 加载所有对象
async function loadObjects() {
  if (!Module.value || !props.cadMap) return;
  loading.value = true;
  await nextTick();
  try {
    const map = toRaw(props.cadMap);
    const db = map.database();
    if (!db) return;

    const allShapes = db.allEnities();
    if (!allShapes) { objects.value = []; return; }

    const list: ObjectInfo[] = [];
    const typeCounts: Record<string, number> = {};

    for (let i = 0; i < allShapes.size(); i++) {
      const shape = allShapes.get(i);
      if (!shape) continue;
      try {
        const type = shape.shapeTypeName();
        const cnName = typeNameMap[type] || type;
        typeCounts[type] = (typeCounts[type] || 0) + 1;
        const layer = shape.layername || '0';
        const layerColor = getLayerColor(db, layer);

        list.push({
          index: i,
          type,
          displayName: `${cnName} #${typeCounts[type]}`,
          layer,
          layerColor,
        });
      } catch (e) { console.warn('[ObjectList] loadObjects item error:', e); }
    }
    objects.value = list;
  } catch (e) {
    console.error('加载对象列表失败:', e);
  } finally {
    loading.value = false;
  }
}

// 选择/取消选择
function toggleSelect(index: number, e: MouseEvent) {
  if (!Module.value) return;
  const set = new Set(selectedIndices.value);

  if (e.ctrlKey || e.metaKey) {
    // Ctrl 多选
    if (set.has(index)) set.delete(index);
    else set.add(index);
  } else {
    // 单选
    set.clear();
    set.add(index);
  }
  selectedIndices.value = set;
  syncSelectionToCanvas();
}

// 全选
const isAllSelected = computed(() =>
  filteredObjects.value.length > 0 &&
  filteredObjects.value.every(o => selectedIndices.value.has(o.index))
);

function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedIndices.value = new Set();
  } else {
    const set = new Set<number>();
    for (const obj of filteredObjects.value) set.add(obj.index);
    selectedIndices.value = set;
  }
  syncSelectionToCanvas();
}

// 同步选择到画布
function syncSelectionToCanvas() {
  if (!Module.value || !props.cadMap) return;
  try {
    const map = toRaw(props.cadMap);
    const db = map.database();
    if (!db) return;
    const allShapes = db.allEnities();
    if (!allShapes) return;

    // 先清除画布选择
    const emptyShapes = new Module.value.mxShapes();
    map.addSelectedEntites(emptyShapes);

    if (selectedIndices.value.size === 0) {
      map.regen();
      return;
    }

    // 添加选中的实体
    const selShapes = new Module.value.mxShapes();
    for (const idx of selectedIndices.value) {
      const shape = allShapes.get(idx);
      if (shape) {
        shape.setSelected(true);
        selShapes.push_back(shape);
      }
    }
    map.addSelectedEntites(selShapes);
    map.regen();
  } catch (e) {
    console.error('同步选择失败:', e);
  }
}

// 删除选中对象
function deleteSelected() {
  if (!Module.value || !props.cadMap || selectedIndices.value.size === 0) return;
  try {
    const map = toRaw(props.cadMap);
    const db = map.database();
    if (!db) return;
    const allShapes = db.allEnities();
    if (!allShapes) return;

    const toRemove = new Module.value.mxShapes();
    for (const idx of selectedIndices.value) {
      const shape = allShapes.get(idx);
      if (shape) toRemove.push_back(shape);
    }

    if (toRemove.size() > 0) {
      map.removeEntities(toRemove);
      map.regen();
    }
    selectedIndices.value = new Set();
    loadObjects();
  } catch (e) {
    console.error('删除对象失败:', e);
  }
}

// 删除单个对象
function deleteSingle(index: number) {
  if (!Module.value || !props.cadMap) return;
  try {
    const map = toRaw(props.cadMap);
    const db = map.database();
    if (!db) return;
    const allShapes = db.allEnities();
    if (!allShapes) return;

    const shape = allShapes.get(index);
    if (!shape) return;

    const toRemove = new Module.value.mxShapes();
    toRemove.push_back(shape);
    map.removeEntities(toRemove);
    map.regen();

    selectedIndices.value.delete(index);
    loadObjects();
  } catch (e) {
    console.error('删除对象失败:', e);
  }
}

onMounted(async () => {
  try {
    Module.value = await getCADModule();

    unsubscribeSelectChange = subscribeCadMapSelectChange(({ event: evt }) => {
      if (!evt || evt.eventName() !== 'select_change') return;
      try {
        const shapesEvt = evt as mxShapesEventObject;
        const selected = shapesEvt.shapes?.();
        const map = toRaw(props.cadMap);
        const db = map?.database();
        const all = db?.allEnities();
        if (selected && all) {
          const newSet = new Set<number>();
          for (let i = 0; i < all.size(); i++) {
            const shape = all.get(i);
            if (!shape) continue;
            for (let j = 0; j < selected.size(); j++) {
              const sel = selected.get(j);
              if (sel &&
                  sel.shapeTypeName() === shape.shapeTypeName() &&
                  sel.bounds().x === shape.bounds().x &&
                  sel.bounds().y === shape.bounds().y &&
                  sel.bounds().width === shape.bounds().width &&
                  sel.bounds().height === shape.bounds().height) {
                newSet.add(i);
                break;
              }
            }
          }
          selectedIndices.value = newSet;
        } else {
          selectedIndices.value = new Set();
        }
      } catch (e) { console.warn('[ObjectList] select_change sync error:', e); }
      loadObjects();
    });

    unsubscribeClearSelection = subscribeCadMapClearSelection(() => {
      selectedIndices.value = new Set();
      loadObjects();
    });

    loadObjects();
  } catch (e) {
    console.error('ObjectList 初始化失败:', e);
  }
});

watch(() => props.cadMap, (val) => {
  if (val) loadObjects();
});

onUnmounted(() => {
  unsubscribeSelectChange?.();
  unsubscribeSelectChange = null;
  unsubscribeClearSelection?.();
  unsubscribeClearSelection = null;
});

defineExpose({ loadObjects });
</script>

<style scoped>
.object-list-panel {
  padding: 14px;
  position: relative;
}

/* 加载遮罩 */
.loading-mask {
  position: absolute;
  inset: 0;
  background: rgba(29, 29, 47, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  z-index: 10;
  border-radius: 4px;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #4b5563;
  border-top-color: #0078D7;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 12px;
  color: #9ca3af;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 10px;
}

.btn-group {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.btn {
  flex: 1;
  font-size: 13px;
  padding: 7px 6px;
  border-radius: 4px;
  background: #3a3a55;
  color: #E0E0E0;
  border: 1px solid #4b5563;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.btn:hover {
  background: #4b5563;
}

.btn-danger {
  background: #7f1d1d;
  border-color: #991b1b;
}

.btn-danger:hover {
  background: #991b1b;
}

.search-box {
  margin-bottom: 10px;
}

.search-input {
  width: 100%;
  background: #1E1E2F;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #E0E0E0;
  font-size: 13px;
  padding: 6px 10px;
  outline: none;
}

.search-input:focus {
  border-color: #0078D7;
}

.search-input::placeholder {
  color: #6b7280;
}

.object-list {
  font-size: 13px;
}

.object-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid transparent;
  margin-bottom: 3px;
}

.object-item:hover {
  background: rgba(75, 85, 99, 0.3);
}

.object-item.selected {
  background: rgba(0, 120, 215, 0.2);
  border-color: rgba(0, 120, 215, 0.5);
}

.object-item-icon {
  color: #9ca3af;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.object-item-name {
  flex: 1;
  color: #E0E0E0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.layer-badge {
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 3px;
  opacity: 0.8;
  margin-left: 2px;
  flex-shrink: 0;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.object-item-del {
  color: #6b7280;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  flex-shrink: 0;
}

.object-item-del:hover {
  color: #ef4444;
}

.empty-hint {
  color: #6b7280;
  font-size: 13px;
  text-align: center;
  padding: 24px 0;
}

.object-stats {
  font-size: 11px;
  color: #6b7280;
  text-align: center;
  padding: 10px 0 0;
  border-top: 1px solid #3a3a55;
  margin-top: 10px;
}

/* 确认框 */
.confirm-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.confirm-dialog {
  background: #2D2D3F;
  border: 1px solid #4b5563;
  border-radius: 8px;
  padding: 24px 28px;
  min-width: 260px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  animation: dialog-in 0.15s ease;
}

@keyframes dialog-in {
  from { transform: scale(0.92); opacity: 0; }
  to   { transform: scale(1);    opacity: 1; }
}

.confirm-icon { margin-bottom: 2px; }

.confirm-title {
  font-size: 14px;
  font-weight: 600;
  color: #E0E0E0;
}

.confirm-msg {
  font-size: 12px;
  color: #9ca3af;
  text-align: center;
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}

.confirm-btn {
  padding: 6px 20px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  border: 1px solid #4b5563;
}

.confirm-cancel {
  background: #3a3a55;
  color: #E0E0E0;
}

.confirm-cancel:hover { background: #4b5563; }

.confirm-ok {
  background: #991b1b;
  border-color: #b91c1c;
  color: white;
}

.confirm-ok:hover { background: #b91c1c; }
</style>
