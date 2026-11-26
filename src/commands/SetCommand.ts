import { Command } from './Command';
import { Document } from '../core/Document';
import { PluginRegistry } from '../plugin/registry/PluginRegistry';
import { AttributeContext, AttributeChange } from '../plugin/interfaces/AttributeHandler';

export class SetCommand implements Command {
  private oldValue?: string;
  private attributeChange?: AttributeChange;

  constructor(
    private document: Document,
    private id: string,
    private attr: string,
    private value: string,
    private registry: PluginRegistry
  ) {}

  execute(): string {
    const shape = this.document.getShape(this.id);
    if (!shape) {
      throw new Error(`no such shape: ${this.id}`);
    }

    // 尝试使用 AttributeHandler
    const handlers = this.registry.getAttributeHandlers();
    for (const handler of handlers) {
      if (handler.handles(shape, this.attr)) {
        const context: AttributeContext = {
          document: this.document,
          getShape: (id: string) => this.document.getShape(id)
        };

        try {
          this.attributeChange = handler.apply(shape, this.attr, this.value, context);
          return this.attributeChange.description;
        } catch (error: any) {
          throw new Error(`attribute handler failed: ${error.message}`);
        }
      }
    }

    // 回退到默认的属性设置
    this.oldValue = shape.getAttribute(this.attr);
    shape.setAttribute(this.attr, this.value);
    return `${shape.getType()}#${this.id} updated: ${this.attr}="${this.value}"`;
  }

  undo(): string {
    // 如果使用了 AttributeHandler
    if (this.attributeChange) {
      this.attributeChange.undo();
      return `undone: ${this.attributeChange.description}`;
    }

    // 否则使用旧值恢复
    const shape = this.document.getShape(this.id);
    if (!shape) {
      throw new Error(`no such shape: ${this.id}`);
    }

    if (this.oldValue !== undefined) {
      shape.setAttribute(this.attr, this.oldValue);
      return `${shape.getType()}#${this.id} updated: ${this.attr}="${this.oldValue}"`;
    } else {
      return `${shape.getType()}#${this.id} ${this.attr} unchanged`;
    }
  }
}
