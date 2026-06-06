<template>
  <div class="property-section">
    <div class="section-title">文字</div>
    <div class="property-list">
      <div class="property-item">
        <div class="property-label">内容</div>
        <div class="property-value">
          <input
            class="property-input"
            type="text"
            v-model="textContent"
            @blur="updateTextContent"
            :placeholder="textContent === MULTI_VALUE_PLACEHOLDER ? MULTI_VALUE_PLACEHOLDER : '输入文字内容'"
          />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">样式</div>
        <div class="property-value">
          <select class="property-select" v-model="textStyleName" @change="updateTextStyle">
            <option v-if="textStyleName === MULTI_VALUE_PLACEHOLDER" :value="MULTI_VALUE_PLACEHOLDER" disabled>{{ MULTI_VALUE_PLACEHOLDER }}</option>
            <option v-for="style in textStyleOptions" :key="style" :value="style">{{ style }}</option>
          </select>
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">对正(水平)</div>
        <div class="property-value">
          <select class="property-select" v-model="textHorzMode" @change="updateTextHorzMode">
            <option :value="MULTI_VALUE_PLACEHOLDER" disabled v-if="textHorzMode === MULTI_VALUE_PLACEHOLDER">{{ MULTI_VALUE_PLACEHOLDER }}</option>
            <option v-for="opt in textHorzModeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">对正(垂直)</div>
        <div class="property-value">
          <select class="property-select" v-model="textVertMode" @change="updateTextVertMode">
            <option :value="MULTI_VALUE_PLACEHOLDER" disabled v-if="textVertMode === MULTI_VALUE_PLACEHOLDER">{{ MULTI_VALUE_PLACEHOLDER }}</option>
            <option v-for="opt in textVertModeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">高度</div>
        <div class="property-value">
          <input class="property-input" type="number" step="any" v-model="textHeight" @blur="updateTextHeight" />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">旋转</div>
        <div class="property-value">
          <input class="property-input" type="number" step="any" v-model="textRotation" @blur="updateTextRotation" />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">宽度因子</div>
        <div class="property-value">
          <input class="property-input" type="number" step="any" v-model="textWidthFactor" @blur="updateTextWidthFactor" />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">文字对齐 X 坐标</div>
        <div class="property-value">
          <input class="property-input" type="number" step="any" v-model="textAlignX" @blur="updateTextAlign('x')" />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">文字对齐 Y 坐标</div>
        <div class="property-value">
          <input class="property-input" type="number" step="any" v-model="textAlignY" @blur="updateTextAlign('y')" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRaw, watch } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap, mxTextShape, mxDwgDatabase, TextVertMode, TextHorzMode, CommitFlag } from '@cad/lib/webcanvas';
import type { CADModule } from '@cad/types/cad';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
  module?: CADModule | null;
}>();

interface RawModule {
  CommitFlag: { Add: CommitFlag; Delete: CommitFlag; Update: CommitFlag; Nothing: CommitFlag };
  TextVertMode: { kTextBase: TextVertMode; kTextBottom: TextVertMode; kTextVertMid: TextVertMode; kTextTop: TextVertMode };
  TextHorzMode: { kTextLeft: TextHorzMode; kTextCenter: TextHorzMode; kTextRight: TextHorzMode; kTextAlign: TextHorzMode; kTextMid: TextHorzMode; kTextFit: TextHorzMode };
}

function getRawModule(): RawModule {
  return toRaw(props.module) as unknown as RawModule;
}

const fmt3 = (v: number | string): string => {
  const n = Number(v);
  if (!isFinite(n)) return String(v);
  return Math.abs(n) < 1e-9 ? '0' : n.toFixed(3);
};

const textContent = ref('');
const textStyleName = ref('');
const textStyleOptions = ref<string[]>([]);
const textHorzMode = ref<number | string>(0);
const textVertMode = ref<number | string>(0);
const textHeight = ref('');
const textRotation = ref('');
const textWidthFactor = ref('');
const textAlignX = ref('');
const textAlignY = ref('');

const textHorzModeOptions = [
  { value: 0, label: '左对齐' },
  { value: 1, label: '居中' },
  { value: 2, label: '右对齐' },
  { value: 3, label: '对齐' },
  { value: 4, label: '中间' },
  { value: 5, label: '适合' },
];

const textVertModeOptions = [
  { value: 0, label: '基线' },
  { value: 1, label: '底部' },
  { value: 2, label: '中间' },
  { value: 3, label: '顶部' },
];

function loadTextStyles(database: mxDwgDatabase): string[] {
  if (!props.module || !database) return [];
  const styles: string[] = [];
  try {
    const textStyles = database.textStyles();
    if (textStyles && textStyles.size() > 0) {
      for (let i = 0; i < textStyles.size(); i++) {
        const style = textStyles.get(i);
        if (style?.name) styles.push(style.name);
      }
    }
  } catch (e) {
    console.warn('加载文字样式失败:', e);
  }
  if (!styles.includes('Standard')) styles.unshift('Standard');
  return styles;
}

function loadData() {
  const shapes = props.list as mxTextShape[];
  if (!shapes || shapes.length === 0) return;

  try {
    const db = shapes[0].database?.();
    if (db) textStyleOptions.value = loadTextStyles(db);
  } catch (e) {
    console.warn('加载文字样式失败:', e);
  }

  const getMixed = <T>(picker: (s: mxTextShape) => T | undefined | null): T | string => {
    let value: T | undefined;
    for (const s of shapes) {
      try {
        const v = picker(s);
        if (v === undefined || v === null) continue;
        if (value !== undefined && value !== v) return MULTI_VALUE_PLACEHOLDER;
        value = v;
      } catch (e) { console.warn('[TextItem] getMixed error:', e); }
    }
    return value === undefined ? ('' as unknown as T) : value; // Emscripten enum 无法静态默认值
  };

  textContent.value = getMixed<string>((s) => s.text) as string;
  textStyleName.value = getMixed<string>((s) => s.textstylename) as string;

  const horz = getMixed<TextHorzMode>((s) => s.horzmode);
  textHorzMode.value = typeof horz === 'object' ? (horz as { value: number }).value : Number(horz);

  const vert = getMixed<TextVertMode>((s) => s.vermode);
  textVertMode.value = typeof vert === 'object' ? (vert as { value: number }).value : Number(vert);

  textHeight.value = fmt3(getMixed<number>((s) => s.textsize));
  textRotation.value = fmt3(getMixed<number>((s) => s.getRotation()));
  textWidthFactor.value = fmt3(getMixed<number>((s) => s.widthfactor));
  textAlignX.value = fmt3(getMixed<number>((s) => s.position?.x));
  textAlignY.value = fmt3(getMixed<number>((s) => s.position?.y));
}

function updateTextContent() {
  if (!props.cadMap || textContent.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = String(textContent.value ?? '').trim();
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.text = val;
      const db = s.database?.();
      if (db) db.commit(s, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
}

function updateTextStyle() {
  if (!props.cadMap || textStyleName.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = String(textStyleName.value || '').trim();
  if (!val) return;
  const rawModule = getRawModule();
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.textstylename = val;
      const db = s.database?.();
      if (db) db.commit(s, rawModule.CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
}

function updateTextHorzMode() {
  if (!props.cadMap || textHorzMode.value === MULTI_VALUE_PLACEHOLDER) return;
  const rawModule = getRawModule();
  const map: Record<number, TextHorzMode> = {
    0: rawModule.TextHorzMode.kTextLeft,
    1: rawModule.TextHorzMode.kTextCenter,
    2: rawModule.TextHorzMode.kTextRight,
    3: rawModule.TextHorzMode.kTextAlign,
    4: rawModule.TextHorzMode.kTextMid,
    5: rawModule.TextHorzMode.kTextFit,
  };
  const enumVal = map[Number(textHorzMode.value)];
  if (!enumVal) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.horzmode = enumVal;
      const db = s.database?.();
      if (db) db.commit(s, rawModule.CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
}

function updateTextVertMode() {
  if (!props.cadMap || textVertMode.value === MULTI_VALUE_PLACEHOLDER) return;
  const rawModule = getRawModule();
  const map: Record<number, TextVertMode> = {
    0: rawModule.TextVertMode.kTextBase,
    1: rawModule.TextVertMode.kTextBottom,
    2: rawModule.TextVertMode.kTextVertMid,
    3: rawModule.TextVertMode.kTextTop,
  };
  const enumVal = map[Number(textVertMode.value)];
  if (!enumVal) return;
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.vermode = enumVal;
      const db = s.database?.();
      if (db) db.commit(s, rawModule.CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
}

function updateTextHeight() {
  if (!props.cadMap || textHeight.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(textHeight.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.textsize = rounded;
      const db = s.database?.();
      if (db) db.commit(s, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
  textHeight.value = fmt3(rounded);
}

function updateTextRotation() {
  if (!props.cadMap || textRotation.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(textRotation.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  const rawModule = getRawModule();
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.setRotation(rounded);
      const db = s.database?.();
      if (db) db.commit(s, rawModule.CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
  textRotation.value = fmt3(rounded);
}

function updateTextWidthFactor() {
  if (!props.cadMap || textWidthFactor.value === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(textWidthFactor.value);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      s.widthfactor = rounded;
      const db = s.database?.();
      if (db) db.commit(s, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
  textWidthFactor.value = fmt3(rounded);
}

function updateTextAlign(axis: 'x' | 'y') {
  if (!props.cadMap) return;
  const rawVal = axis === 'x' ? textAlignX.value : textAlignY.value;
  if (rawVal === MULTI_VALUE_PLACEHOLDER) return;
  const val = Number(rawVal);
  if (!isFinite(val)) return;
  const rounded = Number(val.toFixed(3));
  props.cadMap.beginMacro();
  for (const s of props.list as mxTextShape[]) {
    try {
      if (!s.position) continue;
      if (axis === 'x') s.position.x = rounded; else s.position.y = rounded;
      const db = s.database?.();
      if (db) db.commit(s, getRawModule().CommitFlag.Update);
    } catch (e) { console.warn('[TextItem] update error:', e); }
  }
  props.cadMap.endMacro();
  props.cadMap.regen();
  if (axis === 'x') textAlignX.value = fmt3(rounded); else textAlignY.value = fmt3(rounded);
}

watch(() => props.list, loadData, { immediate: true });
</script>
