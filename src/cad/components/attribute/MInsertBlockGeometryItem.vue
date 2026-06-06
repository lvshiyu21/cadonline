<template>
  <div>
    <!-- 矩形阵列仅展示阵列参数，不包含块引用插入点/比例/名称等 -->
    <MInsertArrayItem :list="list" :cad-map="cadMap" />
  </div>
</template>

<script setup lang="ts">
import MInsertArrayItem from './MInsertArrayItem.vue';
import type { mxIShape, mxCadMap } from '@cad/lib/webcanvas';

defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();
</script>

<style scoped>
/* 子项使用全局 property-item 样式 */
</style>
