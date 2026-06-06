<template>
  <div>
    <div class="property-item">
      <div class="property-label">位置X</div>
      <div class="property-value">
        <input v-if="posX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="posX" @blur="savePosX" />
        <input v-else type="number" v-model="posX" @blur="savePosX" class="property-input" step="any" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">位置Y</div>
      <div class="property-value">
        <input v-if="posY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="posY" @blur="savePosY" />
        <input v-else type="number" v-model="posY" @blur="savePosY" class="property-input" step="any" />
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

// 部分实体（文字、块引用）有 position 属性，mxIShape 基类未声明
type ShapeWithPosition = mxIShape & { position?: mxPoint };

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);
const posX = ref<number | string>('');
const posY = ref<number | string>('');

function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (Math.abs(value) < 1e-9) return '0';
  return value.toFixed(3);
}

function getPosX(shapes: mxIShape[]): number | string {
  let current: number | undefined = undefined;
  for (const shape of shapes) {
    try {
      const s = shape as ShapeWithPosition;
      const x = s.position ? s.position.x : shape.getStartPoint().x;
      if (current !== undefined) {
        if (current !== x) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current = x;
      }
    } catch (e) { console.warn('[PositionItem] getPosX error:', e); }
  }
  return numToFix(current);
}

function getPosY(shapes: mxIShape[]): number | string {
  let current: number | undefined = undefined;
  for (const shape of shapes) {
    try {
      const s = shape as ShapeWithPosition;
      const y = s.position ? s.position.y : shape.getStartPoint().y;
      if (current !== undefined) {
        if (current !== y) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current = y;
      }
    } catch (e) { console.warn('[PositionItem] getPosY error:', e); }
  }
  return numToFix(current);
}

async function savePosX() {
  if (!Module.value) Module.value = await getCADModule();
  const newX = Number(posX.value);
  if (isNaN(newX)) return;
  const rounded = Number(newX.toFixed(3));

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
        console.warn('更新位置X失败:', e);
      }
    }
    props.cadMap.endMacro();
  }
  posX.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

async function savePosY() {
  if (!Module.value) Module.value = await getCADModule();
  const newY = Number(posY.value);
  if (isNaN(newY)) return;
  const rounded = Number(newY.toFixed(3));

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
        console.warn('更新位置Y失败:', e);
      }
    }
    props.cadMap.endMacro();
  }
  posY.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
}

function loadData() {
  posX.value = getPosX(props.list);
  posY.value = getPosY(props.list);
}

onMounted(async () => {
  if (!Module.value) Module.value = await getCADModule();
  loadData();
});

watch(() => props.list, () => { loadData(); }, { deep: true });
</script>

<style scoped>
/* 样式已移至 AttributeBox.vue 全局统一定义 */
</style>
