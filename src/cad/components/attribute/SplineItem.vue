<template>
  <PolylineItem :list="list" :cad-map="cadMap" />
</template>

<script setup lang="ts">
import PolylineItem from './PolylineItem.vue';
import type { mxIShape, mxCadMap } from '@cad/lib/webcanvas';

defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();
</script>
