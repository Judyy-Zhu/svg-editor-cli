import { AttributeHandler, AttributeContext, AttributeChange } from '../../../plugin/interfaces/AttributeHandler';
import { Shape } from '../../../core/Shape';
import { Box } from './Box';

/**
 * Box 属性处理器
 * 处理 box 的 fill 和 label 属性
 */
export class BoxAttributeHandler implements AttributeHandler {
  getName(): string {
    return 'box-attributes';
  }

  handles(shape: Shape, attr: string): boolean {
    // 只处理 Box 类型的图形的 fill 和 label 属性
    return shape instanceof Box && (attr === 'fill' || attr === 'label');
  }

  apply(shape: Shape, attr: string, value: string, context: AttributeContext): AttributeChange {
    const box = shape as Box;

    if (attr === 'fill') {
      return this.applyFill(box, value);
    } else if (attr === 'label') {
      return this.applyLabel(box, value);
    }

    throw new Error(`unknown attribute: ${attr}`);
  }

  /**
   * 应用 fill 属性到内部矩形
   */
  private applyFill(box: Box, value: string): AttributeChange {
    const rect = box.getRect();
    const oldFill = rect.fill;

    const redo = () => {
      rect.fill = value;
    };

    const undo = () => {
      rect.fill = oldFill;
    };

    redo(); // 执行修改

    return {
      description: `box#${box.id} fill set to ${value}`,
      undo,
      redo
    };
  }

  /**
   * 应用 label 属性到内部文本
   */
  private applyLabel(box: Box, value: string): AttributeChange {
    const label = box.getLabel();
    const oldContent = label.content;

    const redo = () => {
      label.content = value;
    };

    const undo = () => {
      label.content = oldContent;
    };

    redo(); // 执行修改

    return {
      description: `box#${box.id} label set to "${value}"`,
      undo,
      redo
    };
  }
}
