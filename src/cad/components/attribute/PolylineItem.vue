<template>
  <div>
    <!-- 顶点遍历 -->
    <template v-if="vertexCount > 0">
      <div class="property-item">
        <div class="property-label">当前顶点</div>
        <div class="property-value vertex-spin-row">
          <input
            type="number"
            class="property-input vertex-spin"
            :min="1"
            :max="vertexCount"
            step="1"
            v-model.number="currentVertex1Based"
            title="顶点序号（1 起计），可用上下箭头切换"
            @change="syncVertexFromSpin"
            @blur="syncVertexFromSpin"
          />
          <span class="vertex-total">/ {{ vertexCount }}</span>
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">顶点 X 坐标</div>
        <div class="property-value">
          <input
            v-if="vertexX === MULTI_VALUE_PLACEHOLDER"
            type="text"
            class="property-input"
            v-model="vertexX"
            @blur="saveVertexX"
          />
          <input
            v-else
            type="number"
            v-model="vertexX"
            @blur="saveVertexX"
            class="property-input"
            step="any"
          />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">顶点 Y 坐标</div>
        <div class="property-value">
          <input
            v-if="vertexY === MULTI_VALUE_PLACEHOLDER"
            type="text"
            class="property-input"
            v-model="vertexY"
            @blur="saveVertexY"
          />
          <input
            v-else
            type="number"
            v-model="vertexY"
            @blur="saveVertexY"
            class="property-input"
            step="any"
          />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">起始线段宽度</div>
        <div class="property-value">
          <input
            v-if="startWidth === MULTI_VALUE_PLACEHOLDER"
            type="text"
            class="property-input"
            v-model="startWidth"
            @blur="saveStartWidth"
          />
          <input
            v-else
            type="number"
            v-model="startWidth"
            @blur="saveStartWidth"
            class="property-input"
            step="any"
          />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">终止线段宽度</div>
        <div class="property-value">
          <input
            v-if="endWidth === MULTI_VALUE_PLACEHOLDER"
            type="text"
            class="property-input"
            v-model="endWidth"
            @blur="saveEndWidth"
          />
          <input
            v-else
            type="number"
            v-model="endWidth"
            @blur="saveEndWidth"
            class="property-input"
            step="any"
          />
        </div>
      </div>
    </template>

    <!-- 全局宽度 -->
    <div class="property-item">
      <div class="property-label">全局宽度</div>
      <div class="property-value">
        <input
          type="number"
          v-model="constantWidth"
          @blur="saveConstantWidth"
          placeholder="全局宽度"
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <!-- 标高 -->
    <div class="property-item">
      <div class="property-label">标高</div>
      <div class="property-value">
        <input
          type="number"
          v-model="elevation"
          disabled
          placeholder="标高"
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <!-- 面积 -->
    <div class="property-item">
      <div class="property-label">面积</div>
      <div class="property-value">
        <input
          type="number"
          v-model="area"
          disabled
          placeholder="面积"
          class="property-input"
          step="any"
        />
      </div>
    </div>
    <!-- 长度 -->
    <div class="property-item">
      <div class="property-label">长度</div>
      <div class="property-value">
        <input
          type="number"
          v-model="totalLength"
          disabled
          placeholder="长度"
          class="property-input"
          step="any"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxPolylineShape, mxCadMap, DoubleList } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

const constantWidth = ref<number | string>('');
const elevation = ref<number | string>('');
const area = ref<number | string>('');
const totalLength = ref<number | string>('');

/** 当前顶点索引（0-based） */
const vertexIndex = ref(0);
/** 与 spinbox 同步：1-based 顶点序号 */
const currentVertex1Based = ref(1);

const vertexX = ref<number | string>('');
const vertexY = ref<number | string>('');
const startWidth = ref<number | string>('');
const endWidth = ref<number | string>('');

const vertexCount = computed(() => {
  const polylines = props.list as mxPolylineShape[];
  if (!polylines.length) return 0;
  let m = polylines[0].countVertices();
  for (let i = 1; i < polylines.length; i++) {
    m = Math.min(m, polylines[i].countVertices());
  }
  return m;
});

function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (Math.abs(value) < 1e-9) return '0';
  return value.toFixed(4);
}

function getMultiNum(
  polylines: mxPolylineShape[],
  getter: (p: mxPolylineShape) => number
): number | string {
  let current: number | undefined = undefined;
  for (const p of polylines) {
    const val = getter(p);
    if (current === undefined) {
      current = val;
    } else if (Math.abs(current - val) > 0.000001) {
      return MULTI_VALUE_PLACEHOLDER;
    }
  }
  return numToFix(current);
}

/** 多选时：各多段线在同一顶点索引处的数值是否一致（缺失宽度等按 0 处理，避免单选误显「多种」） */
function getMultiVertexScalar(
  polylines: mxPolylineShape[],
  vi: number,
  read: (p: mxPolylineShape) => number | undefined
): number | string {
  let current: number | undefined = undefined;
  for (const p of polylines) {
    if (p.countVertices() <= vi) return MULTI_VALUE_PLACEHOLDER;
    const val = read(p) ?? 0;
    if (current === undefined) {
      current = val;
    } else if (Math.abs(current - val) > 0.000001) {
      return MULTI_VALUE_PLACEHOLDER;
    }
  }
  return numToFix(current);
}

function cloneDoubleList(M: CADModule, src: DoubleList): DoubleList {
  const dst = new M.DoubleList();
  const n = src.size();
  for (let i = 0; i < n; i++) {
    dst.push_back(src.get(i) ?? 0);
  }
  return dst;
}

function loadVertexFields() {
  const polylines = props.list as mxPolylineShape[];
  const vc = vertexCount.value;
  const vi = vertexIndex.value;
  if (!polylines.length || vc <= 0 || vi < 0 || vi >= vc) {
    vertexX.value = '';
    vertexY.value = '';
    startWidth.value = '';
    endWidth.value = '';
    currentVertex1Based.value = 1;
    return;
  }

  vertexX.value = getMultiVertexScalar(polylines, vi, (p) => p.getVertexAt(vi).x);
  vertexY.value = getMultiVertexScalar(polylines, vi, (p) => p.getVertexAt(vi).y);

  startWidth.value = getMultiVertexScalar(polylines, vi, (p) => {
    const w = p.getStartWidths();
    if (vi >= w.size()) return 0;
    return w.get(vi) ?? 0;
  });
  endWidth.value = getMultiVertexScalar(polylines, vi, (p) => {
    const w = p.getEndWidths();
    if (vi >= w.size()) return 0;
    return w.get(vi) ?? 0;
  });

  currentVertex1Based.value = vi + 1;
}

function loadData() {
  const polylines = props.list as mxPolylineShape[];
  if (!polylines.length) return;

  const vc = vertexCount.value;
  if (vertexIndex.value >= vc) {
    vertexIndex.value = Math.max(0, vc - 1);
  }

  constantWidth.value = getMultiNum(polylines, (p) => p.getConstantWidth());
  totalLength.value = getMultiNum(polylines, (p) => p.getLength());
  area.value = getMultiNum(polylines, (p) => p.getArea());
  elevation.value = getMultiNum(polylines, () => 0.0);

  loadVertexFields();
}

function syncVertexFromSpin() {
  const vc = vertexCount.value;
  if (vc <= 0) return;
  let j = Math.round(Number(currentVertex1Based.value));
  if (!isFinite(j)) {
    currentVertex1Based.value = vertexIndex.value + 1;
    return;
  }
  j = Math.min(Math.max(1, j), vc);
  vertexIndex.value = j - 1;
  currentVertex1Based.value = j;
  loadVertexFields();
}

async function saveVertexX() {
  if (!Module.value) Module.value = await getCADModule();
  if (!props.cadMap || !Module.value || vertexX.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(vertexX.value).toFixed(4));
  if (!isFinite(val)) return;
  const M = Module.value;
  const vi = vertexIndex.value;
  const polylines = props.list as mxPolylineShape[];

  props.cadMap.beginMacro();
  for (const p of polylines) {
    if (p.countVertices() <= vi) continue;
    const pt = p.getVertexAt(vi);
    const bulge = p.getBulges().get(vi) ?? 0;
    const clone = p.clone() as mxPolylineShape | null;
    if (!clone) continue;
    clone.setVertexAt(vi, new M.mxPoint(val, pt.y), bulge);
    props.cadMap.updateEntities(clone, p);
  }
  props.cadMap.endMacro();
  loadData();
}

async function saveVertexY() {
  if (!Module.value) Module.value = await getCADModule();
  if (!props.cadMap || !Module.value || vertexY.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(vertexY.value).toFixed(4));
  if (!isFinite(val)) return;
  const M = Module.value;
  const vi = vertexIndex.value;
  const polylines = props.list as mxPolylineShape[];

  props.cadMap.beginMacro();
  for (const p of polylines) {
    if (p.countVertices() <= vi) continue;
    const pt = p.getVertexAt(vi);
    const bulge = p.getBulges().get(vi) ?? 0;
    const clone = p.clone() as mxPolylineShape | null;
    if (!clone) continue;
    clone.setVertexAt(vi, new M.mxPoint(pt.x, val), bulge);
    props.cadMap.updateEntities(clone, p);
  }
  props.cadMap.endMacro();
  loadData();
}

async function saveStartWidth() {
  if (!Module.value) Module.value = await getCADModule();
  if (!props.cadMap || !Module.value || startWidth.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(startWidth.value).toFixed(4));
  if (!isFinite(val)) return;
  const M = Module.value;
  const vi = vertexIndex.value;
  const polylines = props.list as mxPolylineShape[];

  props.cadMap.beginMacro();
  for (const p of polylines) {
    if (p.countVertices() <= vi) continue;
    const clone = p.clone() as mxPolylineShape | null;
    if (!clone) continue;
    const newList = cloneDoubleList(M, p.getStartWidths());
    if (vi < newList.size()) {
      newList.set(vi, val);
    } else {
      while (newList.size() < p.countVertices()) {
        newList.push_back(0);
      }
      newList.set(vi, val);
    }
    clone.setStartWidths(newList);
    props.cadMap.updateEntities(clone, p);
  }
  props.cadMap.endMacro();
  loadData();
}

async function saveEndWidth() {
  if (!Module.value) Module.value = await getCADModule();
  if (!props.cadMap || !Module.value || endWidth.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(Number(endWidth.value).toFixed(4));
  if (!isFinite(val)) return;
  const M = Module.value;
  const vi = vertexIndex.value;
  const polylines = props.list as mxPolylineShape[];

  props.cadMap.beginMacro();
  for (const p of polylines) {
    if (p.countVertices() <= vi) continue;
    const clone = p.clone() as mxPolylineShape | null;
    if (!clone) continue;
    const newList = cloneDoubleList(M, p.getEndWidths());
    if (vi < newList.size()) {
      newList.set(vi, val);
    } else {
      while (newList.size() < p.countVertices()) {
        newList.push_back(0);
      }
      newList.set(vi, val);
    }
    clone.setEndWidths(newList);
    props.cadMap.updateEntities(clone, p);
  }
  props.cadMap.endMacro();
  loadData();
}

async function saveConstantWidth() {
  if (!Module.value) Module.value = await getCADModule();
  const polylines = props.list as mxPolylineShape[];
  if (!props.cadMap) return;
  const val = Number(constantWidth.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const p of polylines) {
    const clone = p.clone();
    if (!clone) continue;
    const pl = clone as mxPolylineShape;
    pl.setConstantWidth(rounded);
    props.cadMap.updateEntities(pl, p);
  }
  props.cadMap.endMacro();
  constantWidth.value = Math.abs(rounded) < 1e-9 ? '0' : rounded.toFixed(3);
  loadData();
}

onMounted(async () => {
  if (!Module.value) Module.value = await getCADModule();
  vertexIndex.value = 0;
  loadData();
});

watch(
  () => props.list,
  async () => {
    if (!Module.value) Module.value = await getCADModule();
    vertexIndex.value = 0;
    loadData();
  },
  { deep: true }
);

watch(vertexCount, () => {
  if (vertexIndex.value >= vertexCount.value) {
    vertexIndex.value = Math.max(0, vertexCount.value - 1);
  }
  loadVertexFields();
});
</script>

<style scoped>
.vertex-spin-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.vertex-spin {
  width: 72px;
  min-width: 72px;
  text-align: center;
}

.vertex-total {
  font-size: 13px;
  color: #858585;
  user-select: none;
  white-space: nowrap;
}
</style>
