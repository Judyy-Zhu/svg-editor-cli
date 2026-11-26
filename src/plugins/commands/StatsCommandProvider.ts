import { CommandProvider, CommandContext } from '../../plugin/interfaces/CommandProvider';
import { Command } from '../../commands/Command';
import { StatsCommand } from './StatsCommand';

/**
 * Stats 命令提供者
 */
export class StatsCommandProvider implements CommandProvider {
  getCommandName(): string {
    return 'stats';
  }

  getHelpText(): string {
    return 'stats                     - Show shape statistics';
  }

  validateArgs(args: string[]): boolean {
    // stats 命令不接受参数
    return args.length === 0;
  }

  createCommand(args: string[], context: CommandContext): Command | null {
    if (!this.validateArgs(args)) {
      throw new Error('stats command takes no arguments');
    }

    if (!context.document) {
      throw new Error("no document. use 'init' or 'read' first");
    }

    return new StatsCommand(context.document);
  }
}
