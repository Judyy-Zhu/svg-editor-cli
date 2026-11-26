import { CommandProvider, CommandContext } from '../../plugin/interfaces/CommandProvider';
import { Command } from '../../commands/Command';
import { DirCommand } from './DirCommand';
import { DirectoryAccessor } from './DirectoryAccessor';

/**
 * Dir 命令提供者
 */
export class DirCommandProvider implements CommandProvider {
  constructor(private accessor: DirectoryAccessor) {}

  getCommandName(): string {
    return 'dir';
  }

  getHelpText(): string {
    return 'dir                       - List current directory contents';
  }

  validateArgs(args: string[]): boolean {
    // dir 命令不接受参数
    return args.length === 0;
  }

  createCommand(args: string[], context: CommandContext): Command | null {
    if (!this.validateArgs(args)) {
      throw new Error('dir command takes no arguments');
    }

    return new DirCommand(this.accessor);
  }
}
