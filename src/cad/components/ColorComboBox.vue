<template>
  <div class="select-color select-color-box" tabindex="0" @focusout="handleBlur">
    <div
      class="color-span color-icon"
      :style="{background: colorVal}"
    ></div>
    <div
      class="color-select-wrapper"
      ref="wrapperRef"
      @click="toggleDropdown"
    >
      <div class="color-select-display">
        {{ getCurrentColorName() }}
      </div>
      <div class="color-select-arrow">▼</div>
    </div>
    <!-- 下拉菜单 -->
    <Teleport to="body">
      <div
        v-if="isDropdownOpen"
        class="color-dropdown"
        :style="dropdownStyle"
        ref="dropdownRef"
      >
        <div
          v-for="item in colorList"
          :key="item.index"
          class="color-option"
          :class="{ 'color-option-selected': colorIndex === item.index }"
          @mousedown.prevent.stop="selectColor(item.index)"
        >
          <div
            class="color-span color-option-icon"
            :style="{background: item.color}"
          ></div>
          <div class="color-option-text">
            {{ item.index == -1 ? 'ByLayer' : item.index == -2 ? 'ByBlock' : item.index > 255 ? '其他' : item.name }}
          </div>
        </div>
      </div>
    </Teleport>
    <!-- 颜色对话框 -->
    <DialogColor
      ref="dialogColorRef"
      @return-color="returnColor"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, markRaw, watch, onMounted, onUnmounted, computed } from 'vue';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import { mxColor } from '@cad/lib/webcanvas';
import DialogColor from './DialogColor.vue';

interface ColorItem {
  index: number;
  name: string;
  color: string;
}

interface Props {
  entityColorIndex?: number; // 实体颜色索引（-1=ByLayer, -2=ByBlock, 1-255=ByIndex, 258=ByColor）
  entityColorHex?: string;   // 实体颜色 RGB hex（如 '#ff0000'），用于色块显示
}

const props = withDefaults(defineProps<Props>(), {
  entityColorIndex: undefined,
  entityColorHex: undefined,
});

const emit = defineEmits<{
  (e: 'sureColor', value: mxColor): void;
}>();

const Module = ref<CADModule | null>(null);
const dialogColorRef = ref<InstanceType<typeof DialogColor> | null>(null);
const colorIndex = ref<number | string>(-1);
const colorVal = ref<string>('#ffffff');
const activeIndex = ref<number | string>(-1);
const isDropdownOpen = ref(false);
const wrapperRef = ref<HTMLElement | null>(null);
const dropdownRef = ref<HTMLElement | null>(null);

// 计算下拉框位置
const dropdownStyle = computed(() => {
  if (!wrapperRef.value) return {};
  const rect = wrapperRef.value.getBoundingClientRect();
  return {
    position: 'fixed' as const,
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
  };
});

// 颜色列表：包含 bylayer, byblock 和常用颜色索引
const colorList = ref<ColorItem[]>([
  { index: -1, name: 'ByLayer', color: '#ffffff' },
  { index: -2, name: 'ByBlock', color: '#ffffff' },
  { index: 1, name: '红色', color: '#ff0000' },
  { index: 2, name: '黄色', color: '#ffff00' },
  { index: 3, name: '绿色', color: '#00ff00' },
  { index: 4, name: '青色', color: '#00ffff' },
  { index: 5, name: '蓝色', color: '#0000ff' },
  { index: 6, name: '紫红色', color: '#ff00ff' },
  { index: 7, name: '白色/黑色', color: '#ffffff' },
  { index: 8, name: '深灰色', color: '#808080' },
  { index: 9, name: '浅灰色', color: '#c0c0c0' },
  { index: 258, name: '其他...', color: '#f78a3d' },
]);

// 完整的 ACI (AutoCAD Color Index) 颜色索引到 RGB 的映射 (1-255)
const colorIndexToRgb: Record<number, string> = {
  // 标准颜色 (1-7)
  1: '#ff0000',   // 红
  2: '#ffff00',   // 黄
  3: '#00ff00',   // 绿
  4: '#00ffff',   // 青
  5: '#0000ff',   // 蓝
  6: '#ff00ff',   // 洋红
  7: '#ffffff',   // 白/黑
  // 灰度颜色 (8-24)
  8: '#808080',   // 深灰
  9: '#c0c0c0',   // 浅灰
  10: '#808080',
  11: '#808080',
  12: '#808080',
  13: '#808080',
  14: '#808080',
  15: '#808080',
  16: '#808080',
  17: '#808080',
  18: '#808080',
  19: '#808080',
  20: '#808080',
  21: '#808080',
  22: '#808080',
  23: '#808080',
  24: '#808080',
};

// 初始化
onMounted(async () => {
  try {
    Module.value = await getCADModule();
    updateColorDisplay();
  } catch (error) {
    console.error('初始化颜色选择器失败:', error);
  }
});

/**
 * 更新颜色显示
 */
function updateColorDisplay() {
  // 先根据 entityColorIndex 更新索引（决定显示的名称标签）
  if (props.entityColorIndex !== undefined) {
    colorIndex.value = props.entityColorIndex;
    activeIndex.value = props.entityColorIndex;
  }

  // 再更新色块 RGB 颜色
  if (props.entityColorHex) {
    colorVal.value = props.entityColorHex;
  } else if (props.entityColorIndex !== undefined) {
    resetColorVal(props.entityColorIndex);
  }
}

/**
 * 切换下拉菜单
 */
function toggleDropdown() {
  isDropdownOpen.value = !isDropdownOpen.value;
}

/**
 * 选择颜色
 */
function selectColor(index: number) {
  const value = Number(index);
  
  if (value === 258) {
    // 打开颜色对话框
    isDropdownOpen.value = false;
    if (dialogColorRef.value) {
      dialogColorRef.value.openDialog(Number(activeIndex.value));
    }
    return;
  }

  colorIndex.value = value;
  isDropdownOpen.value = false;
  transferColor(value);
}

/**
 * 返回颜色值（从对话框）
 */
function returnColor(valData: { index: number; color: string; name?: string }) {
  if (!Module.value) return;

  try {
    const index = Number(valData.index);
    // 同步更新索引（决定名称标签）和色块颜色，保证两侧一致
    colorIndex.value = index;
    activeIndex.value = index;
    // ByLayer 和 ByBlock 使用白色显示
    if (index === -1 || index === -2) {
      colorVal.value = '#ffffff';
    } else {
      colorVal.value = valData.color;
    }

    // 创建颜色对象，使用 markRaw 标记为原始对象
    let color: mxColor;
    
    if (index === -1) {
      color = markRaw(new Module.value.mxColor());
      color.colormethod = Module.value.ColorMethod.ByLayer;
    } else if (index === -2) {
      color = markRaw(new Module.value.mxColor());
      color.colormethod = Module.value.ColorMethod.ByBlock;
    } else if (index >= 0 && index < 256) {
      // 颜色索引：用构造函数将整数索引存入 red 通道
      color = markRaw(new Module.value.mxColor(index, 0, 0, 255));
      color.colormethod = Module.value.ColorMethod.ByIndex;
    } else {
      // RGB 颜色
      const hex = valData.color;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      color = markRaw(new Module.value.mxColor(r, g, b, 255));
      color.colormethod = Module.value.ColorMethod.ByColor;
    }

    emit('sureColor', color);
  } catch (error) {
    console.error('设置颜色失败:', error);
  }
}

function handleBlur() {
  // 失焦后关闭下拉，延迟到本轮事件结束以允许选项 mousedown 先触发
  setTimeout(() => {
    const active = document.activeElement as Node | null;
    const stillInside = (wrapperRef.value?.contains(active)) || (dropdownRef.value?.contains(active || null));
    if (!stillInside) {
      isDropdownOpen.value = false;
    }
  }, 0);
}

/**
 * 获取当前颜色名称
 * - ByLayer(-1)：固定返回 'ByLayer'
 * - ByBlock(-2)：固定返回 'ByBlock'
 * - ByIndex(1-255)：返回索引对应的颜色名
 * - ByColor(258+)：返回 '其他'
 */
function getCurrentColorName(): string {
  const idx = Number(colorIndex.value);
  if (idx === -2) return 'ByBlock';
  if (idx === -1) {
    // ByLayer：固定返回 'ByLayer'
    return 'ByLayer';
  }
  // 处理 258+（自定义 RGB 颜色）：显示编号而不是 hex
  if (idx >= 258) return `颜色${idx}`;
  // 处理 0-255 的 ACI 颜色索引
  if (idx >= 0 && idx <= 255) {
    const item = colorList.value.find((item: ColorItem) => item.index === idx);
    if (item) return item.name;
    // 不在标准列表中，直接返回索引值
    return `颜色${idx}`;
  }
  return '请选择颜色';
}

/**
 * 转换颜色值
 */
function transferColor(value: number) {
  if (!Module.value) return;

  try {
    setActiveIndex(value);
    resetColorVal(value);
    
    let color: mxColor;
    
    if (value === -1) {
      // ByLayer
      color = markRaw(new Module.value.mxColor());
      color.colormethod = Module.value.ColorMethod.ByLayer;
    } else if (value === -2) {
      // ByBlock
      color = markRaw(new Module.value.mxColor());
      color.colormethod = Module.value.ColorMethod.ByBlock;
  
    } else if (value >= 1 && value <= 255) {
      // 颜色索引：用 setRgb 将整数索引存入 red 通道
      color = markRaw(new Module.value.mxColor(value, 0, 0, 255));
      color.colormethod = Module.value.ColorMethod.ByIndex;
    } else {
      color = markRaw(new Module.value.mxColor());
    }

    emit('sureColor', color);
  } catch (error) {
    console.error('转换颜色失败:', error);
  }
}

/**
 * 设置活动索引
 */
function setActiveIndex(index: number | string) {
  activeIndex.value = index;
}

/**
 * 重置颜色值显示
 */
function resetColorVal(index: number | string) {
  const numIndex = Number(index);
  // 处理 ByLayer(-1) 和 ByBlock(-2)，使用白色显示
  if (numIndex === -1 || numIndex === -2) {
    colorVal.value = '#ffffff';
    return;
  }
  const item = colorList.value.find(item => item.index === numIndex);
  if (item) {
    colorVal.value = item.color;
  } else if (numIndex >= 1 && numIndex <= 255) {
    colorVal.value = colorIndexToRgb[numIndex] || '#f78a3d';
  } else {
    colorVal.value = '#f78a3d';
  }
}

// 监听 entityColorHex 和 entityColorIndex 变化
watch(
  () => [props.entityColorHex, props.entityColorIndex],
  () => {
    updateColorDisplay();
  },
  { immediate: true }
);

 

// 点击外部关闭下拉菜单
let handleClickOutside: ((event: MouseEvent) => void) | null = null;

onMounted(() => {
  handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (!target.closest('.select-color-box') && !target.closest('.color-dropdown')) {
      isDropdownOpen.value = false;
    }
  };
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  if (handleClickOutside) {
    document.removeEventListener('click', handleClickOutside);
  }
});

defineExpose({
  getColorList: () => colorList.value,
});
</script>

<style scoped>
.select-color-box {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: visible;
  border-radius: 2px;
  padding-left: 28px;
}

.color-icon {
  position: absolute;
  top: 50%;
  left: 8px;
  z-index: 10;
  transform: translateY(-50%);
}

.color-span {
  width: 16px;
  height: 16px;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  display: inline-block;
  flex-shrink: 0;
}

.color-select-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 4px 24px 4px 4px;
  background: transparent;
  border: none;
  color: #cccccc;
  font-size: 13px;
  cursor: pointer;
  outline: none;
  position: relative;
}

.color-select-wrapper:hover {
  background: #2d2d30;
}

.color-select-display {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.color-select-arrow {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 10px;
  color: #858585;
  pointer-events: none;
}

.color-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 2px;
  background: #1e1e1e;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.color-option {
  display: flex;
  align-items: center;
  padding: 6px 8px;
  cursor: pointer;
  transition: background 0.2s;
  gap: 8px;
}

.color-option:hover {
  background: #2d2d30;
}

.color-option-selected {
  background: #0e639c;
}

.color-option-selected:hover {
  background: #1177bb;
}

.color-option-icon {
  flex-shrink: 0;
}

.color-option-text {
  flex: 1;
  font-size: 13px;
  color: #cccccc;
}

/* 滚动条样式 */
.color-dropdown::-webkit-scrollbar {
  width: 8px;
}

.color-dropdown::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.color-dropdown::-webkit-scrollbar-thumb {
  background: #3e3e42;
  border-radius: 4px;
}

.color-dropdown::-webkit-scrollbar-thumb:hover {
  background: #4e4e52;
}
</style>
