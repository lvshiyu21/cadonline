<template>
  <div>
    <div class="property-item">
      <div class="property-label">圆心X坐标</div>
      <div class="property-value">
        <input v-if="centerX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="centerX" @blur="saveCenterX" />
        <input v-else type="number" v-model="centerX" @blur="saveCenterX" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">圆心Y坐标</div>
      <div class="property-value">
        <input v-if="centerY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="centerY" @blur="saveCenterY" />
        <input v-else type="number" v-model="centerY" @blur="saveCenterY" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">半径</div>
      <div class="property-value">
        <input v-if="radius === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="radius" @blur="saveRadius" />
        <input v-else type="number" v-model="radius" @blur="saveRadius" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">直径</div>
      <div class="property-value">
        <input v-if="diameter === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="diameter" @blur="saveDiameter" />
        <input v-else type="number" v-model="diameter" @blur="saveDiameter" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">周长</div>
      <div class="property-value">
        <input v-if="perimeter === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="perimeter" disabled class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">面积</div>
      <div class="property-value">
        <input v-if="area === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="area" disabled class="property-input" step="any" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxCircleShape, mxCadMap } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

const centerX = ref<number | string>('');
const centerY = ref<number | string>('');
const radius = ref<number | string>('');
const diameter = ref<number | string>('');
const perimeter = ref<number | string>('');
const area = ref<number | string>('');

/**
 * 数字格式化（保留小数位）
 */
const fmt3 = (n: number) => (Math.abs(n) < 1e-9 ? '0' : n.toFixed(3));

function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  return fmt3(value);
}

/**
 * 获取圆心X
 */
function getCenterX(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const centerPoint = circle.centerpos;
    const x = centerPoint?.x ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (current_value !== x) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = x;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取圆心Y
 */
function getCenterY(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const centerPoint = circle.centerpos;
    const y = centerPoint?.y ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (current_value !== y) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = y;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取半径
 */
function getRadius(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const r = circle.radius;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - r) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = r;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取直径
 */
function getDiameter(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const d = circle.radius * 2;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - d) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = d;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取周长
 */
function getPerimeter(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const p = 2 * Math.PI * circle.radius;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - p) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = p;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取面积
 */
function getArea(circles: mxCircleShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let circle of circles) {
    const a = Math.PI * circle.radius * circle.radius;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - a) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = a;
    }
  }
  return numToFix(current_value);
}

/**
 * 更新计算属性
 */
function updateCalculatedValues(circles: mxCircleShape[]) {
  diameter.value = getDiameter(circles) ?? "";
  perimeter.value = getPerimeter(circles) ?? "";
  area.value = getArea(circles) ?? "";
}

/**
 * 保存圆心X
 */
async function saveCenterX() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const circles = props.list as mxCircleShape[];
  const rounded = Number(Number(centerX.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap && Module.value) {
    const M = Module.value;
    props.cadMap.beginMacro();
    for (let circle of circles) {
      const cloneData = circle.clone();
      if (!cloneData) continue;
      const circleShape = cloneData as mxCircleShape;
      // clone 可能与原实体共享 centerpos；直接改 x 会同时改掉 old_shape，导致 updateEntities 无效。用新 mxPoint 替换。
      circleShape.centerpos = new M.mxPoint(rounded, circle.centerpos.y);
      props.cadMap.updateEntities(circleShape, circle);
    }
    props.cadMap.endMacro();
  }
  centerX.value = fmt3(rounded);
  updateCalculatedValues(circles);
}

/**
 * 保存圆心Y
 */
async function saveCenterY() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const circles = props.list as mxCircleShape[];
  const rounded = Number(Number(centerY.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap && Module.value) {
    const M = Module.value;
    props.cadMap.beginMacro();
    for (let circle of circles) {
      const cloneData = circle.clone();
      if (!cloneData) continue;
      const circleShape = cloneData as mxCircleShape;
      circleShape.centerpos = new M.mxPoint(circle.centerpos.x, rounded);
      props.cadMap.updateEntities(circleShape, circle);
    }
    props.cadMap.endMacro();
  }
  centerY.value = fmt3(rounded);
  updateCalculatedValues(circles);
}

/**
 * 保存半径
 */
async function saveRadius() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const circles = props.list as mxCircleShape[];
  const rounded = Number(Number(radius.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let circle of circles) {
      const cloneData = circle.clone();
      if (!cloneData) continue;
      const circleShape = cloneData  as mxCircleShape;
      circleShape.radius = rounded;
      props.cadMap.updateEntities(circleShape, circle);
    }
    props.cadMap.endMacro();
  }
  radius.value = fmt3(rounded);
  updateCalculatedValues(circles);
}

/**
 * 保存直径
 * 直径 = 半径 * 2 => 半径 = 直径 / 2
 */
async function saveDiameter() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const circles = props.list as mxCircleShape[];

  // 从直径计算半径
  const newRadius = Number((Number(diameter.value) / 2).toFixed(3));
  if (isNaN(newRadius)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let circle of circles) {
      const cloneData = circle.clone();
      if (!cloneData) continue;
      const circleShape = cloneData as mxCircleShape;
      circleShape.radius = newRadius;
      props.cadMap.updateEntities(circleShape, circle);
    }
    props.cadMap.endMacro();
  }
  // 更新所有相关值
  radius.value = fmt3(newRadius);
  diameter.value = fmt3(newRadius * 2);
  perimeter.value = fmt3(2 * Math.PI * newRadius);
  area.value = fmt3(Math.PI * newRadius * newRadius);
}

/**
 * 初始化数据
 */
onMounted(async () => {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const circles = props.list as mxCircleShape[];
  if (circles.length > 0) {
    centerX.value = getCenterX(circles) ?? "";
    centerY.value = getCenterY(circles) ?? "";
    radius.value = getRadius(circles) ?? "";
    diameter.value = getDiameter(circles) ?? "";
    perimeter.value = getPerimeter(circles) ?? "";
    area.value = getArea(circles) ?? "";
  }
});

/**
 * 监听 list 变化
 */
watch(
  () => props.list,
  async () => {
    if (!Module.value) {
      Module.value = await getCADModule();
    }
    const circles = props.list as mxCircleShape[];
    if (circles.length > 0) {
      centerX.value = getCenterX(circles) ?? "";
      centerY.value = getCenterY(circles) ?? "";
      radius.value = getRadius(circles) ?? "";
      diameter.value = getDiameter(circles) ?? "";
      perimeter.value = getPerimeter(circles) ?? "";
      area.value = getArea(circles) ?? "";
    }
  },
  { deep: true }
);
</script>

<style scoped>
.property-item {
  display: flex;
  width: 100%;
  min-height: 42px;
  border: 1px solid #3e3e42;
  border-top: none;
  font-size: 13px;
}

.property-item:first-of-type {
  border-top: 1px solid #3e3e42;
}

.property-label {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100px;
  padding-left: 8px;
  min-height: 42px;
  border-right: 1px solid #3e3e42;
  color: #cccccc;
  flex-shrink: 0;
  user-select: none;
}

.property-value {
  flex: 1;
  min-height: 42px;
  display: flex;
  align-items: center;
  padding: 4px 8px;
}

.property-input {
  width: 100%;
  padding: 4px 8px;
  background: transparent;
  border: none;
  color: #cccccc;
  font-size: 13px;
  outline: none;
}

.property-input:focus {
  background: #2d2d30;
}

.property-input:disabled {
  color: #858585;
  cursor: not-allowed;
}
</style>
