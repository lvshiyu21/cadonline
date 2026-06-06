<template>
  <div>
    <div class="property-item">
      <div class="property-label">起点X坐标</div>
      <div class="property-value">
        <input v-if="startX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="startX" @blur="saveStartX" />
        <input v-else type="number" v-model="startX" @blur="saveStartX" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">起点Y坐标</div>
      <div class="property-value">
        <input v-if="startY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="startY" @blur="saveStartY" />
        <input v-else type="number" v-model="startY" @blur="saveStartY" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">终点X坐标</div>
      <div class="property-value">
        <input v-if="endX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="endX" @blur="saveEndX" />
        <input v-else type="number" v-model="endX" @blur="saveEndX" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">终点Y坐标</div>
      <div class="property-value">
        <input v-if="endY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="endY" @blur="saveEndY" />
        <input v-else type="number" v-model="endY" @blur="saveEndY" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">增量X</div>
      <div class="property-value">
        <input v-if="deltaX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="deltaX" disabled class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">增量Y</div>
      <div class="property-value">
        <input v-if="deltaY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="deltaY" disabled class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">长度</div>
      <div class="property-value">
        <input v-if="length === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="length" disabled class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">角度</div>
      <div class="property-value">
        <input v-if="angle === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" :value="MULTI_VALUE_PLACEHOLDER" disabled />
        <input v-else type="number" v-model="angle" disabled class="property-input" step="any" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxLineShape, mxCadMap } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

const startX = ref<number | string>('');
const startY = ref<number | string>('');
const endX = ref<number | string>('');
const endY = ref<number | string>('');
const deltaX = ref<number | string>('');
const deltaY = ref<number | string>('');
const length = ref<number | string>('');
const angle = ref<number | string>('');

/**
 * 数字格式化（保留小数位）
 */
function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (Math.abs(value) < 1e-9) return '0';
  return value.toFixed(3);
}

/**
 * 获取起点X
 */
function getStartX(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const startPoint = line.getStartPoint();
    const x = startPoint.x;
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
 * 获取起点Y
 */
function getStartY(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const startPoint = line.getStartPoint();
    const y = startPoint.y;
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
 * 获取终点X
 */
function getEndX(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const endPoint = line.getEndPoint();
    const x = endPoint.x;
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
 * 获取终点Y
 */
function getEndY(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const endPoint = line.getEndPoint();
    const y = endPoint.y;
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
 * 获取长度
 */
function getLength(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const len = line.getLength();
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
 * 获取增量X（终点X - 起点X）
 */
function getDeltaX(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const startPoint = line.getStartPoint();
    const endPoint = line.getEndPoint();
    const dx = endPoint.x - startPoint.x;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - dx) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = dx;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取增量Y（终点Y - 起点Y）
 */
function getDeltaY(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const startPoint = line.getStartPoint();
    const endPoint = line.getEndPoint();
    const dy = endPoint.y - startPoint.y;
    if (current_value !== undefined) {
      if (typeof current_value === 'number') {
        if (Math.abs(current_value - dy) > 0.000001) {
          current_value = MULTI_VALUE_PLACEHOLDER;
          break;
        }
      }
    } else {
      current_value = dy;
    }
  }
  return numToFix(current_value);
}

/**
 * 获取角度（弧度转换为角度）
 */
function getAngle(lines: mxLineShape[]): number | string | undefined {
  let current_value: number | string | undefined = undefined;
  for (let line of lines) {
    const startPoint = line.getStartPoint();
    const endPoint = line.getEndPoint();
    const dx = endPoint.x - startPoint.x;
    const dy = endPoint.y - startPoint.y;
    // 计算角度（以度为单位，X轴正方向为0度）
    let ang = Math.atan2(dy, dx) * (180 / Math.PI);
    // 保持角度在 0-360 度范围内
    if (ang < 0) {
      ang += 360;
    }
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
 * 保存起点X
 */
async function saveStartX() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const lines = props.list as mxLineShape[];
  const rounded = Number(Number(startX.value).toFixed(3));
  if (isNaN(rounded)) return;
  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let line of lines) {
      const cloneData = line.clone();
      if (!cloneData) continue;
      const lineShape = cloneData as mxLineShape;
      const startPoint = lineShape.getStartPoint();
      startPoint.x = rounded;
      lineShape.setStartPoint(startPoint);
      props.cadMap.updateEntities(lineShape, line);
    }
    props.cadMap.endMacro();
  }
  // 更新计算属性
  deltaX.value = getDeltaX(lines) ?? "";
  deltaY.value = getDeltaY(lines) ?? "";
  length.value = getLength(lines) ?? "";
  angle.value = getAngle(lines) ?? "";
  startX.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

/**
 * 保存起点Y
 */
async function saveStartY() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const lines = props.list as mxLineShape[];
  const rounded = Number(Number(startY.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let line of lines) {
      const cloneData = line.clone();
      if (!cloneData) continue;
      const lineShape = cloneData as mxLineShape;
      const startPoint = lineShape.getStartPoint();
      startPoint.y = rounded;
      lineShape.setStartPoint(startPoint);
      props.cadMap.updateEntities(lineShape, line);
    }
    props.cadMap.endMacro();
  }
  // 更新计算属性
  deltaX.value = getDeltaX(lines) ?? "";
  deltaY.value = getDeltaY(lines) ?? "";
  length.value = getLength(lines) ?? "";
  angle.value = getAngle(lines) ?? "";
  startY.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

/**
 * 保存终点X
 */
async function saveEndX() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const lines = props.list as mxLineShape[];
  const rounded = Number(Number(endX.value).toFixed(3));
  if (isNaN(rounded)) return;

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let line of lines) {
      const cloneData = line.clone();
      if (!cloneData) continue;
      const lineShape = cloneData as mxLineShape;
      const endPoint = lineShape.getEndPoint();
      endPoint.x = rounded;
      lineShape.setEndPoint(endPoint);
      props.cadMap.updateEntities(lineShape, line);
    }
    props.cadMap.endMacro();
  }
  // 更新计算属性
  deltaX.value = getDeltaX(lines) ?? "";
  deltaY.value = getDeltaY(lines) ?? "";
  length.value = getLength(lines) ?? "";
  angle.value = getAngle(lines) ?? "";
  endX.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

/**
 * 保存终点Y
 */
async function saveEndY() {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const lines = props.list as mxLineShape[];
  const rounded = Number(Number(endY.value).toFixed(3));
  if (isNaN(rounded)) return;
  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (let line of lines) {
      const cloneData = line.clone();
      if (!cloneData) continue;
      const lineShape = cloneData as mxLineShape;
      const endPoint = lineShape.getEndPoint();
      endPoint.y = rounded;
      lineShape.setEndPoint(endPoint);
      props.cadMap.updateEntities(lineShape, line);
    }
    props.cadMap.endMacro();
    // 更新计算属性
    deltaX.value = getDeltaX(lines) ?? "";
    deltaY.value = getDeltaY(lines) ?? "";
    length.value = getLength(lines) ?? "";
    angle.value = getAngle(lines) ?? "";
    endY.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
    return;
  }
  // fallback (no cadMap)
  const CommitFlag = Module.value.CommitFlag;

  for (let line of lines) {
    const database = line.database();
    if (!database) continue;

    const cloneData = line.clone();
    if (!cloneData) continue;

    const lineShape = cloneData as mxLineShape;
    const endPoint = lineShape.getEndPoint();
    endPoint.y = rounded;
    lineShape.setEndPoint(endPoint);

    database.commit(lineShape, CommitFlag.Update);
  }
  // 更新计算属性
  deltaX.value = getDeltaX(lines) ?? "";
  deltaY.value = getDeltaY(lines) ?? "";
  length.value = getLength(lines) ?? "";
  angle.value = getAngle(lines) ?? "";
  endY.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

/**
 * 初始化数据
 */
onMounted(async () => {
  if (!Module.value) {
    Module.value = await getCADModule();
  }
  const lines = props.list as mxLineShape[];
  if (lines.length > 0) {
    startX.value = getStartX(lines) ?? "";
    startY.value = getStartY(lines) ?? "";
    endX.value = getEndX(lines) ?? "";
    endY.value = getEndY(lines) ?? "";
    deltaX.value = getDeltaX(lines) ?? "";
    deltaY.value = getDeltaY(lines) ?? "";
    length.value = getLength(lines) ?? "";
    angle.value = getAngle(lines) ?? "";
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
    const lines = props.list as mxLineShape[];
    if (lines.length > 0) {
      startX.value = getStartX(lines) ?? "";
      startY.value = getStartY(lines) ?? "";
      endX.value = getEndX(lines) ?? "";
      endY.value = getEndY(lines) ?? "";
      deltaX.value = getDeltaX(lines) ?? "";
      deltaY.value = getDeltaY(lines) ?? "";
      length.value = getLength(lines) ?? "";
      angle.value = getAngle(lines) ?? "";
    }
  },
  { deep: true }
);
</script>

<style scoped>
/* 样式已移至 AttributeBox.vue 全局统一定义 */
</style>

