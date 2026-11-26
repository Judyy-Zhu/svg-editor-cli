import { ShapeProvider } from '../../plugin/interfaces/ShapeProvider';
import { Shape } from '../../core/Shape';
import { Rect } from '../../core/Rect';
import { Circle } from '../../core/Circle';
import { Ellipse } from '../../core/Ellipse';
import { Line } from '../../core/Line';
import { Text } from '../../core/Text';
import { Group } from '../../core/Group';
import { PluginContext } from '../../plugin/registry/PluginContext';

/**
 * 矩形图形提供者
 */
class RectProvider implements ShapeProvider {
  getShapeType(): string {
    return 'rect';
  }

  createShape(id: string, params: any[]): Shape {
    const [x, y, w, h, fill] = params;
    return new Rect(id, x, y, w, h, fill);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};
    return new Rect(
      id,
      parseFloat(attrs.x || '0'),
      parseFloat(attrs.y || '0'),
      parseFloat(attrs.width || '0'),
      parseFloat(attrs.height || '0'),
      attrs.fill,
      attrs.stroke,
      attrs['stroke-width'] ? parseFloat(attrs['stroke-width']) : undefined
    );
  }

  canParse(element: any): boolean {
    return true; // rect 总是可以解析
  }
}

/**
 * 圆形图形提供者
 */
class CircleProvider implements ShapeProvider {
  getShapeType(): string {
    return 'circle';
  }

  createShape(id: string, params: any[]): Shape {
    const [cx, cy, r, fill] = params;
    return new Circle(id, cx, cy, r, fill);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};
    return new Circle(
      id,
      parseFloat(attrs.cx || '0'),
      parseFloat(attrs.cy || '0'),
      parseFloat(attrs.r || '0'),
      attrs.fill,
      attrs.stroke,
      attrs['stroke-width'] ? parseFloat(attrs['stroke-width']) : undefined
    );
  }

  canParse(element: any): boolean {
    return true;
  }
}

/**
 * 椭圆图形提供者
 */
class EllipseProvider implements ShapeProvider {
  getShapeType(): string {
    return 'ellipse';
  }

  createShape(id: string, params: any[]): Shape {
    const [cx, cy, rx, ry, fill] = params;
    return new Ellipse(id, cx, cy, rx, ry, fill);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};
    return new Ellipse(
      id,
      parseFloat(attrs.cx || '0'),
      parseFloat(attrs.cy || '0'),
      parseFloat(attrs.rx || '0'),
      parseFloat(attrs.ry || '0'),
      attrs.fill,
      attrs.stroke,
      attrs['stroke-width'] ? parseFloat(attrs['stroke-width']) : undefined
    );
  }

  canParse(element: any): boolean {
    return true;
  }
}

/**
 * 直线图形提供者
 */
class LineProvider implements ShapeProvider {
  getShapeType(): string {
    return 'line';
  }

  createShape(id: string, params: any[]): Shape {
    const [x1, y1, x2, y2, stroke] = params;
    return new Line(id, x1, y1, x2, y2, stroke);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};
    return new Line(
      id,
      parseFloat(attrs.x1 || '0'),
      parseFloat(attrs.y1 || '0'),
      parseFloat(attrs.x2 || '0'),
      parseFloat(attrs.y2 || '0'),
      attrs.stroke,
      attrs['stroke-width'] ? parseFloat(attrs['stroke-width']) : undefined
    );
  }

  canParse(element: any): boolean {
    return true;
  }
}

/**
 * 文本图形提供者
 */
class TextProvider implements ShapeProvider {
  getShapeType(): string {
    return 'text';
  }

  createShape(id: string, params: any[]): Shape {
    const [x, y, content] = params;
    return new Text(id, x, y, content);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    const attrs = element.$ || {};
    const content = element._ || '';
    return new Text(
      id,
      parseFloat(attrs.x || '0'),
      parseFloat(attrs.y || '0'),
      content,
      attrs.fill,
      attrs.stroke,
      attrs['stroke-width'] ? parseFloat(attrs['stroke-width']) : undefined
    );
  }

  canParse(element: any): boolean {
    return true;
  }
}

/**
 * 分组图形提供者
 */
class GroupProvider implements ShapeProvider {
  getShapeType(): string {
    return 'g';
  }

  createShape(id: string, params: any[]): Shape {
    return new Group(id);
  }

  parseFromSVG(element: any, id: string): Shape | null {
    return new Group(id);
  }

  canParse(element: any): boolean {
    return true;
  }
}

/**
 * 内置图形插件
 * 注册所有六种内置图形类型
 */
export function activate(context: PluginContext): void {
  context.registerShapeProvider(new RectProvider());
  context.registerShapeProvider(new CircleProvider());
  context.registerShapeProvider(new EllipseProvider());
  context.registerShapeProvider(new LineProvider());
  context.registerShapeProvider(new TextProvider());
  context.registerShapeProvider(new GroupProvider());
}

// 默认导出（用于配置装配）
export default { activate };
