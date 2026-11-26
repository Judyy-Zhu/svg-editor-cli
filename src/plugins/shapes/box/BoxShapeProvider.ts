import { ShapeProvider } from '../../../plugin/interfaces/ShapeProvider';
import { Shape } from '../../../core/Shape';
import { Box } from './Box';
import { Group } from '../../../core/Group';

/**
 * Box 图形提供者
 */
export class BoxShapeProvider implements ShapeProvider {
  getShapeType(): string {
    return 'box';
  }

  createShape(id: string, params: any[]): Shape {
    // params: [x, y, width, height, labelText]
    const [x, y, width, height, labelText] = params;
    return new Box(id, x, y, width, height, labelText);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};

    // 检查是否有 data-kind="box"
    if (attrs['data-kind'] !== 'box') {
      // 降级为普通分组
      return new Group(id);
    }

    // 尝试解析 box 的子元素
    // 这里需要从子元素中找到 rect 和 text
    // 由于 SVGParser 会递归处理子元素，这里我们返回一个空的 Group
    // 实际的子元素会在 SVGParser 中被添加

    // 为了简化，当检测到 data-kind="box" 时，
    // 我们先返回一个普通 Group，然后在 SVGParser 解析完子元素后，
    // 再转换为 Box（如果可能的话）

    // 更简单的做法：如果缺少必要子元素，降级为普通分组
    return new Group(id);
  }

  canParse(element: any): boolean {
    return true;
  }
}
