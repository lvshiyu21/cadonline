<template>
  <aside class="right-panel">
    <div class="panel-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="panel-tab"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >{{ tab.label }}</button>
    </div>
    <div class="panel-content custom-scrollbar">
      <!-- 属性 -->
      <div v-show="activeTab === 'properties'" class="attribute-tab-wrap">
        <AttributeBox
          ref="attributeBoxRef"
          :layers="layers"
          :line-types="lineTypes"
          always-visible
          @close="$emit('close-attribute')"
          @update-property="(p: string, v: string | number | boolean) => $emit('update-property', p, v)"
          @refresh-layers="$emit('refresh-layers-from-attribute')"
          @sync-layer-color="(n: string, c: string) => $emit('sync-layer-color', n, c)"
        />
      </div>

      <!-- 图层 -->
      <div v-show="activeTab === 'layers'" class="layer-tab-wrap">
        <Sidebar
          :layers="layers"
          :line-types="lineTypes"
          :cad-map="cadMap"
          :show-layer-properties="showLayerProperties"
          @toggle-layer="(n: string, v: boolean) => $emit('toggle-layer', n, v)"
          @refresh-layers="$emit('refresh-layers')"
          @isolate-layer="(n: string) => $emit('isolate-layer', n)"
          @add-layer="(n: string) => $emit('add-layer', n)"
          @delete-layer="(n: string) => $emit('delete-layer', n)"
          @set-active-layer="(n: string) => $emit('set-active-layer', n)"
          @toggle-frozen="(n: string, v: boolean) => $emit('toggle-frozen', n, v)"
          @toggle-locked="(n: string, v: boolean) => $emit('toggle-locked', n, v)"
          @change-layer-color="(n: string, c: string) => $emit('change-layer-color', n, c)"
          @change-linetype="(n: string, t: string) => $emit('change-linetype', n, t)"
          @change-lineweight="(n: string, w: string) => $emit('change-lineweight', n, w)"
          @change-transparency="(n: string, t: number) => $emit('change-transparency', n, t)"
          @change-layer-name="(o: string, n: string) => $emit('change-layer-name', o, n)"
          @toggle-all-layers="(v: boolean) => $emit('toggle-all-layers', v)"
          @update:show-layer-properties="(v: boolean) => $emit('update:show-layer-properties', v)"
        />
      </div>

      <!-- AI -->
      <AIPanel
        v-if="enableAI && activeTab === 'ai'"
        :module="cadModule"
        :map="cadMap"
        :execute-command="executeCommand"
      />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Layer, CADModule, mxCadMap } from '@cad/types/cad';
import AttributeBox from './AttributeBox.vue';
import Sidebar from './Sidebar.vue';
import AIPanel from './AIPanel.vue';
import { cadBuildCapabilities } from '@cad/config/buildCapabilities';

interface Props {
  layers?: Layer[];
  lineTypes?: { name: string; value: string }[];
  cadMap?: mxCadMap | null;
  cadModule?: CADModule | null;
  executeCommand?: (cmd: string) => Promise<void>;
  showLayerProperties?: boolean;
}

withDefaults(defineProps<Props>(), {
  layers: () => [],
  lineTypes: () => [],
  cadMap: null,
  cadModule: null,
  executeCommand: undefined,
  showLayerProperties: false,
});

defineEmits<{
  // Layer events
  (e: 'toggle-layer', layerName: string, visible: boolean): void;
  (e: 'refresh-layers'): void;
  (e: 'isolate-layer', layerName: string): void;
  (e: 'add-layer', layerName: string): void;
  (e: 'delete-layer', layerName: string): void;
  (e: 'set-active-layer', layerName: string): void;
  (e: 'toggle-frozen', layerName: string, frozen: boolean): void;
  (e: 'toggle-locked', layerName: string, locked: boolean): void;
  (e: 'change-layer-color', layerName: string, color: string): void;
  (e: 'change-linetype', layerName: string, linetype: string): void;
  (e: 'change-lineweight', layerName: string, lineweight: string): void;
  (e: 'change-transparency', layerName: string, transparency: number): void;
  (e: 'change-layer-name', oldName: string, newName: string): void;
  (e: 'toggle-all-layers', visible: boolean): void;
  (e: 'update:show-layer-properties', value: boolean): void;
  // AttributeBox events
  (e: 'close-attribute'): void;
  (e: 'update-property', property: string, value: string | number | boolean): void;
  (e: 'refresh-layers-from-attribute'): void;
  (e: 'sync-layer-color', layerName: string, color: string): void;
  // AI — 已内嵌，无需 emit
}>();

const enableAI = cadBuildCapabilities.enableAI;
const tabs = computed(() => {
  const baseTabs = [
    { id: 'properties', label: '属性' },
    { id: 'layers', label: '图层' },
  ];
  if (enableAI) {
    baseTabs.push({ id: 'ai', label: 'AI' });
  }
  return baseTabs;
});

const activeTab = ref('properties');
const attributeBoxRef = ref<InstanceType<typeof AttributeBox> | null>(null);

defineExpose({
  attributeBoxRef,
  openAITab: () => {
    if (enableAI) {
      activeTab.value = 'ai';
    }
  },
  clearAttributePanel: () => {
    attributeBoxRef.value?.clearForNewDocument?.();
  },
});
</script>

<style scoped>
.right-panel {
  width: 300px;
  background: #2D2D3F;
  border-left: 1px solid #4b5563;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
}
.panel-tabs {
  display: flex;
  flex-shrink: 0;
}
.panel-tab {
  flex: 1; padding: 11px 0; text-align: center; cursor: pointer;
  background: #2d2d3f; color: #9ca3af; border: none; font-size: 14px;
  border-bottom: 2px solid transparent;
  transition: background .15s, color .15s;
}
.panel-tab:hover { background: #3a3a55; color: #E0E0E0; }
.panel-tab.active { background: #3a3a55; color: #E0E0E0; border-bottom-color: #0078D7; }
.panel-content {
  flex: 1; overflow: hidden; display: flex; flex-direction: column;
}
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 10px; }

/* Override AttributeBox absolute positioning */
.attribute-tab-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  height: 100%;
}

.attribute-tab-wrap :deep(.attribute-wrapper) {
  position: relative !important;
  width: 100% !important;
  right: auto !important;
  top: auto !important;
  height: 100% !important;
  box-shadow: none !important;
  z-index: auto !important;
  border-left: none !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
}

.attribute-tab-wrap :deep(.attribute-top) {
  flex-shrink: 0 !important;
}

.attribute-tab-wrap :deep(.attribute-content) {
  flex: 1 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
}

.attribute-tab-wrap :deep(.attribute-content::-webkit-scrollbar) { width: 4px; }
.attribute-tab-wrap :deep(.attribute-content::-webkit-scrollbar-thumb) { background: #4b5563; border-radius: 10px; }

/* Override Sidebar fixed width */
.layer-tab-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  height: 100%;
}

.layer-tab-wrap :deep(.sidebar) {
  width: 100% !important;
  border-right: none !important;
  flex: 1;
  min-height: 0;
}
</style>
