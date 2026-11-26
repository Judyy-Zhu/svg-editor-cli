import { Group } from '../../../core/Group';
import { Rect } from '../../../core/Rect';
import { Text } from '../../../core/Text';
import { Shape } from '../../../core/Shape';

/**
 * Box 图形
 * 包含一个矩形和一个文本的复合容器
 */
export class Box extends Group {
  private rect: Rect;
  private label: Text;

  constructor(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    labelText: string
  ) {
    super(id);

    // 创建内部矩形（默认无填充）
    this.rect = new Rect(`${id}-rect`, x, y, width, height);

    // 创建内部文本（居中位置）
    const textX = x + width / 2;
    const textY = y + height / 2 + 5; // 稍微偏下以视觉居中
    this.label = new Text(`${id}-label`, textX, textY, labelText);

    // 添加为子元素
    this.addChild(this.rect);
    this.addChild(this.label);
  }

  /**
   * 获取内部矩形
   */
  getRect(): Rect {
    return this.rect;
  }

  /**
   * 获取内部文本
   */
  getLabel(): Text {
    return this.label;
  }

  /**
   * 重写 getType 以标识为 box
   */
  override getType(): string {
    return 'box';
  }

  /**
   * 重写 clone 方法
   */
  override clone(): Shape {
    const cloned = new Box(
      this.id,
      this.rect.x,
      this.rect.y,
      this.rect.width,
      this.rect.height,
      this.label.content
    );

    // 复制矩形的属性
    if (this.rect.fill) cloned.rect.fill = this.rect.fill;
    if (this.rect.stroke) cloned.rect.stroke = this.rect.stroke;
    if (this.rect.strokeWidth) cloned.rect.strokeWidth = this.rect.strokeWidth;

    return cloned;
  }

  /**
   * 重写 toSVG 以添加 data-kind 属性
   */
  override toSVG(): string {
    let svg = `<g id="${this.id}" data-kind="box">\n`;
    for (const child of this.children) {
      svg += '  ' + child.toSVG() + '\n';
    }
    svg += '</g>';
    return svg;
  }
}
