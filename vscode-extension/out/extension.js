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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fileDecorator_1 = require("./fileDecorator");
const outlineProvider_1 = require("./outlineProvider");
/**
 * 扩展激活
 */
function activate(context) {
    console.log('SVG Editor Extension is now active');
    // 创建文件装饰器
    const fileDecorator = new fileDecorator_1.SvgFileDecorator();
    context.subscriptions.push(vscode.window.registerFileDecorationProvider(fileDecorator));
    // 创建大纲提供者
    const outlineProvider = new outlineProvider_1.SvgOutlineProvider();
    context.subscriptions.push(vscode.window.registerTreeDataProvider('svgOutline', outlineProvider));
    // 监听活动编辑器变化
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor && editor.document.uri.fsPath.endsWith('.svg')) {
            outlineProvider.refresh(editor.document.uri);
        }
        else {
            outlineProvider.refresh();
        }
    }));
    // 监听文件保存
    context.subscriptions.push(vscode.workspace.onDidSaveTextDocument(document => {
        if (document.uri.fsPath.endsWith('.svg')) {
            fileDecorator.refresh(document.uri);
            outlineProvider.refresh(document.uri);
        }
    }));
    // 监听文档打开
    context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(document => {
        if (document.uri.fsPath.endsWith('.svg')) {
            fileDecorator.refresh(document.uri);
            outlineProvider.refresh(document.uri);
        }
    }));
    // 初始化：如果当前有打开的 SVG 文件，显示其大纲
    const activeEditor = vscode.window.activeTextEditor;
    if (activeEditor && activeEditor.document.uri.fsPath.endsWith('.svg')) {
        outlineProvider.refresh(activeEditor.document.uri);
    }
    // 注册刷新命令（可选）
    context.subscriptions.push(vscode.commands.registerCommand('svgEditor.refreshOutline', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document.uri.fsPath.endsWith('.svg')) {
            outlineProvider.refresh(editor.document.uri);
            fileDecorator.refresh(editor.document.uri);
            vscode.window.showInformationMessage('SVG Outline refreshed');
        }
    }));
}
/**
 * 扩展停用
 */
function deactivate() {
    console.log('SVG Editor Extension is now deactivated');
}
//# sourceMappingURL=extension.js.map