import * as fs from 'fs';
import { parseString } from 'xml2js';
import { Document } from '../core/Document';
import { Group } from '../core/Group';
import { Shape } from '../core/Shape';
import { PluginRegistry } from '../plugin/registry/PluginRegistry';

export class SVGParser {
  private warnings: string[] = [];
  private idCounter: Map<string, number> = new Map();

  constructor(private registry: PluginRegistry) {}

  parse(filePath: string): { document: Document, warnings: string[] } {
    this.warnings = [];
    this.idCounter.clear();

    const content = fs.readFileSync(filePath, 'utf-8');
    let document: Document | null = null;

    parseString(content, (err, result) => {
      if (err) {
        throw new Error(`cannot read file: ${filePath}`);
      }

      const svg = result.svg;
      const width = parseInt(svg.$.width || '800');
      const height = parseInt(svg.$.height || '600');

      document = new Document(width, height);
      document.filePath = filePath;

      // 解析所有子元素
      for (const key in svg) {
        if (key !== '$' && key !== 'xmlns') {
          const elements = svg[key];
          if (Array.isArray(elements)) {
            for (const elem of elements) {
              const shape = this.parseElement(key, elem);
              if (shape) {
                document.addShape(shape);
              }
            }
          }
        }
      }
    });

    if (!document) {
      throw new Error(`cannot read file: ${filePath}`);
    }

    return { document, warnings: this.warnings };
  }

  private parseElement(tag: string, elem: any, parentGroup?: Group): Shape | null {
    const attrs = elem.$ || {};
    let id = attrs.id;

    // 自动生成ID
    if (!id) {
      id = this.generateId(tag);
      this.warnings.push(`assigned id ${id} to unnamed <${tag}>`);
    }

    try {
      // 尝试所有注册的 ShapeProvider
      const providers = this.registry.getAllShapeProviders();

      for (const provider of providers) {
        if (provider.getShapeType() === tag && provider.canParse(elem)) {
          const shape = provider.parseFromSVG(elem, id);

          if (!shape) {
            continue;
          }

          // 如果是容器（Group 或其他容器类型），需要递归解析子元素
          if (shape.isContainer()) {
            const group = shape as Group;

            // 递归解析子元素
            for (const childTag in elem) {
              if (childTag !== '$' && childTag !== '_') {
                const children = elem[childTag];
                if (Array.isArray(children)) {
                  for (const child of children) {
                    const childShape = this.parseElement(childTag, child, group);
                    if (childShape) {
                      group.addChild(childShape);
                    }
                  }
                }
              }
            }
          }

          return shape;
        }
      }

      // 没有找到合适的 provider
      return null;
    } catch (error) {
      this.warnings.push(`failed to parse <${tag}> with id ${id}: ${error}`);
      return null;
    }
  }

  private generateId(tag: string): string {
    const count = (this.idCounter.get(tag) || 0) + 1;
    this.idCounter.set(tag, count);
    return `${tag}${count}`;
  }
}
