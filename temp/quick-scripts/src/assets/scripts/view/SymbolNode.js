"use strict";
cc._RF.push(module, 'f459bYiUtdOCbbghRUlvwoj', 'SymbolNode');
// scripts/view/SymbolNode.ts

"use strict";
/**
 * SymbolNode.ts
 * Component đại diện cho 1 ô Biểu tượng trên màn hình (Tầng View).
 * Hỗ trợ đầy đủ cơ chế tái sử dụng của cc.NodePool (`unuse` / `reuse`),
 * hiệu ứng Khung Viền Vàng (Gold Frame) lấp lánh ở cột 3-4, hiệu ứng Nổ và Biến hình thành WILD.
 */
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
var SlotConfig_1 = require("../config/SlotConfig");
var AssetRegistry_1 = require("../pool/AssetRegistry");
var _a = cc._decorator, ccclass = _a.ccclass, property = _a.property;
var SymbolNode = /** @class */ (function (_super) {
    __extends(SymbolNode, _super);
    function SymbolNode() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.goldFrameSprite = null;
        _this.iconSprite = null;
        _this.winGlowGraphics = null;
        /** Dữ liệu logic gắn với Node hiện tại */
        _this._cellData = null;
        return _this;
    }
    Object.defineProperty(SymbolNode.prototype, "cellData", {
        get: function () {
            return this._cellData;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SymbolNode.prototype, "symbolId", {
        get: function () {
            return this._cellData ? this._cellData.symbolId : SlotConfig_1.SymbolId.J;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SymbolNode.prototype, "isGoldFramed", {
        get: function () {
            return this._cellData ? this._cellData.isGoldFramed : false;
        },
        enumerable: false,
        configurable: true
    });
    /** Khởi tạo cấu trúc Node con tự động nếu không dùng Prefab kéo thả sẵn */
    SymbolNode.prototype.ensureStructure = function () {
        var size = SlotConfig_1.SlotConfig.ROW_HEIGHT;
        this.node.setContentSize(size, size);
        // 1. Lớp nền Khung Viền Vàng 3D kiểu cổng Sheriff (chỉ bật khi isGoldFramed = true)
        if (!this.goldFrameSprite) {
            var gfNode = new cc.Node('GoldFrame');
            gfNode.parent = this.node;
            gfNode.setContentSize(size + 2, size + 2);
            this.goldFrameSprite = gfNode.addComponent(cc.Sprite);
            this.goldFrameSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }
        // 2. Lớp vẽ hào quang thắng (Win Glow Ring)
        if (!this.winGlowGraphics) {
            var glowNode = new cc.Node('WinGlow');
            glowNode.parent = this.node;
            this.winGlowGraphics = glowNode.addComponent(cc.Graphics);
            glowNode.active = false;
        }
        // 3. Lớp Icon biểu tượng chính
        if (!this.iconSprite) {
            var iconNode = new cc.Node('IconSprite');
            iconNode.parent = this.node;
            iconNode.setContentSize(SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE, SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE);
            this.iconSprite = iconNode.addComponent(cc.Sprite);
            this.iconSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }
    };
    /** Gán dữ liệu ô logic và cập nhật hình ảnh hiển thị */
    SymbolNode.prototype.setup = function (cell) {
        this.ensureStructure();
        this._cellData = cell;
        cc.Tween.stopAllByTarget(this.node);
        cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        cc.Tween.stopAllByTarget(this.iconSprite.node);
        this.node.scale = 1;
        this.node.angle = 0;
        this.node.opacity = 255;
        this.iconSprite.node.scale = 1;
        this.iconSprite.node.opacity = 255;
        this.winGlowGraphics.node.active = false;
        // Cập nhật ảnh biểu tượng
        var symFrame = AssetRegistry_1.AssetRegistry.getSymbolFrame(cell.symbolId);
        if (symFrame) {
            this.iconSprite.spriteFrame = symFrame;
        }
        // Kích thước hiển thị:
        // - WILD & SCATTER to nổi bật
        // - Ô có Khung Viền Vàng thu nhẹ icon vào giữa (78px) để lộ rõ toàn bộ thanh ngang & chóp vàng 3D bọc xung quanh như mẫu!
        var isSpecial = cell.symbolId === SlotConfig_1.SymbolId.WILD || cell.symbolId === SlotConfig_1.SymbolId.SCATTER;
        var targetSize = isSpecial
            ? SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE + 4
            : cell.isGoldFramed
                ? 78
                : SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE - 4;
        this.iconSprite.node.setContentSize(targetSize, targetSize);
        // Bật / tắt Khung Viền Vàng (Cột 3 & Cột 4)
        if (cell.isGoldFramed) {
            var gfFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/gold_frame');
            if (gfFrame) {
                this.goldFrameSprite.spriteFrame = gfFrame;
            }
            this.goldFrameSprite.node.active = true;
            this.goldFrameSprite.node.opacity = 255;
            // Hiệu ứng nhịp thở ánh kim nhẹ nhàng cho ô Khung Vàng
            cc.tween(this.goldFrameSprite.node)
                .repeatForever(cc.tween()
                .to(0.85, { opacity: 200 })
                .to(0.85, { opacity: 255 }))
                .start();
        }
        else {
            this.goldFrameSprite.node.active = false;
        }
    };
    /** Làm tối nhẹ các ô không tham gia tổ hợp thắng để tôn bật đường thắng 3600 Ways */
    SymbolNode.prototype.setDimmed = function (dimmed) {
        cc.Tween.stopAllByTarget(this.node);
        cc.tween(this.node)
            .to(0.12, { opacity: dimmed ? 120 : 255 })
            .start();
    };
    /** Bật khung sáng hào quang và nảy nhẹ biểu tượng khi trúng thưởng */
    SymbolNode.prototype.playWinHighlight = function () {
        this.node.opacity = 255;
        this.drawWinAura();
        this.winGlowGraphics.node.active = true;
        cc.Tween.stopAllByTarget(this.iconSprite.node);
        cc.tween(this.iconSprite.node)
            .to(0.14, { scale: 1.16 }, { easing: 'quadOut' })
            .to(0.14, { scale: 1.05 }, { easing: 'sineInOut' })
            .start();
    };
    /**
     * Hiệu ứng Nổ Tung biểu tượng thắng thường (trước khi thu hồi về NodePool)
     */
    SymbolNode.prototype.playExplode = function (duration) {
        var _this = this;
        return new Promise(function (resolve) {
            cc.Tween.stopAllByTarget(_this.node);
            cc.Tween.stopAllByTarget(_this.iconSprite.node);
            cc.tween(_this.node)
                .to(duration * 0.32, { scale: 1.24, angle: (Math.random() - 0.5) * 16 }, { easing: 'quadOut' })
                .to(duration * 0.68, { scale: 0.08, opacity: 0, angle: (Math.random() - 0.5) * 45 }, { easing: 'backIn' })
                .call(function () {
                resolve();
            })
                .start();
        });
    };
    /**
     * Hiệu ứng Đặc Biệt: Biểu tượng Khung Viền Vàng ở Cột 3, 4 KHÔNG biến mất
     * mà lật thẻ ánh hoàng kim biến hình thành biểu tượng WILD ngay tại vị trí đó!
     */
    SymbolNode.prototype.playMorphToWild = function (duration) {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._cellData) {
                _this._cellData.symbolId = SlotConfig_1.SymbolId.WILD;
                _this._cellData.isGoldFramed = false;
            }
            cc.Tween.stopAllByTarget(_this.node);
            cc.Tween.stopAllByTarget(_this.iconSprite.node);
            cc.Tween.stopAllByTarget(_this.goldFrameSprite.node);
            // Bước 1: Phóng sáng & thu hẹp trục X như lật thẻ vàng 3D
            cc.tween(_this.node)
                .to(duration * 0.42, { scaleX: 0.04, scaleY: 1.22 }, { easing: 'quadIn' })
                .call(function () {
                // Đổi hình sang WILD và ẩn khung vàng cũ
                _this.goldFrameSprite.node.active = false;
                var wildFrame = AssetRegistry_1.AssetRegistry.getSymbolFrame(SlotConfig_1.SymbolId.WILD);
                if (wildFrame) {
                    _this.iconSprite.spriteFrame = wildFrame;
                }
                var sz = SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE + 4;
                _this.iconSprite.node.setContentSize(sz, sz);
                _this.winGlowGraphics.node.active = false;
            })
                // Bước 2: Bung thẻ WILD ra mạnh mẽ với độ nảy đàn hồi
                .to(duration * 0.58, { scaleX: 1.0, scaleY: 1.0 }, { easing: 'backOut' })
                .call(function () {
                resolve();
            })
                .start();
        });
    };
    /** Vẽ viền sáng vàng rực quanh ô trúng thưởng */
    SymbolNode.prototype.drawWinAura = function () {
        var g = this.winGlowGraphics;
        g.clear();
        var half = (SlotConfig_1.SlotConfig.ROW_HEIGHT - 8) / 2;
        g.fillColor = cc.color(255, 210, 65, 52);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.fill();
        g.lineWidth = 3.5;
        g.strokeColor = cc.color(255, 236, 120, 245);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.stroke();
    };
    // =========================================================================
    // HOOKS TỰ ĐỘNG CỦA cc.NodePool
    // =========================================================================
    SymbolNode.prototype.unuse = function () {
        cc.Tween.stopAllByTarget(this.node);
        if (this.goldFrameSprite) {
            cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        }
        if (this.iconSprite) {
            cc.Tween.stopAllByTarget(this.iconSprite.node);
        }
        if (this.winGlowGraphics) {
            this.winGlowGraphics.node.active = false;
        }
        this._cellData = null;
    };
    SymbolNode.prototype.reuse = function () {
        this.node.opacity = 255;
        this.node.scale = 1;
        this.node.angle = 0;
    };
    __decorate([
        property(cc.Sprite)
    ], SymbolNode.prototype, "goldFrameSprite", void 0);
    __decorate([
        property(cc.Sprite)
    ], SymbolNode.prototype, "iconSprite", void 0);
    __decorate([
        property(cc.Graphics)
    ], SymbolNode.prototype, "winGlowGraphics", void 0);
    SymbolNode = __decorate([
        ccclass
    ], SymbolNode);
    return SymbolNode;
}(cc.Component));
exports.default = SymbolNode;

cc._RF.pop();