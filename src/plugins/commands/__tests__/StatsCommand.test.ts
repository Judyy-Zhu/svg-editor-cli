import { StatsCommand } from '../StatsCommand';
import { Document } from '../../../core/Document';
import { Rect } from '../../../core/Rect';
import { Circle } from '../../../core/Circle';
import { Text } from '../../../core/Text';
import { Group } from '../../../core/Group';

describe('StatsCommand', () => {
  let document: Document;

  beforeEach(() => {
    document = new Document(800, 600);
  });

  describe('空文档统计', () => {
    it('应该返回 total 0, containers 0', () => {
      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('(total 0, containers 0)');
    });
  });

  describe('单个图形统计', () => {
    it('应该统计单个矩形', () => {
      const rect = new Rect('r1', 10, 10, 100, 50);
      document.addShape(rect);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 1  (total 1, containers 0)');
    });

    it('应该统计单个圆形', () => {
      const circle = new Circle('c1', 100, 100, 30);
      document.addShape(circle);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('circle: 1  (total 1, containers 0)');
    });
  });

  describe('多个图形统计', () => {
    it('应该统计多个不同类型的图形', () => {
      const rect1 = new Rect('r1', 10, 10, 100, 50);
      const rect2 = new Rect('r2', 20, 20, 50, 30);
      const circle = new Circle('c1', 100, 100, 30);
      const text = new Text('t1', 50, 50, 'Hello');

      document.addShape(rect1);
      document.addShape(rect2);
      document.addShape(circle);
      document.addShape(text);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 2  circle: 1  text: 1  (total 4, containers 0)');
    });

    it('应该统计相同类型的多个图形', () => {
      const rect1 = new Rect('r1', 10, 10, 100, 50);
      const rect2 = new Rect('r2', 20, 20, 50, 30);
      const rect3 = new Rect('r3', 30, 30, 80, 40);

      document.addShape(rect1);
      document.addShape(rect2);
      document.addShape(rect3);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 3  (total 3, containers 0)');
    });
  });

  describe('包含容器的统计', () => {
    it('应该统计包含一个分组的文档', () => {
      const group = new Group('g1');
      const rect = new Rect('r1', 10, 10, 100, 50);
      group.addChild(rect);
      document.addShape(group);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 1  (total 1, containers 1)');
    });

    it('应该统计嵌套分组', () => {
      const outerGroup = new Group('g1');
      const innerGroup = new Group('g2');
      const rect = new Rect('r1', 10, 10, 100, 50);

      innerGroup.addChild(rect);
      outerGroup.addChild(innerGroup);
      document.addShape(outerGroup);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      // 两个分组都应该被统计
      expect(result).toBe('rect: 1  (total 1, containers 2)');
    });

    it('应该统计包含多个图形的分组', () => {
      const group = new Group('g1');
      const rect1 = new Rect('r1', 10, 10, 100, 50);
      const rect2 = new Rect('r2', 20, 20, 50, 30);
      const circle = new Circle('c1', 100, 100, 30);

      group.addChild(rect1);
      group.addChild(rect2);
      group.addChild(circle);
      document.addShape(group);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 2  circle: 1  (total 3, containers 1)');
    });

    it('应该统计混合场景：分组内外都有图形', () => {
      // 分组外的图形
      const rect1 = new Rect('r1', 10, 10, 100, 50);
      document.addShape(rect1);

      // 分组内的图形
      const group = new Group('g1');
      const rect2 = new Rect('r2', 20, 20, 50, 30);
      const circle = new Circle('c1', 100, 100, 30);
      const text = new Text('t1', 50, 50, 'Hello');

      group.addChild(rect2);
      group.addChild(circle);
      document.addShape(group);

      // 再添加一个分组外的图形
      document.addShape(text);

      const cmd = new StatsCommand(document);
      const result = cmd.execute();

      expect(result).toBe('rect: 2  circle: 1  text: 1  (total 4, containers 1)');
    });
  });

  describe('undo 行为', () => {
    it('应该抛出错误，因为 stats 命令不能 undo', () => {
      const cmd = new StatsCommand(document);

      expect(() => cmd.undo()).toThrow('stats command cannot be undone');
    });
  });
});
