<template>
  <div>
    <div class="property-item">
      <div class="property-label">列</div>
      <div class="property-value">
        <input
          v-if="columnsStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="columnsStr"
          @blur="saveColumns"
        />
        <input v-else type="number" v-model="columnsStr" @blur="saveColumns" class="property-input" step="1" min="1" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">列间距</div>
      <div class="property-value">
        <input
          v-if="colSpacingStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="colSpacingStr"
          @blur="saveColSpacing"
        />
        <input v-else type="number" v-model="colSpacingStr" @blur="saveColSpacing" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">行</div>
      <div class="property-value">
        <input
          v-if="rowsStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="rowsStr"
          @blur="saveRows"
        />
        <input v-else type="number" v-model="rowsStr" @blur="saveRows" class="property-input" step="1" min="1" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">行间距</div>
      <div class="property-value">
        <input
          v-if="rowSpacingStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="rowSpacingStr"
          @blur="saveRowSpacing"
        />
        <input v-else type="number" v-model="rowSpacingStr" @blur="saveRowSpacing" class="property-input" step="any" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap, mxMInsertBlock } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const columnsStr = ref('');
const colSpacingStr = ref('');
const rowsStr = ref('');
const rowSpacingStr = ref('');

function fmtInt(n: number): string {
  if (!Number.isFinite(n)) return '';
  return String(Math.max(0, Math.floor(n)));
}

function fmt4(n: number): string {
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) < 1e-9) return (0).toFixed(4);
  return n.toFixed(4);
}

function getMixedInt(getter: (s: mxMInsertBlock) => number): number | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: number | undefined;
  for (const s of props.list as mxMInsertBlock[]) {
    try {
      const v = getter(s);
      if (!Number.isFinite(v)) continue;
      const i = Math.floor(v);
      if (cur !== undefined && cur !== i) return MULTI_VALUE_PLACEHOLDER;
      cur = i;
    } catch (e) {
      console.warn('[MInsertArrayItem] getMixedInt error:', e);
    }
  }
  return cur;
}

function getMixedNum(getter: (s: mxMInsertBlock) => number): number | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: number | undefined;
  for (const s of props.list as mxMInsertBlock[]) {
    try {
      const v = getter(s);
      if (!Number.isFinite(v)) continue;
      if (cur !== undefined && Math.abs(cur - v) > 1e-6) return MULTI_VALUE_PLACEHOLDER;
      cur = v;
    } catch (e) {
      console.warn('[MInsertArrayItem] getMixedNum error:', e);
    }
  }
  return cur;
}

function loadData() {
  if (!props.list?.length) return;

  const c = getMixedInt((s) => s.columnCount());
  columnsStr.value = c === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : c === undefined ? '' : fmtInt(c);

  const cs = getMixedNum((s) => s.columnSpacing());
  colSpacingStr.value = cs === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : cs === undefined ? '' : fmt4(cs);

  const r = getMixedInt((s) => s.rowCount());
  rowsStr.value = r === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : r === undefined ? '' : fmtInt(r);

  const rs = getMixedNum((s) => s.rowSpacing());
  rowSpacingStr.value = rs === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : rs === undefined ? '' : fmt4(rs);
}

async function saveColumns() {
  if (columnsStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Math.max(1, Math.floor(Number(columnsStr.value)));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxMInsertBlock[]) {
    const cloned = s.clone() as mxMInsertBlock | null;
    if (!cloned) continue;
    try {
      cloned.setColumnCount(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[MInsertArrayItem] saveColumns error:', e);
    }
  }
  props.cadMap.endMacro();
  columnsStr.value = fmtInt(v);
}

async function saveColSpacing() {
  if (colSpacingStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Number(Number(colSpacingStr.value).toFixed(4));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxMInsertBlock[]) {
    const cloned = s.clone() as mxMInsertBlock | null;
    if (!cloned) continue;
    try {
      cloned.setColumnSpacing(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[MInsertArrayItem] saveColSpacing error:', e);
    }
  }
  props.cadMap.endMacro();
  colSpacingStr.value = fmt4(v);
}

async function saveRows() {
  if (rowsStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Math.max(1, Math.floor(Number(rowsStr.value)));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxMInsertBlock[]) {
    const cloned = s.clone() as mxMInsertBlock | null;
    if (!cloned) continue;
    try {
      cloned.setRowCount(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[MInsertArrayItem] saveRows error:', e);
    }
  }
  props.cadMap.endMacro();
  rowsStr.value = fmtInt(v);
}

async function saveRowSpacing() {
  if (rowSpacingStr.value === MULTI_VALUE_PLACEHOLDER || !props.cadMap) return;
  const v = Number(Number(rowSpacingStr.value).toFixed(4));
  if (!Number.isFinite(v)) {
    loadData();
    return;
  }
  props.cadMap.beginMacro();
  for (const s of props.list as mxMInsertBlock[]) {
    const cloned = s.clone() as mxMInsertBlock | null;
    if (!cloned) continue;
    try {
      cloned.setRowSpacing(v);
      props.cadMap.updateEntities(cloned, s);
    } catch (e) {
      console.warn('[MInsertArrayItem] saveRowSpacing error:', e);
    }
  }
  props.cadMap.endMacro();
  rowSpacingStr.value = fmt4(v);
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
