"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SvgOutlineProvider = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const svgParser_1 = require("./svgParser");
/**
 * 大纲树节点
 */
class OutlineItem extends vscode.TreeItem {
    constructor(node, collapsibleState) {
        super(OutlineItem.getLabel(node), collapsibleState);
        this.node = node;
        this.collapsibleState = collapsibleState;
        this.tooltip = OutlineItem.getTooltip(node);
        this.description = OutlineItem.getDescription(node);
        this.contextValue = node.type;
    }
    /**
     * 获取节点标签
     */
    static getLabel(node) {
        if (node.id) {
            return `${node.type}#${node.id}`;
        }
        return node.type;
    }
    /**
     * 获取节点描述（显示在标签右侧）
     */
    static getDescription(node) {
        const attrs = node.attributes;
        const parts = [];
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
    static getTooltip(node) {
        const parts = [`Type: ${node.type}`];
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
class SvgOutlineProvider {
    constructor() {
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
        this.currentRoot = null;
    }
    /**
     * 获取树节点
     */
    getTreeItem(element) {
        return element;
    }
    /**
     * 获取子节点
     */
    getChildren(element) {
        if (!this.currentRoot) {
            return Promise.resolve([]);
        }
        if (!element) {
            // 返回根节点
            return Promise.resolve([
                new OutlineItem(this.currentRoot, this.currentRoot.children.length > 0
                    ? vscode.TreeItemCollapsibleState.Expanded
                    : vscode.TreeItemCollapsibleState.None)
            ]);
        }
        // 返回子节点
        const children = element.node.children.map(child => {
            return new OutlineItem(child, child.children.length > 0
                ? vscode.TreeItemCollapsibleState.Collapsed
                : vscode.TreeItemCollapsibleState.None);
        });
        return Promise.resolve(children);
    }
    /**
     * 刷新大纲视图
     */
    async refresh(uri) {
        if (!uri || !uri.fsPath.endsWith('.svg')) {
            this.currentRoot = null;
            this._onDidChangeTreeData.fire();
            return;
        }
        try {
            // 读取并解析 SVG 文件
            const content = fs.readFileSync(uri.fsPath, 'utf-8');
            this.currentRoot = await svgParser_1.SvgParser.parse(content);
            this._onDidChangeTreeData.fire();
        }
        catch (error) {
            console.error('Failed to parse SVG for outline:', error);
            this.currentRoot = null;
            this._onDidChangeTreeData.fire();
        }
    }
}
exports.SvgOutlineProvider = SvgOutlineProvider;
//# sourceMappingURL=outlineProvider.js.map