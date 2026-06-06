<template>
  <div class="custom-select" ref="selectRef" tabindex="0" @focusout="handleBlur">
    <div class="custom-select-trigger" @click="toggleDropdown">
      <span class="line-preview" :style="{ height: currentHeight + 'px' }"></span>
      <span class="custom-select-value">{{ currentLabel }}</span>
      <span class="custom-select-arrow">▼</span>
    </div>
    <Teleport to="body">
      <div v-if="isOpen" class="custom-select-dropdown" ref="dropdownRef" :style="dropdownStyle">
        <div
          v-for="item in options"
          :key="item.value"
          class="custom-select-option"
          :class="{ 'custom-select-option-selected': modelValue === item.value }"
          @mousedown.prevent.stop="selectOption(item)"
        >
          <span class="line-preview" :style="{ height: item.height + 'px' }"></span>
          <span class="line-name">{{ item.name }}</span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface Option {
  name: string;
  value: number;
  height: number;
}

interface Props {
  modelValue: number | string;
  options: Option[];
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: -1,
  options: () => [],
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | string): void;
  (e: 'change', value: string): void;
}>();

const isOpen = ref(false);
const selectRef = ref<HTMLElement | null>(null);
const dropdownRef = ref<HTMLElement | null>(null);

// 计算下拉框位置
const dropdownStyle = computed(() => {
  if (!selectRef.value) return {};
  const rect = selectRef.value.getBoundingClientRect();
  return {
    position: 'fixed' as const,
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
  };
});

const currentLabel = computed(() => {
  const item = props.options.find((o: Option) => o.value === props.modelValue);
  return item ? item.name : '';
});

const currentHeight = computed(() => {
  const item = props.options.find((o: Option) => o.value === props.modelValue);
  return item ? item.height : 2;
});

function toggleDropdown() {
  isOpen.value = !isOpen.value;
}

function selectOption(item: Option) {
  emit('update:modelValue', item.value);
  emit('change', String(item.value));
  isOpen.value = false;
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node;
  if (selectRef.value && !selectRef.value.contains(target)) {
    if (dropdownRef.value && !dropdownRef.value.contains(target)) {
      isOpen.value = false;
    }
  }
}

function handleBlur() {
  // 焦点离开时收起下拉，延迟保证选项 mousedown 先触发
  setTimeout(() => {
    const active = document.activeElement as Node | null;
    const stillInside = (selectRef.value?.contains(active)) || (dropdownRef.value?.contains(active || null));
    if (!stillInside) {
      isOpen.value = false;
    }
  }, 0);
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.custom-select {
  position: relative;
  width: 100%;
}

.custom-select-trigger {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 4px 8px;
  background: transparent;
  border: none;
  color: #cccccc;
  font-size: 13px;
  cursor: pointer;
  outline: none;
}

.custom-select-trigger:hover {
  background: #2d2d30;
}

.custom-select-trigger .line-preview {
  width: 40px;
  background: #cccccc;
  border-radius: 1px;
  flex-shrink: 0;
}

.custom-select-value {
  flex: 1;
}

.custom-select-arrow {
  font-size: 10px;
  color: #858585;
}

.custom-select-dropdown {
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

.custom-select-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.custom-select-option:hover {
  background: #2d2d30;
}

.custom-select-option-selected {
  background: #0e639c;
}

.custom-select-option-selected:hover {
  background: #1177bb;
}

.line-preview {
  width: 40px;
  background: #cccccc;
  border-radius: 1px;
  flex-shrink: 0;
}

.line-name {
  color: #cccccc;
  font-size: 13px;
}

/* 滚动条样式 */
.custom-select-dropdown::-webkit-scrollbar {
  width: 8px;
}

.custom-select-dropdown::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.custom-select-dropdown::-webkit-scrollbar-thumb {
  background: #3e3e42;
  border-radius: 4px;
}

.custom-select-dropdown::-webkit-scrollbar-thumb:hover {
  background: #4e4e52;
}
</style>
