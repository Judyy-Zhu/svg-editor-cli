import { ShapeProvider, CommandProvider, TreeDecorator, AttributeHandler } from '../interfaces';
import { PluginContext } from './PluginContext';

/**
 * 插件注册信息
 */
interface RegistrationRecord {
  category: 'shapes' | 'commands' | 'decorators' | 'attributes';
  name: string;
}

/**
 * 插件注册中心
 * 管理所有扩展点的注册和查询
 */
export class PluginRegistry implements PluginContext {
  private shapeProviders: Map<string, ShapeProvider> = new Map();
  private commandProviders: Map<string, CommandProvider> = new Map();
  private treeDecorators: TreeDecorator[] = [];
  private attributeHandlers: AttributeHandler[] = [];

  // 用于回滚的临时注册记录
  private pendingRegistrations: RegistrationRecord[] = [];
  private inTransaction: boolean = false;

  /**
   * 开始事务
   * 在事务中的注册可以整体回滚
   */
  beginTransaction(): void {
    this.inTransaction = true;
    this.pendingRegistrations = [];
  }

  /**
   * 提交事务
   * 确认所有待注册项
   */
  commitTransaction(): void {
    this.inTransaction = false;
    this.pendingRegistrations = [];
  }

  /**
   * 回滚事务
   * 撤销所有待注册项
   */
  rollbackTransaction(): void {
    if (!this.inTransaction) {
      return;
    }

    // 按注册顺序的逆序回滚
    for (let i = this.pendingRegistrations.length - 1; i >= 0; i--) {
      const record = this.pendingRegistrations[i];
      switch (record.category) {
        case 'shapes':
          this.shapeProviders.delete(record.name);
          break;
        case 'commands':
          this.commandProviders.delete(record.name);
          break;
        case 'decorators':
          this.treeDecorators = this.treeDecorators.filter(d => d.getName() !== record.name);
          break;
        case 'attributes':
          this.attributeHandlers = this.attributeHandlers.filter(h => h.getName() !== record.name);
          break;
      }
    }

    this.inTransaction = false;
    this.pendingRegistrations = [];
  }

  /**
   * 注册图形提供者
   */
  registerShapeProvider(provider: ShapeProvider): void {
    const type = provider.getShapeType();

    if (this.shapeProviders.has(type)) {
      throw new Error(`duplicate registration: shapes/${type}`);
    }

    this.shapeProviders.set(type, provider);

    if (this.inTransaction) {
      this.pendingRegistrations.push({ category: 'shapes', name: type });
    }
  }

  /**
   * 注册命令提供者
   */
  registerCommandProvider(provider: CommandProvider): void {
    const name = provider.getCommandName();

    if (this.commandProviders.has(name)) {
      throw new Error(`duplicate registration: commands/${name}`);
    }

    this.commandProviders.set(name, provider);

    if (this.inTransaction) {
      this.pendingRegistrations.push({ category: 'commands', name });
    }
  }

  /**
   * 注册树装饰器
   */
  registerTreeDecorator(decorator: TreeDecorator): void {
    const name = decorator.getName();

    if (this.treeDecorators.some(d => d.getName() === name)) {
      throw new Error(`duplicate registration: decorators/${name}`);
    }

    this.treeDecorators.push(decorator);

    if (this.inTransaction) {
      this.pendingRegistrations.push({ category: 'decorators', name });
    }
  }

  /**
   * 注册属性处理器
   */
  registerAttributeHandler(handler: AttributeHandler): void {
    const name = handler.getName();

    if (this.attributeHandlers.some(h => h.getName() === name)) {
      throw new Error(`duplicate registration: attributes/${name}`);
    }

    this.attributeHandlers.push(handler);

    if (this.inTransaction) {
      this.pendingRegistrations.push({ category: 'attributes', name });
    }
  }

  /**
   * 获取图形提供者
   */
  getShapeProvider(type: string): ShapeProvider | undefined {
    return this.shapeProviders.get(type);
  }

  /**
   * 获取所有图形提供者
   */
  getAllShapeProviders(): ShapeProvider[] {
    return Array.from(this.shapeProviders.values());
  }

  /**
   * 获取命令提供者
   */
  getCommandProvider(name: string): CommandProvider | undefined {
    return this.commandProviders.get(name);
  }

  /**
   * 获取所有命令提供者
   */
  getAllCommandProviders(): CommandProvider[] {
    return Array.from(this.commandProviders.values());
  }

  /**
   * 获取所有树装饰器
   */
  getTreeDecorators(): TreeDecorator[] {
    return [...this.treeDecorators];
  }

  /**
   * 获取所有属性处理器
   */
  getAttributeHandlers(): AttributeHandler[] {
    return [...this.attributeHandlers];
  }

  /**
   * 清空所有注册（主要用于测试）
   */
  clear(): void {
    this.shapeProviders.clear();
    this.commandProviders.clear();
    this.treeDecorators = [];
    this.attributeHandlers = [];
    this.pendingRegistrations = [];
    this.inTransaction = false;
  }
}
