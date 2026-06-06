<script setup lang="ts">
withDefaults(defineProps<{
  locked?: boolean
  size?: number
}>(), {
  locked: false,
  size: 14,
})
</script>

<template>
  <!-- 锁定状态：锁头朝左 -->
  <svg v-if="locked" class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <rect x="2.5" y="7.5" width="11" height="7" rx="1.5" fill="var(--icon-active)" stroke="var(--icon-active-deep)" stroke-width="1"/>
    <path d="M5 7.5V5.5a3 3 0 0 1 6 0v2" fill="none" stroke="var(--icon-active-deep)" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="8" cy="10.5" r="1.2" fill="#fff"/>
    <line x1="8" y1="11.5" x2="8" y2="13" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
  </svg>
  <!-- 解锁状态：锁头朝右 -->
  <svg v-else class="cad-icon" viewBox="0 0 16 16" :width="size ?? 14" :height="size ?? 14">
    <rect x="1" y="7.5" width="11" height="7" rx="1.5" fill="var(--icon-open)" stroke="var(--icon-open-deep)" stroke-width="1"/>
    <path d="M8.5 7.5V5.5a3 3 0 0 1 6 0v2" fill="none" stroke="var(--icon-open-deep)" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="6.5" cy="10.5" r="1" fill="#fff"/>
  </svg>
</template>
