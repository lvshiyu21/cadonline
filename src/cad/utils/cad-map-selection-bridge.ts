/**
 * mxCadMap 事件的前端转发：CADViewer 在 map 上监听并 emit，
 * AttributeBox / ObjectList 等订阅，避免再挂 mxApplication。
 *
 * - select_change
 * - clear_selection（取消选择）
 */

import type { mxCadMap, mxEventObject } from '@cad/lib/webcanvas';

export interface CadMapSelectChangePayload {
  map: mxCadMap | null;
  event: mxEventObject;
}

type SelectHandler = (payload: CadMapSelectChangePayload) => void;

const selectHandlers = new Set<SelectHandler>();

/** 订阅 select_change（由 CADViewer 驱动） */
export function subscribeCadMapSelectChange(handler: SelectHandler): () => void {
  selectHandlers.add(handler);
  return () => {
    selectHandlers.delete(handler);
  };
}

/** 由 CADViewer 调用 */
export function emitCadMapSelectChange(payload: CadMapSelectChangePayload): void {
  for (const h of selectHandlers) {
    try {
      h(payload);
    } catch (e) {
      console.error('[cad-map-selection-bridge] select_change', e);
    }
  }
}

export interface CadMapClearSelectionPayload {
  map: mxCadMap | null;
  event: mxEventObject;
}

type ClearHandler = (payload: CadMapClearSelectionPayload) => void;

const clearHandlers = new Set<ClearHandler>();

/** 订阅 clear_selection（由 CADViewer 驱动） */
export function subscribeCadMapClearSelection(handler: ClearHandler): () => void {
  clearHandlers.add(handler);
  return () => {
    clearHandlers.delete(handler);
  };
}

/** 由 CADViewer 调用 */
export function emitCadMapClearSelection(payload: CadMapClearSelectionPayload): void {
  for (const h of clearHandlers) {
    try {
      h(payload);
    } catch (e) {
      console.error('[cad-map-selection-bridge] clear_selection', e);
    }
  }
}
