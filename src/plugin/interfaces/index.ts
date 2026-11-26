/**
 * 插件扩展点接口定义
 *
 * 本模块定义了插件系统的四个核心扩展点：
 * - ShapeProvider: 图形类型提供者
 * - CommandProvider: 命令提供者
 * - TreeDecorator: 树装饰器
 * - AttributeHandler: 属性处理器
 */

export * from './ShapeProvider';
export * from './CommandProvider';
export * from './TreeDecorator';
export * from './AttributeHandler';
