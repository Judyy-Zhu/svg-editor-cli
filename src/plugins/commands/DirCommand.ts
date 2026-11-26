import { Command } from '../../commands/Command';
import { DirectoryAccessor, EntryType } from './DirectoryAccessor';

/**
 * Dir 命令
 * 列出当前工作目录的内容
 */
export class DirCommand implements Command {
  constructor(private accessor: DirectoryAccessor) {}

  execute(): string {
    try {
      const currentDir = this.accessor.getCurrentDirectory();
      const entries = this.accessor.listDirectory(currentDir);

      if (entries.length === 0) {
        return '(empty directory)';
      }

      // 分离目录和文件
      const directories = entries.filter(e => e.type === EntryType.DIRECTORY);
      const files = entries.filter(e => e.type === EntryType.FILE);

      // 各自按名称排序
      directories.sort((a, b) => a.name.localeCompare(b.name));
      files.sort((a, b) => a.name.localeCompare(b.name));

      // 拼接输出
      const lines: string[] = [];

      for (const dir of directories) {
        lines.push(`[DIR]  ${dir.name}`);
      }

      for (const file of files) {
        lines.push(`[FILE] ${file.name}`);
      }

      return lines.join('\n');
    } catch (error: any) {
      const currentDir = this.accessor.getCurrentDirectory();
      return `error: cannot read directory: ${currentDir}`;
    }
  }

  undo(): string {
    // dir 命令不改变文档状态，不需要 undo
    throw new Error('dir command cannot be undone');
  }
}
