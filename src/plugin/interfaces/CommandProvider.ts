import { Command } from '../../commands/Command';
import { Document } from '../../core/Document';
import { CommandHistory } from '../../commands/CommandHistory';

/**
 * 命令执行上下文
 */
export interface CommandContext {
  document: Document | undefined;
  history: CommandHistory;
}

/**
 * 命令提供者扩展点
 * 负责创建和管理特定的命令
 */
export interface CommandProvider {
  /**
   * 返回命令名称
   * @returns 命令名（如 "stats", "dir"）
   */
  getCommandName(): string;

  /**
   * 返回命令的帮助文本
   * @returns 帮助文本（单行）
   */
  getHelpText(): string;

  /**
   * 创建命令实例
   * @param args 命令参数
   * @param context 命令执行上下文
   * @returns 命令实例，如果参数无效返回 null
   */
  createCommand(args: string[], context: CommandContext): Command | null;

  /**
   * 验证参数是否合法
   * @param args 命令参数
   * @returns 如果参数合法返回 true
   */
  validateArgs(args: string[]): boolean;
}
