<template>
  <div>
    <div class="property-item">
      <div class="property-label">位置 X 坐标</div>
      <div class="property-value">
        <input v-if="posX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="posX" @blur="savePosX" />
        <input v-else type="number" v-model="posX" @blur="savePosX" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">位置 Y 坐标</div>
      <div class="property-value">
        <input v-if="posY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="posY" @blur="savePosY" />
        <input v-else type="number" v-model="posY" @blur="savePosY" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">位置 Z 坐标</div>
      <div class="property-value">
        <input
          v-if="posZ === MULTI_VALUE_PLACEHOLDER"
          type="text"
          class="property-input"
          v-model="posZ"
          @blur="savePosZ"
        />
        <input
          v-else
          type="number"
          v-model="posZ"
          @blur="savePosZ"
          class="property-input"
          step="any"
          :disabled="!zEditable"
          :title="zEditable ? '' : '当前实体未暴露 Z 坐标写入接口，仅显示'"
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
import type { mxIShape, mxCadMap, mxPoint } from '@cad/lib/webcanvas';

type PointWithZ = mxPoint & { z?: number };

type ShapeWithPosition = mxIShape & { position?: PointWithZ };

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);
const posX = ref<number | string>('');
const posY = ref<number | string>('');
const posZ = ref<number | string>('');
/** 若运行时 position / 起点无 z 字段，则 Z 只读展示 */
const zEditable = ref(true);

function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) < 1e-9) return (0).toFixed(4);
  return n.toFixed(4);
}

function readPoint(shape: mxIShape): PointWithZ {
  const s = shape as ShapeWithPosition;
  if (s.position) return s.position as PointWithZ;
  return shape.getStartPoint() as PointWithZ;
}

function getPosX(shapes: mxIShape[]): number | string {
  let current: number | undefined = undefined;
  for (const shape of shapes) {
    try {
      const p = readPoint(shape);
      const x = p.x;
      if (current !== undefined) {
        if (current !== x) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current = x;
      }
    } catch (e) {
      console.warn('[TableGeometryItem] getPosX error:', e);
    }
  }
  return numToFix(current);
}

function getPosY(shapes: mxIShape[]): number | string {
  let current: number | undefined = undefined;
  for (const shape of shapes) {
    try {
      const p = readPoint(shape);
      const y = p.y;
      if (current !== undefined) {
        if (current !== y) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current = y;
      }
    } catch (e) {
      console.warn('[TableGeometryItem] getPosY error:', e);
    }
  }
  return numToFix(current);
}

function getPosZ(shapes: mxIShape[]): { value: number | string; editable: boolean } {
  let current: number | undefined = undefined;
  let editable = true;
  for (const shape of shapes) {
    try {
      const p = readPoint(shape);
      const z = typeof p.z === 'number' && Number.isFinite(p.z) ? p.z : 0;
      if (typeof p.z !== 'number' || !Number.isFinite(p.z)) {
        editable = false;
      }
      if (current !== undefined) {
        if (current !== z) return { value: MULTI_VALUE_PLACEHOLDER, editable };
      } else {
        current = z;
      }
    } catch (e) {
      console.warn('[TableGeometryItem] getPosZ error:', e);
    }
  }
  return { value: numToFix(current ?? 0), editable };
}

async function savePosX() {
  if (!Module.value) Module.value = await getCADModule();
  const newX = Number(posX.value);
  if (isNaN(newX)) return;
  const rounded = Number(newX.toFixed(4));

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (const shape of props.list) {
      const cloned = shape.clone();
      if (!cloned) continue;
      try {
        const c = cloned as ShapeWithPosition;
        if (c.position) {
          c.position.x = rounded;
        } else {
          const origPt = cloned.getStartPoint();
          const dx = rounded - origPt.x;
          const delta = new Module.value!.mxPoint(dx, 0);
          cloned.move(delta);
        }
        props.cadMap.updateEntities(cloned, shape);
      } catch (e) {
        console.warn('[TableGeometryItem] 更新位置 X 失败:', e);
      }
    }
    props.cadMap.endMacro();
  }
  posX.value = Math.abs(rounded) < 1e-9 ? (0).toFixed(4) : rounded.toFixed(4);
}

async function savePosY() {
  if (!Module.value) Module.value = await getCADModule();
  const newY = Number(posY.value);
  if (isNaN(newY)) return;
  const rounded = Number(newY.toFixed(4));

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (const shape of props.list) {
      const cloned = shape.clone();
      if (!cloned) continue;
      try {
        const c = cloned as ShapeWithPosition;
        if (c.position) {
          c.position.y = rounded;
        } else {
          const origPt = cloned.getStartPoint();
          const dy = rounded - origPt.y;
          const delta = new Module.value!.mxPoint(0, dy);
          cloned.move(delta);
        }
        props.cadMap.updateEntities(cloned, shape);
      } catch (e) {
        console.warn('[TableGeometryItem] 更新位置 Y 失败:', e);
      }
    }
    props.cadMap.endMacro();
  }
  posY.value = Math.abs(rounded) < 1e-9 ? (0).toFixed(4) : rounded.toFixed(4);
}

async function savePosZ() {
  if (!zEditable.value) return;
  if (!Module.value) Module.value = await getCADModule();
  const newZ = Number(posZ.value);
  if (isNaN(newZ)) return;
  const rounded = Number(newZ.toFixed(4));

  if (props.cadMap) {
    props.cadMap.beginMacro();
    for (const shape of props.list) {
      const cloned = shape.clone();
      if (!cloned) continue;
      try {
        const c = cloned as ShapeWithPosition;
        if (c.position && typeof (c.position as PointWithZ).z === 'number') {
          (c.position as PointWithZ).z = rounded;
          props.cadMap.updateEntities(cloned, shape);
        }
      } catch (e) {
        console.warn('[TableGeometryItem] 更新位置 Z 失败:', e);
      }
    }
    props.cadMap.endMacro();
  }
  posZ.value = Math.abs(rounded) < 1e-9 ? (0).toFixed(4) : rounded.toFixed(4);
}

function loadData() {
  posX.value = getPosX(props.list);
  posY.value = getPosY(props.list);
  const z = getPosZ(props.list);
  posZ.value = z.value;
  zEditable.value = z.editable;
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
