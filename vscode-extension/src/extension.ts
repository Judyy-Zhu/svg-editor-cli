import * as vscode from 'vscode';
import { SvgFileDecorator } from './fileDecorator';
import { SvgOutlineProvider } from './outlineProvider';

/**
 * 扩展激活
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('SVG Editor Extension is now active');

  // 创建文件装饰器
  const fileDecorator = new SvgFileDecorator();
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(fileDecorator)
  );

  // 创建大纲提供者
  const outlineProvider = new SvgOutlineProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('svgOutline', outlineProvider)
  );

  // 监听活动编辑器变化
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(editor => {
      if (editor && editor.document.uri.fsPath.endsWith('.svg')) {
        outlineProvider.refresh(editor.document.uri);
      } else {
        outlineProvider.refresh();
      }
    })
  );

  // 监听文件保存
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(document => {
      if (document.uri.fsPath.endsWith('.svg')) {
        fileDecorator.refresh(document.uri);
        outlineProvider.refresh(document.uri);
      }
    })
  );

  // 监听文档打开
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(document => {
      if (document.uri.fsPath.endsWith('.svg')) {
        fileDecorator.refresh(document.uri);
        outlineProvider.refresh(document.uri);
      }
    })
  );

  // 初始化：如果当前有打开的 SVG 文件，显示其大纲
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && activeEditor.document.uri.fsPath.endsWith('.svg')) {
    outlineProvider.refresh(activeEditor.document.uri);
  }

  // 注册刷新命令（可选）
  context.subscriptions.push(
    vscode.commands.registerCommand('svgEditor.refreshOutline', () => {
      const editor = vscode.window.activeTextEditor;
      if (editor && editor.document.uri.fsPath.endsWith('.svg')) {
        outlineProvider.refresh(editor.document.uri);
        fileDecorator.refresh(editor.document.uri);
        vscode.window.showInformationMessage('SVG Outline refreshed');
      }
    })
  );
}

/**
 * 扩展停用
 */
export function deactivate() {
  console.log('SVG Editor Extension is now deactivated');
}
