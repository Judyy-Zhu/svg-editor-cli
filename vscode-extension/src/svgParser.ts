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
      const parser = new xml2js.Parser({
        explicitArray: true,
        mergeAttrs: false
      });

      const result = await parser.parseStringPromise(content);

      if (!result.svg) {
        return null;
      }

      return this.parseNode('svg', result.svg[0]);
    } catch (error) {
      console.error('Failed to parse SVG:', error);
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
      if (node[childType]) {
        for (const child of node[childType]) {
          svgNode.children.push(this.parseNode(childType, child));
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
