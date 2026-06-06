<template>
  <Teleport to="body">
    <div v-if="modelValue" class="snap-overlay" @click.self="cancel">
      <div class="snap-dialog" role="dialog" aria-labelledby="snap-dialog-title">
        <div class="snap-header">
          <svg class="snap-header-icon" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75">
            <circle cx="8" cy="8" r="3.5"/>
            <line x1="8" y1="1" x2="8" y2="3.5"/>
            <line x1="8" y1="12.5" x2="8" y2="15"/>
            <line x1="1" y1="8" x2="3.5" y2="8"/>
            <line x1="12.5" y1="8" x2="15" y2="8"/>
          </svg>
          <span id="snap-dialog-title" class="snap-title">捕捉设置</span>
          <button type="button" class="snap-close" aria-label="关闭" @click="cancel">×</button>
        </div>

        <div class="snap-body">
          <div class="snap-section-label">选择捕捉模式:</div>
          <div class="snap-columns-wrap">
            <div class="snap-columns">
              <div class="snap-col">
                <label v-for="row in SNAP_SETTINGS_LEFT_COLUMN" :key="row.key" class="snap-check-row">
                  <input v-model="draft[row.key]" type="checkbox" class="snap-checkbox" />
                  <span>{{ row.label }}</span>
                </label>
              </div>
              <div class="snap-col">
                <label v-for="row in SNAP_SETTINGS_RIGHT_COLUMN" :key="row.key" class="snap-check-row">
                  <input v-model="draft[row.key]" type="checkbox" class="snap-checkbox" />
                  <span>{{ row.label }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="snap-footer">
          <button type="button" class="snap-btn snap-btn-secondary" @click="cancel">取消</button>
          <button type="button" class="snap-btn snap-btn-primary" @click="confirm">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import {
  DEFAULT_SNAP_MODES_STATE,
  SNAP_SETTINGS_LEFT_COLUMN,
  SNAP_SETTINGS_RIGHT_COLUMN,
  type SnapModesState,
} from '@cad/constants/snap-settings';

const props = defineProps<{
  modelValue: boolean;
  /** 打开时从引擎读取的状态；为空则用默认 */
  initialState?: SnapModesState | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'confirm', state: SnapModesState): void;
}>();

const draft = reactive<SnapModesState>({ ...DEFAULT_SNAP_MODES_STATE });

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      const base = props.initialState ?? DEFAULT_SNAP_MODES_STATE;
      (Object.keys(draft) as (keyof SnapModesState)[]).forEach((k) => {
        draft[k] = base[k];
      });
    }
  }
);

function cancel() {
  emit('update:modelValue', false);
}

function confirm() {
  emit('confirm', { ...draft });
  emit('update:modelValue', false);
}
</script>

<style scoped>
.snap-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.snap-dialog {
  background: #fff;
  border-radius: 8px;
  width: 420px;
  max-width: 94vw;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.snap-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #e8e8ec;
  border-bottom: 1px solid #d0d0d8;
}

.snap-header-icon {
  color: #0078d7;
  flex-shrink: 0;
}

.snap-title {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.snap-close {
  background: none;
  border: none;
  color: #5c5c5c;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.snap-close:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #000;
}

.snap-body {
  padding: 16px 18px 12px;
  background: #fff;
}

.snap-section-label {
  font-size: 13px;
  font-weight: 700;
  color: #222;
  margin-bottom: 12px;
}

.snap-columns-wrap {
  max-height: 220px;
  overflow-y: auto;
  padding-right: 4px;
  margin-right: -4px;
}

.snap-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 28px;
}

.snap-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.snap-check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  user-select: none;
}

.snap-checkbox {
  width: 16px;
  height: 16px;
  accent-color: #0078d7;
  cursor: pointer;
  flex-shrink: 0;
}

.snap-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 16px;
  border-top: 1px solid #e0e0e4;
  background: #fafafa;
}

.snap-btn {
  min-width: 72px;
  padding: 6px 16px;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
}

.snap-btn-secondary {
  background: #fff;
  border: 1px solid #c8c8d0;
  color: #1a1a1a;
}

.snap-btn-secondary:hover {
  background: #f3f3f6;
}

.snap-btn-primary {
  background: #fff;
  border: 1px solid #c8c8d0;
  color: #1a1a1a;
}

.snap-btn-primary:hover {
  background: #f3f3f6;
}
</style>
