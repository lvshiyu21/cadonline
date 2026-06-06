<template>
  <aside class="sidebar">
    <div class="panel">
      <div class="panel-header">
        <h3>图层</h3>
        <div class="header-actions">
          <button class="icon-btn add-btn" @click="startAddLayer" title="新建图层">
            <svg class="cad-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#4fc3f7" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="1" y1="4" x2="9" y2="4"/>
              <line x1="1" y1="8" x2="7" y2="8"/>
              <line x1="1" y1="12" x2="6" y2="12"/>
              <circle cx="12" cy="11" r="3.2"/>
              <line x1="12" y1="9.5" x2="12" y2="12.5"/>
              <line x1="10.5" y1="11" x2="13.5" y2="11"/>
            </svg>
          </button>
          <button class="icon-btn refresh-btn" @click="refreshLayers" title="刷新图层">
            <svg :class="['cad-icon', 'refresh-icon', { spinning: isRefreshing }]" viewBox="0 0 16 16" width="14" height="14">
              <path d="M13.5 8a5.5 5.5 0 0 1-9.7 3.5" fill="none" stroke="#858585" stroke-width="1.3" stroke-linecap="round"/>
              <path d="M2.5 8a5.5 5.5 0 0 1 9.7-3.5" fill="none" stroke="#858585" stroke-width="1.3" stroke-linecap="round"/>
              <polyline points="13.5,3 13.5,5.5 11,5.5" fill="none" stroke="#858585" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="2.5,13 2.5,10.5 5,10.5" fill="none" stroke="#858585" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 新建图层输入框 -->
      <div v-if="isAddingLayer" class="add-layer-form">
        <input
          ref="newLayerInputRef"
          v-model="newLayerName"
          type="text"
          class="layer-name-input"
          placeholder="输入图层名称..."
          maxlength="64"
          @keydown.enter="confirmAddLayer"
          @keydown.escape="cancelAddLayer"
        />
        <div class="add-layer-btns">
          <button class="confirm-btn" @click="confirmAddLayer" title="确认">
            <svg class="cad-icon" viewBox="0 0 16 16" width="12" height="12">
              <polyline points="3,8.5 6.5,12 13,4" fill="none" stroke="#4caf50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="cancel-btn" @click="cancelAddLayer" title="取消">
            <svg class="cad-icon" viewBox="0 0 16 16" width="12" height="12">
              <line x1="4" y1="4" x2="12" y2="12" stroke="#858585" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="12" y1="4" x2="4" y2="12" stroke="#858585" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 图层搜索/过滤 -->
      <div class="layer-search" v-if="layers.length > 0">
        <input
          type="text"
          v-model="searchText"
          placeholder="搜索图层..."
          class="search-input"
        />
      </div>
    </div>

      <div class="layers-list">
        <!-- 全选行 -->
        <div v-if="filteredLayers.length > 0" class="layer-item layer-item-all">
          <input
            type="checkbox"
            :checked="allVisibleState === 'all'"
            :indeterminate="allVisibleState === 'partial'"
            @click.stop
            @change="toggleAllVisibility($event)"
            title="全选/全不选"
          />
          <span class="layer-name all-label">全部图层</span>
        </div>
        <div v-if="filteredLayers.length === 0" class="hint">
          {{ layers.length === 0 ? '没有图层' : '没有匹配的图层' }}
        </div>
        <div
          v-for="layer in filteredLayers"
          :key="layer.name"
          :class="['layer-item', { selected: selectedLayer === layer.name, 'is-current': layer.isCurrent }]"
          @click="selectLayer(layer.name)"
          @dblclick="setActiveLayer(layer.name)"
          :title="layer.isCurrent ? '双击设置当前图层（已是当前图层）' : '双击设置为当前图层'"
        >
          <input
            type="checkbox"
            :checked="layer.visible"
            :disabled="layer.frozen"
            @click.stop
            @change="toggleLayerVisibility(layer.name, $event)"
            title="切换可见性"
          />
          <div
            class="layer-color-wrap"
            :title="`点击更改颜色: ${layer.color || '#ffffff'}`"
            @click.stop="openLayerColorPicker(layer.name, layer.color || '#ffffff')"
          >
            <div
              class="layer-color"
              :style="{ backgroundColor: layer.color || '#ffffff' }"
            ></div>
          </div>
          <span class="layer-name" :title="layer.name || '未命名'">{{ layer.name || '未命名' }}</span>
          <span v-if="layer.isCurrent" class="current-badge" title="当前图层">
            <svg class="cad-icon" viewBox="0 0 16 16" width="12" height="12">
              <polyline points="3,8 6.5,11.5 13,4.5" fill="none" stroke="#4caf50" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <div class="layer-actions">
            <button
              class="action-btn"
              :class="{ active: layer.frozen }"
              @click.stop="toggleFrozen(layer.name, !layer.frozen)"
              :title="layer.frozen ? '解冻图层' : '冻结图层'"
              :aria-label="layer.frozen ? '解冻图层 ' + layer.name : '冻结图层 ' + layer.name"
            >
              <IconFreeze :frozen="layer.frozen" />
            </button>
            <button
              class="action-btn"
              :class="{ active: layer.locked }"
              @click.stop="toggleLocked(layer.name, !layer.locked)"
              :title="layer.locked ? '解锁图层' : '锁定图层'"
              :aria-label="layer.locked ? '解锁图层 ' + layer.name : '锁定图层 ' + layer.name"
            >
              <IconLock :locked="layer.locked" />
            </button>
            <button
              class="action-btn"
              :class="{ active: !layer.visible }"
              @click.stop="toggleLayerVisible(layer.name, !layer.visible)"
              :title="layer.visible ? '隐藏图层' : '显示图层'"
              :aria-label="layer.visible ? '隐藏图层 ' + layer.name : '显示图层 ' + layer.name"
            >
              <IconBulb :on="layer.visible" />
            </button>
            <button
              v-if="layer.name !== '0'"
              class="action-btn delete-btn"
              @click.stop="handleDeleteLayer(layer.name)"
              title="删除图层"
            >
              <svg class="cad-icon" viewBox="0 0 16 16" width="12" height="12">
                <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 图层统计 -->
      <div class="layer-stats" v-if="layers.length > 0">
        <span>共 {{ searchText ? filteredLayers.length + ' / ' + layers.length : layers.length }} 个图层</span>
      </div>
  <!-- 删除图层确认对话框 -->
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="showDeleteConfirm" class="delete-dialog-mask" @click.self="cancelDelete">
        <Transition name="dialog-bounce" appear>
          <div class="delete-dialog" v-if="showDeleteConfirm">
            <!-- 关闭按钮 -->
            <button class="delete-dialog-close" @click="cancelDelete" title="关闭">
              <svg viewBox="0 0 16 16" width="14" height="14">
                <line x1="4" y1="4" x2="12" y2="12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                <line x1="12" y1="4" x2="4" y2="12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              </svg>
            </button>

            <!-- 警告图标 -->
            <div class="delete-dialog-icon">
              <div class="delete-icon-circle">
                <svg viewBox="0 0 24 24" width="28" height="28">
                  <path d="M6 7h12l-1 13H7L6 7z" fill="none" stroke="#f48771" stroke-width="1.5" stroke-linejoin="round"/>
                  <path d="M4 7h16" stroke="#f48771" stroke-width="1.5" stroke-linecap="round"/>
                  <path d="M9 7V4h6v3" fill="none" stroke="#f48771" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <line x1="10" y1="10" x2="10" y2="17" stroke="#f48771" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
                  <line x1="14" y1="10" x2="14" y2="17" stroke="#f48771" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
                </svg>
              </div>
            </div>

            <!-- 文本内容 -->
            <div class="delete-dialog-body">
              <p class="delete-dialog-title">删除图层</p>
              <p class="delete-dialog-desc">确定要删除图层 <strong>"{{ layerToDelete }}"</strong> 吗？</p>
            </div>

            <!-- 提示信息 -->
            <div class="delete-dialog-warning">
              <svg viewBox="0 0 16 16" width="14" height="14" class="warning-icon">
                <circle cx="8" cy="8" r="7" fill="none" stroke="#f0a500" stroke-width="1.2"/>
                <line x1="8" y1="4.5" x2="8" y2="9" stroke="#f0a500" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="8" cy="11.5" r="0.8" fill="#f0a500"/>
              </svg>
              <span>该图层上的实体将被移动到默认图层 0 中</span>
            </div>

            <!-- 操作按钮 -->
            <div class="delete-dialog-actions">
              <button class="dialog-cancel-btn" @click="cancelDelete">
                <svg viewBox="0 0 16 16" width="12" height="12">
                  <line x1="4" y1="4" x2="12" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                  <line x1="12" y1="4" x2="4" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                取消
              </button>
              <button class="dialog-confirm-btn" @click="confirmDelete">
                <svg viewBox="0 0 16 16" width="12" height="12">
                  <path d="M6 7h12l-1 13H7L6 7z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" transform="scale(0.6) translate(3, 1)"/>
                  <path d="M4 7h16" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" transform="scale(0.6) translate(3, 1)"/>
                </svg>
                确认删除
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>

  <!-- 图层颜色选择器 -->
  <Teleport to="body">
    <DialogColor ref="layerColorDialogRef" @return-color="onLayerColorReturn" />
  </Teleport>

  <!-- 图层特性弹框 -->
  <DialogLayerProperties
    ref="layerPropertiesDialogRef"
    :layers="layers"
    :line-types="lineTypes"
    :visible="showLayerProperties"
    :cad-map="cadMap"
    @update:visible="showLayerProperties = $event"
    @toggle-layer="handleLayerToggleVisible"
    @toggle-frozen="handleLayerToggleFrozen"
    @toggle-locked="handleLayerToggleLocked"
    @change-layer-color="handleLayerChangeColor"
    @change-linetype="handleLayerChangeLinetype"
    @change-lineweight="handleLayerChangeLineweight"
    @change-transparency="handleLayerChangeTransparency"
    @change-layer-name="handleChangeLayerName"
    @set-active-layer="handleSetActiveLayerFromDialog"
  />
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue';
import type { Layer } from '@cad/types/cad';
import type { mxCadMap } from '@cad/lib/webcanvas';
import DialogColor from './DialogColor.vue';
import DialogLayerProperties from './DialogLayerProperties.vue';
import IconFreeze from './icons/IconFreeze.vue';
import IconLock from './icons/IconLock.vue';
import IconBulb from './icons/IconBulb.vue';

interface Props {
  layers?: Layer[];
  lineTypes?: { name: string; value: string }[];
  cadMap?: mxCadMap | null; // mxCadMap 实例，用于图层特性弹框直接操作 CAD 数据库
  showLayerProperties?: boolean;
}

interface Emits {
  (e: 'toggle-layer', layerName: string, visible: boolean): void;
  (e: 'refresh-layers'): void;
  (e: 'isolate-layer', layerName: string): void;
  (e: 'add-layer', layerName: string): void;
  (e: 'delete-layer', layerName: string): void;
  (e: 'set-active-layer', layerName: string): void;
  (e: 'toggle-frozen', layerName: string, frozen: boolean): void;
  (e: 'toggle-locked', layerName: string, locked: boolean): void;
  (e: 'change-layer-color', layerName: string, color: string): void;
  (e: 'change-linetype', layerName: string, linetype: string): void;
  (e: 'change-lineweight', layerName: string, lineweight: string): void;
  (e: 'change-transparency', layerName: string, transparency: number): void;
  (e: 'change-layer-name', oldName: string, newName: string): void;
  (e: 'toggle-all-layers', visible: boolean): void;
  (e: 'update:show-layer-properties', value: boolean): void;
}

const props = withDefaults(defineProps<Props>(), {
  layers: () => [],
  lineTypes: () => [],
  cadMap: null,
  showLayerProperties: false,
});

const emit = defineEmits<Emits>();

const searchText = ref('');
const selectedLayer = ref('');
const isRefreshing = ref(false);
const showDeleteConfirm = ref(false);
const layerToDelete = ref('');

// 图层颜色选择器
const layerColorDialogRef = ref<InstanceType<typeof DialogColor> | null>(null);
const pendingLayerName = ref('');

// 图层特性弹框
// 用于模板中的 ref 绑定
const layerPropertiesDialogRef = ref<InstanceType<typeof DialogLayerProperties> | null>(null);
void layerPropertiesDialogRef; // 标记为已使用（模板中使用）
const showLayerProperties = ref(false);

// 新建图层状态
const isAddingLayer = ref(false);
const newLayerName = ref('');
const newLayerInputRef = ref<HTMLInputElement | null>(null);

// 监听图层数据变化
watch(() => props.layers, () => {
  // 仅用于触发响应式更新，不打印日志
}, { deep: true });

// 监听弹框显示状态变化，通知父组件
watch(showLayerProperties, (newVal: boolean) => {
  emit('update:show-layer-properties', newVal);
});

// 监听外部传入的 showLayerProperties 变化
watch(() => props.showLayerProperties, (newVal: boolean) => {
  if (newVal) {
    showLayerProperties.value = true;
  }
});

const filteredLayers = computed(() => {
  if (!searchText.value) return props.layers;
  const search = searchText.value.toLowerCase();
  return props.layers.filter((layer: Layer) => layer.name?.toLowerCase().includes(search));
});

// 全选状态：'all' | 'partial' | 'none'
const allVisibleState = computed(() => {
  const nonFrozen = filteredLayers.value.filter((l: Layer) => !l.frozen);
  if (nonFrozen.length === 0) return 'none';
  const visibleNonFrozen = nonFrozen.filter((l: Layer) => l.visible).length;
  if (visibleNonFrozen === 0) return 'none';
  if (visibleNonFrozen === nonFrozen.length) return 'all';
  return 'partial';
});

function toggleAllVisibility(event: Event) {
  const checked = (event.target as HTMLInputElement).checked;
  emit('toggle-all-layers', checked);
}

function toggleLayerVisibility(layerName: string, event: Event) {
  const target = event.target as HTMLInputElement;
  emit('toggle-layer', layerName, target.checked);
}

function toggleLayerVisible(layerName: string, visible: boolean) {
  emit('toggle-layer', layerName, visible);
}

function selectLayer(layerName: string) {
  selectedLayer.value = selectedLayer.value === layerName ? '' : layerName;
  // 不再自动打开弹框，由顶部"图层特性"按钮控制
}

function setActiveLayer(layerName: string) {
  emit('set-active-layer', layerName);
}

function handleSetActiveLayerFromDialog(layerName: string) {
  emit('set-active-layer', layerName);
}

function toggleFrozen(layerName: string, frozen: boolean) {
  emit('toggle-frozen', layerName, frozen);
}

function toggleLocked(layerName: string, locked: boolean) {
  emit('toggle-locked', layerName, locked);
}

function handleDeleteLayer(layerName: string) {
  layerToDelete.value = layerName;
  showDeleteConfirm.value = true;
}

// 图层特性弹框事件处理
function handleLayerToggleVisible(layerName: string, visible: boolean) {
  emit('toggle-layer', layerName, visible);
}

function handleLayerToggleFrozen(layerName: string, frozen: boolean) {
  emit('toggle-frozen', layerName, frozen);
}

function handleLayerToggleLocked(layerName: string, locked: boolean) {
  emit('toggle-locked', layerName, locked);
}

function handleLayerChangeColor(layerName: string, color: string) {
  emit('change-layer-color', layerName, color);
}

function handleLayerChangeLinetype(layerName: string, linetype: string) {
  emit('change-linetype', layerName, linetype);
}

function handleLayerChangeLineweight(layerName: string, lineweight: string) {
  emit('change-lineweight', layerName, lineweight);
}

function handleLayerChangeTransparency(layerName: string, transparency: number) {
  emit('change-transparency', layerName, transparency);
}

function handleChangeLayerName(oldName: string, newName: string) {
  emit('change-layer-name', oldName, newName);
}

function confirmDelete() {
  emit('delete-layer', layerToDelete.value);
  showDeleteConfirm.value = false;
  layerToDelete.value = '';
}

function cancelDelete() {
  showDeleteConfirm.value = false;
  layerToDelete.value = '';
}

/**
 * 打开图层颜色选择器（左侧颜色方块点击事件）
 */
function openLayerColorPicker(layerName: string, currentColor: string) {
  pendingLayerName.value = layerName;
  if (layerColorDialogRef.value) {
    // 尝试从当前颜色中反向查找 ACI 索引，不能匹配则默认索引 7
    const knownColors: Record<string, number> = {
      '#ff0000': 1, '#ffff00': 2, '#00ff00': 3,
      '#00ffff': 4, '#0000ff': 5, '#ff00ff': 6, '#ffffff': 7,
    };
    const aciIndex = knownColors[currentColor.toLowerCase()] ?? 7;
    layerColorDialogRef.value.openDialog(aciIndex);
  }
}

/**
 * 图层颜色选择器确认回调
 */
function onLayerColorReturn(data: { index: number; color: string }) {
  if (pendingLayerName.value) {
    emit('change-layer-color', pendingLayerName.value, data.color);
    pendingLayerName.value = '';
  }
}

async function startAddLayer() {
  isAddingLayer.value = true;
  newLayerName.value = '';
  await nextTick();
  newLayerInputRef.value?.focus();
}

function confirmAddLayer() {
  const name = newLayerName.value.trim();
  if (!name) {
    cancelAddLayer();
    return;
  }
  emit('add-layer', name);
  isAddingLayer.value = false;
  newLayerName.value = '';
}

function cancelAddLayer() {
  isAddingLayer.value = false;
  newLayerName.value = '';
}

async function refreshLayers() {
  isRefreshing.value = true;
  emit('refresh-layers');
  setTimeout(() => {
    isRefreshing.value = false;
  }, 500);
}
</script>

<style scoped>
.sidebar {
  width: 320px;
  background: #2D2D3F;
  border-right: 1px solid #4b5563;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel {
  padding: 14px 16px;
  border-bottom: 1px solid #4b5563;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-header h3 {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  color: #E0E0E0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.header-actions {
  display: flex;
  gap: 4px;
  align-items: center;
}

.icon-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 2px;
  font-size: 14px;
  line-height: 1;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: #4b5563;
  color: #E0E0E0;
}

/* AutoCAD 风格 SVG 图标基础样式 */
.cad-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

.add-btn {
  font-size: 18px;
  font-weight: 300;
  color: #4fc3f7;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn:hover {
  color: #81d4fa;
}

.add-btn:hover .cad-icon line,
.add-btn:hover .cad-icon rect {
  stroke: #81d4fa;
}

.refresh-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.refresh-icon.spinning {
  animation: spin 0.5s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 新建图层表单 */
.add-layer-form {
  display: flex;
  gap: 6px;
  align-items: center;
}

.layer-name-input {
  flex: 1;
  padding: 5px 8px;
  background: #1a1a2c;
  border: 1px solid #0078D7;
  border-radius: 2px;
  color: #E0E0E0;
  font-size: 12px;
  outline: none;
}

.add-layer-btns {
  display: flex;
  gap: 4px;
}

.confirm-btn,
.cancel-btn {
  background: none;
  border: 1px solid #4b5563;
  border-radius: 2px;
  cursor: pointer;
  padding: 4px 6px;
  font-size: 11px;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-btn {
  color: #4caf50;
  border-color: #4caf50;
}

.confirm-btn:hover {
  background: #4caf50;
  color: #fff;
}

.cancel-btn {
  color: #6b7280;
}

.cancel-btn:hover {
  background: #4b5563;
  color: #E0E0E0;
}

.layer-search {
  padding: 0;
}

.search-input {
  width: 100%;
  padding: 7px 12px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 3px;
  color: #E0E0E0;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.search-input:focus {
  border-color: #0078D7;
}

.search-input::placeholder {
  color: #6a6a6a;
}

.layers-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 16px;
}

/* 自定义滚动条样式 */
.layers-list::-webkit-scrollbar {
  width: 4px;
}

.layers-list::-webkit-scrollbar-track {
  background: transparent;
}

.layers-list::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 10px;
}

.layers-list::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  cursor: pointer;
  border-radius: 3px;
  border-left: 2px solid transparent;
  transition: background 0.15s;
}

.layer-item:hover {
  background: #3a3a55;
}

.layer-item.selected {
  background: #094771;
}

.layer-item.is-current {
  border-left-color: #0078D7;
}

.layer-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: #0078D7;
  flex-shrink: 0;
}

.layer-color-wrap {
  position: relative;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  cursor: pointer;
}

.layer-color {
  width: 16px;
  height: 16px;
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 2px;
  pointer-events: none;
}

.layer-name {
  flex: 1;
  font-size: 13px;
  color: #E0E0E0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.current-badge {
  font-size: 10px;
  color: #4caf50;
  flex-shrink: 0;
  line-height: 1;
  display: inline-flex;
  align-items: center;
}

.layer-actions {
  display: flex;
  gap: 2px;
}

.action-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 3px 5px;
  font-size: 11px;
  border-radius: 2px;
  transition: all 0.15s;
  line-height: 1;
  min-width: 22px;
  text-align: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #4b5563;
  color: #E0E0E0;
}

.action-btn.active {
  color: #4fc3f7;
}

.delete-btn:hover {
  background: #5a1a1a;
  color: #f48771;
}

.layer-item-all {
  border-bottom: 1px solid #4b5563;
  margin-bottom: 2px;
  padding-bottom: 7px;
}

.all-label {
  font-style: italic;
  color: #999;
}

.hint {
  font-size: 12px;
  color: #6a6a6a;
  font-style: italic;
  padding: 20px 0;
  text-align: center;
}

.layer-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6b7280;
  padding: 10px 16px;
  border-top: 1px solid #4b5563;
  flex-shrink: 0;
}

/* ==========================================
   删除确认对话框
   ========================================== */

/* 遮罩层 */
.delete-dialog-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

/* 遮罩层过渡动画 */
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.2s ease;
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}

/* 对话框弹出动画 */
.dialog-bounce-enter-active {
  animation: dialogBounceIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.dialog-bounce-leave-active {
  animation: dialogBounceIn 0.15s ease reverse;
}
@keyframes dialogBounceIn {
  from {
    transform: scale(0.85) translateY(10px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

/* 对话框主体 */
.delete-dialog {
  background: #3a3a55;
  border: 1px solid #4b5563;
  border-radius: 10px;
  padding: 24px 28px 20px;
  width: 360px;
  max-width: 90vw;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
}

/* 关闭按钮 */
.delete-dialog-close {
  position: absolute;
  top: 12px;
  right: 12px;
  background: none;
  border: none;
  color: #6a6a6a;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  line-height: 0;
  transition: all 0.15s;
}
.delete-dialog-close:hover {
  background: #4b5563;
  color: #E0E0E0;
}

/* 图标区域 */
.delete-dialog-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 4px;
}

.delete-icon-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(244, 135, 113, 0.1);
  border: 2px solid rgba(244, 135, 113, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: iconPulse 2s ease-in-out infinite;
}

@keyframes iconPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(244, 135, 113, 0.15); }
  50% { box-shadow: 0 0 0 8px rgba(244, 135, 113, 0); }
}

/* 文本内容区 */
.delete-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: center;
}

.delete-dialog-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #e0e0e0;
  letter-spacing: 0.3px;
}

.delete-dialog-desc {
  margin: 0;
  font-size: 13px;
  color: #a0a0a0;
  line-height: 1.5;
}

.delete-dialog-desc strong {
  color: #f48771;
  font-weight: 600;
}

/* 警告提示条 */
.delete-dialog-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(240, 165, 0, 0.08);
  border: 1px solid rgba(240, 165, 0, 0.2);
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 12px;
  color: #d4a84b;
  line-height: 1.4;
}

.warning-icon {
  flex-shrink: 0;
}

/* 操作按钮区 */
.delete-dialog-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.dialog-cancel-btn,
.dialog-confirm-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid;
  transition: all 0.2s;
  line-height: 1;
}

.dialog-cancel-btn {
  background: #4b5563;
  border-color: #6b7280;
  color: #E0E0E0;
}

.dialog-cancel-btn:hover {
  background: #6b7280;
  border-color: #5e5e62;
  color: #e0e0e0;
}

.dialog-cancel-btn:active {
  background: #353538;
  transform: scale(0.98);
}

.dialog-confirm-btn {
  background: linear-gradient(135deg, #7a2020, #5a1a1a);
  border-color: #8b2a2a;
  color: #f48771;
  font-weight: 600;
}

.dialog-confirm-btn:hover {
  background: linear-gradient(135deg, #8b2828, #6a2020);
  border-color: #f48771;
  color: #fff;
  box-shadow: 0 2px 12px rgba(244, 135, 113, 0.2);
}

.dialog-confirm-btn:active {
  background: linear-gradient(135deg, #6a1818, #4a1212);
  transform: scale(0.98);
  box-shadow: none;
}

/* AutoCAD 灯泡 SVG 图标样式 */
.bulb-svg-on {
  opacity: 1;
}

.bulb-svg-off {
  opacity: 0.5;
}
</style>

