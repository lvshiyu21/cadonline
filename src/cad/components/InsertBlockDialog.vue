<template>
  <Teleport to="body">
    <div v-if="modelValue" class="insert-block-overlay" @click.self="cancel">
      <div class="insert-block-dialog">
        <div class="dialog-header">
          <svg class="dialog-icon" width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="2" width="12" height="12" rx="1"/>
            <rect x="5" y="5" width="6" height="6" opacity="0.6"/>
          </svg>
          <span class="dialog-title">插入块</span>
          <button class="dialog-close" @click="cancel">×</button>
        </div>
        <div class="dialog-body">
          <div class="block-row">
            <span class="block-label">选择块:</span>
            <select class="block-select" v-model="selectedBlock">
              <option value="" disabled>请选择块</option>
              <option v-for="name in blockList" :key="name" :value="name">{{ name }}</option>
            </select>
          </div>
          <div v-if="blockList.length === 0 && !loading" class="block-empty">
            当前图形中没有可用的块定义
          </div>
          <div v-if="loading" class="block-loading">加载中...</div>
        </div>
        <div class="dialog-footer">
          <button class="btn-cancel" @click="cancel">取消</button>
          <button class="btn-confirm" @click="confirm" :disabled="!selectedBlock || loading">确定</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { mxCadMap } from '@cad/lib/webcanvas';
import type { CADModule } from '@cad/types/cad';

const props = defineProps<{
  modelValue: boolean;
  cadMap?: mxCadMap | null;
  cadModule?: CADModule | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'confirm', blockName: string): void;
}>();

const blockList = ref<string[]>([]);
const selectedBlock = ref('');
const loading = ref(false);

function loadBlockList() {
  blockList.value = [];
  selectedBlock.value = '';
  if (!props.cadMap || !props.cadModule) return;
  loading.value = true;
  try {
    const db = props.cadMap.database();
    if (!db) return;
    const names = db.blockNames();
    if (!names) return;
    const list: string[] = [];
    for(let i=0;i<names.size();i++) {
      const s = names.at(i);
      list.push(s);
    }
     
    blockList.value = list.filter((name) => !name.startsWith('*'));
    if (list.length > 0) selectedBlock.value = list[0];
  } finally {
    loading.value = false;
  }
}

function cancel() {
  emit('update:modelValue', false);
}

function confirm() {
  if (selectedBlock.value) {
    emit('confirm', selectedBlock.value);
    emit('update:modelValue', false);
  }
}

watch(() => props.modelValue, (v) => {
  if (v) loadBlockList();
});
</script>

<style scoped>
.insert-block-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.insert-block-dialog {
  background: #252538;
  border: 1px solid #4b5563;
  border-radius: 8px;
  width: 360px;
  max-width: 95vw;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}
.dialog-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid #4b5563;
}
.dialog-icon { color: #0078D7; flex-shrink: 0; }
.dialog-title { font-size: 15px; font-weight: 600; color: #E0E0E0; flex: 1; }
.dialog-close {
  background: none; border: none; color: #9ca3af; font-size: 22px;
  cursor: pointer; width: 28px; height: 28px; display: flex; align-items: center;
  justify-content: center; border-radius: 4px; line-height: 1;
}
.dialog-close:hover { background: #3a3a55; color: #E0E0E0; }
.dialog-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.block-row { display: flex; align-items: center; gap: 12px; }
.block-label { font-size: 13px; color: #c8ccd4; min-width: 70px; }
.block-select {
  flex: 1;
  padding: 8px 10px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #E0E0E0;
  font-size: 13px;
}
.block-empty, .block-loading { font-size: 12px; color: #6b7280; }
.dialog-footer {
  display: flex; justify-content: flex-end; gap: 10px;
  padding: 14px 18px; border-top: 1px solid #4b5563;
}
.btn-cancel {
  padding: 6px 18px; background: transparent; border: 1px solid #4b5563;
  border-radius: 4px; color: #c8ccd4; font-size: 13px; cursor: pointer;
}
.btn-cancel:hover { background: #3a3a55; }
.btn-confirm {
  padding: 6px 18px; background: #0078D7; border: none; border-radius: 4px;
  color: white; font-size: 13px; cursor: pointer;
}
.btn-confirm:hover:not(:disabled) { background: #005fa3; }
.btn-confirm:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
