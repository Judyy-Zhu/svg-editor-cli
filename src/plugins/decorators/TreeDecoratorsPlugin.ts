import { PluginContext } from '../../plugin/registry/PluginContext';
import { ModifiedStarDecorator } from './ModifiedStarDecorator';
import { BoxLabelDecorator } from './BoxLabelDecorator';

/**
 * 树装饰器插件
 */
export function activate(context: PluginContext): void {
  context.registerTreeDecorator(new ModifiedStarDecorator());
  context.registerTreeDecorator(new BoxLabelDecorator());
}

// 默认导出（用于配置装配）
export default { activate };
