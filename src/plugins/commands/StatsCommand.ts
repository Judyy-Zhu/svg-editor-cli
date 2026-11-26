import { Command } from '../../commands/Command';
import { Document } from '../../core/Document';
import { Shape } from '../../core/Shape';
import { Group } from '../../core/Group';

/**
 * Stats 命令
 * 统计文档中各类型图形的数量
 */
export class StatsCommand implements Command {
  constructor(private document: Document) {}

  execute(): string {
    const stats = this.collectStats();
    return this.formatStats(stats);
  }

  undo(): string {
    // stats 命令不改变文档状态，不需要 undo
    throw new Error('stats command cannot be undone');
  }

  /**
   * 收集统计信息
   */
  private collectStats(): { types: Map<string, number>; totalLeaves: number; containers: number } {
    const types = new Map<string, number>();
    let totalLeaves = 0;
    let containers = 0;

    const root = this.document.getRoot();

    // 深度优先遍历
    const traverse = (shape: Shape) => {
      if (shape.isContainer()) {
        const group = shape as Group;

        // 根 SVG 不计入容器数
        if (shape.id !== 'svg') {
          containers++;
        }

        // 递归遍历子节点
        for (const child of group.children) {
          traverse(child);
        }
      } else {
        // 叶子节点
        const type = shape.getType();
        types.set(type, (types.get(type) || 0) + 1);
        totalLeaves++;
      }
    };

    // 从根节点的子节点开始遍历
    if (root.isContainer()) {
      const group = root as Group;
      for (const child of group.children) {
        traverse(child);
      }
    }

    return { types, totalLeaves, containers };
  }

  /**
   * 格式化统计结果
   */
  private formatStats(stats: { types: Map<string, number>; totalLeaves: number; containers: number }): string {
    if (stats.totalLeaves === 0 && stats.containers === 0) {
      return '(total 0, containers 0)';
    }

    const parts: string[] = [];

    // 按首次出现顺序输出（Map 保持插入顺序）
    for (const [type, count] of stats.types) {
      parts.push(`${type}: ${count}`);
    }

    parts.push(`(total ${stats.totalLeaves}, containers ${stats.containers})`);

    return parts.join('  ');
  }
}
