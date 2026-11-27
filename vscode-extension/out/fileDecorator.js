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
exports.SvgFileDecorator = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const svgParser_1 = require("./svgParser");
/**
 * SVG 文件装饰器
 * 在文件树中显示 SVG 文件的图形统计信息
 */
class SvgFileDecorator {
    constructor() {
        this._onDidChangeFileDecorations = new vscode.EventEmitter();
        this.onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;
    }
    /**
     * 提供文件装饰
     */
    async provideFileDecoration(uri, token) {
        // 只处理 .svg 文件
        if (!uri.fsPath.endsWith('.svg')) {
            return undefined;
        }
        try {
            // 读取文件内容
            const content = fs.readFileSync(uri.fsPath, 'utf-8');
            // 解析 SVG
            const root = await svgParser_1.SvgParser.parse(content);
            if (!root) {
                return undefined;
            }
            // 计算统计信息
            const stats = svgParser_1.SvgParser.calculateStats(root);
            // 构建 tooltip
            const typeParts = [];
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
        }
        catch (error) {
            console.error('Failed to decorate SVG file:', error);
            return undefined;
        }
    }
    /**
     * 刷新装饰
     */
    refresh(uri) {
        this._onDidChangeFileDecorations.fire(uri);
    }
}
exports.SvgFileDecorator = SvgFileDecorator;
//# sourceMappingURL=fileDecorator.js.map