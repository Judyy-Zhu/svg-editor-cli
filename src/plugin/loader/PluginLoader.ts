import * as fs from 'fs';
import * as path from 'path';
import { PluginRegistry } from '../registry/PluginRegistry';
import { PluginConfig, PluginManifest, PluginModule } from './PluginConfig';

/**
 * 插件加载器
 * 从配置文件加载插件
 */
export class PluginLoader {
  constructor(
    private registry: PluginRegistry,
    private configDir: string
  ) {}

  /**
   * 从配置文件加载所有插件
   */
  loadFromConfig(configPath: string): void {
    // 读取配置文件
    let config: { plugins?: PluginConfig[] };

    try {
      const content = fs.readFileSync(configPath, 'utf-8');
      config = JSON.parse(content);
    } catch (error: any) {
      console.error('error: invalid plugin config');
      return;
    }

    if (!config.plugins || !Array.isArray(config.plugins)) {
      return;
    }

    // 按顺序加载每个插件
    for (const pluginConfig of config.plugins) {
      // 跳过禁用的插件
      if (pluginConfig.enabled === false) {
        continue;
      }

      this.loadPlugin(pluginConfig);
    }
  }

  /**
   * 加载单个插件
   */
  private loadPlugin(config: PluginConfig): void {
    const modulePath = this.resolveModulePath(config.module);

    // 1. 加载模块
    let module: PluginModule;
    try {
      module = require(modulePath);
    } catch (error: any) {
      if (error.code === 'MODULE_NOT_FOUND') {
        console.error(`error: plugin not found: ${config.module}`);
      } else {
        console.error(`error: plugin failed to load: ${config.module} (${error.message})`);
      }
      return;
    }

    // 2. 检查默认导出
    const activate = module.default?.activate || module.activate;
    if (!activate || typeof activate !== 'function') {
      console.error(`error: plugin has no default export: ${config.module}`);
      return;
    }

    // 3. 读取插件清单（可选）
    const manifest = this.loadManifest(modulePath);

    // 4. 开始事务
    this.registry.beginTransaction();

    // 5. 激活插件
    try {
      activate(this.registry);
    } catch (error: any) {
      this.registry.rollbackTransaction();
      console.error(`error: plugin failed to activate: ${config.module} (${error.message})`);
      return;
    }

    // 6. 验证清单一致性（如果有清单）
    if (manifest && manifest.contributes) {
      const validation = this.validateManifest(manifest);
      if (!validation.valid) {
        this.registry.rollbackTransaction();
        console.error(`error: plugin manifest mismatch: ${manifest.name} (${validation.message})`);
        return;
      }
    }

    // 7. 提交事务
    this.registry.commitTransaction();
  }

  /**
   * 解析模块路径
   */
  private resolveModulePath(moduleName: string): string {
    // 相对路径：以 ./ 或 ../ 开头
    if (moduleName.startsWith('./') || moduleName.startsWith('../')) {
      return path.resolve(this.configDir, moduleName);
    }

    // 包名：直接返回
    return moduleName;
  }

  /**
   * 加载插件清单（package.json）
   */
  private loadManifest(modulePath: string): PluginManifest | null {
    try {
      // 尝试加载 package.json
      let pkgPath: string;

      if (modulePath.endsWith('.js') || modulePath.endsWith('.ts')) {
        // 文件路径：在同一目录查找 package.json
        pkgPath = path.join(path.dirname(modulePath), 'package.json');
      } else {
        // 包名：require 会解析到 node_modules
        pkgPath = require.resolve(`${modulePath}/package.json`);
      }

      const content = fs.readFileSync(pkgPath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      return null;
    }
  }

  /**
   * 验证清单一致性
   */
  private validateManifest(manifest: PluginManifest): { valid: boolean; message?: string } {
    const contributes = manifest.contributes || {};

    // 获取事务中实际注册的内容
    const pending = this.registry.getPendingRegistrations();
    const registered: Record<string, Set<string>> = {
      shapes: new Set(),
      commands: new Set(),
      decorators: new Set(),
      attributes: new Set()
    };

    for (const item of pending) {
      registered[item.category]?.add(item.name);
    }

    // 比较声明和实际注册
    for (const category of ['shapes', 'commands', 'decorators', 'attributes'] as const) {
      const declared = new Set(contributes[category] || []);
      const actual = registered[category] || new Set();

      // 检查声明的是否都被注册了
      const declaredArray = Array.from(declared);
      const actualArray = Array.from(actual);

      if (declaredArray.length !== actualArray.length) {
        return {
          valid: false,
          message: `declared: ${declaredArray.join(', ') || 'none'}, registered: ${actualArray.join(', ') || 'none'}`
        };
      }

      for (const item of declared) {
        if (!actual.has(item)) {
          return {
            valid: false,
            message: `declared: ${declaredArray.join(', ')}, registered: ${actualArray.join(', ')}`
          };
        }
      }
    }

    return { valid: true };
  }
}
