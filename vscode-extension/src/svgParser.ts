import * as xml2js from 'xml2js';

/**
 * SVG 节点信息
 */
export interface SvgNode {
  type: string;
  id: string;
  attributes: Record<string, any>;
  children: SvgNode[];
}

/**
 * SVG 统计信息
 */
export interface SvgStats {
  totalShapes: number;
  shapeTypes: Map<string, number>;
  containers: number;
}

/**
 * SVG 解析辅助类
 */
export class SvgParser {
  /**
   * 解析 SVG 内容
   */
  static async parse(content: string): Promise<SvgNode | null> {
    try {
      console.log('[SVG Parser] Starting parse, content length:', content.length);
      console.log('[SVG Parser] First 100 chars:', content.substring(0, 100));

      const parser = new xml2js.Parser({
        explicitArray: true,
        mergeAttrs: false
      });

      const result = await parser.parseStringPromise(content);
      console.log('[SVG Parser] Parse result keys:', result ? Object.keys(result) : 'null');

      if (!result) {
        console.log('[SVG Parser] Result is null/undefined');
        return null;
      }

      if (!result.svg) {
        console.log('[SVG Parser] result.svg is missing, available keys:', Object.keys(result));
        return null;
      }

      // xml2js 可能返回数组或对象，需要兼容处理
      const svgData = Array.isArray(result.svg) ? result.svg[0] : result.svg;
      console.log('[SVG Parser] svgData type:', Array.isArray(result.svg) ? 'array' : 'object');

      if (!svgData) {
        console.log('[SVG Parser] svgData is missing');
        return null;
      }

      console.log('[SVG Parser] Successfully parsed, calling parseNode');
      return this.parseNode('svg', svgData);
    } catch (error) {
      console.error('[SVG Parser] Failed to parse SVG:', error);
      return null;
    }
  }

  /**
   * 解析单个节点
   */
  private static parseNode(type: string, node: any): SvgNode {
    const attributes = node.$ || {};
    const id = attributes.id || '';

    const svgNode: SvgNode = {
      type,
      id,
      attributes,
      children: []
    };

    // 解析子节点
    const shapeTypes = ['rect', 'circle', 'ellipse', 'line', 'text', 'g'];
    for (const childType of shapeTypes) {
      if (node[childType] && Array.isArray(node[childType])) {
        for (const child of node[childType]) {
          if (child) {  // 确保 child 不是 null 或 undefined
            svgNode.children.push(this.parseNode(childType, child));
          }
        }
      }
    }

    return svgNode;
  }

  /**
   * 计算统计信息
   */
  static calculateStats(node: SvgNode): SvgStats {
    const stats: SvgStats = {
      totalShapes: 0,
      shapeTypes: new Map(),
      containers: 0
    };

    this.traverseNode(node, stats);

    return stats;
  }

  /**
   * 遍历节点收集统计
   */
  private static traverseNode(node: SvgNode, stats: SvgStats): void {
    // 跳过根 svg 节点
    if (node.type === 'svg') {
      for (const child of node.children) {
        this.traverseNode(child, stats);
      }
      return;
    }

    // 容器节点
    if (node.type === 'g') {
      stats.containers++;
      for (const child of node.children) {
        this.traverseNode(child, stats);
      }
    } else {
      // 叶子节点
      stats.totalShapes++;
      const count = stats.shapeTypes.get(node.type) || 0;
      stats.shapeTypes.set(node.type, count + 1);
    }
  }
}
