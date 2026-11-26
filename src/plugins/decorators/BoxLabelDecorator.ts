import { TreeDecorator, TreeDecoratorContext } from '../../plugin/interfaces/TreeDecorator';
import { Shape } from '../../core/Shape';
import { Box } from '../shapes/box/Box';

/**
 * Box Label 装饰器
 * 为 box 类型的容器添加 (box) 标注
 */
export class BoxLabelDecorator implements TreeDecorator {
  getName(): string {
    return 'box-label';
  }

  decorate(shape: Shape, context: TreeDecoratorContext): string | null {
    if (shape instanceof Box) {
      return ' (box)';
    }
    return null;
  }
}
