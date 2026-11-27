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
exports.SvgParser = void 0;
const xml2js = __importStar(require("xml2js"));
/**
 * SVG 解析辅助类
 */
class SvgParser {
    /**
     * 解析 SVG 内容
     */
    static async parse(content) {
        try {
            const parser = new xml2js.Parser({
                explicitArray: true,
                mergeAttrs: false
            });
            const result = await parser.parseStringPromise(content);
            if (!result.svg) {
                return null;
            }
            return this.parseNode('svg', result.svg[0]);
        }
        catch (error) {
            console.error('Failed to parse SVG:', error);
            return null;
        }
    }
    /**
     * 解析单个节点
     */
    static parseNode(type, node) {
        const attributes = node.$ || {};
        const id = attributes.id || '';
        const svgNode = {
            type,
            id,
            attributes,
            children: []
        };
        // 解析子节点
        const shapeTypes = ['rect', 'circle', 'ellipse', 'line', 'text', 'g'];
        for (const childType of shapeTypes) {
            if (node[childType]) {
                for (const child of node[childType]) {
                    svgNode.children.push(this.parseNode(childType, child));
                }
            }
        }
        return svgNode;
    }
    /**
     * 计算统计信息
     */
    static calculateStats(node) {
        const stats = {
            totalShapes: 0,
            shapeTypes: new Map(),
            containers: 0
        };
        this.traverseNode(node, stats);
        return stats;
    }
    /**
     * 遍历节点收集统计
     */
    static traverseNode(node, stats) {
        // 跳过根 svg 节点
        if (node.type === 'svg') {
            for (const child of node.children) {
                this.traverseNode(child, stats);
            }
            return;
        }
        // 容器节点
        if (node.type === 'g') {
            stats.containers++;
            for (const child of node.children) {
                this.traverseNode(child, stats);
            }
        }
        else {
            // 叶子节点
            stats.totalShapes++;
            const count = stats.shapeTypes.get(node.type) || 0;
            stats.shapeTypes.set(node.type, count + 1);
        }
    }
}
exports.SvgParser = SvgParser;
//# sourceMappingURL=svgParser.js.map