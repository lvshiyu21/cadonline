<template>
  <div>
    <div class="property-item">
      <div class="property-label">项目数</div>
      <div class="property-value">
        <input
          v-if="itemCountStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="itemCountStr"
          @blur="saveItemCount"
        />
        <input
          v-else
          type="number"
          v-model="itemCountStr"
          @blur="saveItemCount"
          class="property-input"
          step="1"
          min="0"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">项目间距</div>
      <div class="property-value">
        <input
          v-if="itemSpacingStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="itemSpacingStr"
          @blur="saveItemSpacing"
        />
        <input
          v-else
          type="number"
          v-model="itemSpacingStr"
          @blur="saveItemSpacing"
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">阵列方法</div>
      <div class="property-value">
        <input
          v-if="methodStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="methodStr"
          @blur="saveMethod"
        />
        <input
          v-else
          type="number"
          v-model="methodStr"
          @blur="saveMethod"
          class="property-input"
          step="1"
          title="路径阵列方法（整型，具体含义与后端一致；常见 0=定数等分、1=定距等分）"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">沿路径对齐</div>
      <div class="property-value">
        <input
          v-if="alignStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="alignStr"
          readonly
        />
        <select v-else class="property-select" v-model="alignStr" @change="saveAlign">
          <option value="1">是</option>
          <option value="0">否</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap, mxPathArrayBlock } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const itemCountStr = ref('');
const itemSpacingStr = ref('');
const methodStr = ref('');
const alignStr = ref('0');

function fmtInt(n: number): string {
  if (!Number.isFinite(n)) return '';
  return String(Math.max(0, Math.floor(n)));
}

function fmt4(n: number): string {
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) < 1e-9) return (0).toFixed(4);
  return n.toFixed(4);
}

function getMixedInt(getter: (s: mxPathArrayBlock) => number): number | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: number | undefined;
  for (const s of props.list as mxPathArrayBlock[]) {
    try {
      const v = getter(s);
      if (!Number.isFinite(v)) continue;
      const i = Math.floor(v);
      if (cur !== undefined && cur !== i) return MULTI_VALUE_PLACEHOLDER;
      cur = i;
    } catch (e) {
      console.warn('[PathArrayItem] getMixedInt error:', e);
    }
  }
  return cur;
}

function getMixedNum(getter: (s: mxPathArrayBlock) => number): number | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: number | undefined;
  for (const s of props.list as mxPathArrayBlock[]) {
    try {
      const v = getter(s);
      if (!Number.isFinite(v)) continue;
      if (cur !== undefined && Math.abs(cur - v) > 1e-6) return MULTI_VALUE_PLACEHOLDER;
      cur = v;
    } catch (e) {
      console.warn('[PathArrayItem] getMixedNum error:', e);
    }
  }
  return cur;
}

function getMixedBool(getter: (s: mxPathArrayBlock) => boolean): boolean | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: boolean | undefined;
  for (const s of props.list as mxPathArrayBlock[]) {
    try {
      const v = getter(s);
      if (cur !== undefined && cur !== v) return MULTI_VALUE_PLACEHOLDER;
      cur = v;
    } catch (e) {
      console.warn('[PathArrayItem] getMixedBool error:', e);
    }
  }
  return cur;
}

function loadData() {
  if (!props.list?.length) return;

  const ic = getMixedInt((s) => s.itemCount());
  itemCountStr.value = ic === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : ic === undefined ? '' : fmtInt(Math.max(0, ic));

  const sp = getMixedNum((s) => s.itemSpacing());
  itemSpacingStr.value = sp === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : sp === undefined ? '' : fmt4(sp);

  const m = getMixedInt((s) => s.method());
  methodStr.value = m === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : m === undefined ? '' : String(m);

  const al = getMixedBool((s) => s.alignItems());
  if (al === MULTI_VALUE_PLACEHOLDER) alignStr.value = MULTI_VALUE_PLACEHOLDER;
  else if (al === undefined) alignStr.value = '0';
  else alignStr.value = al ? '1' : '0';
}

async function saveItemCount() {
  if (itemCountStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Math.max(0, Math.floor(Number(itemCountStr.value)));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxPathArrayBlock[]) {
    const cloned = s.clone() as mxPathArrayBlock | null;
    if (!cloned) continue;
    try {
      cloned.setItemCount(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[PathArrayItem] saveItemCount error:', e);
    }
  }
  props.cadMap.endMacro();
  itemCountStr.value = fmtInt(v);
}

async function saveItemSpacing() {
  if (itemSpacingStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Number(Number(itemSpacingStr.value).toFixed(4));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxPathArrayBlock[]) {
    const cloned = s.clone() as mxPathArrayBlock | null;
    if (!cloned) continue;
    try {
      cloned.setItemSpacing(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[PathArrayItem] saveItemSpacing error:', e);
    }
  }
  props.cadMap.endMacro();
  itemSpacingStr.value = fmt4(v);
}

async function saveMethod() {
  if (methodStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Math.floor(Number(methodStr.value));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxPathArrayBlock[]) {
    const cloned = s.clone() as mxPathArrayBlock | null;
    if (!cloned) continue;
    try {
      cloned.setMethod(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[PathArrayItem] saveMethod error:', e);
    }
  }
  props.cadMap.endMacro();
  methodStr.value = String(v);
}

async function saveAlign() {
  if (alignStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = alignStr.value === '1';
  props.cadMap.beginMacro();
  for (const s of props.list as mxPathArrayBlock[]) {
    const cloned = s.clone() as mxPathArrayBlock | null;
    if (!cloned) continue;
    try {
      cloned.setAlignItems(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[PathArrayItem] saveAlign error:', e);
    }
  }
  props.cadMap.endMacro();
  alignStr.value = v ? '1' : '0';
}

watch(
  () => props.list,
  () => {
    loadData();
  },
  { immediate: true, deep: true },
);
</script>

<style scoped>
/* 样式由 AttributeBox.vue 统一提供 */
</style>
