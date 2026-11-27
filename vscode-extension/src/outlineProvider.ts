import * as vscode from 'vscode';
import * as fs from 'fs';
import { SvgParser, SvgNode } from './svgParser';

/**
 * 大纲树节点
 */
class OutlineItem extends vscode.TreeItem {
  constructor(
    public readonly node: SvgNode,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(OutlineItem.getLabel(node), collapsibleState);

    this.tooltip = OutlineItem.getTooltip(node);
    this.description = OutlineItem.getDescription(node);
    this.contextValue = node.type;
  }

  /**
   * 获取节点标签
   */
  private static getLabel(node: SvgNode): string {
    if (node.id) {
      return `${node.type}#${node.id}`;
    }
    return node.type;
  }

  /**
   * 获取节点描述（显示在标签右侧）
   */
  private static getDescription(node: SvgNode): string {
    const attrs = node.attributes;
    const parts: string[] = [];

    // 根据图形类型显示关键属性
    switch (node.type) {
      case 'svg':
        if (attrs.width && attrs.height) {
          parts.push(`${attrs.width}x${attrs.height}`);
        }
        break;
      case 'rect':
        if (attrs.x && attrs.y && attrs.width && attrs.height) {
          parts.push(`x=${attrs.x} y=${attrs.y} w=${attrs.width} h=${attrs.height}`);
        }
        break;
      case 'circle':
        if (attrs.cx && attrs.cy && attrs.r) {
          parts.push(`cx=${attrs.cx} cy=${attrs.cy} r=${attrs.r}`);
        }
        break;
      case 'ellipse':
        if (attrs.cx && attrs.cy && attrs.rx && attrs.ry) {
          parts.push(`cx=${attrs.cx} cy=${attrs.cy} rx=${attrs.rx} ry=${attrs.ry}`);
        }
        break;
      case 'line':
        if (attrs.x1 && attrs.y1 && attrs.x2 && attrs.y2) {
          parts.push(`(${attrs.x1},${attrs.y1})-(${attrs.x2},${attrs.y2})`);
        }
        break;
      case 'text':
        if (attrs.x && attrs.y) {
          parts.push(`(${attrs.x},${attrs.y})`);
        }
        break;
    }

    // 显示填充颜色
    if (attrs.fill && attrs.fill !== 'none') {
      parts.push(`fill=${attrs.fill}`);
    }

    return parts.join(' ');
  }

  /**
   * 获取 tooltip
   */
  private static getTooltip(node: SvgNode): string {
    const parts: string[] = [`Type: ${node.type}`];

    if (node.id) {
      parts.push(`ID: ${node.id}`);
    }

    // 显示主要属性
    for (const [key, value] of Object.entries(node.attributes)) {
      if (key !== 'id') {
        parts.push(`${key}: ${value}`);
      }
    }

    if (node.children.length > 0) {
      parts.push(`Children: ${node.children.length}`);
    }

    return parts.join('\n');
  }
}

/**
 * SVG 大纲提供者
 */
export class SvgOutlineProvider implements vscode.TreeDataProvider<OutlineItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<OutlineItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private currentRoot: SvgNode | null = null;

  /**
   * 获取树节点
   */
  getTreeItem(element: OutlineItem): vscode.TreeItem {
    return element;
  }

  /**
   * 获取子节点
   */
  getChildren(element?: OutlineItem): Thenable<OutlineItem[]> {
    if (!this.currentRoot) {
      return Promise.resolve([]);
    }

    if (!element) {
      // 返回根节点
      return Promise.resolve([
        new OutlineItem(
          this.currentRoot,
          this.currentRoot.children.length > 0
            ? vscode.TreeItemCollapsibleState.Expanded
            : vscode.TreeItemCollapsibleState.None
        )
      ]);
    }

    // 返回子节点
    const children = element.node.children.map(child => {
      return new OutlineItem(
        child,
        child.children.length > 0
          ? vscode.TreeItemCollapsibleState.Collapsed
          : vscode.TreeItemCollapsibleState.None
      );
    });

    return Promise.resolve(children);
  }

  /**
   * 刷新大纲视图
   */
  async refresh(uri?: vscode.Uri): Promise<void> {
    console.log('[SVG Outline] refresh called with uri:', uri?.fsPath);

    if (!uri || !uri.fsPath.endsWith('.svg')) {
      console.log('[SVG Outline] No valid SVG file, clearing outline');
      this.currentRoot = null;
      this._onDidChangeTreeData.fire();
      return;
    }

    try {
      // 读取并解析 SVG 文件
      const content = fs.readFileSync(uri.fsPath, 'utf-8');
      console.log('[SVG Outline] File read, length:', content.length);

      this.currentRoot = await SvgParser.parse(content);
      console.log('[SVG Outline] Parsed result:', this.currentRoot ? 'success' : 'null');

      if (this.currentRoot) {
        console.log('[SVG Outline] Root type:', this.currentRoot.type, 'children:', this.currentRoot.children.length);
      }

      this._onDidChangeTreeData.fire();
    } catch (error) {
      console.error('[SVG Outline] Failed to parse SVG for outline:', error);
      this.currentRoot = null;
      this._onDidChangeTreeData.fire();
    }
  }
}
