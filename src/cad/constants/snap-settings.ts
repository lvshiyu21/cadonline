/** 与引擎 mxSnapSettings / SnapMode 对应的 UI 状态 */
export interface SnapModesState {
  intersections: boolean;
  endPoints: boolean;
  middlePoints: boolean;
  pointsOnEntity: boolean;
  snapExtension: boolean;
  centerPoints: boolean;
  grid: boolean;
  anchor: boolean;
  perpendicular: boolean;
  snapParallel: boolean;
}

/** 与参考界面一致的默认勾选 */
export const DEFAULT_SNAP_MODES_STATE: SnapModesState = {
  intersections: true,
  endPoints: true,
  middlePoints: true,
  pointsOnEntity: true,
  snapExtension: false,
  centerPoints: true,
  grid: false,
  anchor: false,
  perpendicular: true,
  snapParallel: false,
};

export const SNAP_SETTINGS_LEFT_COLUMN: { key: keyof SnapModesState; label: string }[] = [
  { key: 'intersections', label: '交点' },
  { key: 'endPoints', label: '端点' },
  { key: 'middlePoints', label: '中点' },
  { key: 'pointsOnEntity', label: '线上点' },
  { key: 'snapExtension', label: '延长线' },
];

export const SNAP_SETTINGS_RIGHT_COLUMN: { key: keyof SnapModesState; label: string }[] = [
  { key: 'centerPoints', label: '圆心' },
  { key: 'grid', label: '格网点' },
  { key: 'anchor', label: '锚点' },
  { key: 'perpendicular', label: '垂足' },
  { key: 'snapParallel', label: '平行线' },
];
