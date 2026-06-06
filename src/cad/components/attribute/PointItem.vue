<template>
  <div>
    <div class="property-item">
      <div class="property-label">位置 X</div>
      <div class="property-value">
        <input
          v-if="posX === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="posX"
          @blur="savePosX"
        />
        <input v-else type="number" step="any" class="property-input" v-model="posX" @blur="savePosX" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">位置 Y</div>
      <div class="property-value">
        <input
          v-if="posY === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="posY"
          @blur="savePosY"
        />
        <input v-else type="number" step="any" class="property-input" v-model="posY" @blur="savePosY" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">旋转角度</div>
      <div class="property-value">
        <input
          v-if="rotationDeg === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="rotationDeg"
          @blur="saveRotation"
        />
        <input v-else type="number" step="any" class="property-input" v-model="rotationDeg" @blur="saveRotation" title="度（ECS 旋转）" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">厚度</div>
      <div class="property-value">
        <input
          v-if="thicknessStr === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="thicknessStr"
          @blur="saveThickness"
        />
        <input v-else type="number" step="any" class="property-input" v-model="thicknessStr" @blur="saveThickness" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxCadMap, mxPointShape } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);
const posX = ref<number | string>('');
const posY = ref<number | string>('');
const rotationDeg = ref<number | string>('');
const thicknessStr = ref<number | string>('');

const fmt3 = (n: number): string => (Math.abs(n) < 1e-9 ? '0' : n.toFixed(3));

function getMixedNum(getter: (s: mxPointShape) => number): number | typeof MULTI_VALUE_PLACEHOLDER | undefined {
  let cur: number | undefined;
  for (const s of props.list as mxPointShape[]) {
    try {
      const v = getter(s);
      if (!Number.isFinite(v)) continue;
      if (cur !== undefined && Math.abs(cur - v) > 1e-6) return MULTI_VALUE_PLACEHOLDER;
      cur = v;
    } catch (e) {
      console.warn('[PointItem] getMixedNum error:', e);
    }
  }
  return cur;
}

function loadData() {
  const shapes = props.list as mxPointShape[];
  if (!shapes.length) return;

  const mx = getMixedNum((s) => s.position().x);
  posX.value = mx === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : mx === undefined ? '' : fmt3(mx);

  const my = getMixedNum((s) => s.position().y);
  posY.value = my === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : my === undefined ? '' : fmt3(my);

  const rad = getMixedNum((s) => s.ecsRotation());
  rotationDeg.value =
    rad === MULTI_VALUE_PLACEHOLDER
      ? MULTI_VALUE_PLACEHOLDER
      : rad === undefined
        ? ''
        : fmt3((rad * 180) / Math.PI);

  const t = getMixedNum((s) => s.thickness());
  thicknessStr.value = t === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : t === undefined ? '' : fmt3(t);
}

async function savePosX() {
  if (!props.cadMap || posX.value === MULTI_VALUE_PLACEHOLDER) return;
  if (!Module.value) Module.value = await getCADModule();
  const M = Module.value;
  if (!M) return;
  const val = Number(Number(posX.value).toFixed(3));
  if (!Number.isFinite(val)) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxPointShape[]) {
    const c = s.clone() as mxPointShape | null;
    if (!c) continue;
    try {
      const pt = s.position();
      c.setPosition(new M.mxPoint(val, pt.y));
      props.cadMap.updateEntities(c, s);
    } catch (e) {
      console.warn('[PointItem] savePosX error:', e);
    }
  }
  props.cadMap.endMacro();
  posX.value = fmt3(val);
  loadData();
}

async function savePosY() {
  if (!props.cadMap || posY.value === MULTI_VALUE_PLACEHOLDER) return;
  if (!Module.value) Module.value = await getCADModule();
  const M = Module.value;
  if (!M) return;
  const val = Number(Number(posY.value).toFixed(3));
  if (!Number.isFinite(val)) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxPointShape[]) {
    const c = s.clone() as mxPointShape | null;
    if (!c) continue;
    try {
      const pt = s.position();
      c.setPosition(new M.mxPoint(pt.x, val));
      props.cadMap.updateEntities(c, s);
    } catch (e) {
      console.warn('[PointItem] savePosY error:', e);
    }
  }
  props.cadMap.endMacro();
  posY.value = fmt3(val);
  loadData();
}

async function saveRotation() {
  if (!props.cadMap || rotationDeg.value === MULTI_VALUE_PLACEHOLDER) return;
  const deg = Number(Number(rotationDeg.value).toFixed(3));
  if (!Number.isFinite(deg)) return;
  const rad = (deg * Math.PI) / 180;
  props.cadMap.beginMacro();
  for (const s of props.list as mxPointShape[]) {
    const c = s.clone() as mxPointShape | null;
    if (!c) continue;
    try {
      c.setEcsRotation(rad);
      props.cadMap.updateEntities(c, s);
    } catch (e) {
      console.warn('[PointItem] saveRotation error:', e);
    }
  }
  props.cadMap.endMacro();
  rotationDeg.value = fmt3(deg);
  loadData();
}

async function saveThickness() {
  if (!props.cadMap || thicknessStr.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(thicknessStr.value).toFixed(3));
  if (!Number.isFinite(val)) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxPointShape[]) {
    const c = s.clone() as mxPointShape | null;
    if (!c) continue;
    try {
      c.setThickness(val);
      props.cadMap.updateEntities(c, s);
    } catch (e) {
      console.warn('[PointItem] saveThickness error:', e);
    }
  }
  props.cadMap.endMacro();
  thicknessStr.value = fmt3(val);
  loadData();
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
