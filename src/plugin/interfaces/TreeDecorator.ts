import { Shape } from '../../core/Shape';
import { Document } from '../../core/Document';

/**
 * 文档变化事件
 */
export interface DocumentChangeEvent {
  type: 'edit' | 'save' | 'load';
  affectedIds?: string[];
}

/**
 * 树装饰器上下文
 */
export interface TreeDecoratorContext {
  document: Document;
}

/**
 * 树装饰器扩展点
 * 为树形输出的每一行添加装饰标签
 */
export interface TreeDecorator {
  /**
   * 返回装饰器名称
   * @returns 装饰器名称（用于注册和日志）
   */
  getName(): string;

  /**
   * 为指定的图形生成装饰标签
   * @param shape 要装饰的图形
   * @param context 装饰器上下文
   * @returns 装饰字符串（如 "*", "(box)"），或 null 表示不装饰
   */
  decorate(shape: Shape, context: TreeDecoratorContext): string | null;

  /**
   * 通知装饰器文档状态变化（可选）
   * @param event 文档变化事件
   */
  onDocumentChange?(event: DocumentChangeEvent): void;
}
