<template>
  <svg class="arrow-preview" viewBox="0 0 40 16" xmlns="http://www.w3.org/2000/svg">
    <line x1="0" y1="8" x2="28" y2="8" stroke="#ccc" stroke-width="1"/>
    <polygon v-if="t === '' || t === '_CLOSED'" points="30,8 22,4 22,12" fill="#ccc"/>
    <polygon v-if="t === '_CLOSEDBLANK'" points="30,8 22,4 22,12" fill="none" stroke="#ccc" stroke-width="1"/>
    <circle v-if="t === '_DOT'" cx="30" cy="8" r="3" fill="#ccc"/>
    <circle v-if="t === '_DOTSMALL'" cx="30" cy="8" r="2" fill="#ccc"/>
    <circle v-if="t === '_DOTBLANK'" cx="30" cy="8" r="3" fill="none" stroke="#ccc" stroke-width="1"/>
    <polyline v-if="t === '_OPEN'" points="22,4 30,8 22,12" fill="none" stroke="#ccc" stroke-width="1.2"/>
    <polyline v-if="t === '_OPEN90'" points="26,4 30,8 26,12" fill="none" stroke="#ccc" stroke-width="1.2"/>
    <polyline v-if="t === '_OPEN30'" points="20,6 30,8 20,10" fill="none" stroke="#ccc" stroke-width="1.2"/>
    <circle v-if="t === '_ORIGIN'" cx="28" cy="8" r="3" fill="#ccc"/>
    <circle v-if="t === '_ORIGIN'" cx="28" cy="8" r="1.5" fill="#1e1e1e"/>
    <circle v-if="t === '_ORIGIN2'" cx="28" cy="8" r="4" fill="none" stroke="#ccc" stroke-width="1"/>
    <circle v-if="t === '_ORIGIN2'" cx="28" cy="8" r="2" fill="#ccc"/>
    <polygon v-if="t === '_SMALL'" points="30,8 27,6 27,10" fill="#ccc"/>
    <line v-if="t === '_OBLIQUE' || t === '_ARCHTICK'" x1="27" y1="4" x2="33" y2="12" stroke="#ccc" stroke-width="1.5"/>
    <rect v-if="t === '_BOXFILLED'" x="26" y="5" width="6" height="6" fill="#ccc"/>
    <rect v-if="t === '_BOXBLANK'" x="26" y="5" width="6" height="6" fill="none" stroke="#ccc" stroke-width="1"/>
    <polygon v-if="t === '_DATUMFILLED'" points="30,4 34,8 30,12 26,8" fill="#ccc"/>
    <polygon v-if="t === '_DATUMBLANK'" points="30,4 34,8 30,12 26,8" fill="none" stroke="#ccc" stroke-width="1"/>
    <path v-if="t === '_INTEGRAL'" d="M28,4 Q32,8 28,12" fill="none" stroke="#ccc" stroke-width="1.2"/>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ type: string }>();

const t = computed(() => {
  const name = props.type;
  if (!name) return '';
  const upper = name.toUpperCase();
  return upper.startsWith('_') ? upper : '_' + upper;
});
</script>
