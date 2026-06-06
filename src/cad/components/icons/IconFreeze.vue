<script setup lang="ts">
withDefaults(defineProps<{
  frozen?: boolean
  size?: number
}>(), {
  frozen: false,
  size: 14,
})
</script>

<template>
  <!-- 冻结：雪花 -->
  <svg v-if="frozen" class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <line x1="8" y1="1.5" x2="8" y2="14.5" stroke="var(--icon-active)" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="2.3" y1="4.7" x2="13.7" y2="11.3" stroke="var(--icon-active)" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="2.3" y1="11.3" x2="13.7" y2="4.7" stroke="var(--icon-active)" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="8" y1="1.5" x2="6.5" y2="3" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
    <line x1="8" y1="1.5" x2="9.5" y2="3" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
    <line x1="8" y1="14.5" x2="6.5" y2="13" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
    <line x1="8" y1="14.5" x2="9.5" y2="13" stroke="var(--icon-active)" stroke-width="1" stroke-linecap="round"/>
  </svg>
  <!-- 解冻：太阳 -->
  <svg v-else class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <circle cx="8" cy="8" r="3.2" fill="var(--icon-open)" stroke="var(--icon-open-deep)" stroke-width="0.8"/>
    <g stroke="var(--icon-open)" stroke-width="1.3" stroke-linecap="round">
      <line x1="8" y1="1.5" x2="8" y2="3.5"/>
      <line x1="8" y1="12.5" x2="8" y2="14.5"/>
      <line x1="1.5" y1="8" x2="3.5" y2="8"/>
      <line x1="12.5" y1="8" x2="14.5" y2="8"/>
      <line x1="3.4" y1="3.4" x2="4.8" y2="4.8"/>
      <line x1="11.2" y1="11.2" x2="12.6" y2="12.6"/>
      <line x1="3.4" y1="12.6" x2="4.8" y2="11.2"/>
      <line x1="11.2" y1="4.8" x2="12.6" y2="3.4"/>
    </g>
  </svg>
</template>
