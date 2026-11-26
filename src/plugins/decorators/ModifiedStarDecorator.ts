import { TreeDecorator, TreeDecoratorContext, DocumentChangeEvent } from '../../plugin/interfaces/TreeDecorator';
import { Shape } from '../../core/Shape';

/**
 * Modified Star 装饰器
 * 为有未保存修改的文档的根节点添加星号标记
 *
 * Dirty 语义：采用"发生过编辑命令"的策略
 * - 执行编辑命令后，文档被标记为 dirty
 * - 保存后清除 dirty 标记
 * - undo 不会清除标记（因为仍然发生过编辑）
 */
export class ModifiedStarDecorator implements TreeDecorator {
  private isDirty: boolean = false;

  getName(): string {
    return 'modified-star';
  }

  decorate(shape: Shape, context: TreeDecoratorContext): string | null {
    // 只在根节点（svg）显示星号标记
    if (shape.id === 'svg' && this.isDirty) {
      return ' *';
    }
    return null;
  }

  onDocumentChange(event: DocumentChangeEvent): void {
    switch (event.type) {
      case 'edit':
        // 编辑事件：标记文档为 dirty
        this.isDirty = true;
        break;

      case 'save':
        // 保存事件：清除 dirty 标记
        this.isDirty = false;
        break;

      case 'load':
        // 加载事件：清除 dirty 标记
        this.isDirty = false;
        break;
    }
  }
}
