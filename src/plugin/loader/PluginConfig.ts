/**
 * 插件配置接口
 */
export interface PluginConfig {
  /**
   * 插件模块名（如 "@svgframe/plugin-shape-box" 或 "./plugins/tree-star"）
   */
  module: string;

  /**
   * 是否启用（默认 true）
   */
  enabled?: boolean;

  /**
   * 插件选项
   */
  options?: Record<string, any>;
}

/**
 * 插件清单（package.json 中的 contributes）
 */
export interface PluginManifest {
  /**
   * 插件名称
   */
  name: string;

  /**
   * 贡献的扩展点
   */
  contributes?: {
    shapes?: string[];
    commands?: string[];
    decorators?: string[];
    attributes?: string[];
  };
}

/**
 * 插件模块接口
 */
export interface PluginModule {
  /**
   * 激活插件
   */
  activate(context: any): void;

  /**
   * 默认导出（用于配置装配）
   */
  default?: {
    activate(context: any): void;
  };
}
