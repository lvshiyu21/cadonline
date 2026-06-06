<template>
  <div class="lt-select" ref="wrapperRef" tabindex="0" @focusout="handleBlur">
    <!-- 当前值显示 -->
    <div class="lt-trigger" @click="toggleOpen">
      <svg class="lt-preview" viewBox="0 0 80 10" preserveAspectRatio="none">
        <line
          x1="2" y1="5" x2="78" y2="5"
          stroke="#cccccc"
          stroke-width="1.5"
          :stroke-dasharray="getDashArray(modelValue)"
        />
      </svg>
      <span class="lt-name">{{ getDisplayName(modelValue) }}</span>
      <span class="lt-arrow">▼</span>
    </div>

    <!-- 下拉列表 -->
    <Teleport to="body">
      <div v-if="isOpen" class="lt-dropdown" ref="dropdownRef" :style="dropdownStyle">
        <div
          v-for="item in options"
          :key="item.value"
          class="lt-option"
          :class="{ 'lt-option-active': item.value.trim().toLowerCase() === (modelValue || '').trim().toLowerCase() }"
          @mousedown.prevent.stop="select(item.value)"
        >
          <svg class="lt-preview" viewBox="0 0 80 10" preserveAspectRatio="none">
            <line
              x1="2" y1="5" x2="78" y2="5"
              stroke="#cccccc"
              stroke-width="1.5"
              :stroke-dasharray="getDashArray(item.value)"
            />
          </svg>
          <span class="lt-name">{{ item.name }}</span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
  modelValue: string;
  options: { name: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change'): void;
}>();

const isOpen = ref(false);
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

// 线型名称 → SVG stroke-dasharray 映射（单位：px，viewBox 宽 80）
const DASH_MAP: Record<string, string> = {
  // ByLayer / ByBlock → 实线
  '':         '',
  'bylayer':  '',
  'byblock':  '',
  // 连续 / Continuous
  'continuous': '',
  '连续':       '',
  // HIDDEN 系列
  'hidden':   '6 3',
  'hidden2':  '3 1.5',
  'hiddenx2': '12 6',
  // DASH 系列
  'dash':     '14 4',
  'dashes':   '14 4',
  'dashed':   '9 3',
  'dashedx2': '18 6',
  'dashed2':  '4.5 1.5',
  // DOT 系列
  'dot':      '1 5',
  'dote':     '1 5',
  'dotx2':    '1 10',
  'dot2':     '0.5 2.5',
  // DASHDOT 系列
  'dashdot':  '12 3 1 3',
  'dashdot2': '6 1.5 0.5 1.5',
  'dashdotx2':'24 6 2 6',
  // DASHDOTDOT 系列
  'divide':   '12 3 1 3 1 3',
  'divide2':  '6 1.5 0.5 1.5 0.5 1.5',
  'dividex2': '24 6 2 6 2 6',
  // CENTER 系列
  'center':   '24 4 4 4',
  'center2':  '12 2 2 2',
  'centerx2': '48 8 8 8',
  // PHANTOM 系列
  'phantom':  '24 4 2 4 2 4',
  'phantom2': '12 2 1 2 1 2',
  'phantomx2':'48 8 4 8 4 8',
  // BORDER 系列
  'border':   '24 4 2 4',
  'border2':  '12 2 1 2',
  'borderx2': '48 8 4 8',
  // ACAD_ISO 系列（近似）
  'acad_iso02w100': '12 4',
  'acad_iso03w100': '12 4 1 4',
  'acad_iso04w100': '24 4 1 4',
  'acad_iso05w100': '24 4 1 4 1 4',
  'acad_iso06w100': '24 4 1 4 1 4 1 4',
  'acad_iso07w100': '1 4',
  'acad_iso08w100': '28 4',
  'acad_iso09w100': '28 4 4 4',
  'acad_iso10w100': '28 4 1 4 1 4',
  'acad_iso11w100': '28 4 1 4 1 4 1 4',
  'acad_iso12w100': '2 4',
  'acad_iso13w100': '2 4 12 4',
  'acad_iso14w100': '2 4 12 4 12 4',
  'acad_iso15w100': '2 4 1 4',
};

function getDashArray(value: string): string {
  const key = (value || '').toLowerCase().trim();
  return DASH_MAP[key] ?? '8 3';
}

function getDisplayName(value: string): string {
  const key = (value || '').trim().toLowerCase();
  const found = props.options.find(o => o.value.trim().toLowerCase() === key);
  return found ? found.name : value || 'ByLayer';
}

function toggleOpen() {
  isOpen.value = !isOpen.value;
}

function select(value: string) {
  emit('update:modelValue', value);
  emit('change');
  isOpen.value = false;
}

function onClickOutside(e: MouseEvent) {
  const target = e.target as Node;
  if (wrapperRef.value && !wrapperRef.value.contains(target)) {
    if (dropdownRef.value && !dropdownRef.value.contains(target)) {
      isOpen.value = false;
    }
  }
}

function handleBlur() {
  // 焦点移出后关闭下拉，延迟到事件尾保证选项 mousedown 先处理
  setTimeout(() => {
    const active = document.activeElement as Node | null;
    const stillInside = (wrapperRef.value?.contains(active)) || (dropdownRef.value?.contains(active || null));
    if (!stillInside) {
      isOpen.value = false;
    }
  }, 0);
}

onMounted(() => document.addEventListener('click', onClickOutside));
onUnmounted(() => document.removeEventListener('click', onClickOutside));
</script>

<style scoped>
.lt-select {
  position: relative;
  width: 100%;
  user-select: none;
}

.lt-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 2px;
}

.lt-trigger:hover {
  background: #2d2d30;
}

.lt-preview {
  width: 72px;
  height: 10px;
  flex-shrink: 0;
}

.lt-name {
  flex: 1;
  font-size: 12px;
  color: #cccccc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lt-arrow {
  font-size: 9px;
  color: #858585;
  flex-shrink: 0;
}

.lt-dropdown {
  position: absolute;
  top: 100%;
  left: -8px;
  right: -8px;
  z-index: 9999;
  background: #1e1e1e;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  max-height: 260px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
}

.lt-dropdown::-webkit-scrollbar {
  width: 6px;
}
.lt-dropdown::-webkit-scrollbar-track { background: #1e1e1e; }
.lt-dropdown::-webkit-scrollbar-thumb { background: #3e3e42; border-radius: 3px; }

.lt-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  cursor: pointer;
}

.lt-option:hover {
  background: #2d2d30;
}

.lt-option-active {
  background: #0e639c33;
}
</style>
