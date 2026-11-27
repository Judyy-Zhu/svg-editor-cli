# SVG Editor VSCode Extension

VSCode 扩展，为 SVG 文件提供文件装饰和大纲视图功能。

## 功能特性

### 1. SVG 文件装饰

在文件资源管理器中为 SVG 文件显示图形统计信息：

- **Badge（徽章）**: 显示图形总数（如 `5`）
- **Tooltip（提示）**: 鼠标悬停显示详细统计
  - 各类型图形数量（rect: 2, circle: 1, text: 1）
  - 总图形数量
  - 容器数量

### 2. SVG 大纲视图

在侧边栏显示 SVG 文件的结构树：

- **层次结构**: 展示 SVG 的完整结构
- **图形信息**: 显示每个图形的类型、ID 和关键属性
- **自动刷新**: 文件保存时自动更新
- **交互式**: 支持展开/折叠容器节点

**显示信息**：
- **rect**: `x, y, width, height, fill`
- **circle**: `cx, cy, r, fill`
- **ellipse**: `cx, cy, rx, ry, fill`
- **line**: `(x1,y1)-(x2,y2)`
- **text**: `(x,y)` 坐标
- **g**: 分组容器，显示子节点数量

## 使用方法

### 安装

1. 将扩展目录放置在 VSCode 扩展目录中：
   - Windows: `%USERPROFILE%\.vscode\extensions`
   - macOS/Linux: `~/.vscode/extensions`

2. 重启 VSCode 或运行命令 "Developer: Reload Window"

### 使用

1. **文件装饰**：
   - 在文件资源管理器中查看 SVG 文件
   - 文件名右侧会显示图形数量徽章
   - 鼠标悬停查看详细统计信息

2. **大纲视图**：
   - 打开任意 SVG 文件
   - 在侧边栏的 "SVG Outline" 面板查看结构
   - 点击节点可展开/折叠
   - 鼠标悬停查看完整属性信息

3. **刷新**：
   - 保存文件时自动刷新
   - 或运行命令 "SVG Editor: Refresh Outline"

## 开发

### 编译

\`\`\`bash
npm install
npm run compile
\`\`\`

### 调试

1. 在 VSCode 中打开扩展目录
2. 按 F5 启动调试
3. 在新窗口中打开包含 SVG 文件的项目

## 技术实现

### 文件装饰器（FileDecorationProvider）

实现 `vscode.FileDecorationProvider` 接口：
- 解析 SVG 文件内容
- 统计图形类型和数量
- 返回装饰信息（badge、tooltip）

### 大纲提供者（TreeDataProvider）

实现 `vscode.TreeDataProvider` 接口：
- 解析 SVG 文件结构
- 构建树节点层次
- 显示图形属性

### SVG 解析

使用 `xml2js` 解析 SVG XML：
- 识别标准 SVG 图形元素
- 提取图形属性
- 维护层次结构

## 支持的图形类型

- `rect` - 矩形
- `circle` - 圆形
- `ellipse` - 椭圆
- `line` - 直线
- `text` - 文本
- `g` - 分组（容器）

## 示例

打开以下 SVG 文件：

\`\`\`xml
<svg width="800" height="600">
  <rect id="r1" x="10" y="10" width="100" height="50" fill="red"/>
  <circle id="c1" cx="200" cy="100" r="30" fill="blue"/>
  <g id="g1">
    <rect id="r2" x="300" y="100" width="150" height="80"/>
    <text id="t1" x="375" y="145">Label</text>
  </g>
</svg>
\`\`\`

**文件装饰显示**：
- Badge: `4`
- Tooltip: `rect: 2, circle: 1, text: 1 (total: 4, containers: 1)`

**大纲视图显示**：
```
svg (800x600)
├── rect#r1 x=10 y=10 w=100 h=50 fill=red
├── circle#c1 cx=200 cy=100 r=30 fill=blue
└── g#g1
    ├── rect#r2 x=300 y=100 w=150 h=80
    └── text#t1 (375,145)
```

## 版本

- **1.0.0**: 初始版本
  - SVG 文件装饰
  - SVG 大纲视图
  - 自动刷新

## 许可证

MIT
