import { PluginContext } from '../../../plugin/registry/PluginContext';
import { BoxShapeProvider } from './BoxShapeProvider';
import { BoxAttributeHandler } from './BoxAttributeHandler';

/**
 * Box 图形插件
 */
export function activate(context: PluginContext): void {
  context.registerShapeProvider(new BoxShapeProvider());
  context.registerAttributeHandler(new BoxAttributeHandler());
}

// 默认导出（用于配置装配）
export default { activate };
