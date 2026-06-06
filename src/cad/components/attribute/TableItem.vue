<template>
  <div class="property-section">
    <div class="section-title">表格</div>
    <div class="property-list">
      <div class="property-item">
        <div class="property-label">行数</div>
        <div class="property-value">
          <input class="property-input" type="text" v-model="numRows" disabled />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">列数</div>
        <div class="property-value">
          <input class="property-input" type="text" v-model="numColumns" disabled />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">方向</div>
        <div class="property-value">
          <input class="property-input" type="text" v-model="directionLabel" disabled />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">表格宽度</div>
        <div class="property-value">
          <input class="property-input" type="text" v-model="tableWidth" disabled />
        </div>
      </div>
      <div class="property-item">
        <div class="property-label">表格高度</div>
        <div class="property-value">
          <input class="property-input" type="text" v-model="tableHeight" disabled />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, toRaw } from 'vue';
import { MULTI_VALUE_PLACEHOLDER } from '@cad/constants';
import type { mxIShape, mxCadMap } from '@cad/lib/webcanvas';

const props = defineProps<{
  list: mxIShape[];
  cadMap?: mxCadMap | null;
}>();

void props.cadMap;

const numRows = ref('');
const numColumns = ref('');
const directionLabel = ref('');
const tableWidth = ref('');
const tableHeight = ref('');

type AnyShape = mxIShape & Record<string, unknown>;

/** 合并实例与原型链上的可绑定名称（Emscripten 常把 getter 挂在 prototype 上） */
function allBindableNames(shape: mxIShape): string[] {
  const raw = toRaw(shape) as object;
  const names = new Set<string>();
  let p: object | null = raw;
  while (p && p !== Object.prototype) {
    for (const k of Object.getOwnPropertyNames(p)) {
      names.add(k);
    }
    p = Object.getPrototypeOf(p);
  }
  return [...names];
}

function readProp(shape: mxIShape, names: string[]): unknown {
  const raw = toRaw(shape) as AnyShape;
  for (const n of names) {
    if (n in raw && raw[n] !== undefined && raw[n] !== null) {
      const v = raw[n];
      if (typeof v === 'function') {
        try {
          return v.call(raw);
        } catch {
          /* ignore */
        }
      } else {
        return v;
      }
    }
    const fn = (shape as unknown as Record<string, () => unknown>)[n];
    if (typeof fn === 'function') {
      try {
        return fn.call(shape);
      } catch {
        /* ignore */
      }
    }
  }
  return undefined;
}

/** 行/列：非负整数；兼容 embind 容器 size()、数组 length */
function coerceGridCount(v: unknown): number | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === 'bigint') {
    const n = Number(v);
    if (!Number.isFinite(n)) return undefined;
    v = n;
  }
  if (typeof v === 'object' && v !== null) {
    const withSize = v as { size?: () => unknown };
    if (typeof withSize.size === 'function') {
      try {
        return coerceGridCount(withSize.size());
      } catch {
        /* ignore */
      }
    }
    if (Array.isArray(v)) {
      return coerceGridCount(v.length);
    }
  }
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return undefined;
  const i = Math.floor(n);
  if (Math.abs(n - i) > 1e-6 && n > 1) return undefined;
  return i;
}

const ROW_NAME_NOISE = /arrow|bytes|grow|browse|throw|narrow|borrow|shadow|browser|error|through|rowBytes|innerHTML/i;
const COL_NAME_NOISE = /arrow|color|columnchart|protocol|scroll|placeholder/i;

function looksLikeRowCountName(name: string): boolean {
  if (ROW_NAME_NOISE.test(name)) return false;
  if (!/row/i.test(name)) return false;
  return /(num|count|size|total|amount|n_|n$|get)/i.test(name) || /^m_[a-z]*row/i.test(name);
}

function looksLikeColumnCountName(name: string): boolean {
  if (COL_NAME_NOISE.test(name)) return false;
  if (!/col/i.test(name) && !/column/i.test(name)) return false;
  return /(num|count|size|total|amount|n_|n$|get)/i.test(name) || /^m_[a-z]*col/i.test(name);
}

function discoverGridCount(shape: mxIShape, kind: 'row' | 'col'): number | undefined {
  const priority =
    kind === 'row'
      ? [
          'numRows',
          'numrows',
          'rowCount',
          'rows',
          'm_numRows',
          'numberOfRows',
          'nRows',
          'getNumRows',
          'getRowCount',
          'num_rows',
          'row_count',
          'rowsCount',
          'rowSize',
          'verticalCellCount',
          'verticalCells',
        ]
      : [
          'numColumns',
          'numcolumns',
          'columnCount',
          'columns',
          'm_numColumns',
          'numberOfColumns',
          'nColumns',
          'getNumColumns',
          'getColumnCount',
          'num_cols',
          'col_count',
          'colsCount',
          'columnSize',
          'horizontalCellCount',
          'horizontalCells',
        ];

  for (const n of priority) {
    const v = readProp(shape, [n]);
    const c = coerceGridCount(v);
    if (c !== undefined) return c;
  }

  const pred = kind === 'row' ? looksLikeRowCountName : looksLikeColumnCountName;
  const candidates = allBindableNames(shape).filter(pred);
  candidates.sort((a, b) => a.length - b.length);
  for (const n of candidates) {
    const v = readProp(shape, [n]);
    const c = coerceGridCount(v);
    if (c !== undefined) return c;
  }
  return undefined;
}

function fmtNum(v: unknown): string {
  if (v === undefined || v === null) return '';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return Math.abs(n) < 1e-9 ? '0' : n.toFixed(4);
}

function fmtGridCount(n: number): string {
  return String(Math.max(0, Math.floor(n)));
}

function formatDirection(v: unknown): string {
  if (v === undefined || v === null || v === '') return '';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  if (n === 0) return '向下';
  if (n === 1) return '向上';
  return String(n);
}

function getMixed<T>(picker: (s: mxIShape) => T | undefined | null): T | string {
  let value: T | undefined;
  for (const s of props.list) {
    try {
      const v = picker(s);
      if (v === undefined || v === null) continue;
      if (value !== undefined && value !== v) return MULTI_VALUE_PLACEHOLDER;
      value = v;
    } catch (e) {
      console.warn('[TableItem] getMixed error:', e);
    }
  }
  return value === undefined ? ('' as unknown as T) : value;
}

function loadData() {
  if (!props.list?.length) return;

  const rows = getMixed<number>((s) => {
    try {
      (toRaw(s) as AnyShape).ensureShapeExtension?.();
    } catch {
      /* ignore */
    }
    return discoverGridCount(s, 'row');
  });
  if (rows === MULTI_VALUE_PLACEHOLDER) numRows.value = MULTI_VALUE_PLACEHOLDER;
  else numRows.value = typeof rows === 'number' && Number.isFinite(rows) ? fmtGridCount(rows) : '';

  const cols = getMixed<number>((s) => {
    try {
      (toRaw(s) as AnyShape).ensureShapeExtension?.();
    } catch {
      /* ignore */
    }
    return discoverGridCount(s, 'col');
  });
  if (cols === MULTI_VALUE_PLACEHOLDER) numColumns.value = MULTI_VALUE_PLACEHOLDER;
  else numColumns.value = typeof cols === 'number' && Number.isFinite(cols) ? fmtGridCount(cols) : '';

  const dir = getMixed<number>((s) => {
    const v = readProp(s, ['flowDirection', 'direction', 'tableDirection', 'flowdirection']);
    return typeof v === 'number' ? v : v !== undefined ? Number(v) : undefined;
  });
  if (dir === MULTI_VALUE_PLACEHOLDER) directionLabel.value = MULTI_VALUE_PLACEHOLDER;
  else if (typeof dir === 'number' && Number.isFinite(dir)) directionLabel.value = formatDirection(dir);
  else directionLabel.value = '';

  const w = getMixed<number>((s) => {
    const fromProp = readProp(s, ['tableWidth', 'width', 'totalWidth']);
    if (fromProp !== undefined && fromProp !== null && Number.isFinite(Number(fromProp))) {
      return Number(fromProp);
    }
    try {
      return s.bounds().width;
    } catch {
      return undefined;
    }
  });
  if (w === MULTI_VALUE_PLACEHOLDER) tableWidth.value = MULTI_VALUE_PLACEHOLDER;
  else tableWidth.value = typeof w === 'number' && Number.isFinite(w) ? fmtNum(w) : '';

  const h = getMixed<number>((s) => {
    const fromProp = readProp(s, ['tableHeight', 'height', 'totalHeight']);
    if (fromProp !== undefined && fromProp !== null && Number.isFinite(Number(fromProp))) {
      return Number(fromProp);
    }
    try {
      return s.bounds().height;
    } catch {
      return undefined;
    }
  });
  if (h === MULTI_VALUE_PLACEHOLDER) tableHeight.value = MULTI_VALUE_PLACEHOLDER;
  else tableHeight.value = typeof h === 'number' && Number.isFinite(h) ? fmtNum(h) : '';
}

watch(() => props.list, loadData, { immediate: true, deep: true });
</script>

<style scoped>
/* 区块样式与 TextItem 一致，由父级 property-section / property-list 控制 */
</style>
