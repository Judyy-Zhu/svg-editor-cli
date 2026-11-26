import { PluginContext } from '../../plugin/registry/PluginContext';
import { DirCommandProvider } from './DirCommandProvider';
import { NodeFsAdapter } from './NodeFsAdapter';

/**
 * Dir 命令插件
 * 使用 Node.js 文件系统适配器
 */
export function activate(context: PluginContext): void {
  const fsAdapter = new NodeFsAdapter();
  context.registerCommandProvider(new DirCommandProvider(fsAdapter));
}

// 默认导出（用于配置装配）
export default { activate };
