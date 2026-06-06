<script setup lang="ts">
withDefaults(defineProps<{
  on?: boolean
  size?: number
}>(), {
  on: true,
  size: 14,
})
</script>

<template>
  <!-- 亮灯泡 -->
  <svg v-if="on" class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <path d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.3.3.2.5.5.5.9V11h3.4v-.8c0-.4.2-.7.5-.9C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z" fill="var(--icon-open)" stroke="var(--icon-open-deep)" stroke-width="0.6"/>
    <line x1="6.2" y1="12.5" x2="9.8" y2="12.5" stroke="var(--icon-open-deep)" stroke-width="1" stroke-linecap="round"/>
    <line x1="6.8" y1="14" x2="9.2" y2="14" stroke="var(--icon-open-deep)" stroke-width="1" stroke-linecap="round"/>
    <g stroke="var(--icon-open)" stroke-width="0.8" stroke-linecap="round" opacity="0.7">
      <line x1="8" y1="0" x2="8" y2="1"/>
      <line x1="13.5" y1="6" x2="14.5" y2="6"/>
      <line x1="1.5" y1="6" x2="2.5" y2="6"/>
      <line x1="12" y1="2" x2="12.7" y2="1.3"/>
      <line x1="4" y1="2" x2="3.3" y2="1.3"/>
    </g>
  </svg>
  <!-- 暗灯泡 -->
  <svg v-else class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <path d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.3.3.2.5.5.5.9V11h3.4v-.8c0-.4.2-.7.5-.9C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z" fill="none" stroke="var(--icon-active)" stroke-width="1"/>
    <line x1="6.2" y1="12.5" x2="9.8" y2="12.5" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
    <line x1="6.8" y1="14" x2="9.2" y2="14" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
  </svg>
</template>
