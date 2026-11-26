import * as fs from 'fs';
import * as path from 'path';
import { DirectoryAccessor, DirectoryEntry, EntryType } from './DirectoryAccessor';

/**
 * Node.js 文件系统适配器（适配器模式的适配器）
 *
 * 将 Node.js 的 fs 模块适配到 DirectoryAccessor 接口。
 * 在适配器模式中，这是 Adapter 角色，fs 模块是 Adaptee。
 */
export class NodeFsAdapter implements DirectoryAccessor {
  getCurrentDirectory(): string {
    return process.cwd();
  }

  listDirectory(dirPath: string): DirectoryEntry[] {
    if (!this.exists(dirPath)) {
      throw new Error(`directory does not exist: ${dirPath}`);
    }

    if (!this.isDirectory(dirPath)) {
      throw new Error(`not a directory: ${dirPath}`);
    }

    try {
      const entries = fs.readdirSync(dirPath);
      const result: DirectoryEntry[] = [];

      for (const name of entries) {
        // 跳过 . 和 ..
        if (name === '.' || name === '..') {
          continue;
        }

        const fullPath = path.join(dirPath, name);
        let type: EntryType;

        try {
          const stats = fs.statSync(fullPath);
          type = stats.isDirectory() ? EntryType.DIRECTORY : EntryType.FILE;
        } catch (error) {
          // 如果无法获取文件信息（例如符号链接断开），默认为文件
          type = EntryType.FILE;
        }

        result.push({ name, type });
      }

      return result;
    } catch (error: any) {
      throw new Error(`cannot read directory: ${error.message}`);
    }
  }

  exists(filePath: string): boolean {
    try {
      fs.accessSync(filePath);
      return true;
    } catch {
      return false;
    }
  }

  isDirectory(filePath: string): boolean {
    try {
      const stats = fs.statSync(filePath);
      return stats.isDirectory();
    } catch {
      return false;
    }
  }
}
