import { Shape } from '../../core/Shape';
import { Document } from '../../core/Document';

/**
 * 属性处理上下文
 */
export interface AttributeContext {
  document: Document;

  /**
   * 获取指定 ID 的图形
   * @param id 图形 ID
   * @returns 图形实例，如果不存在返回 undefined
   */
  getShape(id: string): Shape | undefined;
}

/**
 * 属性变化记录
 * 用于支持 undo/redo
 */
export interface AttributeChange {
  /**
   * 变化描述
   */
  description: string;

  /**
   * 撤销操作
   */
  undo: () => void;

  /**
   * 重做操作
   */
  redo: () => void;
}

/**
 * 属性处理器扩展点
 * 定义特定图形的特定属性的处理逻辑
 */
export interface AttributeHandler {
  /**
   * 返回处理器名称
   * @returns 处理器名称（用于注册）
   */
  getName(): string;

  /**
   * 判断是否负责处理该图形的该属性
   * @param shape 目标图形
   * @param attr 属性名
   * @returns 如果负责处理返回 true
   */
  handles(shape: Shape, attr: string): boolean;

  /**
   * 执行属性修改
   * @param shape 目标图形
   * @param attr 属性名
   * @param value 属性值
   * @param context 属性处理上下文
   * @returns 属性变化记录（用于 undo/redo）
   * @throws 如果修改失败
   */
  apply(shape: Shape, attr: string, value: string, context: AttributeContext): AttributeChange;
}
