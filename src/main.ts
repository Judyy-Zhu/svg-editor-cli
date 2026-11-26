import { CLI } from './cli/CLI';
import { PluginRegistry } from './plugin/registry/PluginRegistry';
import * as BuiltinShapesPlugin from './plugins/shapes/BuiltinShapesPlugin';
import * as StatsPlugin from './plugins/commands/StatsPlugin';
import * as DirPlugin from './plugins/commands/DirPlugin';
import * as BoxPlugin from './plugins/shapes/box/BoxPlugin';
import * as TreeDecoratorsPlugin from './plugins/decorators/TreeDecoratorsPlugin';

// 创建插件注册表
const registry = new PluginRegistry();

// 注册内置图形插件
BuiltinShapesPlugin.activate(registry);

// 注册命令插件
StatsPlugin.activate(registry);
DirPlugin.activate(registry);

// 注册扩展图形插件
BoxPlugin.activate(registry);

// 注册树装饰器插件
TreeDecoratorsPlugin.activate(registry);

// 创建并启动 CLI
const cli = new CLI(registry);
cli.start();
