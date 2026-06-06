<template>
  <Teleport to="body">
    <div v-if="isVisible" class="dialog-overlay" @click="handleOverlayClick">
      <div class="layer-panel-container" @click.stop>
        <div class="panel-header">
          <div class="panel-title">图层特性</div>
          <button class="panel-close" @click="close">
            <svg class="cad-icon" viewBox="0 0 16 16" width="14" height="14">
              <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="panel-body">
          <!-- 表头 -->
          <div class="layer-header">
            <div class="layer-col-header layer-name-header">图层名称</div>
            <div class="layer-col-header layer-current-header">当前</div>
            <div class="layer-col-header layer-toggle-header">开</div>
            <div class="layer-col-header layer-frozen-header">冻结</div>
            <div class="layer-col-header layer-locked-header">锁定</div>
            <div class="layer-col-header layer-color-header">颜色</div>
            <div class="layer-col-header layer-linetype-header">线型</div>
            <div class="layer-col-header layer-lineweight-header">线宽</div>
          </div>

          <!-- 横向排列的图层列表 -->
          <div class="layer-list">
            <div
              v-for="(layer, index) in layerListData"
              :key="index"
              class="layer-row"
              :class="{ selected: selectedLayer === layer.name, 'is-current': layer.isCurrent }"
              @click="selectLayer(layer.name)"
              @dblclick="setActiveLayer(layer.name)"
              :title="layer.isCurrent ? '双击设为当前图层（已是当前图层）' : '双击设为当前图层'"
            >
              <!-- 图层名称 -->
              <div class="layer-col layer-name" @click.stop>
                <input
                  type="text"
                  class="name-input"
                  :value="layer.name"
                  @focus="handleNameFocus(layer)"
                  @input="handleNameChange($event, layer)"
                  @blur="handleNameBlur(layer)"
                  :title="layer.name"
                />
              </div>

              <!-- 当前图层标记 -->
              <div class="layer-col layer-current">
                <span v-if="layer.isCurrent" class="current-badge" title="当前图层">
                  <svg class="cad-icon" viewBox="0 0 16 16" width="14" height="14">
                    <polyline points="3,8 6.5,11.5 13,4.5" fill="none" stroke="#4caf50" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </span>
                <button
                  v-else
                  class="set-current-btn"
                  @click.stop="setActiveLayer(layer.name)"
                  title="设为当前图层"
                >
                  <svg class="cad-icon" viewBox="0 0 16 16" width="14" height="14">
                    <rect x="2" y="4" width="12" height="9" rx="1.2" fill="none" stroke="#858585" stroke-width="1.2"/>
                    <line x1="2" y1="7" x2="14" y2="7" stroke="#858585" stroke-width="1" opacity="0.5"/>
                    <line x1="4.5" y1="9.5" x2="11.5" y2="9.5" stroke="#858585" stroke-width="0.9" stroke-linecap="round" opacity="0.4"/>
                    <line x1="4.5" y1="11" x2="9" y2="11" stroke="#858585" stroke-width="0.9" stroke-linecap="round" opacity="0.4"/>
                  </svg>
                </button>
              </div>

              <!-- 开关图层（灯泡） -->
              <div class="layer-col layer-toggle">
                <button
                  class="icon-btn"
                  :class="{ active: !layer.visible }"
                  @click.stop="toggleVisible(layer)"
                  :title="layer.visible ? '隐藏图层' : '显示图层'"
                  :aria-label="layer.visible ? '隐藏图层 ' + layer.name : '显示图层 ' + layer.name"
                >
                  <IconBulb :on="layer.visible" :size="16" />
                </button>
              </div>

              <!-- 冻结/解冻（太阳/雪花） -->
              <div class="layer-col layer-frozen">
                <button
                  class="icon-btn"
                  :class="{ active: layer.frozen }"
                  @click.stop="toggleFrozen(layer)"
                  :title="layer.frozen ? '解冻图层' : '冻结图层'"
                  :aria-label="layer.frozen ? '解冻图层 ' + layer.name : '冻结图层 ' + layer.name"
                >
                  <IconFreeze :frozen="layer.frozen" :size="16" />
                </button>
              </div>

              <!-- 锁定/解锁（锁） -->
              <div class="layer-col layer-locked">
                <button
                  class="icon-btn"
                  :class="{ active: layer.locked }"
                  @click.stop="toggleLocked(layer)"
                  :title="layer.locked ? '解锁图层' : '锁定图层'"
                  :aria-label="layer.locked ? '解锁图层 ' + layer.name : '锁定图层 ' + layer.name"
                >
                  <IconLock :locked="layer.locked" :size="16" />
                </button>
              </div>

              <!-- 颜色 -->
              <div class="layer-col layer-color" @click.stop>
                <ColorComboBox
                  :entity-color-hex="layer.color || '#ffffff'"
                  :entity-color-index="layer.colorIndex ?? getColorIndex(layer.color)"
                  @sure-color="(color) => onColorSelected(layer.name, color)"
                />
              </div>

              <!-- 线型 -->
              <div class="layer-col layer-linetype" @click.stop>
                <LinetypeSelect
                  :model-value="getLinetypeValue(layer.linetype)"
                  :options="linetypeOptions"
                  @update:model-value="(val) => handleLinetypeChange(layer.name, val)"
                  @change="() => {}"
                />
              </div>

              <!-- 线宽 -->
              <div class="layer-col layer-lineweight" @click.stop>
                <LineWidthSelect
                  :model-value="getLineweightValue(layer.lineweight)"
                  :options="lineweightOptions"
                  @update:model-value="(val) => onLineweightChange(layer, Number(val))"
                  @change="(_val) => {}"
                />
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed, toRaw } from 'vue';
import type { Layer } from '@cad/types/cad';
import ColorComboBox from './ColorComboBox.vue';
import LinetypeSelect from './attribute/LinetypeSelect.vue';
import LineWidthSelect from './LineWidthSelect.vue';
import IconFreeze from './icons/IconFreeze.vue';
import IconLock from './icons/IconLock.vue';
import IconBulb from './icons/IconBulb.vue';
import { mxColor, mxCadMap } from '@cad/lib/webcanvas';
import type { LineWeight } from '@cad/lib/webcanvas';
import { getCADModuleSync } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';

// WASM 运行时枚举（toRaw 后访问）
interface RawModule {
  LineWeight: Record<string, LineWeight>;
}

function getRawModule(mod: CADModule): RawModule {
  return toRaw(mod) as unknown as RawModule;
}

interface LayerData extends Layer {
  linetype?: string;
  lineweight?: string;
  transparency?: number;
  colorIndex?: number;
}

interface Props {
  layers?: Layer[];
  visible?: boolean;
  lineTypes?: { name: string; value: string }[];
  cadMap?: mxCadMap | null; // mxCadMap 实例，由父组件传入，用于直接更新 CAD 数据库
}

const props = withDefaults(defineProps<Props>(), {
  layers: () => [],
  visible: false,
  lineTypes: () => [],
  cadMap: null,
});

interface Emits {
  (e: 'update:visible', visible: boolean): void;
  (e: 'toggle-layer', layerName: string, visible: boolean): void;
  (e: 'toggle-frozen', layerName: string, frozen: boolean): void;
  (e: 'toggle-locked', layerName: string, locked: boolean): void;
  (e: 'change-layer-color', layerName: string, color: string): void;
  (e: 'change-linetype', layerName: string, linetype: string): void;
  (e: 'change-lineweight', layerName: string, lineweight: string): void;
  (e: 'change-layer-name', oldName: string, newName: string): void;
  (e: 'set-active-layer', layerName: string): void;
}

const emit = defineEmits<Emits>();

const isVisible = ref(false);
const layerListData = ref<LayerData[]>([]);
const selectedLayer = ref('');
// 记录图层名称编辑前的原始名称，用于修复重命名 bug
const originalNameMap = new Map<LayerData, string>();

// 线宽枚举映射（与 CADViewer.ts 保持一致）
const LINEWEIGHT_ENUM_MAP: Record<number, string> = {
  [-1]: 'kLnWtByLayer', [-2]: 'kLnWtByBlock', [-3]: 'kLnWtByLwDefault',
  [0]: 'kLnWt000',   [5]: 'kLnWt005',   [9]: 'kLnWt009',
  [13]: 'kLnWt013',  [15]: 'kLnWt015',  [18]: 'kLnWt018',
  [20]: 'kLnWt020',  [25]: 'kLnWt025',  [30]: 'kLnWt030',
  [35]: 'kLnWt035',  [40]: 'kLnWt040',  [50]: 'kLnWt050',
  [53]: 'kLnWt053',  [60]: 'kLnWt060',  [70]: 'kLnWt070',
  [80]: 'kLnWt080',  [90]: 'kLnWt090',  [100]: 'kLnWt100',
  [106]: 'kLnWt106', [120]: 'kLnWt120', [140]: 'kLnWt140',
  [158]: 'kLnWt158', [200]: 'kLnWt200', [211]: 'kLnWt211',
};

// 缓存 ACI 索引到 HEX 的映射，便于反查自定义颜色的索引
const aciHexToIndexCache = new Map<string, number>();

function ensureAciHexCache() {
  if (aciHexToIndexCache.size > 0) return;
  const mod = getCADModuleSync() as CADModule | null;
  const fn = mod?.mxColor?.rgbColorFromIndex;
  if (!fn) return;
  for (let i = 1; i <= 255; i++) {
    try {
      const rgb = fn(i);
      const hex = `#${rgb.red().toString(16).padStart(2, '0')}${rgb.green().toString(16).padStart(2, '0')}${rgb.blue().toString(16).padStart(2, '0')}`.toLowerCase();
      if (!aciHexToIndexCache.has(hex)) {
        aciHexToIndexCache.set(hex, i);
      }
    } catch (_e) {
      console.warn('[DialogLayerProperties] ACI cache build error at index:', i, _e);
    }
  }
}

function resolveAciIndexFromHex(hex?: string): number | null {
  if (!hex) return null;
  ensureAciHexCache();
  const idx = aciHexToIndexCache.get(hex.toLowerCase());
  return idx === undefined ? null : idx;
}

/** 获取 CAD module + map + database，三者都有效才返回对象，否则返回 null */
function getMapAndDatabase() {
  const module = getCADModuleSync();
  const map = props.cadMap ? toRaw(props.cadMap) : null;
  if (!module || !map) return null;
  const database = map.database();
  if (!database) return null;
  return { module, map, database };
}

// 线型选项：与右侧属性面板保持一致，优先使用父组件传入的 lineTypes（来自 CADViewer.loadLineTypes）
const linetypeOptions = computed(() => {
  if (props.lineTypes && props.lineTypes.length > 0) {
    return props.lineTypes;
  }

  // 兜底：尝试从 CAD 数据库读取已有线型，避免出现不存在的名称
  const ctx = getMapAndDatabase();
  const base = [
    { name: 'ByLayer', value: '' },
    { name: 'ByBlock', value: 'ByBlock' },
    { name: '连续', value: 'Continuous' },
  ];
  if (ctx) {
    try {
      const lts = ctx.database.lineTypes?.();
      if (lts && lts.size() > 0) {
        const added = new Set<string>(base.map(b => b.value.toUpperCase()));
        for (let i = 0; i < lts.size(); i++) {
          const lt = lts.get(i);
          const name = lt?.name?.();
          if (name) {
            const up = name.toUpperCase();
            if (!added.has(up)) {
              base.push({ name, value: name });
              added.add(up);
            }
          }
        }
      }
    } catch (_e) {
      console.warn('[DialogLayerProperties] load linetypes error:', _e);
      // fallback to base
    }
  }
  return base;
});
// 如果需要默认值，可通过 linetypeOptions.value 获取

// 线宽选项（参考右边属性面板）
const lineweightOptions = [
  { name: 'ByLayer', value: -1, height: 2 },
  { name: 'ByBlock', value: -2, height: 2 },
  { name: '默认', value: -3, height: 2 },
  { name: '0.00mm', value: 0, height: 1 },
  { name: '0.05mm', value: 5, height: 2 },
  { name: '0.09mm', value: 9, height: 3 },
  { name: '0.13mm', value: 13, height: 3 },
  { name: '0.18mm', value: 18, height: 4 },
  { name: '0.25mm', value: 25, height: 6 },
  { name: '0.35mm', value: 35, height: 8 },
  { name: '0.50mm', value: 50, height: 11 },
  { name: '0.70mm', value: 70, height: 15 },
  { name: '1.00mm', value: 100, height: 20 },
];

// 常用 ACI 颜色索引 → RGB hex 静态映射（module API 不可用时的降级）
const ACI_INDEX_TO_HEX: Record<number, string> = {
  1: '#ff0000', 2: '#ffff00', 3: '#00ff00',
  4: '#00ffff', 5: '#0000ff', 6: '#ff00ff',
  7: '#ffffff', 8: '#808080', 9: '#c0c0c0',
};

/** 通过 ACI 索引获取 RGB hex，优先调用 module.mxColor.rgbColorFromIndex，失败降级到静态表 */
function aciIndexToHex(idx: number): string {
  const mod = getCADModuleSync() as CADModule | null;
  try {
    if (mod?.mxColor?.rgbColorFromIndex) {
      const rgb = mod.mxColor.rgbColorFromIndex(idx);
      const r = rgb.red();
      const g = rgb.green();
      const b = rgb.blue();
      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
  } catch (_e) {}
  return ACI_INDEX_TO_HEX[idx] || '#808080';
}

function getColorIndex(colorHex?: string): number {
  if (!colorHex) return 7;
  const colorMap: Record<string, number> = {
    '#ff0000': 1, '#ffff00': 2, '#00ff00': 3,
    '#00ffff': 4, '#0000ff': 5, '#ff00ff': 6, '#ffffff': 7,
    '#808080': 8, '#c0c0c0': 9,
  };
  return colorMap[colorHex.toLowerCase()] || 7;
}

function getLinetypeValue(linetype?: string): string {
  if (!linetype || linetype === 'ByLayer') return '';
  return linetype;
}

function getLineweightValue(lineweight?: string): number {
  if (!lineweight || lineweight === 'ByLayer') return -1;
  if (lineweight === 'ByBlock') return -2;
  const val = parseInt(lineweight);
  return isNaN(val) ? -1 : val;
}

/**
 * 从 CAD 数据库读取图层完整数据（linetype / lineweight / colorIndex）
 * 用于弹框打开时的初始化，避免 props.layers 缺失这些字段
 */
function buildLayerData(layers: Layer[]): LayerData[] {
  const ctx = getMapAndDatabase();
  return layers.map(l => {
    let linetype: string = l.linetype || 'ByLayer';
    let lineweight = 'ByLayer';
    // 如果外部已传入 colorIndex，优先保留；否则用颜色推断
    let colorIndex: number =  getColorIndex(l.color);
    let colorHex: string = l.color || '#ffffff';
    let transparency: number = l.transparency ?? 0;

    if (ctx) {
      try {
        const dbLayer = ctx.database.getLayer(l.name);
        if (dbLayer) {
          // 读取线型
          if (dbLayer.linetype) linetype = dbLayer.linetype;

          // 读取颜色（与 AttributeBox.vue resolveEntityColor 保持相同写法）
          const color = dbLayer.color;
          if (color) {
            const mod = getCADModuleSync();
            const CM = mod?.ColorMethod;
            if (CM !== undefined) {
              const colorMethod = color.colormethod;
              if (colorMethod === CM.ByLayer) {
                colorIndex = -1;
              } else if (colorMethod === CM.ByBlock) {
                colorIndex = -2;
              } else if (colorMethod === CM.ByIndex) {
                const idx = color.red(); // ACI 颜色索引存在 red 通道
                colorIndex = idx;
                colorHex = aciIndexToHex(idx);
              } else {
                // ByColor / ByForeground：直接读取 RGB
                const r = color.red();
                const g = color.green();
                const b = color.blue();
                const hexStr = `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`.toLowerCase();
                colorHex = hexStr;
                const aciColorMap: Record<string, number> = {
                  '#ff0000': 1, '#ffff00': 2, '#00ff00': 3, '#00ffff': 4,
                  '#0000ff': 5, '#ff00ff': 6, '#ffffff': 7, '#808080': 8, '#c0c0c0': 9,
                };
                // 若调用方已有 colorIndex，保持；否则尝试通过 HEX→ACI 反查索引；失败才用 ACI 近似或 258
                colorIndex = (l as Layer & { colorIndex?: number }).colorIndex
                  ?? resolveAciIndexFromHex(hexStr)
                  ?? aciColorMap[hexStr]
                  ?? 258;
              }
            }
          }

          // 读取线宽（LineWeight 枚举反向映射到 mm*100 整数字符串）
          const lw = dbLayer.lineweight;
          if (lw !== undefined && lw !== null) {
            const rawModule = getRawModule(ctx.module);
            const LW = rawModule?.LineWeight;
            if (LW !== undefined) {
              // Emscripten 枚举对象可能不是同一引用，需比较 .value 数字字段
              const lwNum = (typeof lw === 'object' && lw !== null) ? (lw as { value: number }).value : lw;
              for (const [numKey, enumName] of Object.entries(LINEWEIGHT_ENUM_MAP)) {
                const enumObj = LW[enumName];
                const enumNum = (typeof enumObj === 'object' && enumObj !== null) ? (enumObj as { value: number }).value : enumObj;
                if (enumNum !== undefined && enumNum === lwNum) {
                  lineweight = numKey;
                  break;
                }
              }
            }
          }
        }
      } catch (_e) {
        console.warn('[DialogLayerProperties] read layer color error:', _e);
        // 读取失败时保持默认值
      }
    }

    // 如果 colorIndex 仍是 258（自定义色），尝试再做一次 HEX→ACI 反查，保证显示“颜色X”编号
    if (colorIndex === 258) {
      const idx = resolveAciIndexFromHex(colorHex);
      if (idx !== null) {
        colorIndex = idx;
      }
    }

    return {
      ...l,
      color: colorHex,
      linetype,
      lineweight,
      transparency,
      colorIndex,
    };
  });
}

watch(() => props.visible, (val) => {
  isVisible.value = val;
  if (val) {
    layerListData.value = buildLayerData(props.layers);
  }
});

function handleOverlayClick() {
  close();
}

function close() {
  isVisible.value = false;
  emit('update:visible', false);
}

function selectLayer(layerName: string) {
  selectedLayer.value = selectedLayer.value === layerName ? '' : layerName;
}

function setActiveLayer(layerName: string) {
  // 更新本地数据
  layerListData.value.forEach((layer: LayerData) => {
    layer.isCurrent = layer.name === layerName;
  });
  // 通知父组件切换当前图层
  emit('set-active-layer', layerName);
  // 通知父组件
  emit('set-active-layer', layerName);
}

function handleNameFocus(layer: LayerData) {
  // 记录编辑开始前的原始图层名称
  if (!originalNameMap.has(layer)) {
    originalNameMap.set(layer, layer.name);
  }
}

function handleNameChange(event: Event, layer: LayerData) {
  const target = event.target as HTMLInputElement;
  // 仅更新显示值，不影响 originalNameMap 中记录的原始名称
  layer.name = target.value;
}

function handleNameBlur(layer: LayerData) {
  const originalName = originalNameMap.get(layer);
  originalNameMap.delete(layer);
  const newName = layer.name.trim();
  if (!originalName || originalName === newName || !newName) return;

  // 直接更新 CAD 数据库
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { database, map } = ctx;
    const dbLayer = database.getLayer(originalName);
    if (dbLayer) {
      dbLayer.name = newName;
      database.modLayer(originalName);
      map.regen();
    }
  }
  // 通知父组件刷新图层列表
  emit('change-layer-name', originalName, newName);
}

function toggleVisible(layer: LayerData) {
  const newValue = !layer.visible;
  layer.visible = newValue;
  // 直接更新 CAD 数据库
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { database, map } = ctx;
    const dbLayer = database.getLayer(layer.name);
    if (dbLayer) {
      dbLayer.off = !newValue;
      database.modLayer(layer.name);
      map.regen();
    }
  }
  emit('toggle-layer', layer.name, newValue);
}

function toggleFrozen(layer: LayerData) {
  const newValue = !layer.frozen;
  layer.frozen = newValue;
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { database, map } = ctx;
    const dbLayer = database.getLayer(layer.name);
    if (dbLayer) {
      dbLayer.frozen = newValue;
      database.modLayer(layer.name);
      map.regen();
    }
  }
  emit('toggle-frozen', layer.name, newValue);
}

function toggleLocked(layer: LayerData) {
  const newValue = !layer.locked;
  layer.locked = newValue;
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { database, map } = ctx;
    const dbLayer = database.getLayer(layer.name);
    if (dbLayer) {
      dbLayer.lock = newValue;
      database.modLayer(layer.name);
      map.regen();
    }
  }
  emit('toggle-locked', layer.name, newValue);
}

function onColorSelected(layerName: string, color: mxColor) {
  let colorHex = '#ffffff';
  let newColorIndex = 7;

  const rawColor = color;
  const mod = getCADModuleSync();
  const CM = mod?.ColorMethod;

  if (CM !== undefined) {
    const method = rawColor.colormethod;
    if (method === CM.ByLayer) {
      newColorIndex = -1;
      colorHex = '#ffffff';
    } else if (method === CM.ByBlock) {
      newColorIndex = -2;
      colorHex = '#ffffff';
    } else if (method === CM.ByIndex) {
      // red 通道存的是 ACI 索引，不是真实红色分量
      newColorIndex = rawColor.red();
      colorHex = aciIndexToHex(newColorIndex);
    } else {
      // ByColor — red/green/blue 是真实 RGB 分量
      newColorIndex = 258;
      const r = rawColor.red();
      const g = rawColor.green();
      const b = rawColor.blue();
      colorHex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
  }

  const idx = layerListData.value.findIndex((l: LayerData) => l.name === layerName);
  if (idx !== -1) {
    layerListData.value[idx].color = colorHex;
    layerListData.value[idx].colorIndex = newColorIndex;
  }
  // 直接更新 CAD 数据库
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { module, database, map } = ctx;
    const dbLayer = database.getLayer(layerName);
    if (dbLayer && /^#[0-9a-fA-F]{6}$/.test(colorHex)) {
      const r = parseInt(colorHex.slice(1, 3), 16);
      const g = parseInt(colorHex.slice(3, 5), 16);
      const b = parseInt(colorHex.slice(5, 7), 16);
      dbLayer.color = module.mxColor.fromRgb(r, g, b);
      database.modLayer(layerName);
      map.regen();
    }
  }
  emit('change-layer-color', layerName, colorHex);
}

function handleLinetypeChange(layerName: string, val: string) {
  console.log('[DialogLayerProperties] change linetype:', layerName, '->', val);
  const idx = layerListData.value.findIndex(l => l.name === layerName);
  if (idx !== -1) {
    layerListData.value[idx].linetype = val;
  }
  // 直接更新 CAD 数据库
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { database, map } = ctx;
    const dbLayer = database.getLayer(layerName);
    if (dbLayer) {
      // 与 CADViewer.setLayerLinetype 一致：忽略大小写匹配已有线型，缺失则回退到 Continuous
      let targetLt = val || '';
      const lts = database.lineTypes?.();
      if (lts) {
        const names: string[] = [];
        for (let i = 0; i < lts.size(); i++) {
          try {
            const lt = lts.get(i);
            const n = lt?.name?.();
            if (n) names.push(n);
          } catch (_e) { console.warn('[DialogLayerProperties] get linetype name error:', _e); }
        }
        console.log('[DialogLayerProperties] db line types:', names);
      }
      if (lts && lts.size() > 0 && targetLt) {
        const upper = targetLt.toUpperCase();
        for (let i = 0; i < lts.size(); i++) {
          const lt = lts.get(i);
          try {
            const name = lt?.name();
            if (name && name.toUpperCase() === upper) {
              targetLt = name; // 用数据库中的规范名称
              break;
            }
          } catch (_e) { console.warn('[DialogLayerProperties] match linetype name error:', _e); }
        }

        // 最终确认：如果数据库不存在该线型则回退
        const ltObj = database.getLineType?.(targetLt);
        if (!ltObj) {
          targetLt = 'Continuous';
        } else {
          const normalized = ltObj.name?.();
          if (normalized) targetLt = normalized;
        }
      }

      console.log('[DialogLayerProperties] apply linetype:', targetLt);

      dbLayer.linetype = targetLt;
      database.modLayer(layerName);
      try {
        const scale = database.lineTypeScale?.();
        console.log('[DialogLayerProperties] db lineTypeScale now:', scale);
      } catch (_e) { console.warn('[DialogLayerProperties] read lineTypeScale error:', _e); }
      map.regen();
      // 同步 UI 展示为最终名称
      if (idx !== -1) {
        layerListData.value[idx].linetype = targetLt;
      }
    }
  }
  console.log('[DialogLayerProperties] emit change-linetype:', layerName, val);
  emit('change-linetype', layerName, val);
}

function handleLineweightChange(layerName: string, val: number) {
  const idx = layerListData.value.findIndex(l => l.name === layerName);
  if (idx !== -1) {
    layerListData.value[idx].lineweight = String(val);
  }
  // 直接更新 CAD 数据库
  const ctx = getMapAndDatabase();
  if (ctx) {
    const { module, database, map } = ctx;
    const dbLayer = database.getLayer(layerName);
    if (dbLayer) {
      const rawModule = getRawModule(module);
      const LW = rawModule.LineWeight;
      const enumKey = LINEWEIGHT_ENUM_MAP[val];
      dbLayer.lineweight = (enumKey && LW) ? LW[enumKey] : (LW?.kLnWtByLayer ?? val);
      database.modLayer(layerName);
      map.regen();
    }
  }
  emit('change-lineweight', layerName, String(val));
}

function onLineweightChange(layer: LayerData, val: number) {
  handleLineweightChange(layer.name, val);
}

function show(layers: Layer[]) {
  layerListData.value = buildLayerData(layers);
  isVisible.value = true;
}

defineExpose({ show, close });
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.layer-panel-container {
  background: #252526;
  border: 1px solid #3e3e42;
  border-radius: 4px;
  width: 95%;
  max-width: 950px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #3e3e42;
  background: #2d2d2d;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.panel-close {
  background: none;
  border: none;
  color: #858585;
  font-size: 18px;
  cursor: pointer;
  padding: 2px 4px;
  line-height: 1;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.panel-close:hover {
  color: #ffffff;
  background: #5a1a1a;
}

.panel-body {
  flex: 1;
  overflow: auto;
  padding: 12px;
}

/* 滚动条样式 */
.panel-body::-webkit-scrollbar {
  width: 6px;
}

.panel-body::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.panel-body::-webkit-scrollbar-thumb {
  background: #3e3e42;
  border-radius: 3px;
}

/* 表头样式 */
.layer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: #2d2d2d;
  border: 1px solid #3e3e42;
  border-bottom: none;
  border-radius: 2px 2px 0 0;
}

.layer-col-header {
  font-size: 12px;
  color: #cccccc;
  font-weight: 500;
  text-align: center;
}

.layer-name-header {
  width: 120px;
  min-width: 120px;
  text-align: center;
  flex-shrink: 0;
}

.layer-current-header {
  width: 50px;
  min-width: 50px;
  text-align: center;
  flex-shrink: 0;
}

.layer-toggle-header,
.layer-frozen-header,
.layer-locked-header {
  width: 50px;
  min-width: 50px;
  justify-content: center;
  text-align: center;
  flex-shrink: 0;
}

.layer-color-header {
  width: 160px;
  min-width: 160px;
  text-align: center;
  flex-shrink: 0;
}

.layer-linetype-header {
  width: 180px;
  min-width: 180px;
  text-align: center;
  flex-shrink: 0;
}

.layer-lineweight-header {
  width: 120px;
  min-width: 120px;
  text-align: center;
  flex-shrink: 0;
}

/* 图层列表样式 */
.layer-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  border: 1px solid #3e3e42;
  border-top: none;
  border-radius: 0 0 2px 2px;
}

.layer-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #1e1e1e;
  border-bottom: 1px solid #3e3e42;
  cursor: pointer;
  transition: all 0.15s;
}

.layer-row:last-child {
  border-bottom: none;
}

.layer-row:hover {
  background: #2a2d2e;
}

.layer-row.selected {
  background: #094771;
}

.layer-row.is-current {
  border-left: 2px solid #0e639c;
}

.layer-col {
  display: flex;
  align-items: center;
  justify-content: center;
}

.layer-current {
  width: 50px;
  min-width: 50px;
  justify-content: center;
  flex-shrink: 0;
}

.current-badge {
  color: #4caf50;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.set-current-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  padding: 2px 4px;
  border-radius: 2px;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.set-current-btn:hover {
  background: #3e3e42;
}

.set-current-btn:hover .cad-icon rect,
.set-current-btn:hover .cad-icon line {
  stroke: #4fc3f7;
}

.layer-name {
  width: 120px;
  min-width: 120px;
  flex-shrink: 0;
}

.name-input {
  width: 100%;
  padding: 4px 8px;
  background: #3e3e42;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  color: #cccccc;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name-input:focus {
  outline: none;
  border-color: #0078d4;
  text-overflow: clip;
}

.layer-toggle,
.layer-frozen,
.layer-locked {
  width: 50px;
  min-width: 50px;
  justify-content: center;
  flex-shrink: 0;
}

.layer-color {
  width: 160px;
  min-width: 160px;
  flex-shrink: 0;
  position: relative;
}

.layer-linetype {
  width: 180px;
  min-width: 180px;
  flex-shrink: 0;
  position: relative;
}

.layer-lineweight {
  width: 120px;
  min-width: 120px;
  flex-shrink: 0;
  position: relative;
}

.icon-btn {
  background: none;
  border: none;
  color: #858585;
  cursor: pointer;
  padding: 4px 8px;
  font-size: 14px;
  border-radius: 2px;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  background: #3e3e42;
}

.icon-btn.active {
  color: #0078d4;
  background: rgba(0, 120, 212, 0.2);
}

/* AutoCAD 风格 SVG 图标基础样式 */
.cad-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
