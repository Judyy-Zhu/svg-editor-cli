import * as vscode from 'vscode';
import * as fs from 'fs';
import { SvgParser } from './svgParser';

/**
 * SVG 文件装饰器
 * 在文件树中显示 SVG 文件的图形统计信息
 */
export class SvgFileDecorator implements vscode.FileDecorationProvider {
  private _onDidChangeFileDecorations = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  /**
   * 提供文件装饰
   */
  async provideFileDecoration(
    uri: vscode.Uri,
    token: vscode.CancellationToken
  ): Promise<vscode.FileDecoration | undefined> {
    // 只处理 .svg 文件
    if (!uri.fsPath.endsWith('.svg')) {
      return undefined;
    }

    try {
      // 读取文件内容
      const content = fs.readFileSync(uri.fsPath, 'utf-8');

      // 解析 SVG
      const root = await SvgParser.parse(content);
      if (!root) {
        return undefined;
      }

      // 计算统计信息
      const stats = SvgParser.calculateStats(root);

      // 构建 tooltip
      const typeParts: string[] = [];
      for (const [type, count] of stats.shapeTypes) {
        typeParts.push(`${type}: ${count}`);
      }

      const tooltip = typeParts.length > 0
        ? `${typeParts.join(', ')} (total: ${stats.totalShapes}, containers: ${stats.containers})`
        : `(total: 0, containers: 0)`;

      // 返回装饰
      return {
        badge: stats.totalShapes.toString(),
        tooltip,
        color: new vscode.ThemeColor('charts.blue')
      };
    } catch (error) {
      console.error('Failed to decorate SVG file:', error);
      return undefined;
    }
  }

  /**
   * 刷新装饰
   */
  refresh(uri?: vscode.Uri): void {
    this._onDidChangeFileDecorations.fire(uri);
  }
}
