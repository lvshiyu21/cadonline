<template>
  <div class="status-bar">
    <div class="status-left">
      <span class="coordinates" title="光标坐标">{{ coordX }}, {{ coordY }}</span>
    </div>
    <div class="status-center">
      <span
        class="status-item"
        :class="{ active: ortho }"
        :title="`正交模式 F8 (${ortho ? '开' : '关'})`"
        @click="$emit('toggle-ortho')"
      >正交</span>
      <span
        class="status-item"
        :class="{ active: snap }"
        :title="`捕捉 F9 (${snap ? '开' : '关'})`"
        @click="$emit('toggle-snap')"
      >
        <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="8" cy="8" r="4"/>
          <line x1="8" y1="1" x2="8" y2="4"/>
          <line x1="8" y1="12" x2="8" y2="15"/>
          <line x1="1" y1="8" x2="4" y2="8"/>
          <line x1="12" y1="8" x2="15" y2="8"/>
        </svg>
        捕捉
      </span>
      <span
        class="status-item status-item-link"
        title="对象捕捉模式"
        @click="$emit('open-snap-settings')"
      >捕捉设置</span>
      <span
        class="status-item"
        :class="{ active: grid }"
        :title="`网格 F7 (${grid ? '开' : '关'})`"
        @click="$emit('toggle-grid')"
      >网格</span>
    </div>
    <div class="status-right">
      <span v-if="currentLayer" class="layer-indicator" title="当前图层">
        <span class="layer-dot"></span>
        {{ currentLayer }}
      </span>
       
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  currentLayer?: string;
  coordX?: string;
  coordY?: string;
  ortho?: boolean;
  snap?: boolean;
  grid?: boolean;
}>(), {
  currentLayer: '',
  coordX: '0.0000',
  coordY: '0.0000',
  ortho: false,
  snap: true,
  grid: false,
});

defineEmits<{
  (e: 'toggle-ortho'): void;
  (e: 'toggle-snap'): void;
  (e: 'toggle-grid'): void;
  (e: 'open-snap-settings'): void;
}>();
</script>

<style scoped>
.status-bar {
  height: 22px; background: #0078D7;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 10px; font-size: 10px; color: white; flex-shrink: 0;
  user-select: none;
}
.status-left, .status-center, .status-right {
  display: flex; align-items: center; gap: 10px;
}
.status-left {
  min-width: 0;
  flex-shrink: 0;
}
.status-center {
  flex: 1;
  justify-content: center;
  min-width: 0;
}
.status-right {
  flex-shrink: 0;
}
.beian-group {
  display: flex;
  align-items: center;
  gap: 6px;
}
.beian-icon {
  display: block;
  width: 14px;
  height: 14px;
  object-fit: contain;
  flex-shrink: 0;
}
.status-item {
  display: flex; align-items: center; gap: 3px;
  cursor: pointer; padding: 0 4px; border-radius: 3px; opacity: .5;
  transition: opacity 0.15s, background 0.15s;
}
.status-item:hover { background: rgba(255,255,255,.15); opacity: .8; }
.status-item.active { opacity: 1; font-weight: 600; }
.status-item-link {
  text-decoration: underline;
  text-underline-offset: 2px;
  opacity: 0.85;
}
.status-item-link:hover { opacity: 1; }
.coordinates {
  background: rgba(0,0,0,.25); padding: 0 8px; height: 100%;
  display: flex; align-items: center; font-family: monospace; letter-spacing: 0.03em;
  flex-shrink: 0;
}
.icp-link {
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  white-space: nowrap;
  padding: 0 4px;
  border-radius: 2px;
  transition: color 0.15s, background 0.15s, text-decoration 0.15s;
}
.icp-link:hover {
  color: #fff;
  text-decoration: underline;
  background: rgba(0, 0, 0, 0.15);
}
.icp-link:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.7);
  outline-offset: 1px;
}
.layer-indicator {
  display: flex; align-items: center; gap: 4px;
  background: rgba(0,0,0,.25); padding: 0 8px; height: 100%;
  cursor: pointer;
}
.layer-indicator:hover { background: rgba(255,255,255,.1); }
.layer-dot { width: 8px; height: 8px; border-radius: 50%; background: #4fc3f7; }
</style>
