<template>
  <div>
    <div class="property-item">
      <div class="property-label">圆心X坐标</div>
      <div class="property-value">
        <input v-if="centerX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="centerX" @blur="saveCenterX" />
        <input v-else type="number" step="any" class="property-input" v-model="centerX" @blur="saveCenterX" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">圆心Y坐标</div>
      <div class="property-value">
        <input v-if="centerY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="centerY" @blur="saveCenterY" />
        <input v-else type="number" step="any" class="property-input" v-model="centerY" @blur="saveCenterY" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">长轴半径</div>
      <div class="property-value">
        <input v-if="majorRadius === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="majorRadius" @blur="saveMajorRadius" />
        <input v-else type="number" step="any" class="property-input" v-model="majorRadius" @blur="saveMajorRadius" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">短轴半径</div>
      <div class="property-value">
        <input v-if="minorRadius === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="minorRadius" @blur="saveMinorRadius" />
        <input v-else type="number" step="any" class="property-input" v-model="minorRadius" @blur="saveMinorRadius" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">长短轴比</div>
      <div class="property-value">
        <input :type="ratio === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'" class="property-input" v-model="ratio" disabled step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">旋转角度</div>
      <div class="property-value">
        <input :type="rotation === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'" class="property-input" v-model="rotation" disabled step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">起始角度</div>
      <div class="property-value">
        <input v-if="startAngle === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="startAngle" @blur="saveStartAngle" />
        <input v-else type="number" step="any" class="property-input" v-model="startAngle" @blur="saveStartAngle" :disabled="isFullEllipse" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">终止角度</div>
      <div class="property-value">
        <input v-if="endAngle === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="endAngle" @blur="saveEndAngle" />
        <input v-else type="number" step="any" class="property-input" v-model="endAngle" @blur="saveEndAngle" :disabled="isFullEllipse" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">弧长</div>
      <div class="property-value">
        <input :type="arcLength === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'" class="property-input" v-model="arcLength" disabled step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">面积</div>
      <div class="property-value">
        <input :type="area === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'" class="property-input" v-model="area" disabled step="any" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxCadMap, mxEllipseShape } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

/** 与圆/弧一致：clone 可能与原实体共享 center 点，禁止只改 .x/.y，须 new mxPoint 整体赋值 */
const Module = ref<CADModule | null>(null);

const centerX = ref<number | string>('');
const centerY = ref<number | string>('');
const majorRadius = ref<number | string>('');
const minorRadius = ref<number | string>('');
const ratio = ref<number | string>('');
const rotation = ref<number | string>('');
const startAngle = ref<number | string>('');
const endAngle = ref<number | string>('');
const arcLength = ref<number | string>('');
const area = ref<number | string>('');

const isFullEllipse = computed(() => {
  if (props.list.length !== 1) return false;
  try { return (props.list[0] as mxEllipseShape).isFullEllipse(); } catch { return false; }
});

const fmt3 = (n: number): string => (Math.abs(n) < 1e-9 ? '0' : n.toFixed(3));

function getMixed<T>(picker: (s: mxEllipseShape) => T | undefined | null): T | string {
  let value: T | undefined;
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const v = picker(s);
      if (v === undefined || v === null) continue;
      if (value !== undefined && value !== v) return MULTI_VALUE_PLACEHOLDER;
      value = v;
    } catch (e) { console.warn('[EllipseItem] getMixed error:', e); }
  }
  return value === undefined ? ('' as unknown as T) : value;
}

function calcArcLength(s: mxEllipseShape): number {
  // 使用 Simpson 积分近似弧长
  const sa = s.startAngle();
  const ea = s.endAngle();
  return s.getSimpsonLength(sa, ea);
}

function calcArea(s: mxEllipseShape): number {
  if (s.isFullEllipse()) {
    return Math.PI * s.getMajorRadius() * s.getMinorRadius();
  }
  // 椭圆扇形面积近似：(sweep/2π) * π * a * b
  const sa = s.startAngle();
  const ea = s.endAngle();
  let sweep = ea - sa;
  if (sweep < 0) sweep += 2 * Math.PI;
  return 0.5 * sweep * s.getMajorRadius() * s.getMinorRadius();
}

function loadData() {
  const shapes = props.list as mxEllipseShape[];
  if (!shapes.length) return;

  centerX.value = fmt3(getMixed<number>((s) => s.getCenterPoint().x) as number);
  centerY.value = fmt3(getMixed<number>((s) => s.getCenterPoint().y) as number);

  const maj = getMixed<number>((s) => s.getMajorRadius());
  majorRadius.value = maj === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(maj as number);

  const min = getMixed<number>((s) => s.getMinorRadius());
  minorRadius.value = min === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(min as number);

  const r = getMixed<number>((s) => s.getRatio());
  ratio.value = r === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(r as number);

  const rot = getMixed<number>((s) => s.getAngle());
  rotation.value = rot === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3((rot as number) * 180 / Math.PI);

  const sa = getMixed<number>((s) => s.startAngle() * 180 / Math.PI);
  startAngle.value = sa === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(sa as number);

  const ea = getMixed<number>((s) => s.endAngle() * 180 / Math.PI);
  endAngle.value = ea === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(ea as number);

  const al = getMixed<number>((s) => calcArcLength(s));
  arcLength.value = al === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(al as number);

  const av = getMixed<number>((s) => calcArea(s));
  area.value = av === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : fmt3(av as number);
}

function updateDerived() {
  loadData();
}

async function saveCenterX() {
  if (!props.cadMap || centerX.value === MULTI_VALUE_PLACEHOLDER) return;
  if (!Module.value) Module.value = await getCADModule();
  const M = Module.value;
  if (!M) return;
  const val = Number(Number(centerX.value).toFixed(3));
  if (!isFinite(val)) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      const pt = s.getCenterPoint();
      c.center = new M.mxPoint(val, pt.y);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  centerX.value = fmt3(val);
  updateDerived();
}

async function saveCenterY() {
  if (!props.cadMap || centerY.value === MULTI_VALUE_PLACEHOLDER) return;
  if (!Module.value) Module.value = await getCADModule();
  const M = Module.value;
  if (!M) return;
  const val = Number(Number(centerY.value).toFixed(3));
  if (!isFinite(val)) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      const pt = s.getCenterPoint();
      c.center = new M.mxPoint(pt.x, val);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  centerY.value = fmt3(val);
  updateDerived();
}

function saveMajorRadius() {
  if (!props.cadMap || majorRadius.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(majorRadius.value).toFixed(3));
  if (!isFinite(val) || val <= 0) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      c.setMajorRadius(val);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  majorRadius.value = fmt3(val);
  updateDerived();
}

function saveMinorRadius() {
  if (!props.cadMap || minorRadius.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(minorRadius.value).toFixed(3));
  if (!isFinite(val) || val <= 0) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      c.setMinorRadius(val);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  minorRadius.value = fmt3(val);
  updateDerived();
}

function saveStartAngle() {
  if (!props.cadMap || startAngle.value === MULTI_VALUE_PLACEHOLDER) return;
  const deg = Number(Number(startAngle.value).toFixed(3));
  if (!isFinite(deg)) return;
  const rad = deg * Math.PI / 180;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      c.setStartAngle(rad);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  startAngle.value = fmt3(deg);
  updateDerived();
}

function saveEndAngle() {
  if (!props.cadMap || endAngle.value === MULTI_VALUE_PLACEHOLDER) return;
  const deg = Number(Number(endAngle.value).toFixed(3));
  if (!isFinite(deg)) return;
  const rad = deg * Math.PI / 180;
  props.cadMap.beginMacro();
  for (const s of props.list as mxEllipseShape[]) {
    try {
      const c = s.clone() as mxEllipseShape | null;
      if (!c) continue;
      c.setEndAngle(rad);
      props.cadMap.updateEntities(c, s);
    } catch (e) { console.warn('[EllipseItem] update error:', e); }
  }
  props.cadMap.endMacro();
  endAngle.value = fmt3(deg);
  updateDerived();
}

watch(() => props.list, loadData, { immediate: true });
</script>
