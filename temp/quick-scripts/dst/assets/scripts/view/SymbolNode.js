
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/SymbolNode.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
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
                    }
                    if (nodeEnv) {
                        __define(__module.exports, __require, __module);
                    }
                    else {
                        __quick_compile_project__.registerModuleFunc(__filename, function () {
                            __define(__module.exports, __require, __module);
                        });
                    }
                })();
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcU3ltYm9sTm9kZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7O0dBS0c7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILG1EQUF1RTtBQUN2RSx1REFBc0Q7QUFFaEQsSUFBQSxLQUF3QixFQUFFLENBQUMsVUFBVSxFQUFuQyxPQUFPLGFBQUEsRUFBRSxRQUFRLGNBQWtCLENBQUM7QUFHNUM7SUFBd0MsOEJBQVk7SUFBcEQ7UUFBQSxxRUFrT0M7UUFoT1UscUJBQWUsR0FBYyxJQUFJLENBQUM7UUFHbEMsZ0JBQVUsR0FBYyxJQUFJLENBQUM7UUFHN0IscUJBQWUsR0FBZ0IsSUFBSSxDQUFDO1FBRTNDLDBDQUEwQztRQUNsQyxlQUFTLEdBQWMsSUFBSSxDQUFDOztJQXVOeEMsQ0FBQztJQXJORyxzQkFBVyxnQ0FBUTthQUFuQjtZQUNJLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQztRQUMxQixDQUFDOzs7T0FBQTtJQUVELHNCQUFXLGdDQUFRO2FBQW5CO1lBQ0ksT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMscUJBQVEsQ0FBQyxDQUFDLENBQUM7UUFDakUsQ0FBQzs7O09BQUE7SUFFRCxzQkFBVyxvQ0FBWTthQUF2QjtZQUNJLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUNoRSxDQUFDOzs7T0FBQTtJQUVELDJFQUEyRTtJQUNwRSxvQ0FBZSxHQUF0QjtRQUNJLElBQU0sSUFBSSxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDO1FBQ25DLElBQUksQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztRQUVyQyxvRkFBb0Y7UUFDcEYsSUFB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QUFDLGVBQWUsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDcEMsSUFBSSxJQUFJLENBQUMsZUFBZSxFQUFFO1lBQ3RCLEVBQUUsQ0FBQyxLQUFLLENBQUMsZUFBZSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsSUFBSSxDQUFDLENBQUM7U0FDdkQ7UUFDRCxJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUU7WUFDakIsRUFBRSxDQUFDLEtBQUssQ0FBQyxlQUFlLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQztTQUNsRDtRQUNELElBQUksSUFBSSxDQUFDLGVBQWUsRUFBRTtZQUN0QixJQUFJLENBQUMsZUFBZSxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDO1NBQzVDO1FBQ0QsSUFBSSxDQUFDLFNBQVMsR0FBRyxJQUFJLENBQUM7SUFDMUIsQ0FBQztJQUVNLDBCQUFLLEdBQVo7UUFDSSxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sR0FBRyxHQUFHLENBQUM7UUFDeEIsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQ3BCLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxHQUFHLENBQUMsQ0FBQztJQUN4QixDQUFDO0lBL05EO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUM7dURBQ3FCO0lBR3pDO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUM7a0RBQ2dCO0lBR3BDO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxRQUFRLENBQUM7dURBQ3FCO0lBUjFCLFVBQVU7UUFEOUIsT0FBTztPQUNhLFVBQVUsQ0FrTzlCO0lBQUQsaUJBQUM7Q0FsT0QsQUFrT0MsQ0FsT3VDLEVBQUUsQ0FBQyxTQUFTLEdBa09uRDtrQkFsT29CLFVBQVUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFN5bWJvbE5vZGUudHNcbiAqIENvbXBvbmVudCDEkeG6oWkgZGnhu4duIGNobyAxIMO0IEJp4buDdSB0xrDhu6NuZyB0csOqbiBtw6BuIGjDrG5oIChU4bqnbmcgVmlldykuXG4gKiBI4buXIHRy4bujIMSR4bqneSDEkeG7pyBjxqEgY2jhur8gdMOhaSBz4butIGThu6VuZyBj4bunYSBjYy5Ob2RlUG9vbCAoYHVudXNlYCAvIGByZXVzZWApLFxuICogaGnhu4d1IOG7qW5nIEtodW5nIFZp4buBbiBWw6BuZyAoR29sZCBGcmFtZSkgbOG6pXAgbMOhbmgg4bufIGPhu5l0IDMtNCwgaGnhu4d1IOG7qW5nIE7hu5UgdsOgIEJp4bq/biBow6xuaCB0aMOgbmggV0lMRC5cbiAqL1xuXG5pbXBvcnQgeyBJR3JpZENlbGwsIFNsb3RDb25maWcsIFN5bWJvbElkIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgQXNzZXRSZWdpc3RyeSB9IGZyb20gJy4uL3Bvb2wvQXNzZXRSZWdpc3RyeSc7XG5cbmNvbnN0IHsgY2NjbGFzcywgcHJvcGVydHkgfSA9IGNjLl9kZWNvcmF0b3I7XG5cbkBjY2NsYXNzXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBTeW1ib2xOb2RlIGV4dGVuZHMgY2MuQ29tcG9uZW50IHtcbiAgICBAcHJvcGVydHkoY2MuU3ByaXRlKVxuICAgIHB1YmxpYyBnb2xkRnJhbWVTcHJpdGU6IGNjLlNwcml0ZSA9IG51bGw7XG5cbiAgICBAcHJvcGVydHkoY2MuU3ByaXRlKVxuICAgIHB1YmxpYyBpY29uU3ByaXRlOiBjYy5TcHJpdGUgPSBudWxsO1xuXG4gICAgQHByb3BlcnR5KGNjLkdyYXBoaWNzKVxuICAgIHB1YmxpYyB3aW5HbG93R3JhcGhpY3M6IGNjLkdyYXBoaWNzID0gbnVsbDtcblxuICAgIC8qKiBE4buvIGxp4buHdSBsb2dpYyBn4bqvbiB24bubaSBOb2RlIGhp4buHbiB04bqhaSAqL1xuICAgIHByaXZhdGUgX2NlbGxEYXRhOiBJR3JpZENlbGwgPSBudWxsO1xuXG4gICAgcHVibGljIGdldCBjZWxsRGF0YSgpOiBJR3JpZENlbGwge1xuICAgICAgICByZXR1cm4gdGhpcy5fY2VsbERhdGE7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCBzeW1ib2xJZCgpOiBTeW1ib2xJZCB7XG4gICAgICAgIHJldHVybiB0aGlzLl9jZWxsRGF0YSA/IHRoaXMuX2NlbGxEYXRhLnN5bWJvbElkIDogU3ltYm9sSWQuSjtcbiAgICB9XG5cbiAgICBwdWJsaWMgZ2V0IGlzR29sZEZyYW1lZCgpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX2NlbGxEYXRhID8gdGhpcy5fY2VsbERhdGEuaXNHb2xkRnJhbWVkIDogZmFsc2U7XG4gICAgfVxuXG4gICAgLyoqIEto4bufaSB04bqhbyBj4bqldSB0csO6YyBOb2RlIGNvbiB04buxIMSR4buZbmcgbuG6v3Uga2jDtG5nIGTDuW5nIFByZWZhYiBrw6lvIHRo4bqjIHPhurVuICovXG4gICAgcHVibGljIGVuc3VyZVN0cnVjdHVyZSgpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc2l6ZSA9IFNsb3RDb25maWcuUk9XX0hFSUdIVDtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKHNpemUsIHNpemUpO1xuXG4gICAgICAgIC8vIDEuIEzhu5twIG7hu4FuIEtodW5nIFZp4buBbiBWw6BuZyAzRCBraeG7g3UgY+G7lW5nIFNoZXJpZmYgKGNo4buJIGLhuq10IGtoaSBpc0dvbGRGcmFtZWQgPSB0cnVlKVxuICAgICAgICBpZiAoIXRoaXMuZ29sZEZyYW1lU3ByaXRlKSB7XG4gICAgICAgICAgICBjb25zdCBnZk5vZGUgPSBuZXcgY2MuTm9kZSgnR29sZEZyYW1lJyk7XG4gICAgICAgICAgICBnZk5vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICAgICAgZ2ZOb2RlLnNldENvbnRlbnRTaXplKHNpemUgKyAyLCBzaXplICsgMik7XG4gICAgICAgICAgICB0aGlzLmdvbGRGcmFtZVNwcml0ZSA9IGdmTm9kZS5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIEzhu5twIHbhur0gaMOgbyBxdWFuZyB0aOG6r25nIChXaW4gR2xvdyBSaW5nKVxuICAgICAgICBpZiAoIXRoaXMud2luR2xvd0dyYXBoaWNzKSB7XG4gICAgICAgICAgICBjb25zdCBnbG93Tm9kZSA9IG5ldyBjYy5Ob2RlKCdXaW5HbG93Jyk7XG4gICAgICAgICAgICBnbG93Tm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcyA9IGdsb3dOb2RlLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgICAgICBnbG93Tm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDMuIEzhu5twIEljb24gYmnhu4N1IHTGsOG7o25nIGNow61uaFxuICAgICAgICBpZiAoIXRoaXMuaWNvblNwcml0ZSkge1xuICAgICAgICAgICAgY29uc3QgaWNvbk5vZGUgPSBuZXcgY2MuTm9kZSgnSWNvblNwcml0ZScpO1xuICAgICAgICAgICAgaWNvbk5vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICAgICAgaWNvbk5vZGUuc2V0Q29udGVudFNpemUoU2xvdENvbmZpZy5TWU1CT0xfVklTVUFMX1NJWkUsIFNsb3RDb25maWcuU1lNQk9MX1ZJU1VBTF9TSVpFKTtcbiAgICAgICAgICAgIHRoaXMuaWNvblNwcml0ZSA9IGljb25Ob2RlLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICAgICAgdGhpcy5pY29uU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBHw6FuIGThu68gbGnhu4d1IMO0IGxvZ2ljIHbDoCBj4bqtcCBuaOG6rXQgaMOsbmgg4bqjbmggaGnhu4NuIHRo4buLICovXG4gICAgcHVibGljIHNldHVwKGNlbGw6IElHcmlkQ2VsbCk6IHZvaWQge1xuICAgICAgICB0aGlzLmVuc3VyZVN0cnVjdHVyZSgpO1xuICAgICAgICB0aGlzLl9jZWxsRGF0YSA9IGNlbGw7XG5cbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMubm9kZSk7XG4gICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmdvbGRGcmFtZVNwcml0ZS5ub2RlKTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcblxuICAgICAgICB0aGlzLm5vZGUuc2NhbGUgPSAxO1xuICAgICAgICB0aGlzLm5vZGUuYW5nbGUgPSAwO1xuICAgICAgICB0aGlzLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgdGhpcy5pY29uU3ByaXRlLm5vZGUuc2NhbGUgPSAxO1xuICAgICAgICB0aGlzLmljb25TcHJpdGUubm9kZS5vcGFjaXR5ID0gMjU1O1xuICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEPhuq1wIG5o4bqtdCDhuqNuaCBiaeG7g3UgdMaw4bujbmdcbiAgICAgICAgY29uc3Qgc3ltRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFN5bWJvbEZyYW1lKGNlbGwuc3ltYm9sSWQpO1xuICAgICAgICBpZiAoc3ltRnJhbWUpIHtcbiAgICAgICAgICAgIHRoaXMuaWNvblNwcml0ZS5zcHJpdGVGcmFtZSA9IHN5bUZyYW1lO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gS8OtY2ggdGjGsOG7m2MgaGnhu4NuIHRo4buLOlxuICAgICAgICAvLyAtIFdJTEQgJiBTQ0FUVEVSIHRvIG7hu5VpIGLhuq10XG4gICAgICAgIC8vIC0gw5QgY8OzIEtodW5nIFZp4buBbiBWw6BuZyB0aHUgbmjhurkgaWNvbiB2w6BvIGdp4buvYSAoNzhweCkgxJHhu4MgbOG7mSByw7UgdG/DoG4gYuG7mSB0aGFuaCBuZ2FuZyAmIGNow7NwIHbDoG5nIDNEIGLhu41jIHh1bmcgcXVhbmggbmjGsCBt4bqrdSFcbiAgICAgICAgY29uc3QgaXNTcGVjaWFsID0gY2VsbC5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuV0lMRCB8fCBjZWxsLnN5bWJvbElkID09PSBTeW1ib2xJZC5TQ0FUVEVSO1xuICAgICAgICBjb25zdCB0YXJnZXRTaXplID0gaXNTcGVjaWFsXG4gICAgICAgICAgICA/IFNsb3RDb25maWcuU1lNQk9MX1ZJU1VBTF9TSVpFICsgNFxuICAgICAgICAgICAgOiBjZWxsLmlzR29sZEZyYW1lZFxuICAgICAgICAgICAgPyA3OFxuICAgICAgICAgICAgOiBTbG90Q29uZmlnLlNZTUJPTF9WSVNVQUxfU0laRSAtIDQ7XG4gICAgICAgIHRoaXMuaWNvblNwcml0ZS5ub2RlLnNldENvbnRlbnRTaXplKHRhcmdldFNpemUsIHRhcmdldFNpemUpO1xuXG4gICAgICAgIC8vIELhuq10IC8gdOG6r3QgS2h1bmcgVmnhu4FuIFbDoG5nIChD4buZdCAzICYgQ+G7mXQgNClcbiAgICAgICAgaWYgKGNlbGwuaXNHb2xkRnJhbWVkKSB7XG4gICAgICAgICAgICBjb25zdCBnZkZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9nb2xkX2ZyYW1lJyk7XG4gICAgICAgICAgICBpZiAoZ2ZGcmFtZSkge1xuICAgICAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLnNwcml0ZUZyYW1lID0gZ2ZGcmFtZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLm5vZGUuYWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgICAgIC8vIEhp4buHdSDhu6luZyBuaOG7i3AgdGjhu58gw6FuaCBraW0gbmjhurkgbmjDoG5nIGNobyDDtCBLaHVuZyBWw6BuZ1xuICAgICAgICAgICAgY2MudHdlZW4odGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSlcbiAgICAgICAgICAgICAgICAucmVwZWF0Rm9yZXZlcihcbiAgICAgICAgICAgICAgICAgICAgY2MudHdlZW4oKVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuODUsIHsgb3BhY2l0eTogMjAwIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC44NSwgeyBvcGFjaXR5OiAyNTUgfSlcbiAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmdvbGRGcmFtZVNwcml0ZS5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqIEzDoG0gdOG7kWkgbmjhurkgY8OhYyDDtCBraMO0bmcgdGhhbSBnaWEgdOG7lSBo4bujcCB0aOG6r25nIMSR4buDIHTDtG4gYuG6rXQgxJHGsOG7nW5nIHRo4bqvbmcgMzYwMCBXYXlzICovXG4gICAgcHVibGljIHNldERpbW1lZChkaW1tZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMubm9kZSk7XG4gICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgIC50bygwLjEyLCB7IG9wYWNpdHk6IGRpbW1lZCA/IDEyMCA6IDI1NSB9KVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IGtodW5nIHPDoW5nIGjDoG8gcXVhbmcgdsOgIG7huqN5IG5o4bq5IGJp4buDdSB0xrDhu6NuZyBraGkgdHLDum5nIHRoxrDhu59uZyAqL1xuICAgIHB1YmxpYyBwbGF5V2luSGlnaGxpZ2h0KCk6IHZvaWQge1xuICAgICAgICB0aGlzLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgdGhpcy5kcmF3V2luQXVyYSgpO1xuICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IHRydWU7XG5cbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcbiAgICAgICAgY2MudHdlZW4odGhpcy5pY29uU3ByaXRlLm5vZGUpXG4gICAgICAgICAgICAudG8oMC4xNCwgeyBzY2FsZTogMS4xNiB9LCB7IGVhc2luZzogJ3F1YWRPdXQnIH0pXG4gICAgICAgICAgICAudG8oMC4xNCwgeyBzY2FsZTogMS4wNSB9LCB7IGVhc2luZzogJ3NpbmVJbk91dCcgfSlcbiAgICAgICAgICAgIC5zdGFydCgpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIEhp4buHdSDhu6luZyBO4buVIFR1bmcgYmnhu4N1IHTGsOG7o25nIHRo4bqvbmcgdGjGsOG7nW5nICh0csaw4bubYyBraGkgdGh1IGjhu5NpIHbhu4EgTm9kZVBvb2wpXG4gICAgICovXG4gICAgcHVibGljIHBsYXlFeHBsb2RlKGR1cmF0aW9uOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmljb25TcHJpdGUubm9kZSk7XG5cbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjMyLCB7IHNjYWxlOiAxLjI0LCBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYgfSwgeyBlYXNpbmc6ICdxdWFkT3V0JyB9KVxuICAgICAgICAgICAgICAgIC50byhkdXJhdGlvbiAqIDAuNjgsIHsgc2NhbGU6IDAuMDgsIG9wYWNpdHk6IDAsIGFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NSB9LCB7IGVhc2luZzogJ2JhY2tJbicgfSlcbiAgICAgICAgICAgICAgICAuY2FsbCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBIaeG7h3Ug4bupbmcgxJDhurdjIEJp4buHdDogQmnhu4N1IHTGsOG7o25nIEtodW5nIFZp4buBbiBWw6BuZyDhu58gQ+G7mXQgMywgNCBLSMOUTkcgYmnhur9uIG3huqV0XG4gICAgICogbcOgIGzhuq10IHRo4bq7IMOhbmggaG/DoG5nIGtpbSBiaeG6v24gaMOsbmggdGjDoG5oIGJp4buDdSB0xrDhu6NuZyBXSUxEIG5nYXkgdOG6oWkgduG7iyB0csOtIMSRw7MhXG4gICAgICovXG4gICAgcHVibGljIHBsYXlNb3JwaFRvV2lsZChkdXJhdGlvbjogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgICAgICAgaWYgKHRoaXMuX2NlbGxEYXRhKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fY2VsbERhdGEuc3ltYm9sSWQgPSBTeW1ib2xJZC5XSUxEO1xuICAgICAgICAgICAgICAgIHRoaXMuX2NlbGxEYXRhLmlzR29sZEZyYW1lZCA9IGZhbHNlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmljb25TcHJpdGUubm9kZSk7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSk7XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgMTogUGjDs25nIHPDoW5nICYgdGh1IGjhurlwIHRy4bulYyBYIG5oxrAgbOG6rXQgdGjhursgdsOgbmcgM0RcbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjQyLCB7IHNjYWxlWDogMC4wNCwgc2NhbGVZOiAxLjIyIH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgLy8gxJDhu5VpIGjDrG5oIHNhbmcgV0lMRCB2w6Ag4bqpbiBraHVuZyB2w6BuZyBjxalcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgICAgY29uc3Qgd2lsZEZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRTeW1ib2xGcmFtZShTeW1ib2xJZC5XSUxEKTtcbiAgICAgICAgICAgICAgICAgICAgaWYgKHdpbGRGcmFtZSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5pY29uU3ByaXRlLnNwcml0ZUZyYW1lID0gd2lsZEZyYW1lO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHN6ID0gU2xvdENvbmZpZy5TWU1CT0xfVklTVUFMX1NJWkUgKyA0O1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmljb25TcHJpdGUubm9kZS5zZXRDb250ZW50U2l6ZShzeiwgc3opO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLy8gQsaw4bubYyAyOiBCdW5nIHRo4bq7IFdJTEQgcmEgbeG6oW5oIG3hur0gduG7m2kgxJHhu5kgbuG6o3kgxJHDoG4gaOG7k2lcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjU4LCB7IHNjYWxlWDogMS4wLCBzY2FsZVk6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pXG4gICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIFbhur0gdmnhu4FuIHPDoW5nIHbDoG5nIHLhu7FjIHF1YW5oIMO0IHRyw7puZyB0aMaw4bufbmcgKi9cbiAgICBwcml2YXRlIGRyYXdXaW5BdXJhKCk6IHZvaWQge1xuICAgICAgICBjb25zdCBnID0gdGhpcy53aW5HbG93R3JhcGhpY3M7XG4gICAgICAgIGcuY2xlYXIoKTtcbiAgICAgICAgY29uc3QgaGFsZiA9IChTbG90Q29uZmlnLlJPV19IRUlHSFQgLSA4KSAvIDI7XG5cbiAgICAgICAgZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIxMCwgNjUsIDUyKTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLWhhbGYsIC1oYWxmLCBoYWxmICogMiwgaGFsZiAqIDIsIDE0KTtcbiAgICAgICAgZy5maWxsKCk7XG5cbiAgICAgICAgZy5saW5lV2lkdGggPSAzLjU7XG4gICAgICAgIGcuc3Ryb2tlQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIzNiwgMTIwLCAyNDUpO1xuICAgICAgICBnLnJvdW5kUmVjdCgtaGFsZiwgLWhhbGYsIGhhbGYgKiAyLCBoYWxmICogMiwgMTQpO1xuICAgICAgICBnLnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBIT09LUyBU4buwIMSQ4buYTkcgQ+G7pkEgY2MuTm9kZVBvb2xcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHVudXNlKCk6IHZvaWQge1xuICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgaWYgKHRoaXMuZ29sZEZyYW1lU3ByaXRlKSB7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuaWNvblNwcml0ZSkge1xuICAgICAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy53aW5HbG93R3JhcGhpY3MpIHtcbiAgICAgICAgICAgIHRoaXMud2luR2xvd0dyYXBoaWNzLm5vZGUuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5fY2VsbERhdGEgPSBudWxsO1xuICAgIH1cblxuICAgIHB1YmxpYyByZXVzZSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5ub2RlLm9wYWNpdHkgPSAyNTU7XG4gICAgICAgIHRoaXMubm9kZS5zY2FsZSA9IDE7XG4gICAgICAgIHRoaXMubm9kZS5hbmdsZSA9IDA7XG4gICAgfVxufVxuIl19