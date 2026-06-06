<template>
  <div>
    <div class="property-item">
      <div class="property-label">多线对正</div>
      <div class="property-value">
        <select
          class="property-select"
          v-model="justificationVal"
          @change="saveJustification"
        >
          <option
            v-if="justificationVal === MULTI_VALUE_PLACEHOLDER"
            :value="MULTI_VALUE_PLACEHOLDER"
            disabled
          >
            {{ MULTI_VALUE_PLACEHOLDER }}
          </option>
          <option v-for="o in justificationOptions" :key="o.value" :value="String(o.value)">
            {{ o.label }}
          </option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">多线比例</div>
      <div class="property-value">
        <input
          v-if="mlineScaleStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="mlineScaleStr"
          @blur="saveMlineScale"
        />
        <input
          v-else
          type="number"
          v-model="mlineScaleStr"
          @blur="saveMlineScale"
          class="property-input"
          step="any"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, toRaw } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxCadMap, mxMLineShape, mxMLineJustification } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

interface RawModule {
  mxMLineJustification: {
    kTop: mxMLineJustification;
    kZero: mxMLineJustification;
    kBottom: mxMLineJustification;
  };
}

function getRawModule(): RawModule {
  return toRaw(Module.value) as unknown as RawModule;
}

function justificationNum(j: mxMLineJustification): number {
  return (j as { value: number }).value;
}

const justificationOptions = [
  { value: 0, label: '顶部' },
  { value: 1, label: '中部' },
  { value: 2, label: '底部' },
];

const justificationVal = ref<string>('1');
const mlineScaleStr = ref<string>('');

function fmt4(n: number): string {
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) < 1e-9) return (0).toFixed(4);
  return n.toFixed(4);
}

function getMixedJustification(shapes: mxMLineShape[]): number | string {
  let cur: number | undefined;
  for (const s of shapes) {
    try {
      const n = justificationNum(s.justification());
      if (cur !== undefined && cur !== n) return MULTI_VALUE_PLACEHOLDER;
      cur = n;
    } catch (e) {
      console.warn('[MLineItem] getMixedJustification error:', e);
    }
  }
  return cur === undefined ? 1 : cur;
}

function getMixedScale(shapes: mxMLineShape[]): number | string {
  let cur: number | undefined;
  for (const s of shapes) {
    try {
      const n = s.mlineScale();
      if (cur !== undefined && cur !== n) return MULTI_VALUE_PLACEHOLDER;
      cur = n;
    } catch (e) {
      console.warn('[MLineItem] getMixedScale error:', e);
    }
  }
  return cur === undefined ? '' : fmt4(cur);
}

function loadData() {
  const shapes = props.list as mxMLineShape[];
  if (!shapes.length) return;

  const j = getMixedJustification(shapes);
  justificationVal.value = j === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : String(j);

  const sc = getMixedScale(shapes);
  mlineScaleStr.value = sc === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : String(sc);
}

function pickJustification(n: number): mxMLineJustification {
  const J = getRawModule().mxMLineJustification;
  if (n === 0) return J.kTop;
  if (n === 2) return J.kBottom;
  return J.kZero;
}

async function saveJustification() {
  if (!Module.value) Module.value = await getCADModule();
  if (justificationVal.value === MULTI_VALUE_PLACEHOLDER) return;
  const n = Number(justificationVal.value);
  if (!Number.isFinite(n) || n < 0 || n > 2) {
    loadData();
    return;
  }
  const j = pickJustification(Math.round(n));
  const shapes = props.list as mxMLineShape[];
  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (const s of shapes) {
      const cloned = s.clone();
      if (!cloned) continue;
      const ml = cloned as mxMLineShape;
      try {
        ml.setJustification(j);
        props.cadMap.updateEntities(ml, s);
      } catch (e) {
        console.warn('[MLineItem] saveJustification error:', e);
      }
    }
    props.cadMap.endMacro();
  }
  justificationVal.value = String(Math.round(n));
}

async function saveMlineScale() {
  if (!Module.value) Module.value = await getCADModule();
  if (mlineScaleStr.value === MULTI_VALUE_PLACEHOLDER) return;
  const v = Number(mlineScaleStr.value);
  if (!Number.isFinite(v) || v <= 0) {
    loadData();
    return;
  }
  const rounded = Number(v.toFixed(4));
  const shapes = props.list as mxMLineShape[];
  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (const s of shapes) {
      const cloned = s.clone();
      if (!cloned) continue;
      const ml = cloned as mxMLineShape;
      try {
        ml.setMlineScale(rounded);
        props.cadMap.updateEntities(ml, s);
      } catch (e) {
        console.warn('[MLineItem] saveMlineScale error:', e);
      }
    }
    props.cadMap.endMacro();
  }
  mlineScaleStr.value = fmt4(rounded);
}

onMounted(async () => {
  if (!Module.value) Module.value = await getCADModule();
  loadData();
});

watch(
  () => props.list,
  () => {
    loadData();
  },
  { deep: true },
);
</script>

<style scoped>
/* 样式由 AttributeBox.vue 统一提供 */
</style>
