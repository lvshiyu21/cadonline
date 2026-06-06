<template>
  <div>
    <!-- 几何图形：位置和比例 -->
    <div class="property-item">
      <div class="property-label">位置 X 坐标</div>
      <div class="property-value">
        <input type="number" class="property-input" v-model="blockPosX" @blur="updateBlockPosition('x')" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">位置 Y 坐标</div>
      <div class="property-value">
        <input type="number" class="property-input" v-model="blockPosY" @blur="updateBlockPosition('y')" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">X 比例</div>
      <div class="property-value">
        <input type="number" step="any" class="property-input" v-model="blockScaleX" @blur="updateBlockScale('x')" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">Y 比例</div>
      <div class="property-value">
        <input type="number" step="any" class="property-input" v-model="blockScaleY" @blur="updateBlockScale('y')" />
      </div>
    </div>
    <!-- 其他：名称、旋转、注释性、块单位、单位因子 -->
    <div class="property-item">
      <div class="property-label">名称</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="blockName" disabled />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">旋转</div>
      <div class="property-value">
        <input class="property-input" type="number" step="any" v-model="blockRotation" @blur="updateBlockRotation" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">注释性</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="blockAnnotative" disabled />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">块单位</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="blockUnit" disabled />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">单位因子</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="blockUnitFactor" disabled />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRaw, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap, mxBlockReferenceShape } from '@cad/lib/webcanvas';
import type { CADModule } from '@cad/types/cad';
import type { CommitFlag } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
  module?: CADModule | null;
}>();

interface RawModule {
  CommitFlag: { Add: CommitFlag; Delete: CommitFlag; Update: CommitFlag; Nothing: CommitFlag };
}

function getRawModule(): RawModule {
  return toRaw(props.module) as unknown as RawModule;
}

const fmt3 = (v: number | string): string => {
  const n = Number(v);
  if (!isFinite(n)) return String(v);
  return Math.abs(n) < 1e-9 ? '0' : n.toFixed(3);
};

const blockPosX = ref('');
const blockPosY = ref('');
const blockScaleX = ref('');
const blockScaleY = ref('');
const blockName = ref('');
const blockRotation = ref('');
const blockAnnotative = ref('');
const blockUnit = ref('');
const blockUnitFactor = ref('');

type BlockRefExtra = mxBlockReferenceShape & {
  annotative?: boolean | number | string;
  blockunit?: string; unit?: string; units?: string;
  unitFactor?: number; unitscale?: number; unitfactor?: number;
};

function loadData() {
  const shapes = props.list as mxBlockReferenceShape[];
  if (!shapes || shapes.length === 0) return;

  const getMixed = <T>(picker: (s: mxBlockReferenceShape) => T | undefined | null): T | string => {
    let value: T | undefined;
    for (const s of shapes) {
      try {
        const v = picker(s);
        if (v === undefined || v === null) continue;
        if (value !== undefined && value !== v) return MULTI_VALUE_PLACEHOLDER;
        value = v;
      } catch (e) { console.warn('[BlockReferenceItem] getMixed error:', e); }
    }
    return value === undefined ? ('' as unknown as T) : value;
  };

  blockPosX.value = fmt3(getMixed<number>((s) => s.position?.x));
  blockPosY.value = fmt3(getMixed<number>((s) => s.position?.y));
  blockScaleX.value = fmt3(getMixed<number>((s) => s.scalefactors?.x));
  blockScaleY.value = fmt3(getMixed<number>((s) => s.scalefactors?.y));
  blockRotation.value = fmt3(getMixed<number>((s) => s.rotation));
  blockName.value = getMixed<string>((s) => s.blockname) as string;

  const annot = getMixed<boolean | number | string>((s) => (s as BlockRefExtra).annotative);
  if (annot === MULTI_VALUE_PLACEHOLDER) {
    blockAnnotative.value = MULTI_VALUE_PLACEHOLDER;
  } else {
    blockAnnotative.value = (annot === true || annot === 'true' || annot === 1) ? '是' : '否';
  }

  const unit = getMixed<string>((s) => (s as BlockRefExtra).blockunit || (s as BlockRefExtra).unit || (s as BlockRefExtra).units);
  blockUnit.value = unit === '' ? '毫米' : (unit as string);

  const unitFactor = getMixed<number>((s) => (s as BlockRefExtra).unitFactor || (s as BlockRefExtra).unitscale || (s as BlockRefExtra).unitfactor);
  blockUnitFactor.value = unitFactor === '' ? '1.000' : fmt3(unitFactor);
}

function updateBlockPosition(axis: 'x' | 'y') {
  if (!props.cadMap) return;
  const val = Number(axis === 'x' ? blockPosX.value : blockPosY.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const s of props.list as mxBlockReferenceShape[]) {
    try {
      const cloned = toRaw(s.clone()) as mxBlockReferenceShape | null;
      if (!cloned?.position) continue;
      if (axis === 'x') cloned.position.x = rounded; else cloned.position.y = rounded;
      props.cadMap.updateEntities(cloned, s);
      const db = s.database?.();
      if (db) db.commit(cloned, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[BlockReferenceItem] updateBlockPosition error:', e); }
  }
  props.cadMap.endMacro();
  if (axis === 'x') blockPosX.value = fmt3(rounded); else blockPosY.value = fmt3(rounded);
}

function updateBlockScale(axis: 'x' | 'y') {
  if (!props.cadMap) return;
  const val = Number(axis === 'x' ? blockScaleX.value : blockScaleY.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const s of props.list as mxBlockReferenceShape[]) {
    try {
      const cloned = toRaw(s.clone()) as mxBlockReferenceShape | null;
      if (!cloned?.scalefactors) continue;
      if (axis === 'x') cloned.scalefactors.x = rounded; else cloned.scalefactors.y = rounded;
      props.cadMap.updateEntities(cloned, s);
      const db = s.database?.();
      if (db) db.commit(cloned, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[BlockReferenceItem] updateBlockScale error:', e); }
  }
  props.cadMap.endMacro();
  if (axis === 'x') blockScaleX.value = fmt3(rounded); else blockScaleY.value = fmt3(rounded);
}

function updateBlockRotation() {
  if (!props.cadMap) return;
  const val = Number(blockRotation.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  for (const s of props.list as mxBlockReferenceShape[]) {
    try {
      s.rotation = rounded;
      const db = s.database?.();
      if (db) db.commit(s, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[BlockReferenceItem] updateBlockRotation error:', e); }
  }
  props.cadMap.regen();
  blockRotation.value = fmt3(rounded);
}

watch(() => props.list, loadData, { immediate: true });
</script>
