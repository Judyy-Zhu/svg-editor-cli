/**
 * 目录条目类型
 */
export enum EntryType {
  FILE = 'FILE',
  DIRECTORY = 'DIR'
}

/**
 * 目录条目信息
 */
export interface DirectoryEntry {
  name: string;
  type: EntryType;
}

/**
 * 目录访问器接口（适配器模式的目标接口）
 *
 * 定义了访问文件系统的抽象接口，使得 DirCommand 可以独立于具体的文件系统实现。
 * 在适配器模式中，这是 Target 角色。
 */
export interface DirectoryAccessor {
  /**
   * 获取当前工作目录路径
   * @returns 当前工作目录的绝对路径
   */
  getCurrentDirectory(): string;

  /**
   * 列出目录内容
   * @param path 目录路径
   * @returns 目录条目数组
   * @throws 如果目录不存在或无法读取
   */
  listDirectory(path: string): DirectoryEntry[];

  /**
   * 检查路径是否存在
   * @param path 路径
   * @returns 如果路径存在返回 true
   */
  exists(path: string): boolean;

  /**
   * 检查路径是否为目录
   * @param path 路径
   * @returns 如果是目录返回 true
   */
  isDirectory(path: string): boolean;
}
