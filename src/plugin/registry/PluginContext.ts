import { ShapeProvider, CommandProvider, TreeDecorator, AttributeHandler } from '../interfaces';

/**
 * 插件上下文接口
 * 插件通过此接口向框架注册扩展点实现
 */
export interface PluginContext {
  /**
   * 注册图形提供者
   * @param provider 图形提供者实例
   */
  registerShapeProvider(provider: ShapeProvider): void;

  /**
   * 注册命令提供者
   * @param provider 命令提供者实例
   */
  registerCommandProvider(provider: CommandProvider): void;

  /**
   * 注册树装饰器
   * @param decorator 树装饰器实例
   */
  registerTreeDecorator(decorator: TreeDecorator): void;

  /**
   * 注册属性处理器
   * @param handler 属性处理器实例
   */
  registerAttributeHandler(handler: AttributeHandler): void;
}
