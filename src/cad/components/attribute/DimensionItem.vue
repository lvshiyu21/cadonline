<template>
  <div>
    <div class="property-item">
      <div class="property-label">标注样式</div>
      <div class="property-value">
        <select class="property-input" v-model="dimStyleName" @change="saveDimStyle">
          <option v-if="dimStyleName === MULTI_VALUE_PLACEHOLDER" :value="MULTI_VALUE_PLACEHOLDER" disabled>{{ MULTI_VALUE_PLACEHOLDER }}</option>
          <option v-for="s in styleList" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">测量单位</div>
      <div class="property-value">
        <input class="property-input" type="text" :value="measurement" disabled />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">替代文字</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="alternateText" @blur="saveAlternateText" placeholder="替代文字" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">文本大小</div>
      <div class="property-value">
        <input v-if="textHeight === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="textHeight" @blur="saveTextHeight" />
        <input v-else class="property-input" type="number" step="any" v-model="textHeight" @blur="saveTextHeight" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">箭头大小</div>
      <div class="property-value">
        <input v-if="arrowSize === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="arrowSize" @blur="saveArrowSize" />
        <input v-else class="property-input" type="number" step="any" v-model="arrowSize" @blur="saveArrowSize" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">箭头1</div>
      <div class="property-value">
        <div class="arrow-select" @click.stop="toggleDropdown('arrow1')">
          <ArrowPreview v-if="arrow1 !== MULTI_VALUE_PLACEHOLDER" :type="arrow1" />
          <span class="arrow-name">{{ getArrowDisplayName(arrow1) }}</span>
          <span class="arrow-caret">▾</span>
        </div>
        <div class="arrow-dropdown" v-if="openDropdown === 'arrow1'">
          <div
            v-for="a in STANDARD_ARROWS"
            :key="'a1_' + a.key"
            class="arrow-option"
            :class="{ active: normalizeArrowName(arrow1) === a.key }"
            @click.stop="arrow1 = a.value; saveArrow1(); openDropdown = ''"
          >
            <ArrowPreview :type="a.key" />
            <span class="arrow-name">{{ a.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">箭头2</div>
      <div class="property-value">
        <div class="arrow-select" @click.stop="toggleDropdown('arrow2')">
          <ArrowPreview v-if="arrow2 !== MULTI_VALUE_PLACEHOLDER" :type="arrow2" />
          <span class="arrow-name">{{ getArrowDisplayName(arrow2) }}</span>
          <span class="arrow-caret">▾</span>
        </div>
        <div class="arrow-dropdown" v-if="openDropdown === 'arrow2'">
          <div
            v-for="a in STANDARD_ARROWS"
            :key="'a2_' + a.key"
            class="arrow-option"
            :class="{ active: normalizeArrowName(arrow2) === a.key }"
            @click.stop="arrow2 = a.value; saveArrow2(); openDropdown = ''"
          >
            <ArrowPreview :type="a.key" />
            <span class="arrow-name">{{ a.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">全局标注比例</div>
      <div class="property-value">
        <input v-if="dimScale === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="dimScale" @blur="saveDimScale" />
        <input v-else class="property-input" type="number" step="any" v-model="dimScale" @blur="saveDimScale" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">标注线性比例</div>
      <div class="property-value">
        <input v-if="dimLfac === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="dimLfac" @blur="saveDimLfac" />
        <input v-else class="property-input" type="number" step="any" v-model="dimLfac" @blur="saveDimLfac" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">文字偏移</div>
      <div class="property-value">
        <input v-if="textOffset === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="textOffset" @blur="saveTextOffset" />
        <input v-else class="property-input" type="number" step="any" v-model="textOffset" @blur="saveTextOffset" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">文本X坐标</div>
      <div class="property-value">
        <input v-if="positionX === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="positionX" @blur="savePositionX" />
        <input v-else class="property-input" type="number" step="any" v-model="positionX" @blur="savePositionX" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">文本Y坐标</div>
      <div class="property-value">
        <input v-if="positionY === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="positionY" @blur="savePositionY" />
        <input v-else class="property-input" type="number" step="any" v-model="positionY" @blur="savePositionY" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸界限范围</div>
      <div class="property-value">
        <input v-if="dimExe === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="dimExe" @blur="saveDimExe" />
        <input v-else class="property-input" type="number" step="any" v-model="dimExe" @blur="saveDimExe" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸界限偏移</div>
      <div class="property-value">
        <input v-if="dimExo === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="dimExo" @blur="saveDimExo" />
        <input v-else class="property-input" type="number" step="any" v-model="dimExo" @blur="saveDimExo" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">固定尺寸界限</div>
      <div class="property-value">
        <select class="property-input" v-model="extLineFix" @change="saveExtLineFix">
          <option :value="true">是</option>
          <option :value="false">否</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">界限固定长度</div>
      <div class="property-value">
        <input v-if="extLineFixLength === MULTI_VALUE_PLACEHOLDER" type="text" class="property-input" v-model="extLineFixLength" @blur="saveExtLineFixLength" />
        <input v-else class="property-input" type="number" step="any" v-model="extLineFixLength" @blur="saveExtLineFixLength" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸线1</div>
      <div class="property-value">
        <select class="property-input" v-model="dimLine1" @change="saveDimLine1">
          <option :value="true">显示</option>
          <option :value="false">隐藏</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸线2</div>
      <div class="property-value">
        <select class="property-input" v-model="dimLine2" @change="saveDimLine2">
          <option :value="true">显示</option>
          <option :value="false">隐藏</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸界线1</div>
      <div class="property-value">
        <select class="property-input" v-model="extLine1" @change="saveExtLine1">
          <option :value="true">显示</option>
          <option :value="false">隐藏</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">尺寸界线2</div>
      <div class="property-value">
        <select class="property-input" v-model="extLine2" @change="saveExtLine2">
          <option :value="true">显示</option>
          <option :value="false">隐藏</option>
        </select>
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">标注前缀</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="dimPrefix" @blur="saveDimPrefix" placeholder="前缀" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">标注后缀</div>
      <div class="property-value">
        <input class="property-input" type="text" v-model="dimSuffix" @blur="saveDimSuffix" placeholder="后缀" />
      </div>
    </div>
    <div class="property-item">
      <div class="property-label">文字界内对齐</div>
      <div class="property-value">
        <select class="property-input" v-model="dimTih" @change="saveDimTih">
          <option :value="true">是</option>
          <option :value="false">否</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRaw, onMounted, onUnmounted, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import { getCADModule } from '@cad/utils/cad-module-manager';
import type { CADModule } from '@cad/types/cad';
import type { mxIShape, mxCadMap, mxDimensionShape } from '@cad/lib/webcanvas';
import ArrowPreview from './ArrowPreview.vue';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

const Module = ref<CADModule | null>(null);

// 箭头下拉状态
const openDropdown = ref('');

function toggleDropdown(name: string) {
  openDropdown.value = openDropdown.value === name ? '' : name;
}

function onClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (!target.closest('.arrow-select') && !target.closest('.arrow-dropdown')) {
    openDropdown.value = '';
  }
}

onMounted(() => document.addEventListener('click', onClickOutside));
onUnmounted(() => document.removeEventListener('click', onClickOutside));

// 归一化箭头名称：统一转成大写带下划线前缀格式
function normalizeArrowName(name: string): string {
  if (!name) return '';
  // 已经是标准格式
  const upper = name.toUpperCase();
  if (upper.startsWith('_')) return upper;
  // 无前缀的情况，加上下划线
  return '_' + upper;
}

function getArrowDisplayName(rawName: string): string {
  if (rawName === MULTI_VALUE_PLACEHOLDER) return MULTI_VALUE_PLACEHOLDER;
  const key = normalizeArrowName(rawName);
  const found = STANDARD_ARROWS.find(a => a.key === key);
  return found ? found.label : rawName;
}

const fmt3 = (n: number) => (Math.abs(n) < 1e-9 ? '0' : n.toFixed(3));

function numToFix(value: number | string | undefined): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  return fmt3(value);
}

// 通用多值比较
function getUniformValue<T>(list: mxDimensionShape[], getter: (d: mxDimensionShape) => T, fallback: T): T | string {
  let val: T | undefined;
  for (const d of list) {
    const v = getter(d);
    if (val === undefined) { val = v; }
    else if (val !== v) return MULTI_VALUE_PLACEHOLDER;
  }
  return val ?? fallback;
}

/**
 * 属性栏「全局标注比例」：保存走实体 setDimScale，读取应对齐实体。
 * 若仅有样式 dimscale 且为 0（DWG 常见，表示默认/随图），按 CAD 惯例显示为 1。
 */
function readDimScaleForUI(d: mxDimensionShape): number {
  const anyD = d as mxDimensionShape & { getDimScale?: () => number };
  if (typeof anyD.getDimScale === 'function') {
    try {
      const v = anyD.getDimScale();
      if (isFinite(v) && Math.abs(v) > 1e-9) return v;
    } catch {
      /* 绑定异常时回退 */
    }
  }
  const st = d.getDimStyle();
  const s = st?.dimscale;
  if (s !== undefined && s !== null && isFinite(s) && Math.abs(s) > 1e-9) return s;
  return 1;
}

const dimStyleName = ref<string>('');
const styleList = ref<string[]>([]);
// 标准 CAD 箭头类型（固定列表）
// value: 传给 setBlock1/setBlock2 的原始值
// key: 用于 UI 匹配的归一化 key（大写带下划线前缀）
// label: 中文显示名
const STANDARD_ARROWS = [
  { value: '', key: '', label: '实心闭合' },
  { value: '_CLOSEDBLANK', key: '_CLOSEDBLANK', label: '空心闭合' },
  { value: '_CLOSED', key: '_CLOSED', label: '闭合' },
  { value: '_DOT', key: '_DOT', label: '点' },
  { value: '_DOTSMALL', key: '_DOTSMALL', label: '小点' },
  { value: '_DOTBLANK', key: '_DOTBLANK', label: '空心点' },
  { value: '_OPEN', key: '_OPEN', label: '打开' },
  { value: '_OPEN90', key: '_OPEN90', label: '直角' },
  { value: '_OPEN30', key: '_OPEN30', label: '30度角' },
  { value: '_ORIGIN', key: '_ORIGIN', label: '原点标记' },
  { value: '_ORIGIN2', key: '_ORIGIN2', label: '原点标记2' },
  { value: '_SMALL', key: '_SMALL', label: '小箭头' },
  { value: '_NONE', key: '_NONE', label: '无' },
  { value: '_OBLIQUE', key: '_OBLIQUE', label: '倾斜' },
  { value: '_ARCHTICK', key: '_ARCHTICK', label: '建筑标记' },
  { value: '_BOXFILLED', key: '_BOXFILLED', label: '实心方框' },
  { value: '_BOXBLANK', key: '_BOXBLANK', label: '空心方框' },
  { value: '_DATUMFILLED', key: '_DATUMFILLED', label: '实心基准三角' },
  { value: '_DATUMBLANK', key: '_DATUMBLANK', label: '空心基准三角' },
  { value: '_INTEGRAL', key: '_INTEGRAL', label: '积分' },
];
const measurement = ref<string>('');
const alternateText = ref<string>('');
const textHeight = ref<number | string>('');
const arrowSize = ref<number | string>('');
const arrow1 = ref<string>('');
const arrow2 = ref<string>('');
const dimScale = ref<number | string>('');
const dimLfac = ref<number | string>('');
const textOffset = ref<number | string>('');
const positionX = ref<number | string>('');
const positionY = ref<number | string>('');
const dimExe = ref<number | string>('');
const dimExo = ref<number | string>('');
const extLineFix = ref<boolean>(false);
const extLineFixLength = ref<number | string>('');
const dimLine1 = ref<boolean>(true);
const dimLine2 = ref<boolean>(true);
const extLine1 = ref<boolean>(true);
const extLine2 = ref<boolean>(true);
const dimPrefix = ref<string>('');
const dimSuffix = ref<string>('');
const dimTih = ref<boolean>(false);

function dims(): mxDimensionShape[] {
  return props.list as mxDimensionShape[];
}

// --- save helpers ---
async function withUpdate(updater: (clone: mxDimensionShape, orig: mxDimensionShape) => void) {
  if (!props.cadMap) return;
  const list = dims();
  props.cadMap.beginMacro();
  for (const d of list) {
    const rawD = toRaw(d);
    const c = toRaw(rawD.clone()) as mxDimensionShape | null;
    if (!c) continue;
    updater(c, d);
    props.cadMap.updateEntities(c, rawD);
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
}
function saveDimStyle() {
  const val = dimStyleName.value;
  if (val === MULTI_VALUE_PLACEHOLDER) return;
  withUpdate((c) => { c.setDimStyle(val, true); });
}

function saveAlternateText() {
  withUpdate((c) => { c.setPlaceholderText(alternateText.value || ''); });
}

function saveTextHeight() {
  const v = Number(textHeight.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.dimtxt = v; });
}

function saveArrowSize() {
  const v = Number(arrowSize.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.dimasz = v; });
}

function saveArrow1() {
  const val = arrow1.value;
  if (val === MULTI_VALUE_PLACEHOLDER) return;
  withUpdate((c) => { c.setBlock1(val); });
}

function saveArrow2() {
  const val = arrow2.value;
  if (val === MULTI_VALUE_PLACEHOLDER) return;
  withUpdate((c) => { c.setBlock2(val); });
}

function saveDimScale() {
  const v = Number(dimScale.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.setDimScale(v); });
}

function saveDimLfac() {
  const v = Number(dimLfac.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.setDimLFac(v); });
}

function saveTextOffset() {
  const v = Number(textOffset.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.dimgap = v; });
}
function savePositionX() {
  const v = Number(positionX.value);
  if (!isFinite(v)) return;
  withUpdate((c) => {
    const pos = c.getTextPosition();
    if (!Module.value) return;
    c.setTextPosition(new Module.value.mxPoint(v, pos.y));
  });
}

function savePositionY() {
  const v = Number(positionY.value);
  if (!isFinite(v)) return;
  withUpdate((c) => {
    const pos = c.getTextPosition();
    if (!Module.value) return;
    c.setTextPosition(new Module.value.mxPoint(pos.x, v));
  });
}

function saveDimExe() {
  const v = Number(dimExe.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.dimexe = v; });
}

function saveDimExo() {
  const v = Number(dimExo.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.dimexo = v; });
}

function saveExtLineFix() {
  withUpdate((c) => { c.setExtLineFix(extLineFix.value); });
}

function saveExtLineFixLength() {
  const v = Number(extLineFixLength.value);
  if (!isFinite(v)) return;
  withUpdate((c) => { c.setExtLineFixLength(v); });
}

function saveDimLine1() {
  withUpdate((c) => { c.isdimsd1 = !dimLine1.value; });
}

function saveDimLine2() {
  withUpdate((c) => { c.isdimsd2 = !dimLine2.value; });
}

function saveExtLine1() {
  withUpdate((c) => { c.isdimse1 = !extLine1.value; });
}

function saveExtLine2() {
  withUpdate((c) => { c.isdimse2 = !extLine2.value; });
}
function saveDimPrefix() {
  withUpdate((c) => {
    const suffix = dimSuffix.value || '';
    const prefix = dimPrefix.value || '';
    c.dimpost = prefix + '<>' + suffix;
  });
}

function saveDimSuffix() {
  withUpdate((c) => {
    const prefix = dimPrefix.value || '';
    const suffix = dimSuffix.value || '';
    c.dimpost = prefix + '<>' + suffix;
  });
}

function saveDimTih() {
  withUpdate((c) => { c.dimtih = dimTih.value; });
}

// --- init ---
function fillFields() {
  const list = dims();
  if (list.length === 0) return;

  // 标注样式
  const sv = getUniformValue(list, d => d.getDimStyle()?.name ?? '', '');
  dimStyleName.value = sv as string;


  // 测量值
  const mv = getUniformValue(list, d => d.getMeasurement(true), '');
  measurement.value = mv as string;

  // 替代文字
  const at = getUniformValue(list, d => d.getPlaceholderText(), '');
  alternateText.value = at as string;

  // 文本大小
  textHeight.value = numToFix(getUniformValue(list, d => d.dimtxt, 0));

  // 箭头大小
  arrowSize.value = numToFix(getUniformValue(list, d => d.dimasz, 0));

  // 箭头1/2 - 保留原始值，不归一化
  arrow1.value = getUniformValue(list, d => d.getDimblk1(), '') as string;
  arrow2.value = getUniformValue(list, d => d.getDimblk2(), '') as string;

  // 全局标注比例：与 saveDimScale / setDimScale 一致，优先实体；样式 dimscale 为 0 时按 1 显示
  const dsScale = getUniformValue(list, readDimScaleForUI, 1);
  dimScale.value = dsScale === MULTI_VALUE_PLACEHOLDER ? dsScale : numToFix(dsScale as number);

  // 标注线性比例
  dimLfac.value = numToFix(getUniformValue(list, d => d.getDimLFac(), 1));
  // 文字偏移
  textOffset.value = numToFix(getUniformValue(list, d => d.dimgap, 0));

  // 文本位置
  const px = getUniformValue(list, d => d.getTextPosition().x, 0);
  positionX.value = typeof px === 'string' ? px : numToFix(px as number);
  const py = getUniformValue(list, d => d.getTextPosition().y, 0);
  positionY.value = typeof py === 'string' ? py : numToFix(py as number);

  // 尺寸界限
  dimExe.value = numToFix(getUniformValue(list, d => d.dimexe, 0));
  dimExo.value = numToFix(getUniformValue(list, d => d.dimexo, 0));

  // 固定尺寸界限
  const ef = getUniformValue(list, d => d.isExtLineFix(), false);
  extLineFix.value = typeof ef === 'boolean' ? ef : false;
  extLineFixLength.value = numToFix(getUniformValue(list, d => d.getExtLineFixLength(), 0));

  // 尺寸线/界线显示
  dimLine1.value = !(getUniformValue(list, d => d.isdimsd1, false) as boolean);
  dimLine2.value = !(getUniformValue(list, d => d.isdimsd2, false) as boolean);
  extLine1.value = !(getUniformValue(list, d => d.isdimse1, false) as boolean);
  extLine2.value = !(getUniformValue(list, d => d.isdimse2, false) as boolean);

  // 前缀后缀
  const dimpost = getUniformValue(list, d => d.dimpost, '') as string;
  if (dimpost && dimpost !== MULTI_VALUE_PLACEHOLDER && dimpost.includes('<>')) {
    const parts = dimpost.split('<>');
    dimPrefix.value = parts[0] || '';
    dimSuffix.value = parts.length > 1 ? parts[1] : '';
  }

  // 文字界内对齐
  dimTih.value = getUniformValue(list, d => d.dimtih, false) as boolean;

  // 样式列表
  try {
    const db = list[0].database?.();
    if (db) {
      const dsList = db.dimStyles();
      const sArr: string[] = [];
      for (let i = 0; i < dsList.size(); i++) {
        const s = dsList.get(i);
        if (s?.name) sArr.push(s.name);
      }
      styleList.value = sArr;
    }
  } catch (e) {
    console.warn('[DimensionItem] load lists error:', e);
  }
}

onMounted(async () => {
  Module.value = await getCADModule();
  fillFields();
});

watch(() => props.list, () => {
  fillFields();
}, { deep: true });
</script>

<style scoped>
/* select 使用 property-input 类时补充深色背景 */
select.property-input {
  appearance: none;
  background-color: #1E1E2F;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23858585' d='M2 4l4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 24px;
  cursor: pointer;
}

select.property-input option {
  background-color: #2D2D3F;
  color: #E0E0E0;
}

select.property-input:focus {
  background-color: #2D2D3F;
  outline: none;
  box-shadow: inset 0 0 0 1px #0e639c;
}
.arrow-select {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 2px 4px;
  cursor: pointer;
  position: relative;
  user-select: none;
}

.arrow-select:hover {
  background: #2d2d30;
}

:deep(.arrow-preview) {
  width: 40px;
  height: 16px;
  flex-shrink: 0;
}

.arrow-name {
  flex: 1;
  font-size: 12px;
  color: #cccccc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow-caret {
  color: #858585;
  font-size: 10px;
  flex-shrink: 0;
}

.arrow-dropdown {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  z-index: 100;
  background: #252526;
  border: 1px solid #3e3e42;
  max-height: 240px;
  overflow-y: auto;
}

.arrow-dropdown::-webkit-scrollbar { width: 4px; }
.arrow-dropdown::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 10px; }
.arrow-dropdown::-webkit-scrollbar-track { background: transparent; }

.arrow-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  cursor: pointer;
}

.arrow-option:hover {
  background: #094771;
}

.arrow-option.active {
  background: #0e639c;
}

.property-value {
  position: relative;
}
</style>
