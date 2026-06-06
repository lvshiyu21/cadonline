/**
 * CAD 相关类型定义
 * 应用特定的类型，webcanvas.d.ts 中的类型直接从那里导入
 */

// 从 webcanvas.d.ts 重新导出需要的类型
export type { 
  mxPoint, 
  mxCadMap, 
  mxLayer,
  mxApplicationCallback,
  SwigDirector_mxApplicationCallback,
  mxIEventListener,
  mxEventObject,
  mxShapes,
  mxIShape,
  mxApplication,
  SwigDirector_mxIEventListener
} from '../lib/webcanvas.js';
import type { MainModule } from '@cad/lib/webcanvas';

// CADModule 类型映射到 webcanvas.d.ts 的 MainModule
export type CADModule = MainModule;

export interface Layer {
  name: string;
  visible: boolean;
  color?: string;
  isCurrent?: boolean;
  locked?: boolean;
  frozen?: boolean;
  linetype?: string;
  lineweight?: string;
  transparency?: number;
}

export interface ViewerState {
  isLoading: boolean;
  status: string;
  currentFile: string | null;
  layers: Layer[];
  selectedShape: mxIShape | null;
}

export interface CADViewerConfig {
  serverUrl: string;
  wasmModulePath: string;
  wasmPath: string;
}

