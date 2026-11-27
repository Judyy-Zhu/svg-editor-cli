import { PluginLoader } from '../PluginLoader';
import { PluginRegistry } from '../../registry/PluginRegistry';
import * as fs from 'fs';
import * as path from 'path';

describe('PluginLoader', () => {
  let registry: PluginRegistry;
  let loader: PluginLoader;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    registry = new PluginRegistry();
    loader = new PluginLoader(registry, __dirname);

    // Mock console.error 来验证错误消息
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('配置文件解析', () => {
    it('应该处理不存在的配置文件', () => {
      const configPath = path.join(__dirname, 'non-existent-config.json');

      loader.loadFromConfig(configPath);

      expect(consoleErrorSpy).toHaveBeenCalledWith('error: invalid plugin config');
    });

    it('应该处理格式错误的 JSON 配置', () => {
      // 创建临时的格式错误的配置文件
      const configPath = path.join(__dirname, 'invalid-config.json');
      fs.writeFileSync(configPath, '{invalid json}', 'utf-8');

      try {
        loader.loadFromConfig(configPath);
        expect(consoleErrorSpy).toHaveBeenCalledWith('error: invalid plugin config');
      } finally {
        // 清理
        fs.unlinkSync(configPath);
      }
    });

    it('应该处理没有 plugins 字段的配置', () => {
      const configPath = path.join(__dirname, 'no-plugins-config.json');
      fs.writeFileSync(configPath, '{"other": "field"}', 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 不应该有错误，只是不加载任何插件
        expect(consoleErrorSpy).not.toHaveBeenCalled();
      } finally {
        fs.unlinkSync(configPath);
      }
    });

    it('应该处理 plugins 不是数组的配置', () => {
      const configPath = path.join(__dirname, 'invalid-plugins-config.json');
      fs.writeFileSync(configPath, '{"plugins": "not-array"}', 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 不应该有错误，只是不加载任何插件
        expect(consoleErrorSpy).not.toHaveBeenCalled();
      } finally {
        fs.unlinkSync(configPath);
      }
    });
  });

  describe('插件加载失败场景', () => {
    it('应该处理模块不存在的情况', () => {
      const configPath = path.join(__dirname, 'test-config.json');
      const config = {
        plugins: [
          { module: './non-existent-plugin', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('error: plugin not found: ./non-existent-plugin')
        );
      } finally {
        fs.unlinkSync(configPath);
      }
    });

    it('应该跳过 enabled: false 的插件', () => {
      const configPath = path.join(__dirname, 'disabled-config.json');
      const config = {
        plugins: [
          { module: './non-existent-plugin', enabled: false }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 不应该尝试加载，所以不应该有错误
        expect(consoleErrorSpy).not.toHaveBeenCalled();
      } finally {
        fs.unlinkSync(configPath);
      }
    });

    it('应该处理没有默认导出的模块', () => {
      // 创建一个没有默认导出的测试模块
      const testModulePath = path.join(__dirname, 'no-export-plugin.js');
      fs.writeFileSync(testModulePath, 'module.exports = {};', 'utf-8');

      const configPath = path.join(__dirname, 'no-export-config.json');
      const config = {
        plugins: [
          { module: './no-export-plugin.js', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('error: plugin has no default export')
        );
      } finally {
        fs.unlinkSync(configPath);
        fs.unlinkSync(testModulePath);
        // 清理 require 缓存
        delete require.cache[require.resolve('./no-export-plugin.js')];
      }
    });

    it('应该处理激活失败的插件', () => {
      // 创建一个激活时抛出异常的测试模块
      const testModulePath = path.join(__dirname, 'failing-plugin.js');
      fs.writeFileSync(testModulePath, `
        module.exports.activate = function(registry) {
          throw new Error('Activation failed');
        };
      `, 'utf-8');

      const configPath = path.join(__dirname, 'failing-config.json');
      const config = {
        plugins: [
          { module: './failing-plugin.js', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('error: plugin failed to activate')
        );
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Activation failed')
        );
      } finally {
        fs.unlinkSync(configPath);
        fs.unlinkSync(testModulePath);
        delete require.cache[require.resolve('./failing-plugin.js')];
      }
    });

    it('应该处理重复注册', () => {
      // 创建一个会导致重复注册的测试模块
      const testModulePath = path.join(__dirname, 'duplicate-plugin.js');
      fs.writeFileSync(testModulePath, `
        module.exports.activate = function(registry) {
          registry.registerShapeProvider({
            getShapeType: () => 'test-shape',
            createShape: () => null,
            parseFromSVG: () => null,
            canParse: () => false
          });
          // 尝试再次注册相同的类型
          registry.registerShapeProvider({
            getShapeType: () => 'test-shape',
            createShape: () => null,
            parseFromSVG: () => null,
            canParse: () => false
          });
        };
      `, 'utf-8');

      const configPath = path.join(__dirname, 'duplicate-config.json');
      const config = {
        plugins: [
          { module: './duplicate-plugin.js', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 应该有重复注册的错误（由 PluginRegistry 抛出）
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('error: plugin failed to activate')
        );
      } finally {
        fs.unlinkSync(configPath);
        fs.unlinkSync(testModulePath);
        delete require.cache[require.resolve('./duplicate-plugin.js')];
      }
    });
  });

  describe('事务机制', () => {
    it('激活失败时应该回滚注册', () => {
      // 创建一个部分注册然后失败的插件
      const testModulePath = path.join(__dirname, 'partial-plugin.js');
      fs.writeFileSync(testModulePath, `
        module.exports.activate = function(registry) {
          registry.registerShapeProvider({
            getShapeType: () => 'test-partial',
            createShape: () => null,
            parseFromSVG: () => null,
            canParse: () => false
          });
          throw new Error('Failed after registration');
        };
      `, 'utf-8');

      const configPath = path.join(__dirname, 'partial-config.json');
      const config = {
        plugins: [
          { module: './partial-plugin.js', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 应该有激活失败的错误
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('error: plugin failed to activate')
        );

        // 注册应该被回滚，所以不应该能找到 test-partial
        expect(registry.getShapeProvider('test-partial')).toBeUndefined();
      } finally {
        fs.unlinkSync(configPath);
        fs.unlinkSync(testModulePath);
        delete require.cache[require.resolve('./partial-plugin.js')];
      }
    });
  });

  describe('成功加载场景', () => {
    it('应该成功加载有效的插件', () => {
      // 创建一个有效的测试插件
      const testModulePath = path.join(__dirname, 'valid-plugin.js');
      fs.writeFileSync(testModulePath, `
        module.exports.activate = function(registry) {
          registry.registerShapeProvider({
            getShapeType: () => 'test-valid',
            createShape: () => null,
            parseFromSVG: () => null,
            canParse: () => false
          });
        };
      `, 'utf-8');

      const configPath = path.join(__dirname, 'valid-config.json');
      const config = {
        plugins: [
          { module: './valid-plugin.js', enabled: true }
        ]
      };
      fs.writeFileSync(configPath, JSON.stringify(config), 'utf-8');

      try {
        loader.loadFromConfig(configPath);

        // 不应该有错误
        expect(consoleErrorSpy).not.toHaveBeenCalled();

        // 应该能找到注册的 provider
        expect(registry.getShapeProvider('test-valid')).toBeDefined();
      } finally {
        fs.unlinkSync(configPath);
        fs.unlinkSync(testModulePath);
        delete require.cache[require.resolve('./valid-plugin.js')];
      }
    });
  });
});
