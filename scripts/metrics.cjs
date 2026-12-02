const { execFileSync } = require('node:child_process');
const { mkdirSync, renameSync, rmSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const categories = ['内核', '装配处', '插件'];
const vscodeCategory = 'VSCode 扩展';
const branches = new Set([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ConditionalExpression,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CatchClause,
]);
const shortCircuitOperators = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.AmpersandAmpersandEqualsToken,
  ts.SyntaxKind.BarBarEqualsToken,
  ts.SyntaxKind.QuestionQuestionEqualsToken,
]);

function git(...args) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function resolveCommit(ref) {
  try {
    return git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`).trim();
  } catch {
    throw new Error(`无法解析 Git 引用 ${ref}，请检查本地是否有该标签或提交。`);
  }
}

function categoryFor(file) {
  if (file.startsWith('vscode-extension/')) return vscodeCategory;
  if (file === 'src/main.ts' || file.startsWith('src/plugin/loader/')) return '装配处';
  if (file.startsWith('src/plugins/')) return '插件';
  return '内核';
}

const fileRoles = {
  'src/main.ts': '选择装配方式、注册插件并启动 CLI',
  'src/cli/CLI.ts': '运行交互循环、分派命令和展示图形树',
  'src/cli/CommandParser.ts': '解析命令行及带引号的参数',
  'src/commands/Command.ts': '定义内核命令契约',
  'src/commands/CommandHistory.ts': '管理命令执行历史及撤销重做',
  'src/core/Document.ts': '维护画布状态与图形索引',
  'src/core/Shape.ts': '定义图形的基础模型',
  'src/io/SVGParser.ts': '将 SVG 解析为文档和图形',
  'src/io/SVGSerializer.ts': '将文档和图形序列化为 SVG',
  'src/plugin/loader/PluginConfig.ts': '读取和校验插件配置',
  'src/plugin/loader/PluginLoader.ts': '加载插件、校验声明并处理注册回滚',
  'src/plugin/registry/PluginContext.ts': '定义激活插件时使用的注册上下文',
  'src/plugin/registry/PluginRegistry.ts': '管理扩展注册表与注册事务',
  'src/plugins/commands/DirectoryAccessor.ts': '定义目录访问端口',
  'src/plugins/commands/NodeFsAdapter.ts': '将目录访问适配到 Node.js 文件系统',
  'src/plugins/shapes/box/Box.ts': '维护 box 容器及其必要子部件',
  'src/plugins/shapes/box/BoxAttributeHandler.ts': '处理 box 的专用属性',
  'vscode-extension/src/extension.ts': '注册 VSCode 提供者并监听文档事件',
  'vscode-extension/src/fileDecorator.ts': '生成资源管理器的 SVG 文件装饰',
  'vscode-extension/src/outlineProvider.ts': '构建并刷新 SVG 树视图',
  'vscode-extension/src/svgParser.ts': '解析 SVG 并统计图形',
};

function responsibility(file) {
  const name = path.posix.basename(file, '.ts');
  if (fileRoles[file]) return fileRoles[file];
  if (name === 'index') return '汇总并导出所在模块接口';
  if (file.startsWith('src/plugin/interfaces/')) return `定义 ${name} 扩展契约`;
  if (file.startsWith('src/core/')) return `实现 ${name} 图形模型`;
  if (name.endsWith('Plugin')) return `声明并注册 ${name} 提供的扩展`;
  if (name.endsWith('Provider')) return `提供 ${name.replace(/Provider$/, '')} 扩展实现`;
  if (name.endsWith('Decorator')) return `实现 ${name} 的树标签规则`;
  if (name.endsWith('Command')) return `实现 ${name.replace(/Command$/, '')} 命令`;
  return `实现 ${name} 模块`;
}

function measure(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  let complexity = 1;

  function visit(node) {
    if (ts.isFunctionLike(node) && node.body) complexity++;
    if (branches.has(node.kind)) complexity++;
    if (ts.isBinaryExpression(node) && shortCircuitOperators.has(node.operatorToken.kind)) {
      complexity++;
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.at(-1) === '') lines.pop();
  return { lines: lines.length, complexity };
}

function snapshot(ref) {
  const commit = resolveCommit(ref);
  const files = git('ls-tree', '-r', '-z', '--name-only', commit, '--', 'src', 'vscode-extension/src')
    .split('\0')
    .filter(file => file.endsWith('.ts') && !file.endsWith('.d.ts'))
    .filter(file => !/(^|\/)(__tests__|tests)\/|\.(test|spec)\.ts$/.test(file))
    .sort();

  return {
    commit,
    files: new Map(files.map(file => [
      file, measure(file, git('show', `${commit}:${file}`)),
    ])),
  };
}

function summarize(snapshot, files) {
  const total = { files: 0, lines: 0, complexity: 0 };
  for (const file of files) {
    const metrics = snapshot.files.get(file);
    if (!metrics) continue;
    total.files++;
    total.lines += metrics.lines;
    total.complexity += metrics.complexity;
  }
  return total;
}

function delta(before, after) {
  const change = after - before;
  return change > 0 ? `+${change}` : String(change);
}

function totalsRow(label, base, target, files) {
  const before = summarize(base, files);
  const after = summarize(target, files);
  const cells = ['files', 'lines', 'complexity'].flatMap(key => [
    before[key], after[key], delta(before[key], after[key]),
  ]);
  return `| ${label} | ${cells.join(' | ')} |`;
}

function renderReport(baseRef, targetRef, base, target) {
  const files = [...new Set([...base.files.keys(), ...target.files.keys()])].sort();
  const filesIn = category => files.filter(file => categoryFor(file) === category);
  const report = [
    '# Phase 2 代码度量',
    '',
    `在仓库根目录安装依赖后运行 \`node scripts/metrics.cjs ${baseRef} ${targetRef}\` 重新生成本页。`,
    '',
    `- 基线 \`${baseRef}\` 对应 Git 提交 \`${base.commit}\`。`,
    `- 对照 \`${targetRef}\` 对应 Git 提交 \`${target.commit}\`。`,
    '- 文件内容来自这两个 Git 提交。统计范围为运行源码中的 TypeScript 文件，排除类型声明文件、测试、第三方依赖与编译产物。装配处读取的 JSON 配置单列在职责说明中。',
    '- 行数为物理源码行数，含注释与空行。圈复杂度按文件累计，每个模块和有函数体的函数各计 1，再加上 if、三元表达式、非 default 的 case、循环、catch 和短路运算。',
    '- 文件不存在时以 `—` 表示，增量计算按 0 处理。VSCode 扩展单独统计。',
    '',
    '## 分类汇总',
    '',
    '| 分类 | 基线文件 | 对照文件 | 文件 Δ | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...categories.map(category => totalsRow(category, base, target, filesIn(category))),
    totalsRow('CLI 合计', base, target, files.filter(file => categoryFor(file) !== vscodeCategory)),
    totalsRow(vscodeCategory, base, target, filesIn(vscodeCategory)),
    '',
    '## 文件清单与职责',
  ];

  for (const category of [...categories, vscodeCategory]) {
    report.push(
      '',
      `### ${category}`,
      '',
      '| 文件 | 职责 | 基线行数 | 对照行数 | 行数 Δ | 基线圈复杂度 | 对照圈复杂度 | 圈复杂度 Δ |',
      '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    );
    for (const file of filesIn(category)) {
      const before = base.files.get(file);
      const after = target.files.get(file);
      const cells = [
        `\`${file}\``,
        responsibility(file),
        before?.lines ?? '—',
        after?.lines ?? '—',
        delta(before?.lines ?? 0, after?.lines ?? 0),
        before?.complexity ?? '—',
        after?.complexity ?? '—',
        delta(before?.complexity ?? 0, after?.complexity ?? 0),
      ];
      report.push(`| ${cells.join(' | ')} |`);
    }
  }
  report.push('', '装配配置 `plugins.config.json` 声明按配置装配时启用的插件及加载顺序。');
  return report.join('\n') + '\n';
}

try {
  const [baseRef = 'final', targetRef = 'p2', ...extra] = process.argv.slice(2);
  if (extra.length) throw new Error('用法为 node scripts/metrics.cjs [baseline] [target]');
  const report = renderReport(baseRef, targetRef, snapshot(baseRef), snapshot(targetRef));
  const output = path.join(root, 'docs', 'metrics', 'README.md');
  const pending = `${output}.${process.pid}.tmp`;
  mkdirSync(path.dirname(output), { recursive: true });
  try {
    writeFileSync(pending, report);
    renameSync(pending, output);
  } finally {
    rmSync(pending, { force: true });
  }
  console.log('已生成 docs/metrics/README.md');
} catch (error) {
  console.error(error.stderr?.trim() || error.message);
  process.exitCode = 1;
}
