/**
 * CAD 通用工具类
 * 将 C++ 侧 JsCadMap::getFeature 的拾取逻辑迁移到前端，使用静态函数实现
 */

import type {
  mxBlockReferenceShape,
  mxCadMap,
  mxIShape,
  mxPoint,
  mxRect,
  mxShapes,
} from '@cad/lib/webcanvas';
 
import { getCADModuleSync } from './cad-module-manager';

export class CadUtils {
  /**
   * 基于地图坐标点拾取最近的几何实体
   * 对应 C++ 中 JsCadMap::_getFeature / getFeature 的逻辑
   *
   * @param module   已加载的 WASM 模块实例
   * @param map      CAD 地图对象
   * @param mapPos   地图坐标系中的拾取点
   * @param predicate 过滤函数，可选。返回 true 表示该图形参与拾取
   */
  static getFeature(
    map: mxCadMap | null,
    mapPos: mxPoint,
    predicate?: (shape: mxIShape) => boolean,
  ): mxIShape | null {
    const module = getCADModuleSync();
    if (!module || !map) {
      return null;
    }
   
    const db = map.database();
    if (!db) {
      return null;
    }

    // 与 C++ 中的实现保持一致：6 像素 / 缩放比例
    const distance = 6.0 / map.viewScale();

    // 使用 mxRect::fromCenter 构造查询矩形
    const queryRect: mxRect = module.mxRect.fromCenter(mapPos, distance);

    // 先通过数据库做一次范围查询
    const queryFeatures: mxShapes = db.getFeatures(queryRect);
    if (!queryFeatures || queryFeatures.size() === 0) {
      return null;
    }

    // 展开查询到的图形，并对块引用做一次递归展开
    const queryShapes: mxIShape[] = [];
    const count = queryFeatures.size();
    for (let i = 0; i < count; i++) {
      const shape = queryFeatures.get(i);
      if (!shape) continue;

      if (shape.type() === module.ShapeType.eBlockReference) {
        const subShapes = this._queryFeatureByBlock(
          shape as mxBlockReferenceShape,
          queryRect,
        );
        queryShapes.push(...subShapes);
      } else {
        queryShapes.push(shape);
      }
    }

    if (queryShapes.length === 0) {
      return null;
    }

    // 与 C++ 实现保持一致的最近距离选择逻辑
    let minDistance = distance;
    const maxDistance = minDistance;
    let resultShape: mxIShape | null = null;

    for (const shape of queryShapes) {
      if (!shape.isVisible()) {
        continue;
      }

      const layerName = shape.layername;
      const layer = layerName ? db.getLayer(layerName) : null;
      if (!layer || layer.isVisible()) {
        continue;
      }

      if (predicate && !predicate(shape)) {
        continue;
      }

      const dis = shape.getDistanceTo(mapPos, true, maxDistance);
      if (dis <= minDistance) {
        resultShape = shape;
        minDistance = dis;
      }
    }

    return resultShape;
  }

  /**
   * 递归查询块引用内部的图形（前端实现版）
   * 对应 C++ 中 JsCadMap::_queryFeaureByBlock
   */
  private static _queryFeatureByBlock(
    blockShape: mxBlockReferenceShape,
    rect: mxRect,
  ): mxIShape[] {
    const result: mxIShape[] = [];
    let module = getCADModuleSync();
    if (!module) {
      return result;
    }
    const shapes: mxShapes = blockShape.getShapes(rect);
    if (!shapes) {
      return result;
    }

   
    const count = shapes.size();
    for (let i = 0; i < count; i++) {
      const subShape = shapes.get(i);
      if (!subShape) continue;
      
       
      if (subShape.type()===module?.ShapeType.eBlockReference) {
        // 递归展开内部块
        const inner = this._queryFeatureByBlock(
          subShape  as mxBlockReferenceShape,
          rect,
        );
        result.push(...inner);
      } else {
        result.push(subShape);
      }
    }

    return result;
  }
}

