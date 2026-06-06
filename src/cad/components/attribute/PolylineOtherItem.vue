<template>
  <div>
    <div class="property-item">
      <div class="property-label">闭合</div>
      <div class="property-value">
        <select class="property-select" v-model="polylineClosed" @change="updatePolylineClosed">
          <option :value="MULTI_VALUE_PLACEHOLDER" disabled v-if="polylineClosed === MULTI_VALUE_PLACEHOLDER">{{ MULTI_VALUE_PLACEHOLDER }}</option>
          <option value="是">是</option>
          <option value="否">否</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">线型生成</div>
      <div class="property-value">
        <select class="property-select" v-model="polylineLinegen" @change="updatePolylineLinegen">
          <option :value="MULTI_VALUE_PLACEHOLDER" disabled v-if="polylineLinegen === MULTI_VALUE_PLACEHOLDER">{{ MULTI_VALUE_PLACEHOLDER }}</option>
          <option value="启用">启用</option>
          <option value="禁用">禁用</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap } from '@cad/lib/webcanvas';
import type { mxPolylineShape } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const polylineClosed = ref('否');
const polylineLinegen = ref('禁用');

function loadData() {
  const shapes = props.list as mxPolylineShape[];
  if (!shapes || shapes.length === 0) return;

  let closedVal: string | undefined;
  for (const p of shapes) {
    const v = p.isClosed() ? '是' : '否';
    if (closedVal === undefined) {
      closedVal = v;
    } else if (closedVal !== v) {
      closedVal = MULTI_VALUE_PLACEHOLDER;
      break;
    }
  }
  polylineClosed.value = closedVal ?? '否';
  polylineLinegen.value = '禁用';
}

function updatePolylineClosed() {
  if (!props.cadMap || polylineClosed.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = polylineClosed.value === '是';
  const polylines = props.list as mxPolylineShape[];
  try {
    props.cadMap.beginMacro();
    for (const p of polylines) {
      const clone = p.clone() as mxPolylineShape | null;
      if (!clone) continue;
      clone.setClosed(val);
      // 取消闭合时，若首尾顶点相同（几何闭合），移除末尾重复顶点
      if (!val && clone.isGeometricallyClosed()) {
        clone.removeLastVertex();
      }
      props.cadMap.updateEntities(clone, p);
    }
    props.cadMap.endMacro();
    props.cadMap.regen();
  } catch (e) {
    console.error('updatePolylineClosed error', e);
  }
}

function updatePolylineLinegen() {
  // 线型生成为显示控制属性，后端暂无对应接口
  console.log('线型生成:', polylineLinegen.value);
}

watch(() => props.list, loadData, { immediate: true });
</script>
