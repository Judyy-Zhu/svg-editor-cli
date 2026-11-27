import * as vscode from 'vscode';
import { SvgFileDecorator } from './fileDecorator';
import { SvgOutlineProvider } from './outlineProvider';

/**
 * 扩展激活
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('[SVG Extension] Activating...');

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
      console.log('[SVG Extension] onDidChangeActiveTextEditor fired, editor:', editor?.document.uri.fsPath);
      if (editor && editor.document.uri.fsPath.endsWith('.svg')) {
        console.log('[SVG Extension] Calling refresh with SVG file');
        outlineProvider.refresh(editor.document.uri);
      } else {
        console.log('[SVG Extension] Calling refresh with no file');
        outlineProvider.refresh();
      }
    })
  );

  // 监听文件保存
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(document => {
      console.log('[SVG Extension] onDidSaveTextDocument fired:', document.uri.fsPath);
      if (document.uri.fsPath.endsWith('.svg')) {
        fileDecorator.refresh(document.uri);
        outlineProvider.refresh(document.uri);
      }
    })
  );

  // 监听文档打开
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(document => {
      console.log('[SVG Extension] onDidOpenTextDocument fired:', document.uri.fsPath);
      if (document.uri.fsPath.endsWith('.svg')) {
        fileDecorator.refresh(document.uri);
        outlineProvider.refresh(document.uri);
      }
    })
  );

  // 初始化：检查所有已打开的文档
  console.log('[SVG Extension] Checking all open documents on startup');
  const openDocuments = vscode.workspace.textDocuments;
  console.log('[SVG Extension] Found', openDocuments.length, 'open documents');

  for (const doc of openDocuments) {
    console.log('[SVG Extension] Document:', doc.uri.fsPath);
    if (doc.uri.fsPath.endsWith('.svg')) {
      console.log('[SVG Extension] Found SVG file, refreshing outline');
      fileDecorator.refresh(doc.uri);
      outlineProvider.refresh(doc.uri);
      break; // 只处理第一个 SVG 文件
    }
  }

  // 如果没有找到 SVG，检查活动编辑器
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && activeEditor.document.uri.fsPath.endsWith('.svg')) {
    console.log('[SVG Extension] Active editor is SVG, refreshing outline');
    outlineProvider.refresh(activeEditor.document.uri);
  }

  console.log('[SVG Extension] Activation complete');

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
