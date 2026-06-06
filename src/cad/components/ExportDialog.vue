<template>
  <Teleport to="body">
    <div v-if="modelValue" class="export-overlay" @click.self="cancel">
      <div class="export-dialog">
        <div class="export-header">
          <svg class="export-icon" width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M8 2v8M5 7l3 3 3-3"/>
            <path d="M2 12h12"/>
          </svg>
          <span class="export-title">导出设置</span>
          <button class="export-close" @click="cancel">×</button>
        </div>

        <div class="export-body">
          <!-- 导出类型 -->
          <div class="export-row">
            <span class="export-label">导出类型:</span>
            <div class="export-radio-group">
              <label><input type="radio" v-model="exportType" value="PNG" /> PNG</label>
              <label><input type="radio" v-model="exportType" value="PDF" /> PDF</label>
              <label><input type="radio" v-model="exportType" value="SVG" /> SVG</label>
            </div>
          </div>

          <!-- 文件路径 -->
          <div class="export-row">
            <span class="export-label">文件名:</span>
            <div class="export-input-row">
              <input type="text" class="export-input" v-model="fileName" placeholder="请输入文件名" />
              <span class="export-ext">.{{ exportType.toLowerCase() }}</span>
            </div>
          </div>

          <!-- 预设尺寸 -->
          <div class="export-row">
            <span class="export-label">预设尺寸:</span>
            <select class="export-select" v-model="presetSize" @change="applyPreset">
              <option value="A4">A4 (297×210)</option>
              <option value="A3">A3 (420×297)</option>
              <option value="A2">A2 (594×420)</option>
              <option value="A1">A1 (841×594)</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <!-- 自定义尺寸 -->
          <div class="export-row">
            <span class="export-label">自定义尺寸:</span>
            <div class="export-size-row">
              <div class="export-size-item">
                <span>宽度</span>
                <input type="number" class="export-input-num" v-model.number="customWidth" min="1" />
              </div>
              <div class="export-size-item">
                <span>高度</span>
                <input type="number" class="export-input-num" v-model.number="customHeight" min="1" />
              </div>
            </div>
          </div>

          <!-- 高级选项 -->
          <div class="export-advanced">
            <div class="export-advanced-title">高级选项:</div>
            <div class="export-row">
              <span class="export-label">背景颜色:</span>
              <div class="export-color-row">
                <div class="export-color-preview" :style="{ backgroundColor: backgroundColor }"></div>
                <input type="color" v-model="backgroundColor" class="export-color-input" />
                <span class="export-color-value">{{ backgroundColor }}</span>
              </div>
            </div>
            <div class="export-row">
              <label class="export-checkbox">
                <input type="checkbox" v-model="isBlackWhite" />
                黑白图纸
              </label>
            </div>
          </div>
        </div>

        <div class="export-footer">
          <button class="btn-cancel" @click="cancel">取消</button>
          <button class="btn-confirm" @click="confirm" :disabled="exporting">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const PRESETS: Record<string, { width: number; height: number }> = {
  A4: { width: 297, height: 210 },
  A3: { width: 420, height: 297 },
  A2: { width: 594, height: 420 },
  A1: { width: 841, height: 594 },
  custom: { width: 297, height: 210 },
};

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'confirm', options: ExportOptions): void;
}>();

import type { ExportOptions } from '@cad/types/export';

function hexToRgbInt(hex: string): number {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return 0xffffff;
  return (parseInt(m[1], 16) << 16) | (parseInt(m[2], 16) << 8) | parseInt(m[3], 16);
}

const exportType = ref<'PNG' | 'PDF' | 'SVG'>('PNG');
const fileName = ref('drawing');
const presetSize = ref('A4');
const customWidth = ref(297);
const customHeight = ref(210);
const backgroundColor = ref('#ffffff');
const isBlackWhite = ref(false);
const exporting = ref(false);

function applyPreset() {
  if (presetSize.value !== 'custom') {
    const p = PRESETS[presetSize.value];
    if (p) {
      customWidth.value = p.width;
      customHeight.value = p.height;
    }
  }
}

function cancel() {
  emit('update:modelValue', false);
}

function confirm() {
  const opts: ExportOptions = {
    exportType: exportType.value,
    fileName: fileName.value || 'drawing',
    width: customWidth.value,
    height: customHeight.value,
    backgroundColor: backgroundColor.value,
    isBlackWhite: isBlackWhite.value,
  };
  emit('confirm', opts);
  emit('update:modelValue', false);
}

watch(() => props.modelValue, (v) => {
  if (v) {
    applyPreset();
  }
});

defineExpose({
  setExporting: (v: boolean) => { exporting.value = v; },
  hexToRgbInt,
});
</script>

<style scoped>
.export-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.export-dialog {
  background: #252538;
  border: 1px solid #4b5563;
  border-radius: 8px;
  width: 420px;
  max-width: 95vw;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}

.export-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid #4b5563;
}

.export-icon {
  color: #0078D7;
  flex-shrink: 0;
}

.export-title {
  font-size: 15px;
  font-weight: 600;
  color: #E0E0E0;
  flex: 1;
}

.export-close {
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 22px;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  line-height: 1;
}

.export-close:hover {
  background: #3a3a55;
  color: #E0E0E0;
}

.export-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.export-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.export-label {
  font-size: 13px;
  color: #c8ccd4;
  min-width: 80px;
}

.export-radio-group {
  display: flex;
  gap: 16px;
}

.export-radio-group label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #c8ccd4;
  cursor: pointer;
}

.export-radio-group label:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

.export-input-row {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
}

.export-input {
  flex: 1;
  padding: 6px 10px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #E0E0E0;
  font-size: 13px;
}

.export-ext {
  font-size: 12px;
  color: #6b7280;
}

.export-select {
  padding: 6px 10px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #E0E0E0;
  font-size: 13px;
  min-width: 140px;
}

.export-size-row {
  display: flex;
  gap: 16px;
}

.export-size-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.export-size-item span {
  font-size: 12px;
  color: #9ca3af;
}

.export-input-num {
  width: 70px;
  padding: 6px 8px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #E0E0E0;
  font-size: 13px;
}

.export-advanced {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid #3a3a55;
}

.export-advanced-title {
  font-size: 12px;
  font-weight: 600;
  color: #0078D7;
  margin-bottom: 12px;
}

.export-color-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.export-color-preview {
  width: 28px;
  height: 28px;
  border: 1px solid #4b5563;
  border-radius: 4px;
}

.export-color-input {
  width: 36px;
  height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.export-color-value {
  font-size: 12px;
  color: #6b7280;
}

.export-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #c8ccd4;
  cursor: pointer;
}

.export-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 18px;
  border-top: 1px solid #4b5563;
}

.btn-cancel {
  padding: 6px 18px;
  background: transparent;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #c8ccd4;
  font-size: 13px;
  cursor: pointer;
}

.btn-cancel:hover {
  background: #3a3a55;
}

.btn-confirm {
  padding: 6px 18px;
  background: #0078D7;
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 13px;
  cursor: pointer;
}

.btn-confirm:hover:not(:disabled) {
  background: #005fa3;
}

.btn-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
