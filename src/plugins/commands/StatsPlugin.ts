import { PluginContext } from '../../plugin/registry/PluginContext';
import { StatsCommandProvider } from './StatsCommandProvider';

/**
 * Stats 命令插件
 */
export function activate(context: PluginContext): void {
  context.registerCommandProvider(new StatsCommandProvider());
}

// 默认导出（用于配置装配）
export default { activate };
