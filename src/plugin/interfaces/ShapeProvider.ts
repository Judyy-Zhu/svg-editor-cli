import { Shape } from '../../core/Shape';

/**
 * 图形提供者扩展点
 * 负责创建和解析特定类型的图形
 */
export interface ShapeProvider {
  /**
   * 返回该 provider 支持的图形类型名称
   * @returns 图形类型（如 "rect", "circle", "box"）
   */
  getShapeType(): string;

  /**
   * 创建图形实例
   * @param id 图形 ID
   * @param params 创建参数（依类型而定）
   * @returns 创建的图形实例
   */
  createShape(id: string, params: any[]): Shape;

  /**
   * 从 SVG 元素解析图形
   * @param element SVG 元素对象
   * @param id 图形 ID
   * @returns 解析出的图形实例，如果无法解析返回 null
   */
  parseFromSVG(element: any, id: string): Shape | null;

  /**
   * 判断是否能解析该 SVG 元素
   * @param element SVG 元素对象
   * @returns 如果能处理返回 true
   */
  canParse(element: any): boolean;
}
