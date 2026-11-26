import { Command } from './Command';
import { Document } from '../core/Document';
import { Shape } from '../core/Shape';
import { PluginRegistry } from '../plugin/registry/PluginRegistry';

export class CreateCommand implements Command {
  private shape?: Shape;

  constructor(
    private document: Document,
    private type: string,
    private id: string,
    private params: any[],
    private registry: PluginRegistry,
    private containerId?: string
  ) {}

  execute(): string {
    this.shape = this.createShape();
    this.document.addShape(this.shape, this.containerId);

    const containerInfo = this.containerId ? ` in ${this.type}#${this.containerId}` : '';
    return `${this.type}#${this.id} created${containerInfo}`;
  }

  undo(): string {
    this.document.removeShape(this.id);
    return `${this.type}#${this.id} removed`;
  }

  private createShape(): Shape {
    const provider = this.registry.getShapeProvider(this.type);

    if (!provider) {
      throw new Error(`unknown shape type: ${this.type} (is the plugin loaded?)`);
    }

    return provider.createShape(this.id, this.params);
  }
}
