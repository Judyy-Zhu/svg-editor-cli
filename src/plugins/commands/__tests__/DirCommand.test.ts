import { DirCommand } from '../DirCommand';
import { DirectoryAccessor, DirectoryEntry, EntryType } from '../DirectoryAccessor';

/**
 * Mock DirectoryAccessor 用于测试
 */
class MockDirectoryAccessor implements DirectoryAccessor {
  constructor(
    private currentDir: string,
    private entries: DirectoryEntry[],
    private shouldThrow: boolean = false
  ) {}

  getCurrentDirectory(): string {
    return this.currentDir;
  }

  listDirectory(path: string): DirectoryEntry[] {
    if (this.shouldThrow) {
      throw new Error('Permission denied');
    }
    return this.entries;
  }

  exists(path: string): boolean {
    return true;
  }

  isDirectory(path: string): boolean {
    return true;
  }
}

describe('DirCommand', () => {
  describe('空目录', () => {
    it('应该返回 (empty directory)', () => {
      const accessor = new MockDirectoryAccessor('/test', []);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe('(empty directory)');
    });
  });

  describe('只有文件的目录', () => {
    it('应该按名称排序列出文件', () => {
      const entries: DirectoryEntry[] = [
        { name: 'readme.txt', type: EntryType.FILE },
        { name: 'config.json', type: EntryType.FILE },
        { name: 'package.json', type: EntryType.FILE }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe(
        '[FILE] config.json\n' +
        '[FILE] package.json\n' +
        '[FILE] readme.txt'
      );
    });

    it('应该正确格式化单个文件', () => {
      const entries: DirectoryEntry[] = [
        { name: 'test.txt', type: EntryType.FILE }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe('[FILE] test.txt');
    });
  });

  describe('只有目录的目录', () => {
    it('应该按名称排序列出目录', () => {
      const entries: DirectoryEntry[] = [
        { name: 'src', type: EntryType.DIRECTORY },
        { name: 'dist', type: EntryType.DIRECTORY },
        { name: 'node_modules', type: EntryType.DIRECTORY }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe(
        '[DIR]  dist\n' +
        '[DIR]  node_modules\n' +
        '[DIR]  src'
      );
    });

    it('应该正确格式化单个目录', () => {
      const entries: DirectoryEntry[] = [
        { name: 'src', type: EntryType.DIRECTORY }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe('[DIR]  src');
    });
  });

  describe('混合目录和文件', () => {
    it('应该先列出目录（排序），再列出文件（排序）', () => {
      const entries: DirectoryEntry[] = [
        { name: 'readme.txt', type: EntryType.FILE },
        { name: 'src', type: EntryType.DIRECTORY },
        { name: 'package.json', type: EntryType.FILE },
        { name: 'dist', type: EntryType.DIRECTORY },
        { name: 'config.json', type: EntryType.FILE }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      // 目录在前，文件在后，各自按名称排序
      expect(result).toBe(
        '[DIR]  dist\n' +
        '[DIR]  src\n' +
        '[FILE] config.json\n' +
        '[FILE] package.json\n' +
        '[FILE] readme.txt'
      );
    });

    it('应该正确处理包含特殊字符的文件名', () => {
      const entries: DirectoryEntry[] = [
        { name: '.gitignore', type: EntryType.FILE },
        { name: '.github', type: EntryType.DIRECTORY },
        { name: 'README.md', type: EntryType.FILE }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe(
        '[DIR]  .github\n' +
        '[FILE] .gitignore\n' +
        '[FILE] README.md'
      );
    });
  });

  describe('错误处理', () => {
    it('应该捕获异常并返回错误消息', () => {
      const accessor = new MockDirectoryAccessor('/test/no-permission', [], true);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      expect(result).toBe('error: cannot read directory: /test/no-permission');
    });
  });

  describe('排序行为', () => {
    it('应该使用字母顺序（locale-aware）排序', () => {
      const entries: DirectoryEntry[] = [
        { name: 'zebra.txt', type: EntryType.FILE },
        { name: 'apple.txt', type: EntryType.FILE },
        { name: 'Banana.txt', type: EntryType.FILE },
        { name: 'cherry.txt', type: EntryType.FILE }
      ];
      const accessor = new MockDirectoryAccessor('/test', entries);
      const cmd = new DirCommand(accessor);
      const result = cmd.execute();

      // localeCompare 会进行字母排序
      expect(result).toBe(
        '[FILE] apple.txt\n' +
        '[FILE] Banana.txt\n' +
        '[FILE] cherry.txt\n' +
        '[FILE] zebra.txt'
      );
    });
  });

  describe('undo 行为', () => {
    it('应该抛出错误，因为 dir 命令不能 undo', () => {
      const accessor = new MockDirectoryAccessor('/test', []);
      const cmd = new DirCommand(accessor);

      expect(() => cmd.undo()).toThrow('dir command cannot be undone');
    });
  });
});
