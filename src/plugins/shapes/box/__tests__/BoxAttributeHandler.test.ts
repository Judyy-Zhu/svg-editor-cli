import { BoxAttributeHandler } from '../BoxAttributeHandler';
import { Box } from '../Box';
import { Rect } from '../../../../core/Rect';
import { AttributeContext } from '../../../../plugin/interfaces/AttributeHandler';
import { Document } from '../../../../core/Document';

/**
 * Mock AttributeContext 用于测试
 */
class MockAttributeContext implements AttributeContext {
  constructor(public document: Document) {}

  getShape(id: string) {
    return this.document.getShape(id);
  }
}

describe('BoxAttributeHandler', () => {
  let handler: BoxAttributeHandler;
  let box: Box;
  let context: AttributeContext;
  let document: Document;

  beforeEach(() => {
    handler = new BoxAttributeHandler();
    box = new Box('b1', 100, 100, 150, 80, 'Start');
    document = new Document(800, 600);
    context = new MockAttributeContext(document);
  });

  describe('getName', () => {
    it('应该返回处理器名称', () => {
      expect(handler.getName()).toBe('box-attributes');
    });
  });

  describe('handles', () => {
    it('应该处理 Box 类型的 fill 属性', () => {
      expect(handler.handles(box, 'fill')).toBe(true);
    });

    it('应该处理 Box 类型的 label 属性', () => {
      expect(handler.handles(box, 'label')).toBe(true);
    });

    it('不应该处理 Box 类型的其他属性', () => {
      expect(handler.handles(box, 'x')).toBe(false);
      expect(handler.handles(box, 'y')).toBe(false);
      expect(handler.handles(box, 'width')).toBe(false);
      expect(handler.handles(box, 'stroke')).toBe(false);
    });

    it('不应该处理非 Box 类型的图形', () => {
      const rect = new Rect('r1', 10, 10, 100, 50);
      expect(handler.handles(rect, 'fill')).toBe(false);
      expect(handler.handles(rect, 'label')).toBe(false);
    });
  });

  describe('apply - fill 属性', () => {
    it('应该将 fill 属性传播到内部矩形', () => {
      const rect = box.getRect();
      const oldFill = rect.fill;

      const change = handler.apply(box, 'fill', 'red', context);

      // 验证 fill 已修改
      expect(rect.fill).toBe('red');

      // 验证描述
      expect(change.description).toBe('box#b1 fill set to red');
    });

    it('应该支持 undo 操作', () => {
      const rect = box.getRect();
      const oldFill = rect.fill;

      const change = handler.apply(box, 'fill', 'blue', context);

      // 执行后 fill 应该是 'blue'
      expect(rect.fill).toBe('blue');

      // undo 后应该恢复原值
      change.undo();
      expect(rect.fill).toBe(oldFill);
    });

    it('应该支持 redo 操作', () => {
      const rect = box.getRect();
      const oldFill = rect.fill;

      const change = handler.apply(box, 'fill', 'green', context);

      // undo
      change.undo();
      expect(rect.fill).toBe(oldFill);

      // redo 后应该再次变为 'green'
      change.redo();
      expect(rect.fill).toBe('green');
    });

    it('应该支持多次 undo/redo', () => {
      const rect = box.getRect();
      const oldFill = rect.fill;

      const change = handler.apply(box, 'fill', 'yellow', context);

      // undo -> redo -> undo -> redo
      change.undo();
      expect(rect.fill).toBe(oldFill);

      change.redo();
      expect(rect.fill).toBe('yellow');

      change.undo();
      expect(rect.fill).toBe(oldFill);

      change.redo();
      expect(rect.fill).toBe('yellow');
    });
  });

  describe('apply - label 属性', () => {
    it('应该将 label 属性传播到内部文本', () => {
      const label = box.getLabel();
      const oldContent = label.content;

      const change = handler.apply(box, 'label', 'End', context);

      // 验证 content 已修改
      expect(label.content).toBe('End');

      // 验证描述
      expect(change.description).toBe('box#b1 label set to "End"');
    });

    it('应该支持 undo 操作', () => {
      const label = box.getLabel();
      const oldContent = label.content;

      const change = handler.apply(box, 'label', 'Process', context);

      // 执行后 content 应该是 'Process'
      expect(label.content).toBe('Process');

      // undo 后应该恢复原值
      change.undo();
      expect(label.content).toBe(oldContent);
    });

    it('应该支持 redo 操作', () => {
      const label = box.getLabel();
      const oldContent = label.content;

      const change = handler.apply(box, 'label', 'Task', context);

      // undo
      change.undo();
      expect(label.content).toBe(oldContent);

      // redo 后应该再次变为 'Task'
      change.redo();
      expect(label.content).toBe('Task');
    });

    it('应该支持包含特殊字符的标签', () => {
      const label = box.getLabel();

      const change = handler.apply(box, 'label', 'Hello "World"', context);

      expect(label.content).toBe('Hello "World"');
      expect(change.description).toBe('box#b1 label set to "Hello "World""');
    });

    it('应该支持空字符串标签', () => {
      const label = box.getLabel();

      const change = handler.apply(box, 'label', '', context);

      expect(label.content).toBe('');
      expect(change.description).toBe('box#b1 label set to ""');
    });
  });

  describe('apply - 未知属性', () => {
    it('应该抛出错误', () => {
      expect(() => {
        handler.apply(box, 'unknown', 'value', context);
      }).toThrow('unknown attribute: unknown');
    });
  });

  describe('集成场景', () => {
    it('应该支持连续修改不同属性', () => {
      const rect = box.getRect();
      const label = box.getLabel();

      // 修改 fill
      const change1 = handler.apply(box, 'fill', 'red', context);
      expect(rect.fill).toBe('red');

      // 修改 label
      const change2 = handler.apply(box, 'label', 'Modified', context);
      expect(label.content).toBe('Modified');

      // undo label
      change2.undo();
      expect(label.content).toBe('Start');
      expect(rect.fill).toBe('red'); // fill 不受影响

      // undo fill
      change1.undo();
      expect(rect.fill).not.toBe('red');
    });

    it('应该支持同一属性的多次修改', () => {
      const rect = box.getRect();
      const originalFill = rect.fill;

      // 第一次修改
      const change1 = handler.apply(box, 'fill', 'red', context);
      expect(rect.fill).toBe('red');

      // 第二次修改
      const change2 = handler.apply(box, 'fill', 'blue', context);
      expect(rect.fill).toBe('blue');

      // undo 第二次修改
      change2.undo();
      expect(rect.fill).toBe('red'); // 恢复到 'red'

      // undo 第一次修改
      change1.undo();
      expect(rect.fill).toBe(originalFill); // 恢复到原始值
    });
  });
});
