# Phase 2 代码度量

在仓库根目录安装依赖后运行 `node scripts/metrics.cjs final p2` 重新生成本页。

- 基线 `final` 对应 Git 提交 `4916d041ef8f6bac64772373b09b10621cb7c8b9`。
- 对照 `p2` 对应 Git 提交 `a44bb65e8857e4361bfe449c0ef9914ef535ed18`。
- 文件内容来自这两个 Git 提交。统计范围为运行源码中的 TypeScript 文件，排除类型声明文件、测试、第三方依赖与编译产物。装配处读取的 JSON 配置单列在职责说明中。
- 行数为物理源码行数，含注释与空行。圈复杂度按文件累计，每个模块和有函数体的函数各计 1，再加上 if、三元表达式、非 default 的 case、循环、catch 和短路运算。
- 文件不存在时以 `—` 表示，增量计算按 0 处理。VSCode 扩展单独统计。

## 分类汇总

| 分类 | 基线文件 | 对照文件 | 文件 Δ | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 内核 | 23 | 31 | +8 | 1958 | 2420 | +462 | 468 | 495 | +27 |
| 装配处 | 1 | 4 | +3 | 4 | 290 | +286 | 1 | 41 | +40 |
| 插件 | 0 | 16 | +16 | 0 | 861 | +861 | 0 | 165 | +165 |
| CLI 合计 | 24 | 51 | +27 | 1962 | 3571 | +1609 | 469 | 701 | +232 |
| VSCode 扩展 | 0 | 4 | +4 | 0 | 490 | +490 | 0 | 99 | +99 |

## 文件清单与职责

### 内核

| 文件 | 职责 | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/cli/CLI.ts` | 运行交互循环、分派命令和展示图形树 | 470 | 537 | +67 | 96 | 105 | +9 |
| `src/cli/CommandParser.ts` | 解析命令行及带引号的参数 | 47 | 47 | 0 | 13 | 13 | 0 |
| `src/commands/AddToCommand.ts` | 实现 AddTo 命令 | 61 | 61 | 0 | 13 | 13 | 0 |
| `src/commands/Command.ts` | 定义内核命令契约 | 7 | 7 | 0 | 1 | 1 | 0 |
| `src/commands/CommandHistory.ts` | 管理命令执行历史及撤销重做 | 62 | 62 | 0 | 12 | 12 | 0 |
| `src/commands/CreateCommand.ts` | 实现 Create 命令 | 64 | 40 | -24 | 12 | 7 | -5 |
| `src/commands/DeleteCommand.ts` | 实现 Delete 命令 | 61 | 61 | 0 | 14 | 14 | 0 |
| `src/commands/GroupCommand.ts` | 实现 Group 命令 | 90 | 90 | 0 | 22 | 22 | 0 |
| `src/commands/MoveCommand.ts` | 实现 Move 命令 | 31 | 31 | 0 | 6 | 6 | 0 |
| `src/commands/ScaleCommand.ts` | 实现 Scale 命令 | 34 | 34 | 0 | 7 | 7 | 0 |
| `src/commands/SetCommand.ts` | 实现 Set 命令 | 38 | 68 | +30 | 7 | 12 | +5 |
| `src/commands/UngroupCommand.ts` | 实现 Ungroup 命令 | 73 | 73 | 0 | 15 | 15 | 0 |
| `src/commands/ZOrderCommand.ts` | 实现 ZOrder 命令 | 53 | 53 | 0 | 11 | 11 | 0 |
| `src/core/Circle.ts` | 实现 Circle 图形模型 | 91 | 91 | 0 | 25 | 25 | 0 |
| `src/core/Document.ts` | 维护画布状态与图形索引 | 97 | 97 | 0 | 22 | 22 | 0 |
| `src/core/Ellipse.ts` | 实现 Ellipse 图形模型 | 98 | 98 | 0 | 27 | 27 | 0 |
| `src/core/Group.ts` | 实现 Group 图形模型 | 83 | 83 | 0 | 24 | 24 | 0 |
| `src/core/Line.ts` | 实现 Line 图形模型 | 93 | 93 | 0 | 24 | 24 | 0 |
| `src/core/Rect.ts` | 实现 Rect 图形模型 | 98 | 98 | 0 | 27 | 27 | 0 |
| `src/core/Shape.ts` | 定义图形的基础模型 | 20 | 20 | 0 | 3 | 3 | 0 |
| `src/core/Text.ts` | 实现 Text 图形模型 | 90 | 90 | 0 | 25 | 25 | 0 |
| `src/io/SVGParser.ts` | 将 SVG 解析为文档和图形 | 162 | 115 | -47 | 54 | 31 | -23 |
| `src/io/SVGSerializer.ts` | 将文档和图形序列化为 SVG | 35 | 35 | 0 | 8 | 8 | 0 |
| `src/plugin/interfaces/AttributeHandler.ts` | 定义 AttributeHandler 扩展契约 | — | 68 | +68 | — | 1 | +1 |
| `src/plugin/interfaces/CommandProvider.ts` | 定义 CommandProvider 扩展契约 | — | 44 | +44 | — | 1 | +1 |
| `src/plugin/interfaces/ShapeProvider.ts` | 定义 ShapeProvider 扩展契约 | — | 36 | +36 | — | 1 | +1 |
| `src/plugin/interfaces/TreeDecorator.ts` | 定义 TreeDecorator 扩展契约 | — | 43 | +43 | — | 1 | +1 |
| `src/plugin/interfaces/index.ts` | 汇总并导出所在模块接口 | — | 14 | +14 | — | 1 | +1 |
| `src/plugin/registry/PluginContext.ts` | 定义激活插件时使用的注册上下文 | — | 31 | +31 | — | 1 | +1 |
| `src/plugin/registry/PluginRegistry.ts` | 管理扩展注册表与注册事务 | — | 192 | +192 | — | 34 | +34 |
| `src/plugin/registry/index.ts` | 汇总并导出所在模块接口 | — | 8 | +8 | — | 1 | +1 |

### 装配处

| 文件 | 职责 | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/main.ts` | 选择装配方式、注册插件并启动 CLI | 4 | 44 | +40 | 1 | 3 | +2 |
| `src/plugin/loader/PluginConfig.ts` | 读取和校验插件配置 | — | 56 | +56 | — | 1 | +1 |
| `src/plugin/loader/PluginLoader.ts` | 加载插件、校验声明并处理注册回滚 | — | 184 | +184 | — | 36 | +36 |
| `src/plugin/loader/index.ts` | 汇总并导出所在模块接口 | — | 6 | +6 | — | 1 | +1 |

### 插件

| 文件 | 职责 | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/plugins/commands/DirCommand.ts` | 实现 Dir 命令 | — | 50 | +50 | — | 12 | +12 |
| `src/plugins/commands/DirCommandProvider.ts` | 提供 DirCommand 扩展实现 | — | 32 | +32 | — | 7 | +7 |
| `src/plugins/commands/DirPlugin.ts` | 声明并注册 DirPlugin 提供的扩展 | — | 15 | +15 | — | 2 | +2 |
| `src/plugins/commands/DirectoryAccessor.ts` | 定义目录访问端口 | — | 51 | +51 | — | 1 | +1 |
| `src/plugins/commands/NodeFsAdapter.ts` | 将目录访问适配到 Node.js 文件系统 | — | 72 | +72 | — | 15 | +15 |
| `src/plugins/commands/StatsCommand.ts` | 实现 Stats 命令 | — | 85 | +85 | — | 16 | +16 |
| `src/plugins/commands/StatsCommandProvider.ts` | 提供 StatsCommand 扩展实现 | — | 33 | +33 | — | 7 | +7 |
| `src/plugins/commands/StatsPlugin.ts` | 声明并注册 StatsPlugin 提供的扩展 | — | 12 | +12 | — | 2 | +2 |
| `src/plugins/decorators/BoxLabelDecorator.ts` | 实现 BoxLabelDecorator 的树标签规则 | — | 20 | +20 | — | 4 | +4 |
| `src/plugins/decorators/ModifiedStarDecorator.ts` | 实现 ModifiedStarDecorator 的树标签规则 | — | 46 | +46 | — | 9 | +9 |
| `src/plugins/decorators/TreeDecoratorsPlugin.ts` | 声明并注册 TreeDecoratorsPlugin 提供的扩展 | — | 14 | +14 | — | 2 | +2 |
| `src/plugins/shapes/BuiltinShapesPlugin.ts` | 声明并注册 BuiltinShapesPlugin 提供的扩展 | — | 204 | +204 | — | 54 | +54 |
| `src/plugins/shapes/box/Box.ts` | 维护 box 容器及其必要子部件 | — | 90 | +90 | — | 11 | +11 |
| `src/plugins/shapes/box/BoxAttributeHandler.ts` | 处理 box 的专用属性 | — | 78 | +78 | — | 14 | +14 |
| `src/plugins/shapes/box/BoxPlugin.ts` | 声明并注册 BoxPlugin 提供的扩展 | — | 14 | +14 | — | 2 | +2 |
| `src/plugins/shapes/box/BoxShapeProvider.ts` | 提供 BoxShape 扩展实现 | — | 45 | +45 | — | 7 | +7 |

### VSCode 扩展

| 文件 | 职责 | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `vscode-extension/src/extension.ts` | 注册 VSCode 提供者并监听文档事件 | — | 101 | +101 | — | 17 | +17 |
| `vscode-extension/src/fileDecorator.ts` | 生成资源管理器的 SVG 文件装饰 | — | 66 | +66 | — | 8 | +8 |
| `vscode-extension/src/outlineProvider.ts` | 构建并刷新 SVG 树视图 | — | 185 | +185 | — | 50 | +50 |
| `vscode-extension/src/svgParser.ts` | 解析 SVG 并统计图形 | — | 138 | +138 | — | 24 | +24 |

装配配置 `plugins.config.json` 声明按配置装配时启用的插件及加载顺序。
