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
        <input
          :type="diameter === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="diameter"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">起点X坐标</div>
      <div class="property-value">
        <input
          :type="startX === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="startX"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">起点Y坐标</div>
      <div class="property-value">
        <input
          :type="startY === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="startY"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">端点X坐标</div>
      <div class="property-value">
        <input
          :type="endX === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="endX"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">端点Y坐标</div>
      <div class="property-value">
        <input
          :type="endY === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="endY"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">起点角度</div>
      <div class="property-value">
        <input v-if="startAngle === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="startAngle" @blur="saveStartAngle" />
        <input v-else type="number" v-model="startAngle" @blur="saveStartAngle" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">端点角度</div>
      <div class="property-value">
        <input v-if="endAngle === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="endAngle" @blur="saveEndAngle" />
        <input v-else type="number" v-model="endAngle" @blur="saveEndAngle" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">总角度</div>
      <div class="property-value">
        <input
          :type="angleLength === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="angleLength"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">弧长</div>
      <div class="property-value">
        <input
          :type="arcLength === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="arcLength"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">面积</div>
      <div class="property-value">
        <input
          :type="area === MULTI_VALUE_PLACEHOLDER ? 'text' : 'number'"
          v-model="area"
          disabled
          class="property-input"
          step="any"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxArcShape, mxCadMap } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

// 可编辑属性
const centerX = ref<number | string>('');
const centerY = ref<number | string>('');
const radius = ref<number | string>('');
const startAngle = ref<number | string>('');
const endAngle = ref<number | string>('');

// 只读属性
const diameter = ref<number | string>('');
const startX = ref<number | string>('');
const startY = ref<number | string>('');
const endX = ref<number | string>('');
const endY = ref<number | string>('');
const angleLength = ref<number | string>('');
const arcLength = ref<number | string>('');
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
function getCenterX(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const centerPoint = arc.centerpos;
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
function getCenterY(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const centerPoint = arc.centerpos;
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
function getRadius(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const r = arc.radius;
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
function getDiameter(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const d = arc.radius * 2;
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
 * 获取起点角度
 */
function getStartAngle(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const ang = arc.startangle;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - ang) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = ang;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取端点角度
 */
function getEndAngle(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const ang = arc.endangle;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - ang) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = ang;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取总角度
 */
function getAngleLength(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const ang = arc.getAngleLength();
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - ang) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = ang;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取弧长
 */
function getArcLength(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    // 弧长 = 半径 * 弧度
    const angleLength = arc.getAngleLength();
    const r = arc.radius;
    const len = r * (angleLength * Math.PI / 180);
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - len) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = len;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取面积
 */
function getArea(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    // 扇形面积 = (圆心角角度 / 360) * π * r²
    const angleLength = arc.getAngleLength();
    const r = arc.radius;
    const a = (angleLength / 360) * Math.PI * r * r;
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
 * 获取起点X坐标
 */
function getStartX(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const point = arc.getPointAtAngle(arc.startangle);
    const x = point?.x ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - x) > 0.000001) {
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
 * 获取起点Y坐标
 */
function getStartY(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const point = arc.getPointAtAngle(arc.startangle);
    const y = point?.y ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - y) > 0.000001) {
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
 * 获取端点X坐标
 */
function getEndX(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const point = arc.getPointAtAngle(arc.endangle);
    const x = point?.x ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - x) > 0.000001) {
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
 * 获取端点Y坐标
 */
function getEndY(arcs: mxArcShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let arc of arcs) {
    const point = arc.getPointAtAngle(arc.endangle);
    const y = point?.y ?? 0;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - y) > 0.000001) {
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
 * 更新计算属性
 */
function updateCalculatedValues(arcs: mxArcShape[]) {
  diameter.value = getDiameter(arcs) ?? "";
  angleLength.value = getAngleLength(arcs) ?? "";
  arcLength.value = getArcLength(arcs) ?? "";
  area.value = getArea(arcs) ?? "";
  startX.value = getStartX(arcs) ?? "";
  startY.value = getStartY(arcs) ?? "";
  endX.value = getEndX(arcs) ?? "";
  endY.value = getEndY(arcs) ?? "";
}

/**
 * 保存圆心X
 */
async function saveCenterX() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  const rounded = Number(Number(centerX.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap && Module.value) {
    const M = Module.value;
    props.cadMap.beginMacro();
    for (let arc of arcs) {
      const cloneData = arc.clone();
      if (!cloneData) continue;
      const arcShape = cloneData as mxArcShape;
      arcShape.centerpos = new M.mxPoint(rounded, arc.centerpos.y);
      props.cadMap.updateEntities(arcShape, arc);
    }
    props.cadMap.endMacro();
  }
  centerX.value = fmt3(rounded);
  updateCalculatedValues(arcs);
}

/**
 * 保存圆心Y
 */
async function saveCenterY() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  const rounded = Number(Number(centerY.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap && Module.value) {
    const M = Module.value;
    props.cadMap.beginMacro();
    for (let arc of arcs) {
      const cloneData = arc.clone();
      if (!cloneData) continue;
      const arcShape = cloneData as mxArcShape;
      arcShape.centerpos = new M.mxPoint(arc.centerpos.x, rounded);
      props.cadMap.updateEntities(arcShape, arc);
    }
    props.cadMap.endMacro();
  }
  centerY.value = fmt3(rounded);
  updateCalculatedValues(arcs);
}

/**
 * 保存半径
 */
async function saveRadius() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  const rounded = Number(Number(radius.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let arc of arcs) {
      const cloneData = arc.clone();
      if (!cloneData) continue;
      const arcShape = cloneData as mxArcShape;
      arcShape.radius = rounded;
      props.cadMap.updateEntities(arcShape, arc);
    }
    props.cadMap.endMacro();
  }
  // 更新相关属性
  radius.value = fmt3(rounded);
  diameter.value = fmt3(rounded * 2);
  arcLength.value = getArcLength(arcs) ?? "";
  area.value = getArea(arcs) ?? "";
}

/**
 * 保存起点角度
 */
async function saveStartAngle() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  const rounded = Number(Number(startAngle.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let arc of arcs) {
      const cloneData = arc.clone();
      if (!cloneData) continue;
      const arcShape = cloneData as mxArcShape;
      arcShape.startangle = rounded;
      props.cadMap.updateEntities(arcShape, arc);
    }
    props.cadMap.endMacro();
  }
  startAngle.value = fmt3(rounded);
  updateCalculatedValues(arcs);
}

/**
 * 保存端点角度
 */
async function saveEndAngle() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  const rounded = Number(Number(endAngle.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let arc of arcs) {
      const cloneData = arc.clone();
      if (!cloneData) continue;
      const arcShape = cloneData as mxArcShape;
      arcShape.endangle = rounded;
      props.cadMap.updateEntities(arcShape, arc);
    }
    props.cadMap.endMacro();
  }
  endAngle.value = fmt3(rounded);
  updateCalculatedValues(arcs);
}

/**
 * 初始化数据
 */
onMounted(async () => {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const arcs = props.list as mxArcShape[];
  if (arcs.length > 0) {
    centerX.value = getCenterX(arcs) ?? "";
    centerY.value = getCenterY(arcs) ?? "";
    radius.value = getRadius(arcs) ?? "";
    diameter.value = getDiameter(arcs) ?? "";
    startAngle.value = getStartAngle(arcs) ?? "";
    endAngle.value = getEndAngle(arcs) ?? "";
    angleLength.value = getAngleLength(arcs) ?? "";
    arcLength.value = getArcLength(arcs) ?? "";
    area.value = getArea(arcs) ?? "";
    startX.value = getStartX(arcs) ?? "";
    startY.value = getStartY(arcs) ?? "";
    endX.value = getEndX(arcs) ?? "";
    endY.value = getEndY(arcs) ?? "";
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
    const arcs = props.list as mxArcShape[];
    if (arcs.length > 0) {
      centerX.value = getCenterX(arcs) ?? "";
      centerY.value = getCenterY(arcs) ?? "";
      radius.value = getRadius(arcs) ?? "";
      diameter.value = getDiameter(arcs) ?? "";
      startAngle.value = getStartAngle(arcs) ?? "";
      endAngle.value = getEndAngle(arcs) ?? "";
      angleLength.value = getAngleLength(arcs) ?? "";
      arcLength.value = getArcLength(arcs) ?? "";
      area.value = getArea(arcs) ?? "";
      startX.value = getStartX(arcs) ?? "";
      startY.value = getStartY(arcs) ?? "";
      endX.value = getEndX(arcs) ?? "";
      endY.value = getEndY(arcs) ?? "";
    }
  },
  { deep: true }
);
</script>

<style scoped>
/* 样式已移至 AttributeBox.vue 全局统一定义 */
</style>
