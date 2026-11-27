import { CLI } from './cli/CLI';
import { PluginRegistry } from './plugin/registry/PluginRegistry';
import { PluginLoader } from './plugin/loader/PluginLoader';
import * as BuiltinShapesPlugin from './plugins/shapes/BuiltinShapesPlugin';
import * as StatsPlugin from './plugins/commands/StatsPlugin';
import * as DirPlugin from './plugins/commands/DirPlugin';
import * as BoxPlugin from './plugins/shapes/box/BoxPlugin';
import * as TreeDecoratorsPlugin from './plugins/decorators/TreeDecoratorsPlugin';
import * as path from 'path';

// 创建插件注册表
const registry = new PluginRegistry();

// 检查是否使用配置装配
const args = process.argv.slice(2);
const configIndex = args.indexOf('--config');

if (configIndex !== -1 && args[configIndex + 1]) {
  // 方式B：配置装配
  const configPath = args[configIndex + 1];
  const configDir = path.dirname(path.resolve(configPath));
  const loader = new PluginLoader(registry, configDir);

  console.log(`Loading plugins from config: ${configPath}`);
  loader.loadFromConfig(configPath);
} else {
  // 方式A：代码装配
  // 注册内置图形插件
  BuiltinShapesPlugin.activate(registry);

  // 注册命令插件
  StatsPlugin.activate(registry);
  DirPlugin.activate(registry);

  // 注册扩展图形插件
  BoxPlugin.activate(registry);

  // 注册树装饰器插件
  TreeDecoratorsPlugin.activate(registry);
}

// 创建并启动 CLI
const cli = new CLI(registry);
cli.start();
