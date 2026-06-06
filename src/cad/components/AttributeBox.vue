<template>
  <div class="attribute-wrapper" v-if="alwaysVisible || isVisible">
    <div class="attribute-top">
      <div class="attribute-top-left">
        <select v-if="typeList.length > 0" v-model="typeVal" @change="onTypeChange" class="top-type-select">
          <option v-for="item in typeList" :key="item.entityType" :value="item.entityType">
            {{ item.name }}
          </option>
        </select>
        <div v-else class="attribute-title">属性</div>
      </div>
      <button class="close-btn" @click="closeAttribute" title="关闭">×</button>
    </div>
    <div class="attribute-content">
      <div class="attribute-main">
        <div v-if="_selectedShapes.length === 0" class="hint">选择一个图形查看属性</div>
        <div v-else class="property-list">
          <!-- 常规属性：颜色 / 图层 / 线型 / 线宽 / 线型比例 / 厚度 -->
          <div class="section-title">常规</div>
          <div class="property-item">
            <div class="property-label">颜色</div>
            <div class="property-value">
              <ColorComboBox
                :entity-color-index="routineEntityColorIndex"
                :entity-color-hex="routineEntityColorHex"
                @sureColor="updateEntityColor"
              />
            </div>
          </div>

          <div class="property-item">
            <div class="property-label">图层</div>
            <div class="property-value">
              <select class="property-select" v-model="routinelayer" @change="changeLayer">
                <option v-if="routinelayer === MULTI_VALUE_PLACEHOLDER" :value="MULTI_VALUE_PLACEHOLDER" disabled>{{ MULTI_VALUE_PLACEHOLDER }}</option>
                <option v-for="ly in layerList" :key="ly" :value="ly">{{ ly }}</option>
              </select>
            </div>
          </div>

          <div class="property-item">
            <div class="property-label">线型</div>
            <div class="property-value">
              <LinetypeSelect
                v-model="routineLinetype"
                :options="lineList"
                @change="changeLineType"
              />
            </div>
          </div>

          <div class="property-item">
            <div class="property-label">线宽</div>
            <div class="property-value">
              <LineWidthSelect
                v-model="routineWidth"
                :options="lineWidthList"
                @change="changeWidth"
              />
            </div>
          </div>

          <div class="property-item">
            <div class="property-label">线型比例</div>
            <div class="property-value">
              <input
                type="number"
                v-model="routineLinetypescale"
                @blur="changeScale"
                step="any"
                class="property-input"
              />
            </div>
          </div>


          <div class="property-item">
            <div class="property-label">厚度</div>
            <div class="property-value">
              <input
                type="number"
                v-model="routineThickness"
                @blur="changeThickness"
                placeholder="厚度"
                step="any"
                class="property-input"
              />
            </div>
          </div>

          <!-- 文字属性 -->
          <TextItem
            v-if="currentTypesFeatures.entityType === 'eText'"
            :key="'text_' + currentTypesFeatures.entities.length"
            :list="currentTypesFeatures.entities"
            :cad-map="_cad_map"
            :module="Module"
          />

          <!-- 表格（结构参数；几何位置见下方「几何图形」） -->
          <TableItem
            v-if="currentTypesFeatures.entityType === 'eTable'"
            :key="'table_' + currentTypesFeatures.entities.length"
            :list="currentTypesFeatures.entities"
            :cad-map="_cad_map"
          />

          <!-- 几何图形属性 -->
          <div class="property-section" v-if="currentTypesFeatures.entityType !== 'all' && currentTypesFeatures.entities && currentTypesFeatures.entities.length > 0">
            <div class="section-title">几何图形</div>
            <div class="geometry-info">
              <!-- 块引用 -->
              <BlockReferenceItem
                v-if="currentTypesFeatures.entityType === 'eBlockReference'"
                :key="'blockref_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
                :module="Module"
              />

              <MInsertBlockGeometryItem
                v-if="currentTypesFeatures.entityType === 'eMInsertBlock'"
                :key="'minsert_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />

              <PathArrayBlockGeometryItem
                v-if="currentTypesFeatures.entityType === 'ePathArrayBlock'"
                :key="'patharray_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />

              <!-- 直线 -->
              <lTlineItem
                v-if="currentTypesFeatures.entityType === 'eLine'"
                :key="'line_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              ></lTlineItem>
              <!-- 圆形 -->
              <CircleItem
                v-else-if="currentTypesFeatures.entityType === 'eCircle'"
                :key="'circle_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 圆弧 -->
              <ArcItem
                v-else-if="currentTypesFeatures.entityType === 'eArc'"
                :key="'arc_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 椭圆 -->
              <EllipseItem
                v-else-if="currentTypesFeatures.entityType === 'eEllipse'"
                :key="'ellipse_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 多义线 -->
              <PolylineItem
                v-else-if="currentTypesFeatures.entityType === 'ePolyline'"
                :key="'polyline_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 样条曲线（几何与多段线共用接口） -->
              <SplineItem
                v-else-if="currentTypesFeatures.entityType === 'eSpline'"
                :key="'spline_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 标注 -->
              <DimensionItem
                v-else-if="isDimensionType(currentTypesFeatures.entityType)"
                :key="'dim_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 表格：位置 X/Y/Z（与标准属性面板一致） -->
              <TableGeometryItem
                v-else-if="currentTypesFeatures.entityType === 'eTable'"
                :key="'tablegeom_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 多线 -->
              <MLineItem
                v-else-if="currentTypesFeatures.entityType === 'eMLine'"
                :key="'mline_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 点 -->
              <PointItem
                v-else-if="currentTypesFeatures.entityType === 'ePoint'"
                :key="'point_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
              <!-- 通用位置 X/Y -->
              <PositionItem
                v-else-if="currentTypesFeatures.entityType !== 'all' && currentTypesFeatures.entityType !== 'eBlockReference' && currentTypesFeatures.entityType !== 'eMInsertBlock' && currentTypesFeatures.entityType !== 'ePathArrayBlock' && currentTypesFeatures.entityType !== 'eEllipse' && currentTypesFeatures.entityType !== 'eTable' && currentTypesFeatures.entityType !== 'eMLine' && currentTypesFeatures.entityType !== 'ePoint'"
                :key="'pos_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
            </div>
          </div>

          <!-- 其他（多义线 / 样条：闭合等） -->
          <div
            class="property-section"
            v-if="currentTypesFeatures.entityType === 'ePolyline' || currentTypesFeatures.entityType === 'eSpline'"
          >
            <div class="section-title">其他</div>
            <div class="property-list">
              <PolylineOtherItem
                :key="'polyother_' + currentTypesFeatures.entities.length"
                :list="currentTypesFeatures.entities"
                :cad-map="_cad_map"
              />
            </div>
          </div>

          <!-- 其他（块引用附加信息）已合并到 BlockReferenceItem -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, markRaw, toRaw, onMounted, onUnmounted, watch, type Ref } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule, getCADModuleSync } from '@cad/utils/cad-module-manager';
import { subscribeCadMapSelectChange, subscribeCadMapClearSelection } from '@cad/utils/cad-map-selection-bridge';
import type { 
  CADModule, 
  mxCadMap, 
  mxIShape,
} from '@cad/types/cad';
import type { Layer } from '@cad/types/cad';
import type { mxDwgDatabase, mxColor, TextVertMode, TextHorzMode, CommitFlag, LineWeight, mxShapesEventObject } from '@cad/lib/webcanvas';

// WASM 模块运行时枚举类型（d.ts 中无法静态推断，需要 toRaw 后访问）
interface RawModule {
  CommitFlag: { Add: CommitFlag; Delete: CommitFlag; Update: CommitFlag; Nothing: CommitFlag };
  TextVertMode: { kTextBase: TextVertMode; kTextBottom: TextVertMode; kTextVertMid: TextVertMode; kTextTop: TextVertMode };
  TextHorzMode: { kTextLeft: TextHorzMode; kTextCenter: TextHorzMode; kTextRight: TextHorzMode; kTextAlign: TextHorzMode; kTextMid: TextHorzMode; kTextFit: TextHorzMode };
  LineWeight: Record<string, LineWeight>;
}

// toRaw 返回 MainModule，但运行时枚举字段只在 RawModule 中声明，需要断言
function getRawModule(mod: Ref<CADModule | null>): RawModule {
  return toRaw(mod.value) as unknown as RawModule;
}

import ColorComboBox from './ColorComboBox.vue';
import lTlineItem from './attribute/lTlineItem.vue';
import CircleItem from './attribute/CircleItem.vue';
import ArcItem from './attribute/ArcItem.vue';
import EllipseItem from './attribute/EllipseItem.vue';
import PolylineItem from './attribute/PolylineItem.vue';
import SplineItem from './attribute/SplineItem.vue';
import TextItem from './attribute/TextItem.vue';
import BlockReferenceItem from './attribute/BlockReferenceItem.vue';
import PolylineOtherItem from './attribute/PolylineOtherItem.vue';
import DimensionItem from './attribute/DimensionItem.vue';
import TableItem from './attribute/TableItem.vue';
import TableGeometryItem from './attribute/TableGeometryItem.vue';
import MInsertBlockGeometryItem from './attribute/MInsertBlockGeometryItem.vue';
import PathArrayBlockGeometryItem from './attribute/PathArrayBlockGeometryItem.vue';
import MLineItem from './attribute/MLineItem.vue';
import PointItem from './attribute/PointItem.vue';
import PositionItem from './attribute/PositionItem.vue';
import LinetypeSelect from './attribute/LinetypeSelect.vue';
import LineWidthSelect from './LineWidthSelect.vue';

interface TypesListItem {
  name: string;
  entityType: string;
  entities: mxIShape[];
  length: number;
}

interface Props {
  layers?: Layer[];
  lineTypes?: { name: string; value: string }[];
  alwaysVisible?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  layers: () => [],
  lineTypes: () => [],
  alwaysVisible: false,
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'update-property', property: string, value: string | number | boolean): void;
  (e: 'refresh-layers'): void;
  (e: 'sync-layer-color', layerName: string, color: string): void;
}>();

// 保留三位小数的格式化工具，0 显示为 0
const formatTo3 = (val: number | string): string => {
  const num = Number(val);
  if (!isFinite(num)) return '';
  if (Math.abs(num) < 1e-9) return '0';
  return num.toFixed(3);
};

// 监听 lineTypes 属性变化，更新线型列表
watch(() => props.lineTypes, (newLineTypes: { name: string; value: string }[] | undefined) => {
  if (newLineTypes && newLineTypes.length > 0) {
    lineList.value = newLineTypes;
  }
}, { immediate: true });

// 内部状态：选中的图形
var _selectedShapes:mxIShape[]=[];
var _cad_map:mxCadMap|null=null;
const Module = ref<CADModule | null>(null);
let unsubscribeSelectChange: (() => void) | null = null;
let unsubscribeClearSelection: (() => void) | null = null;

const isVisible = ref(false);
const typeVal = ref('');
const typeList = shallowRef<TypesListItem[]>([]);
const select_types_features = shallowRef<Map<string, mxIShape[]>>(new Map()); // 所有图形的分组
const currentTypesFeatures = shallowRef<TypesListItem>({
  name: '',
  entityType: '',
  entities:[],
  length: 0,
});

// 常规属性
const routineColor = ref<mxColor | undefined>(undefined);
const routineEntityColorHex = ref<string>('');  // 实体颜色 hex（用于色块显示）
const routineEntityColorIndex = ref<number | undefined>(undefined); // 实体颜色索引
const routinelayer = ref('');
const routineLinetype = ref(''); // '' = 随层, 'ByBlock' = 随块, 其他 = 具体线型名
const routineWidth = ref<number | string>(-1); // -1=随层, -2=随块, -3=默认, 其他=实际线宽
let _lockRoutineWidth = false; // 防止 changeWidth 期间被 getRoutineData 覆盖
const routineLinetypescale = ref('1.000');
const routinePlotStyle = ref('ByColor');
const routineThickness = ref<number | string>('0');
void routinePlotStyle;

// 标注类型判断
const isDimensionType = (type: string) => ['eDimAligned', 'eDimRotated', 'eDimRadial', 'eDimDiametric'].includes(type);

// 图层和线型列表
const layerList = ref<string[]>([]);
const lineList = ref<{ name: string; value: string }[]>([]);

// 线宽列表（value 为实际 lineweight 值，height 为预览线条高度）
const lineWidthList = ref<{ name: string; value: number; height: number }[]>([
  { name: 'ByLayer', value: -1, height: 2 },
  { name: 'ByBlock', value: -2, height: 2 },
  { name: '默认', value: -3, height: 2 },
  { name: '0.00mm', value: 0, height: 1 },
  { name: '0.05mm', value: 5, height: 2 },
  { name: '0.09mm', value: 9, height: 3 },
  { name: '0.13mm', value: 13, height: 3 },
  { name: '0.15mm', value: 15, height: 4 },
  { name: '0.18mm', value: 18, height: 4 },
  { name: '0.20mm', value: 20, height: 5 },
  { name: '0.25mm', value: 25, height: 6 },
  { name: '0.30mm', value: 30, height: 7 },
  { name: '0.35mm', value: 35, height: 8 },
  { name: '0.40mm', value: 40, height: 9 },
  { name: '0.50mm', value: 50, height: 11 },
  { name: '0.53mm', value: 53, height: 12 },
  { name: '0.60mm', value: 60, height: 13 },
  { name: '0.70mm', value: 70, height: 15 },
  { name: '0.80mm', value: 80, height: 17 },
  { name: '0.90mm', value: 90, height: 19 },
  { name: '1.00mm', value: 100, height: 21 },
  { name: '1.06mm', value: 106, height: 22 },
  { name: '1.20mm', value: 120, height: 25 },
  { name: '1.40mm', value: 140, height: 29 },
  { name: '1.58mm', value: 158, height: 32 },
  { name: '2.00mm', value: 200, height: 40 },
  { name: '2.11mm', value: 211, height: 42 },
]);
void lineWidthList;

 
 

// 从 mxColor 提取 hex 字符串
function mxColorToHex(color: mxColor): string {
  try {
    const r = color.red();
    const g = color.green();
    const b = color.blue();
    return `#${[r, g, b].map((x: number) => x.toString(16).padStart(2, '0')).join('')}`;
  } catch (e) {
    return '#808080';
  }
}

/** 清空选中与属性区展示（无选中 / clear_selection 共用） */
function resetAttributeSelectionState(opts?: { map?: mxCadMap | null }) {
  if (opts && 'map' in opts) {
    _cad_map = opts.map ?? null;
  }
  _selectedShapes = [];
  _lockRoutineWidth = false;

  select_types_features.value = new Map();
  typeList.value = [];
  typeVal.value = '';
  currentTypesFeatures.value = {
    name: '',
    entityType: '',
    entities: [],
    length: 0,
  };

  routineColor.value = undefined;
  routineEntityColorHex.value = '';
  routineEntityColorIndex.value = undefined;
  routinelayer.value = '';
  routineLinetype.value = '';
  routineWidth.value = -1;
  routineLinetypescale.value = '1.000';
  routineThickness.value = '0';

  layerList.value = [];
  closeAttribute();
}

// 订阅 CADViewer 在 mxCadMap 上转发的 select_change / clear_selection
onMounted(async () => {
  try {
    Module.value = await getCADModule();

    unsubscribeSelectChange = subscribeCadMapSelectChange(({ map, event: evt }) => {
      if (!evt || evt.eventName() !== 'select_change') {
        return;
      }

      const cellEventObj = evt as mxShapesEventObject;
      const cadMap = map ?? cellEventObj.cadmap();
      const shapes = cellEventObj.shapes();
      _selectedShapes = [];
      const seenKeys = new Set<string>();
      if (shapes && shapes.size() > 0) {
        _cad_map = cadMap;
        for (let i = 0; i < shapes.size(); i++) {
          const shape = shapes.get(i);
          if (shape) {
            const b = shape.bounds();
            const key = `${shape.shapeTypeName()}_${b.x}_${b.y}_${b.width}_${b.height}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              _selectedShapes.push(markRaw(shape));
            }
          }
        }
        openAttribute();
      } else {
        resetAttributeSelectionState({ map: cadMap ?? null });
      }
    });

    unsubscribeClearSelection = subscribeCadMapClearSelection(({ map }) => {
      resetAttributeSelectionState({ map: map ?? null });
    });
  } catch (error) {
    console.error('初始化选择订阅失败:', error);
  }
});

onUnmounted(() => {
  unsubscribeSelectChange?.();
  unsubscribeSelectChange = null;
  unsubscribeClearSelection?.();
  unsubscribeClearSelection = null;
});

// 完整的 CAD 标准线型列表（仅包含始终可用的固定选项）
const CAD_STANDARD_LINETYPES = [
  { name: 'ByLayer', value: '' },
  { name: 'ByBlock', value: 'ByBlock' },
  // 连续/实线
  { name: '连续', value: 'Continuous' },
];

// 允许从数据库加载的线型列表（只展示数据库中实际已注册的非标准线型）
const ALLOWED_LINETYPES = ['DASH', 'DASHED2', 'DOTE', 'HIDDEN', 'CENTER', 'PHANTOM', 'DOT', 'DASHDOT', 'BORDER', 'DIVIDE'];

// 从 database 加载线型列表（合并标准线型和文件中加载的线型）
function loadLineTypesFromDatabase(database: mxDwgDatabase): { name: string; value: string }[] {
  // 先复制标准线型列表
  const result: { name: string; value: string }[] = [...CAD_STANDARD_LINETYPES];

  if (!Module.value || !database) return result;
  try {
    const linetypes = database.lineTypes();
    if (linetypes && linetypes.size() > 0) {
      for (let i = 0; i < linetypes.size(); i++) {
        const lt = linetypes.get(i);
        if (lt) {
          const ltName = lt.name();
          if (ltName) {
            // 检查是否已存在（不区分大小写）
            const upperName = ltName.toUpperCase();
            // 只添加允许的线型
            if (ALLOWED_LINETYPES.some(allowed => allowed === upperName)) {
              const exists = result.some(r => r.value.toUpperCase() === upperName);
              if (!exists) {
                result.push({ name: ltName, value: ltName });
              }
            }
          }
        }
      }
    }
  } catch (e) {
    console.warn('加载线型列表失败:', e);
  }
  return result;
}

// 从 database 加载图层列表
function loadLayersFromDatabase(database:mxDwgDatabase):string[] {
  
    if (!Module.value || database == null) {
      return [];
    }
    const layers = database.layers();
    if (layers && layers.size() > 0) {
      const layerNames: string[] = [];
      for (let i = 0; i < layers.size(); i++) {
        const layer = layers.get(i);
        if (layer) {
          const layerName = layer.name;
          if (layerName) {
            layerNames.push(layerName);
          }
        }
      }
      return layerNames;
      
    }
    return [];
   
}

// 从 database 加载文字样式列表（已迁移到 TextItem.vue）


/**
 * 打开属性面板
 */
function openAttribute() {
  
  if (_selectedShapes.length==0) {
    return;
  }

  // 清空分组
  select_types_features.value.clear();
  typeList.value = [];

  // 根据实体类型分组
  if (!Module.value) {
    Module.value = getCADModuleSync();
  }
 
  for (let shape of _selectedShapes) {
    if (!shape) continue;
    
    try {
      // 使用 markRaw 标记 Emscripten 绑定对象，防止 Vue 响应式系统处理
      const rawShape = markRaw(shape);
      const entityType = rawShape.shapeTypeName();
      if (!entityType) continue;
       
      if (select_types_features.value.has(entityType)) {
        select_types_features.value.get(entityType)?.push(rawShape);
      } else {
        select_types_features.value.set(entityType, [rawShape]);
      }
    } catch (error) {
      console.warn('获取实体类型失败:', error);
    }
  }

  // 生成类型列表
  let allLength = 0;
  const typeNames: { [key: string]: string } = {
    'ePolyline': '多义线',
    'eSpline': '样条曲线',
    'eBlock': '块',
    'eBlockReference': '块引用',
    'eCircle': '圆',
    'eText': '文本',
    'eHatch': '填充',
    'eLine': '直线',
    'eArc': '弧',
    'eEllipse': '椭圆',
    'eDimAligned': '对齐标注',
    'eDimRotated': '转角标注',
    'eDimRadial': '半径标注',
    'eDimDiametric': '直径标注',
    'eTable': '表格',
    'eMInsertBlock': '矩形阵列',
    'ePathArrayBlock': '路径阵列',
    'eMLine': '多线',
    'ePoint': '点',
  };

  select_types_features.value.forEach((entities: mxIShape[], entityType: string) => {
    const count = entities.length;
    allLength += count;

    const displayName = typeNames[entityType] || entityType;
    // 确保 entities 数组中的对象都被标记为原始对象
    const markedEntities = entities.map((shape: mxIShape) => markRaw(shape));
    typeList.value.push({
      name: `${displayName}(${count})`,
      entityType: entityType,
      entities: markedEntities,
      length: count,
    });
  });

  // 如果有多于一种类型，添加"全部"选项
  if (typeList.value.length > 1) {
    // 标记 _selectedShapes 中的每个对象
    const markedSelectedShapes = _selectedShapes.map(shape => markRaw(shape));
    typeList.value.unshift({
      name: `全部(${allLength})`,
      entityType: 'all',
      entities: markedSelectedShapes,
      length: allLength,
    });
  }

  // 设置默认选中类型
  if (typeList.value.length > 0) {
    typeVal.value = typeList.value[0].entityType;
    changeAttriType(typeVal.value);
  }
  isVisible.value = true;
}

/**
 * 关闭属性面板
 */
function closeAttribute() {
  isVisible.value = false;
  emit('close');
}

/**
 * 新建图纸后调用：丢弃对已删除 map/实体的引用，清空类型列表与常规项，避免属性区残留旧数据
 */
function clearForNewDocument() {
  resetAttributeSelectionState({ map: null });
  // lineList 由父组件 lineTypes + watch 同步，此处不清空以免覆盖随后 loadLineTypes 的更新
}

/**
 * 选择类型
 */
function changeAttriType(val: string) {
  const item = typeList.value.find((item: TypesListItem) => item.entityType === val);
  if (item) {
    currentTypesFeatures.value = item;
    getRoutineData();
  }
}

// 获取线型
function getRoutineLinetype(): string {
  let current_value: string | undefined = undefined;
  for (const shape of currentTypesFeatures.value.entities) {
    try {
      let lt = shape.linestyle;
      // 将 'ByLayer' 和 'Continuous' 字符串转换为空字符串，以便匹配选项显示为 ByLayer
      if (lt && (lt.toUpperCase() === 'BYLAYER' || lt.toUpperCase() === 'CONTINUOUS')) {
        lt = '';
      }
      if (current_value !== undefined) {
        if (current_value !== lt) {
          // 确保 *多种* 出现在列表里
          if (!lineList.value.find((o: { name: string; value: string }) => o.value === MULTI_VALUE_PLACEHOLDER)) {
            lineList.value.unshift({ name: MULTI_VALUE_PLACEHOLDER, value: MULTI_VALUE_PLACEHOLDER });
          }
          return MULTI_VALUE_PLACEHOLDER;
        }
      } else {
        current_value = lt;
      }
    } catch (e) { console.warn('[getRoutineLinetype] error:', e); }
  }
  // 移除可能残留的 *多种* 选项
  lineList.value = lineList.value.filter((o: { name: string; value: string }) => o.value !== MULTI_VALUE_PLACEHOLDER);
  // 空字符串或 undefined 都返回 ByLayer
  return current_value || '';
}

// 获取线宽
function getRoutineLineWidth(): number | string {
  let current_value: number | undefined = undefined;
  for (const shape of currentTypesFeatures.value.entities) {
    try {
      const lwObj = shape.lineweight;
      // lineweight 返回 Emscripten enum 对象 { value: T }，提取数值
      let lw: number;
      if (lwObj !== null && lwObj !== undefined && typeof lwObj === 'object') {
        lw = (lwObj as { value: number }).value;
      } else {
        lw = Number(lwObj);
      }
      if (lw === undefined || lw === null) lw = -1;
      if (current_value !== undefined) {
        if (current_value !== lw) {
          return MULTI_VALUE_PLACEHOLDER;
        }
      } else {
        current_value = lw;
      }
    } catch (e) {
      console.warn('[getRoutineLineWidth] error:', e);
    }
  }
  return current_value !== undefined ? current_value : -1;
}


// 获取厚度
function getRoutineThickness(): number | string {
  let current_value: number | undefined = undefined;
  for (const shape of currentTypesFeatures.value.entities) {
    try {
      // thickness 未在 mxIShape d.ts 中声明，通过运行时访问
      const t = (shape as mxIShape & { thickness?: number }).thickness;
      if (t === undefined || t === null) { current_value = current_value ?? 0; continue; }
      if (current_value !== undefined) {
        if (Math.abs(current_value - t) > 0.000001) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current_value = t;
      }
    } catch (e) { console.warn('[getRoutineThickness] error:', e); }
  }
  return current_value !== undefined ? formatTo3(current_value) : '0';
}

// 获取线型比例
function getRoutineLinetypescale(): string {
  let current_value: number | undefined = undefined;
  for (const shape of currentTypesFeatures.value.entities) {
    try {
      const ls = shape.linetypescale;
      if (current_value !== undefined) {
        if (Math.abs(current_value - ls) > 0.000001) return MULTI_VALUE_PLACEHOLDER;
      } else {
        current_value = ls;
      }
    } catch (e) { console.warn('[getRoutineLinetypescale] error:', e); }
  }
  return current_value !== undefined ? formatTo3(current_value) : '1.000';
}

//获取图层;
function getRoutineLayer(): string {
  let current_value: string | undefined = undefined;
  let shape_list: mxIShape[] = currentTypesFeatures.value.entities;
  for (let sub_shape of shape_list) {
    if (!sub_shape || typeof sub_shape.layername !== 'string') {
      continue;
    }

    try {
      if (current_value !== undefined) {
        if (typeof current_value == "string") {
          if (current_value !== sub_shape.layername) {
            current_value = MULTI_VALUE_PLACEHOLDER;
            break;
          }
        }
      } else {
        current_value = sub_shape.layername;
      }
    } catch (error) {
      console.warn('获取图层名称失败:', error);
    }
  }
  if(current_value==undefined)
  {
    return "0";
  }
  return current_value;
}

/**
 * 获取常规数据
 */
function getRoutineData() {
  // 这里应该从选中的图形中获取实际属性值
  // 目前使用默认值
  if(_selectedShapes==null || _selectedShapes.length==0)
  {
    return;
  }
 
  let database=_selectedShapes[0]?.database();
  if(database==null)
  {
    return;
  }
  layerList.value = loadLayersFromDatabase(database);
  lineList.value = loadLineTypesFromDatabase(database);

  routinelayer.value = getRoutineLayer();
  routineLinetype.value = getRoutineLinetype();


  if (!_lockRoutineWidth) {
    routineWidth.value = getRoutineLineWidth();
  }


  routineLinetypescale.value = getRoutineLinetypescale();

  routineThickness.value = getRoutineThickness();

  // 解析并更新实体颜色显示
  resolveEntityColor();
}

/**
 * 解析当前选中实体（_selectedShapes[0]）的颜色，更新属性面板颜色显示
 */
function resolveEntityColor(): void {
  if (_selectedShapes.length === 0 || !Module.value) return;
  try {
    const shape = toRaw(_selectedShapes[0]);
    const color = shape.color;
    if (!color) return;

    // 同步存储原始 mxColor 引用
    routineColor.value = toRaw(color);

    const colorMethod = color.colormethod;
    if (colorMethod === Module.value.ColorMethod.ByLayer) {
      routineEntityColorIndex.value = -1;
      // ByLayer：从所属图层取实际 RGB 用于色块显示
      try {
        const database = shape.database();
        if (database) {
          routineEntityColorHex.value = mxColorToHex(database.layerRgbColor(shape.layername || '0'));
        } else {
          routineEntityColorHex.value = '#808080';
        }
      } catch (e) {
        routineEntityColorHex.value = '#808080';
      }
    } else if (colorMethod === Module.value.ColorMethod.ByBlock) {
      routineEntityColorIndex.value = -2;
      routineEntityColorHex.value = mxColorToHex(color);
    } else if (colorMethod === Module.value.ColorMethod.ByIndex) {
      const idx = color.red(); // 颜色索引存在 red 字段
      routineEntityColorIndex.value = idx;
      try {
        routineEntityColorHex.value = mxColorToHex(Module.value.mxColor.rgbColorFromIndex(idx));
      } catch (e) {
        routineEntityColorHex.value = '#808080';
      }
    } else {
      // ByColor / ByForeground
      routineEntityColorIndex.value = 258;
      routineEntityColorHex.value = mxColorToHex(shape.entityColor());
    }
  } catch (error) {
    console.error('解析实体颜色失败:', error);
  }
}

/**
 * 修改实体颜色（右侧属性面板 → C++ setEntityColor + refreshEntities）
 */
function updateEntityColor(color: mxColor) {
  if (_cad_map == null) return;
  const raw_color = toRaw(color);

  // 将新颜色写入所有选中实体
  _cad_map.beginMacro();
  const shapes = currentTypesFeatures.value.entities;
  for (const sub_shape of shapes) {
    const cloned_result = toRaw(sub_shape.clone());
    if (cloned_result && _cad_map !== null) {
      cloned_result.color = raw_color;
      _cad_map.updateEntities(cloned_result, sub_shape);
    }
  }
  _cad_map.endMacro();

  // 根据新颜色对象刷新属性面板颜色显示
  if (Module.value) {
    try {
      const colorMethod = raw_color.colormethod;
      if (colorMethod === Module.value.ColorMethod.ByLayer) {
        routineEntityColorIndex.value = -1;
        const database = _selectedShapes[0]?.database();
        if (database) {
          try {
            routineEntityColorHex.value = mxColorToHex(database.layerRgbColor(routinelayer.value));
          } catch (e) { routineEntityColorHex.value = '#808080'; }
        }
      } else if (colorMethod === Module.value.ColorMethod.ByBlock) {
        routineEntityColorIndex.value = -2;
        routineEntityColorHex.value = mxColorToHex(raw_color);
      } else if (colorMethod === Module.value.ColorMethod.ByIndex) {
        const idx = raw_color.red();
        routineEntityColorIndex.value = idx;
        try {
          routineEntityColorHex.value = mxColorToHex(Module.value.mxColor.rgbColorFromIndex(idx));
        } catch (e) { routineEntityColorHex.value = '#808080'; }
      } else {
        // ByColor - 直接使用 RGB 颜色
        routineEntityColorIndex.value = 258;
        routineEntityColorHex.value = mxColorToHex(raw_color);
      }
    } catch (e) {
      console.warn('更新实体颜色显示失败:', e);
    }
  }
}

/**
 * 修改图层
 */
function changeLayer() {
  if (_cad_map == null || !Module.value) return;
  _cad_map.beginMacro();
  for (const sub_shape of currentTypesFeatures.value.entities) {
    const cloned = toRaw(sub_shape.clone());
    if (cloned && _cad_map !== null) {
      cloned.layername = routinelayer.value;
      _cad_map.updateEntities(cloned, sub_shape);
    }
  }
  _cad_map.endMacro();
}

/**
 * 修改线型
 */
function changeLineType() {
  if (_cad_map == null || !Module.value) return;
  _cad_map.beginMacro();
  for (const sub_shape of currentTypesFeatures.value.entities) {
    const cloned = toRaw(sub_shape.clone());
    if (cloned && _cad_map !== null) {
      cloned.linestyle = routineLinetype.value;
      _cad_map.updateEntities(cloned, sub_shape);
    }
  }
  _cad_map.endMacro();
  // 线型修改后需要 regen 重新计算虚线几何
  _cad_map.regen();
}

/**
 * 修改线宽
 */
function changeWidth(selectedVal?: string) {
  if (_cad_map == null || !Module.value) return;

  // 优先使用从 event.target.value 传入的值，确保拿到最新用户选择
  const rawVal = selectedVal !== undefined ? selectedVal : String(routineWidth.value);
  if (rawVal === MULTI_VALUE_PLACEHOLDER) return;
  const newWidth = Number(rawVal);
  if (isNaN(newWidth)) return;

  // 必须通过 toRaw 拿到未被 Vue Proxy 包装的原始模块对象，
  // 否则 SWIG setter 无法识别 Proxy 包装的枚举常量
  const rawModule = getRawModule(Module);
  const LW = rawModule.LineWeight;
  const lineweightEnumMap: Record<number, LineWeight> = {
    [-1]: LW.kLnWtByLayer,   [-2]: LW.kLnWtByBlock,   [-3]: LW.kLnWtByLwDefault,
    [0]:   LW.kLnWt000,      [5]:   LW.kLnWt005,      [9]:   LW.kLnWt009,
    [13]:  LW.kLnWt013,      [15]:  LW.kLnWt015,      [18]:  LW.kLnWt018,
    [20]:  LW.kLnWt020,      [25]:  LW.kLnWt025,      [30]:  LW.kLnWt030,
    [35]:  LW.kLnWt035,      [40]:  LW.kLnWt040,      [50]:  LW.kLnWt050,
    [53]:  LW.kLnWt053,      [60]:  LW.kLnWt060,      [70]:  LW.kLnWt070,
    [80]:  LW.kLnWt080,      [90]:  LW.kLnWt090,      [100]: LW.kLnWt100,
    [106]: LW.kLnWt106,      [120]: LW.kLnWt120,      [140]: LW.kLnWt140,
    [158]: LW.kLnWt158,      [200]: LW.kLnWt200,      [211]: LW.kLnWt211,
  };
  const enumValue = lineweightEnumMap[newWidth] ?? LW.kLnWtByLayer;

  _lockRoutineWidth = true;
  _cad_map.beginMacro();
  for (const sub_shape of currentTypesFeatures.value.entities) {
    const cloned = toRaw(sub_shape.clone());
    if (cloned && _cad_map !== null) {
      cloned.lineweight = enumValue;
      _cad_map.updateEntities(cloned, sub_shape);
    }
  }
  _cad_map.endMacro();
  _cad_map.regen();

  // endMacro 可能同步触发 select_change，导致 getRoutineData() 用旧值覆盖显示
  // 在 endMacro 之后手动回写，确保下拉框显示用户选择的值
  routineWidth.value = newWidth;
  _lockRoutineWidth = false;
}

/**
 * 修改线型比例
 */
function changeScale() {
  if (_cad_map == null || !Module.value) return;
  const scale = parseFloat(routineLinetypescale.value as string);
  if (isNaN(scale)) return;
  const rounded = Number(scale.toFixed(3));
  _cad_map.beginMacro();
  for (const sub_shape of currentTypesFeatures.value.entities) {
    const cloned = toRaw(sub_shape.clone());
    if (cloned && _cad_map !== null) {
      cloned.linetypescale = rounded;
      _cad_map.updateEntities(cloned, sub_shape);
    }
  }
  _cad_map.endMacro();
  routineLinetypescale.value = formatTo3(rounded);
}


/**
 * 修改厚度
 */
function changeThickness() {
  if (_cad_map == null || !Module.value) return;
  const val = Number(routineThickness.value);
  if (isNaN(val)) return;
  const rounded = Number(val.toFixed(3));
  type ShapeWithThickness = mxIShape & { thickness?: number };
  _cad_map.beginMacro();
  for (const sub_shape of currentTypesFeatures.value.entities) {
    const cloned = toRaw(sub_shape.clone()) as ShapeWithThickness | null;
    if (cloned && _cad_map !== null) {
      cloned.thickness = rounded;
      _cad_map.updateEntities(cloned, sub_shape);
    }
  }
  _cad_map.endMacro();
  routineThickness.value = formatTo3(rounded);
}

/**
 * 刷新颜色显示（图层颜色改变后调用），复用 resolveEntityColor 统一逻辑
 */
function refreshColor() {
  resolveEntityColor();
}

// 暴露方法
defineExpose({
  openAttribute,
  closeAttribute,
  clearForNewDocument,
  refreshColor,
  resolveEntityColor,
  isVisible,
});

function onTypeChange() {
  changeAttriType(typeVal.value);
}
</script>

<style scoped>
/* 全局属性面板样式 */
.attribute-wrapper {
  position: absolute;
  top: 0;
  right: 0;
  width: 320px;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-left: 1px solid #4b5563;
  box-sizing: border-box;
  background: #2D2D3F;
  color: #E0E0E0;
  z-index: 1000;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.3);
}

.attribute-top {
  height: 32px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #1E1E2F;
  border-bottom: 1px solid #4b5563;
}

.attribute-top-left {
  min-width: 0;
}

.top-type-select {
  width: auto;
  padding: 2px 4px;
  background: #1E1E2F;
  border: none;
  color: #E0E0E0;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
}

.attribute-title {
  font-size: 13px;
  font-weight: 600;
  color: #E0E0E0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.close-btn {
  background: none;
  border: none;
  color: #E0E0E0;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #3a3a55;
}

.attribute-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.attribute-main {
  padding: 8px;
  overflow-y: auto;
  flex: 1;
}

.hint {
  font-size: 12px;
  color: #6b7280;
  font-style: italic;
  padding: 20px 0;
  text-align: center;
}

/* 子组件（TextItem / TableItem 等）根节点在父 scoped 下无 data 属性，需 :deep 才能与「几何图形」块标题样式一致 */
.attribute-main :deep(.property-section) {
  margin-top: 16px;
}

.attribute-main :deep(.section-title) {
  font-size: 13px;
  font-weight: 600;
  color: #E0E0E0;
  margin-bottom: 8px;
  padding: 8px;
  background: #3a3a55;
  border-radius: 2px;
}

.property-list {
  display: flex;
  flex-direction: column;
}

/* 统一属性项样式 - 全局供子组件使用 */
:deep(.property-item) {
  display: flex;
  width: 100%;
  min-height: 42px;
  border: 1px solid #4b5563;
  border-top: none;
  font-size: 13px;
  transition: background 0.15s ease;
}

:deep(.property-item:first-of-type) {
  border-top: 1px solid #4b5563;
}

:deep(.property-item:hover) {
  background: rgba(75,85,99,.2);
}

:deep(.property-item.compact) {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-height: 0;
  padding: 6px 8px;
}

:deep(.property-item.compact .property-value) {
  width: 100%;
  padding: 0;
}

:deep(.property-item.compact .property-label) {
  border-right: none;
  padding-left: 0;
  min-height: 0;
  background: transparent;
}

.blockref-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px 12px;
}

/* 统一属性项样式 - 全局供子组件使用 */

:deep(.property-item.compact .property-value) {
  width: 100%;
  padding: 0;
}

:deep(.property-item.compact .property-label) {
  border-right: none;
  padding-left: 0;
  min-height: 0;
  background: transparent;
}

:deep(.property-label) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100px;
  padding-left: 10px;
  min-height: 42px;
  border-right: 1px solid #4b5563;
  color: #9ca3af;
  flex-shrink: 0;
  user-select: none;
  font-size: 12px;
  background: #3a3a55;
}

:deep(.property-value) {
  flex: 1;
  min-height: 42px;
  display: flex;
  align-items: center;
  padding: 4px 8px;
}

:deep(.property-input),
:deep(.property-select) {
  width: 100%;
  padding: 6px 8px;
  background: transparent;
  border: none;
  color: #E0E0E0;
  font-size: 12px;
  outline: none;
  transition: all 0.15s ease;
  border-radius: 2px;
}

:deep(.property-input):hover:not(:disabled) {
  background: rgba(75,85,99,.2);
}

:deep(.property-input):focus {
  background: #3a3a55;
  box-shadow: inset 0 0 0 1px #0078D7;
}

:deep(.property-input:disabled) {
  color: #6b7280;
  cursor: not-allowed;
  background: rgba(255, 255, 255, 0.02);
}

:deep(.property-input::placeholder) {
  color: #6b7280;
}

:deep(.property-select) {
  cursor: pointer;
  appearance: none;
  background-color: #1E1E2F;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23858585' d='M2 4l4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 24px;
}

:deep(.property-select option) {
  background-color: #2D2D3F;
  color: #E0E0E0;
}

:deep(.property-select:focus) {
  background-color: #2D2D3F;
  box-shadow: inset 0 0 0 1px #0e639c;
}

.geometry-info {
  display: flex;
  flex-direction: column;
}

/* 滚动条样式 */
.attribute-main::-webkit-scrollbar {
  width: 8px;
}

.attribute-main::-webkit-scrollbar-track {
  background: #1a1a2c;
}

.attribute-main::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 4px;
}

.attribute-main::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

/* 颜色选择器相关 */
:deep(.color-input) {
  width: 100%;
  height: 26px;
  padding: 2px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 2px;
  cursor: pointer;
}

:deep(.color-input::-webkit-color-swatch-wrapper) {
  padding: 0;
}

:deep(.color-input::-webkit-color-swatch) {
  border: none;
  border-radius: 1px;
}
</style>

