
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/MultiplierWheel.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '0748cgpZ7RCorjYRAMBU07c', 'MultiplierWheel');
// scripts/view/MultiplierWheel.ts

"use strict";
/**
 * MultiplierWheel.ts
 * Thanh Hệ Số Nhân Lũy Tiến dạng vòng cung gỗ treo xích trên đỉnh bàn quay:
 * Hiển thị băng chuyền xoay tròn gồm 11 mốc: [x1, x2, x4, x8, x16, x32, x64, x128, x256, x512, x1024].
 * Ví dụ khi đang ở x1, hai bên trái hiển thị x512, x1024 và hai bên phải hiển thị x2, x4 đúng chuẩn bảng gỗ cong!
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
var ccclass = cc._decorator.ccclass;
var MultiplierWheel = /** @class */ (function (_super) {
    __extends(MultiplierWheel, _super);
    function MultiplierWheel() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._currentIndex = 0;
        _this._slots = [];
        _this._wheelContainer = null;
        _this._centerGlow = null;
        return _this;
    }
    MultiplierWheel_1 = MultiplierWheel;
    Object.defineProperty(MultiplierWheel.prototype, "currentIndex", {
        get: function () {
            return this._currentIndex;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(MultiplierWheel.prototype, "currentMultiplier", {
        get: function () {
            return SlotConfig_1.SlotConfig.MULTIPLIERS[this._currentIndex];
        },
        enumerable: false,
        configurable: true
    });
    /** Dựng giao diện bảng gỗ cong treo xích và 5 ô nhãn xoay */
    MultiplierWheel.prototype.buildUI = function () {
        this.node.setContentSize(620, 148);
        // 1. Nền bảng gỗ cong treo xích
        var bgNode = new cc.Node('ArchWoodBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(620, 148);
        var bgSprite = bgNode.addComponent(cc.Sprite);
        bgSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_multiplier_arch');
        // 2. Vầng hào quang tâm điểm phát sáng khi nhân cao (x8..x1024)
        var glowNode = new cc.Node('CenterGlow');
        glowNode.parent = this.node;
        glowNode.y = -10;
        this._centerGlow = glowNode.addComponent(cc.Graphics);
        this.drawCenterSpotlight(false);
        // 3. Khung chứa 5 mốc hiển thị trên vòng cung
        this._wheelContainer = new cc.Node('WheelLabels');
        this._wheelContainer.parent = this.node;
        this._slots = [];
        for (var i = 0; i < MultiplierWheel_1.ARC_SLOTS.length; i++) {
            var spec = MultiplierWheel_1.ARC_SLOTS[i];
            var itemNode = new cc.Node("MultSlot_" + spec.offset);
            itemNode.parent = this._wheelContainer;
            var lbl = itemNode.addComponent(cc.Label);
            lbl.fontFamily = 'Segoe UI';
            lbl.fontSize = 42;
            lbl.lineHeight = 46;
            lbl.enableBold = true;
            lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var outline = itemNode.addComponent(cc.LabelOutline);
            outline.width = 3;
            outline.color = cc.color(42, 18, 6, 255);
            var shadow = itemNode.addComponent(cc.LabelShadow);
            shadow.color = cc.color(15, 6, 2, 190);
            shadow.offset = cc.v2(2, -3);
            shadow.blur = 2;
            this._slots.push({
                node: itemNode,
                label: lbl,
                outline: outline,
                relativeOffset: spec.offset,
            });
        }
        this.resetToIndex(SlotConfig_1.SlotConfig.BASE_START_MULTIPLIER_IDX, false);
    };
    /** Đặt lại hệ số nhân về mốc khởi điểm (x1 ở Base Game, x8 ở Free Spins) */
    MultiplierWheel.prototype.resetToIndex = function (targetIdx, animate) {
        if (animate === void 0) { animate = true; }
        this._currentIndex = Math.max(0, Math.min(SlotConfig_1.SlotConfig.MULTIPLIERS.length - 1, targetIdx));
        this.refreshSlotLabels();
        this.drawCenterSpotlight(this._currentIndex >= 3);
        if (animate) {
            cc.Tween.stopAllByTarget(this.node);
            cc.tween(this.node)
                .to(0.10, { scale: 1.05 })
                .to(0.14, { scale: 1.0 })
                .start();
        }
    };
    /**
     * Xoay thanh hệ số nhân sang mốc nhân đôi tiếp theo (`x1 -> x2 -> x4 ... -> x1024`)
     * với hiệu ứng trượt vòng cung mượt mà và bùng sáng ở mốc trung tâm!
     */
    MultiplierWheel.prototype.advanceNext = function (isTurbo) {
        var _this = this;
        if (this._currentIndex >= SlotConfig_1.SlotConfig.MULTIPLIERS.length - 1) {
            // Đã đạt kịch trần x1024 -> nháy sáng cực mạnh giữ nguyên x1024
            this.pulseActiveSlot();
            return Promise.resolve(this.currentMultiplier);
        }
        var dur = isTurbo
            ? SlotConfig_1.SlotConfig.TIMING.TURBO.multiplierSlideDuration
            : SlotConfig_1.SlotConfig.TIMING.NORMAL.multiplierSlideDuration;
        return new Promise(function (resolve) {
            _this._currentIndex++;
            var total = SlotConfig_1.SlotConfig.MULTIPLIERS.length;
            // Đặt mỗi ô nhãn lùi về vị trí xuất phát bên phải (+1 nấc cung) rồi trượt sang trái về vị trí đích!
            for (var i = 0; i < _this._slots.length; i++) {
                var slot = _this._slots[i];
                var destSpec = MultiplierWheel_1.ARC_SLOTS[i];
                var fromSpec = MultiplierWheel_1.ARC_SLOTS[Math.min(i + 1, MultiplierWheel_1.ARC_SLOTS.length - 1)];
                var valIdx = (_this._currentIndex + slot.relativeOffset + total * 4) % total;
                var multVal = SlotConfig_1.SlotConfig.MULTIPLIERS[valIdx];
                _this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);
                cc.Tween.stopAllByTarget(slot.node);
                if (i < MultiplierWheel_1.ARC_SLOTS.length - 1) {
                    slot.node.setPosition(fromSpec.x, fromSpec.y);
                    slot.node.angle = fromSpec.angle;
                    slot.node.scale = fromSpec.scale;
                    slot.node.opacity = fromSpec.opacity;
                }
                else {
                    // Ô ngoài cùng bên phải mới trượt từ mép phải vào
                    slot.node.setPosition(285, 26);
                    slot.node.angle = -22;
                    slot.node.scale = 0.42;
                    slot.node.opacity = 0;
                }
                var targetScale = slot.relativeOffset === 0 ? destSpec.scale * 1.18 : destSpec.scale;
                cc.tween(slot.node)
                    .to(dur * 0.72, {
                    x: destSpec.x,
                    y: destSpec.y,
                    angle: destSpec.angle,
                    scale: targetScale,
                    opacity: destSpec.opacity,
                }, { easing: 'cubicOut' })
                    .to(dur * 0.28, { scale: destSpec.scale }, { easing: 'backOut' })
                    .start();
            }
            _this.drawCenterSpotlight(_this._currentIndex >= 2);
            _this.scheduleOnce(function () {
                resolve(_this.currentMultiplier);
            }, dur);
        });
    };
    /** Hiệu ứng nhịp đập tại ô nhân trung tâm khi cộng thưởng */
    MultiplierWheel.prototype.pulseActiveSlot = function () {
        var centerSlot = this._slots[2]; // offset = 0
        if (!centerSlot)
            return;
        var baseScale = MultiplierWheel_1.ARC_SLOTS[2].scale;
        cc.Tween.stopAllByTarget(centerSlot.node);
        cc.tween(centerSlot.node)
            .to(0.11, { scale: baseScale * 1.25 }, { easing: 'quadOut' })
            .to(0.15, { scale: baseScale }, { easing: 'backOut' })
            .start();
    };
    MultiplierWheel.prototype.refreshSlotLabels = function () {
        var total = SlotConfig_1.SlotConfig.MULTIPLIERS.length;
        for (var i = 0; i < this._slots.length; i++) {
            var slot = this._slots[i];
            var spec = MultiplierWheel_1.ARC_SLOTS[i];
            var valIdx = (this._currentIndex + slot.relativeOffset + total * 4) % total;
            var multVal = SlotConfig_1.SlotConfig.MULTIPLIERS[valIdx];
            this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);
            slot.node.setPosition(spec.x, spec.y);
            slot.node.angle = spec.angle;
            slot.node.scale = spec.scale;
            slot.node.opacity = spec.opacity;
        }
    };
    MultiplierWheel.prototype.applyLabelStyle = function (slot, multVal, isCenter) {
        slot.label.string = "x" + multVal;
        if (multVal >= 512) {
            // Mốc nhân cực đại x512, x1024 sơn đỏ rực viền vàng kim giống bản gốc!
            slot.label.node.color = isCenter ? cc.color(255, 92, 56) : cc.color(224, 96, 66);
            slot.outline.color = cc.color(255, 224, 118, 255);
            slot.outline.width = isCenter ? 3.5 : 2.2;
        }
        else if (isCenter) {
            slot.label.node.color = multVal >= 8 ? cc.color(255, 236, 118) : cc.color(246, 206, 128);
            slot.outline.color = cc.color(58, 26, 8, 255);
            slot.outline.width = 3.5;
        }
        else {
            slot.label.node.color = cc.color(198, 152, 94);
            slot.outline.color = cc.color(45, 22, 8, 230);
            slot.outline.width = 2.2;
        }
    };
    MultiplierWheel.prototype.drawCenterSpotlight = function (isHot) {
        if (!this._centerGlow)
            return;
        this._centerGlow.clear();
        if (isHot) {
            this._centerGlow.fillColor = cc.color(255, 195, 55, 58);
            this._centerGlow.circle(0, 0, 56);
            this._centerGlow.fill();
            this._centerGlow.fillColor = cc.color(255, 120, 25, 36);
            this._centerGlow.circle(0, 0, 82);
            this._centerGlow.fill();
        }
    };
    var MultiplierWheel_1;
    /** Tọa độ cong (x, y, góc xoay, tỉ lệ scale, độ mờ) cho 5 vị trí nhìn thấy trên bảng gỗ cong */
    MultiplierWheel.ARC_SLOTS = [
        { offset: -2, x: -214, y: 12, angle: 15, scale: 0.62, opacity: 155 },
        { offset: -1, x: -116, y: -4, angle: 8, scale: 0.78, opacity: 205 },
        { offset: 0, x: 0, y: -10, angle: 0, scale: 1.28, opacity: 255 },
        { offset: 1, x: 116, y: -4, angle: -8, scale: 0.78, opacity: 205 },
        { offset: 2, x: 214, y: 12, angle: -15, scale: 0.62, opacity: 155 },
    ];
    MultiplierWheel = MultiplierWheel_1 = __decorate([
        ccclass
    ], MultiplierWheel);
    return MultiplierWheel;
}(cc.Component));
exports.default = MultiplierWheel;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcTXVsdGlwbGllcldoZWVsLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7Ozs7R0FLRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUgsbURBQWtEO0FBQ2xELHVEQUFzRDtBQUU5QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQVVsQztJQUE2QyxtQ0FBWTtJQUF6RDtRQUFBLHFFQXNPQztRQXJPVyxtQkFBYSxHQUFXLENBQUMsQ0FBQztRQUMxQixZQUFNLEdBQXFCLEVBQUUsQ0FBQztRQUM5QixxQkFBZSxHQUFZLElBQUksQ0FBQztRQUNoQyxpQkFBVyxHQUFnQixJQUFJLENBQUM7O0lBa081QyxDQUFDO3dCQXRPb0IsZUFBZTtJQXNCaEMsc0JBQVcseUNBQVk7YUFBdkI7WUFDSSxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUM7UUFDOUIsQ0FBQzs7O09BQUE7SUFFRCxzQkFBVyw4Q0FBaUI7YUFBNUI7WUFDSSxPQUFPLHVCQUFVLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUN0RCxDQUFDOzs7T0FBQTtJQUVELDZEQUE2RDtJQUN0RCxpQ0FBTyxHQUFkO1FBQ0ksSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBRW5DLGdDQUFnQztRQUNoQyxJQUFNLE1BQU0sR0FBRyxJQUFJLEVBQUUsQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDekMsTUFBTSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDO1FBQzFCLE1BQU0sQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQ2hDLElBQU0sUUFBUSxHQUFHLE1BQU0sQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ2hELFFBQVEsQ0FBQyxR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QUMsRUFBRSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLEVBQUcsS0FBSyxFQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUU7UUFDdEUsRUFBRSxNQUFNLEVBQUcsQ0FBQyxFQUFFLENBQUMsRUFBSyxDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFLEtBQUssRUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFO1FBQ3RFLEVBQUUsTUFBTSxFQUFHLENBQUMsRUFBRSxDQUFDLEVBQUcsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsRUFBRyxLQUFLLEVBQUcsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFO1FBQ3RFLEVBQUUsTUFBTSxFQUFHLENBQUMsRUFBRSxDQUFDLEVBQUcsR0FBRyxFQUFFLENBQUMsRUFBRSxFQUFFLEVBQUcsS0FBSyxFQUFFLENBQUMsRUFBRSxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRTtLQUN6RSxDQUFDO0lBcEJlLGVBQWU7UUFEbkMsT0FBTztPQUNhLGVBQWUsQ0FzT25DO0lBQUQsc0JBQUM7Q0F0T0QsQUFzT0MsQ0F0TzRDLEVBQUUsQ0FBQyxTQUFTLEdBc094RDtrQkF0T29CLGVBQWUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIE11bHRpcGxpZXJXaGVlbC50c1xuICogVGhhbmggSOG7hyBT4buRIE5ow6JuIEzFqXkgVGnhur9uIGThuqFuZyB2w7JuZyBjdW5nIGfhu5cgdHJlbyB4w61jaCB0csOqbiDEkeG7iW5oIGLDoG4gcXVheTpcbiAqIEhp4buDbiB0aOG7iyBixINuZyBjaHV54buBbiB4b2F5IHRyw7JuIGfhu5NtIDExIG3hu5FjOiBbeDEsIHgyLCB4NCwgeDgsIHgxNiwgeDMyLCB4NjQsIHgxMjgsIHgyNTYsIHg1MTIsIHgxMDI0XS5cbiAqIFbDrSBk4bulIGtoaSDEkWFuZyDhu58geDEsIGhhaSBiw6puIHRyw6FpIGhp4buDbiB0aOG7iyB4NTEyLCB4MTAyNCB2w6AgaGFpIGLDqm4gcGjhuqNpIGhp4buDbiB0aOG7iyB4MiwgeDQgxJHDum5nIGNodeG6qW4gYuG6o25nIGfhu5cgY29uZyFcbiAqL1xuXG5pbXBvcnQgeyBTbG90Q29uZmlnIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgQXNzZXRSZWdpc3RyeSB9IGZyb20gJy4uL3Bvb2wvQXNzZXRSZWdpc3RyeSc7XG5cbmNvbnN0IHsgY2NjbGFzcyB9ID0gY2MuX2RlY29yYXRvcjtcblxuaW50ZXJmYWNlIElXaGVlbFNsb3RJdGVtIHtcbiAgICBub2RlOiBjYy5Ob2RlO1xuICAgIGxhYmVsOiBjYy5MYWJlbDtcbiAgICBvdXRsaW5lOiBjYy5MYWJlbE91dGxpbmU7XG4gICAgcmVsYXRpdmVPZmZzZXQ6IG51bWJlcjsgLy8gLTIsIC0xLCAwLCArMSwgKzJcbn1cblxuQGNjY2xhc3NcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIE11bHRpcGxpZXJXaGVlbCBleHRlbmRzIGNjLkNvbXBvbmVudCB7XG4gICAgcHJpdmF0ZSBfY3VycmVudEluZGV4OiBudW1iZXIgPSAwO1xuICAgIHByaXZhdGUgX3Nsb3RzOiBJV2hlZWxTbG90SXRlbVtdID0gW107XG4gICAgcHJpdmF0ZSBfd2hlZWxDb250YWluZXI6IGNjLk5vZGUgPSBudWxsO1xuICAgIHByaXZhdGUgX2NlbnRlckdsb3c6IGNjLkdyYXBoaWNzID0gbnVsbDtcblxuICAgIC8qKiBU4buNYSDEkeG7mSBjb25nICh4LCB5LCBnw7NjIHhvYXksIHThu4kgbOG7hyBzY2FsZSwgxJHhu5kgbeG7nSkgY2hvIDUgduG7iyB0csOtIG5ow6xuIHRo4bqleSB0csOqbiBi4bqjbmcgZ+G7lyBjb25nICovXG4gICAgcHJpdmF0ZSBzdGF0aWMgcmVhZG9ubHkgQVJDX1NMT1RTOiBSZWFkb25seUFycmF5PHtcbiAgICAgICAgb2Zmc2V0OiBudW1iZXI7XG4gICAgICAgIHg6IG51bWJlcjtcbiAgICAgICAgeTogbnVtYmVyO1xuICAgICAgICBhbmdsZTogbnVtYmVyO1xuICAgICAgICBzY2FsZTogbnVtYmVyO1xuICAgICAgICBvcGFjaXR5OiBudW1iZXI7XG4gICAgfT4gPSBbXG4gICAgICAgIHsgb2Zmc2V0OiAtMiwgeDogLTIxNCwgeTogMTIsICBhbmdsZTogIDE1LCBzY2FsZTogMC42Miwgb3BhY2l0eTogMTU1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAtMSwgeDogLTExNiwgeTogLTQsICBhbmdsZTogICA4LCBzY2FsZTogMC43OCwgb3BhY2l0eTogMjA1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMCwgeDogICAgMCwgeTogLTEwLCBhbmdsZTogICAwLCBzY2FsZTogMS4yOCwgb3BhY2l0eTogMjU1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMSwgeDogIDExNiwgeTogLTQsICBhbmdsZTogIC04LCBzY2FsZTogMC43OCwgb3BhY2l0eTogMjA1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMiwgeDogIDIxNCwgeTogMTIsICBhbmdsZTogLTE1LCBzY2FsZTogMC42Miwgb3BhY2l0eTogMTU1IH0sXG4gICAgXTtcblxuICAgIHB1YmxpYyBnZXQgY3VycmVudEluZGV4KCk6IG51bWJlciB7XG4gICAgICAgIHJldHVybiB0aGlzLl9jdXJyZW50SW5kZXg7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCBjdXJyZW50TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gU2xvdENvbmZpZy5NVUxUSVBMSUVSU1t0aGlzLl9jdXJyZW50SW5kZXhdO1xuICAgIH1cblxuICAgIC8qKiBE4buxbmcgZ2lhbyBkaeG7h24gYuG6o25nIGfhu5cgY29uZyB0cmVvIHjDrWNoIHbDoCA1IMO0IG5ow6NuIHhvYXkgKi9cbiAgICBwdWJsaWMgYnVpbGRVSSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKDYyMCwgMTQ4KTtcblxuICAgICAgICAvLyAxLiBO4buBbiBi4bqjbmcgZ+G7lyBjb25nIHRyZW8geMOtY2hcbiAgICAgICAgY29uc3QgYmdOb2RlID0gbmV3IGNjLk5vZGUoJ0FyY2hXb29kQmcnKTtcbiAgICAgICAgYmdOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgYmdOb2RlLnNldENvbnRlbnRTaXplKDYyMCwgMTQ4KTtcbiAgICAgICAgY29uc3QgYmdTcHJpdGUgPSBiZ05vZGUuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgIGJnU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgYmdTcHJpdGUuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL3VpX211bHRpcGxpZXJfYXJjaCcpO1xuXG4gICAgICAgIC8vIDIuIFbhuqduZyBow6BvIHF1YW5nIHTDom0gxJFp4buDbSBwaMOhdCBzw6FuZyBraGkgbmjDom4gY2FvICh4OC4ueDEwMjQpXG4gICAgICAgIGNvbnN0IGdsb3dOb2RlID0gbmV3IGNjLk5vZGUoJ0NlbnRlckdsb3cnKTtcbiAgICAgICAgZ2xvd05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBnbG93Tm9kZS55ID0gLTEwO1xuICAgICAgICB0aGlzLl9jZW50ZXJHbG93ID0gZ2xvd05vZGUuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgdGhpcy5kcmF3Q2VudGVyU3BvdGxpZ2h0KGZhbHNlKTtcblxuICAgICAgICAvLyAzLiBLaHVuZyBjaOG7qWEgNSBt4buRYyBoaeG7g24gdGjhu4sgdHLDqm4gdsOybmcgY3VuZ1xuICAgICAgICB0aGlzLl93aGVlbENvbnRhaW5lciA9IG5ldyBjYy5Ob2RlKCdXaGVlbExhYmVscycpO1xuICAgICAgICB0aGlzLl93aGVlbENvbnRhaW5lci5wYXJlbnQgPSB0aGlzLm5vZGU7XG5cbiAgICAgICAgdGhpcy5fc2xvdHMgPSBbXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNdWx0aXBsaWVyV2hlZWwuQVJDX1NMT1RTLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBzcGVjID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1tpXTtcbiAgICAgICAgICAgIGNvbnN0IGl0ZW1Ob2RlID0gbmV3IGNjLk5vZGUoYE11bHRTbG90XyR7c3BlYy5vZmZzZXR9YCk7XG4gICAgICAgICAgICBpdGVtTm9kZS5wYXJlbnQgPSB0aGlzLl93aGVlbENvbnRhaW5lcjtcblxuICAgICAgICAgICAgY29uc3QgbGJsID0gaXRlbU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgICAgIGxibC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgICAgIGxibC5mb250U2l6ZSA9IDQyO1xuICAgICAgICAgICAgbGJsLmxpbmVIZWlnaHQgPSA0NjtcbiAgICAgICAgICAgIGxibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgICAgIGxibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICAgICAgbGJsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICAgICAgY29uc3Qgb3V0bGluZSA9IGl0ZW1Ob2RlLmFkZENvbXBvbmVudChjYy5MYWJlbE91dGxpbmUpO1xuICAgICAgICAgICAgb3V0bGluZS53aWR0aCA9IDM7XG4gICAgICAgICAgICBvdXRsaW5lLmNvbG9yID0gY2MuY29sb3IoNDIsIDE4LCA2LCAyNTUpO1xuXG4gICAgICAgICAgICBjb25zdCBzaGFkb3cgPSBpdGVtTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxTaGFkb3cpO1xuICAgICAgICAgICAgc2hhZG93LmNvbG9yID0gY2MuY29sb3IoMTUsIDYsIDIsIDE5MCk7XG4gICAgICAgICAgICBzaGFkb3cub2Zmc2V0ID0gY2MudjIoMiwgLTMpO1xuICAgICAgICAgICAgc2hhZG93LmJsdXIgPSAyO1xuXG4gICAgICAgICAgICB0aGlzLl9zbG90cy5wdXNoKHtcbiAgICAgICAgICAgICAgICBub2RlOiBpdGVtTm9kZSxcbiAgICAgICAgICAgICAgICBsYWJlbDogbGJsLFxuICAgICAgICAgICAgICAgIG91dGxpbmUsXG4gICAgICAgICAgICAgICAgcmVsYXRpdmVPZmZzZXQ6IHNwZWMub2Zmc2V0LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnJlc2V0VG9JbmRleChTbG90Q29uZmlnLkJBU0VfU1RBUlRfTVVMVElQTElFUl9JRFgsIGZhbHNlKTtcbiAgICB9XG5cbiAgICAvKiogxJDhurd0IGzhuqFpIGjhu4cgc+G7kSBuaMOibiB24buBIG3hu5FjIGto4bufaSDEkWnhu4NtICh4MSDhu58gQmFzZSBHYW1lLCB4OCDhu58gRnJlZSBTcGlucykgKi9cbiAgICBwdWJsaWMgcmVzZXRUb0luZGV4KHRhcmdldElkeDogbnVtYmVyLCBhbmltYXRlOiBib29sZWFuID0gdHJ1ZSk6IHZvaWQge1xuICAgICAgICB0aGlzLl9jdXJyZW50SW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aCAtIDEsIHRhcmdldElkeCkpO1xuICAgICAgICB0aGlzLnJlZnJlc2hTbG90TGFiZWxzKCk7XG4gICAgICAgIHRoaXMuZHJhd0NlbnRlclNwb3RsaWdodCh0aGlzLl9jdXJyZW50SW5kZXggPj0gMyk7XG5cbiAgICAgICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLm5vZGUpO1xuICAgICAgICAgICAgY2MudHdlZW4odGhpcy5ub2RlKVxuICAgICAgICAgICAgICAgIC50bygwLjEwLCB7IHNjYWxlOiAxLjA1IH0pXG4gICAgICAgICAgICAgICAgLnRvKDAuMTQsIHsgc2NhbGU6IDEuMCB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogWG9heSB0aGFuaCBo4buHIHPhu5EgbmjDom4gc2FuZyBt4buRYyBuaMOibiDEkcO0aSB0aeG6v3AgdGhlbyAoYHgxIC0+IHgyIC0+IHg0IC4uLiAtPiB4MTAyNGApXG4gICAgICogduG7m2kgaGnhu4d1IOG7qW5nIHRyxrDhu6N0IHbDsm5nIGN1bmcgbcaw4bujdCBtw6AgdsOgIGLDuW5nIHPDoW5nIOG7nyBt4buRYyB0cnVuZyB0w6JtIVxuICAgICAqL1xuICAgIHB1YmxpYyBhZHZhbmNlTmV4dChpc1R1cmJvOiBib29sZWFuKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgICAgICAgaWYgKHRoaXMuX2N1cnJlbnRJbmRleCA+PSBTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICAgIC8vIMSQw6MgxJHhuqF0IGvhu4tjaCB0cuG6p24geDEwMjQgLT4gbmjDoXkgc8OhbmcgY+G7sWMgbeG6oW5oIGdp4buvIG5ndXnDqm4geDEwMjRcbiAgICAgICAgICAgIHRoaXMucHVsc2VBY3RpdmVTbG90KCk7XG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHRoaXMuY3VycmVudE11bHRpcGxpZXIpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZHVyID0gaXNUdXJib1xuICAgICAgICAgICAgPyBTbG90Q29uZmlnLlRJTUlORy5UVVJCTy5tdWx0aXBsaWVyU2xpZGVEdXJhdGlvblxuICAgICAgICAgICAgOiBTbG90Q29uZmlnLlRJTUlORy5OT1JNQUwubXVsdGlwbGllclNsaWRlRHVyYXRpb247XG5cbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICB0aGlzLl9jdXJyZW50SW5kZXgrKztcbiAgICAgICAgICAgIGNvbnN0IHRvdGFsID0gU2xvdENvbmZpZy5NVUxUSVBMSUVSUy5sZW5ndGg7XG5cbiAgICAgICAgICAgIC8vIMSQ4bq3dCBt4buXaSDDtCBuaMOjbiBsw7lpIHbhu4EgduG7iyB0csOtIHh14bqldCBwaMOhdCBiw6puIHBo4bqjaSAoKzEgbuG6pWMgY3VuZykgcuG7k2kgdHLGsOG7o3Qgc2FuZyB0csOhaSB24buBIHbhu4sgdHLDrSDEkcOtY2ghXG4gICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuX3Nsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuX3Nsb3RzW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IGRlc3RTcGVjID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1tpXTtcbiAgICAgICAgICAgICAgICBjb25zdCBmcm9tU3BlYyA9IE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFNbTWF0aC5taW4oaSArIDEsIE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFMubGVuZ3RoIC0gMSldO1xuXG4gICAgICAgICAgICAgICAgY29uc3QgdmFsSWR4ID0gKHRoaXMuX2N1cnJlbnRJbmRleCArIHNsb3QucmVsYXRpdmVPZmZzZXQgKyB0b3RhbCAqIDQpICUgdG90YWw7XG4gICAgICAgICAgICAgICAgY29uc3QgbXVsdFZhbCA9IFNsb3RDb25maWcuTVVMVElQTElFUlNbdmFsSWR4XTtcbiAgICAgICAgICAgICAgICB0aGlzLmFwcGx5TGFiZWxTdHlsZShzbG90LCBtdWx0VmFsLCBzbG90LnJlbGF0aXZlT2Zmc2V0ID09PSAwKTtcblxuICAgICAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldChzbG90Lm5vZGUpO1xuICAgICAgICAgICAgICAgIGlmIChpIDwgTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UUy5sZW5ndGggLSAxKSB7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5zZXRQb3NpdGlvbihmcm9tU3BlYy54LCBmcm9tU3BlYy55KTtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLmFuZ2xlID0gZnJvbVNwZWMuYW5nbGU7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5zY2FsZSA9IGZyb21TcGVjLnNjYWxlO1xuICAgICAgICAgICAgICAgICAgICBzbG90Lm5vZGUub3BhY2l0eSA9IGZyb21TcGVjLm9wYWNpdHk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gw5Qgbmdvw6BpIGPDuW5nIGLDqm4gcGjhuqNpIG3hu5tpIHRyxrDhu6N0IHThu6sgbcOpcCBwaOG6o2kgdsOgb1xuICAgICAgICAgICAgICAgICAgICBzbG90Lm5vZGUuc2V0UG9zaXRpb24oMjg1LCAyNik7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5hbmdsZSA9IC0yMjtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLnNjYWxlID0gMC40MjtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLm9wYWNpdHkgPSAwO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gc2xvdC5yZWxhdGl2ZU9mZnNldCA9PT0gMCA/IGRlc3RTcGVjLnNjYWxlICogMS4xOCA6IGRlc3RTcGVjLnNjYWxlO1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKHNsb3Qubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKFxuICAgICAgICAgICAgICAgICAgICAgICAgZHVyICogMC43MixcbiAgICAgICAgICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB4OiBkZXN0U3BlYy54LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHk6IGRlc3RTcGVjLnksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgYW5nbGU6IGRlc3RTcGVjLmFuZ2xlLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvcGFjaXR5OiBkZXN0U3BlYy5vcGFjaXR5LFxuICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgIHsgZWFzaW5nOiAnY3ViaWNPdXQnIH1cbiAgICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICAgICAudG8oZHVyICogMC4yOCwgeyBzY2FsZTogZGVzdFNwZWMuc2NhbGUgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgdGhpcy5kcmF3Q2VudGVyU3BvdGxpZ2h0KHRoaXMuX2N1cnJlbnRJbmRleCA+PSAyKTtcblxuICAgICAgICAgICAgdGhpcy5zY2hlZHVsZU9uY2UoKCkgPT4ge1xuICAgICAgICAgICAgICAgIHJlc29sdmUodGhpcy5jdXJyZW50TXVsdGlwbGllcik7XG4gICAgICAgICAgICB9LCBkdXIpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKiogSGnhu4d1IOG7qW5nIG5o4buLcCDEkeG6rXAgdOG6oWkgw7QgbmjDom4gdHJ1bmcgdMOibSBraGkgY+G7mW5nIHRoxrDhu59uZyAqL1xuICAgIHB1YmxpYyBwdWxzZUFjdGl2ZVNsb3QoKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGNlbnRlclNsb3QgPSB0aGlzLl9zbG90c1syXTsgLy8gb2Zmc2V0ID0gMFxuICAgICAgICBpZiAoIWNlbnRlclNsb3QpIHJldHVybjtcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1syXS5zY2FsZTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KGNlbnRlclNsb3Qubm9kZSk7XG4gICAgICAgIGNjLnR3ZWVuKGNlbnRlclNsb3Qubm9kZSlcbiAgICAgICAgICAgIC50bygwLjExLCB7IHNjYWxlOiBiYXNlU2NhbGUgKiAxLjI1IH0sIHsgZWFzaW5nOiAncXVhZE91dCcgfSlcbiAgICAgICAgICAgIC50bygwLjE1LCB7IHNjYWxlOiBiYXNlU2NhbGUgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSByZWZyZXNoU2xvdExhYmVscygpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgdG90YWwgPSBTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLl9zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuX3Nsb3RzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3BlYyA9IE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFNbaV07XG4gICAgICAgICAgICBjb25zdCB2YWxJZHggPSAodGhpcy5fY3VycmVudEluZGV4ICsgc2xvdC5yZWxhdGl2ZU9mZnNldCArIHRvdGFsICogNCkgJSB0b3RhbDtcbiAgICAgICAgICAgIGNvbnN0IG11bHRWYWwgPSBTbG90Q29uZmlnLk1VTFRJUExJRVJTW3ZhbElkeF07XG5cbiAgICAgICAgICAgIHRoaXMuYXBwbHlMYWJlbFN0eWxlKHNsb3QsIG11bHRWYWwsIHNsb3QucmVsYXRpdmVPZmZzZXQgPT09IDApO1xuXG4gICAgICAgICAgICBzbG90Lm5vZGUuc2V0UG9zaXRpb24oc3BlYy54LCBzcGVjLnkpO1xuICAgICAgICAgICAgc2xvdC5ub2RlLmFuZ2xlID0gc3BlYy5hbmdsZTtcbiAgICAgICAgICAgIHNsb3Qubm9kZS5zY2FsZSA9IHNwZWMuc2NhbGU7XG4gICAgICAgICAgICBzbG90Lm5vZGUub3BhY2l0eSA9IHNwZWMub3BhY2l0eTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgYXBwbHlMYWJlbFN0eWxlKHNsb3Q6IElXaGVlbFNsb3RJdGVtLCBtdWx0VmFsOiBudW1iZXIsIGlzQ2VudGVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgICAgIHNsb3QubGFiZWwuc3RyaW5nID0gYHgke211bHRWYWx9YDtcbiAgICAgICAgaWYgKG11bHRWYWwgPj0gNTEyKSB7XG4gICAgICAgICAgICAvLyBN4buRYyBuaMOibiBj4buxYyDEkeG6oWkgeDUxMiwgeDEwMjQgc8ahbiDEkeG7jyBy4buxYyB2aeG7gW4gdsOgbmcga2ltIGdp4buRbmcgYuG6o24gZ+G7kWMhXG4gICAgICAgICAgICBzbG90LmxhYmVsLm5vZGUuY29sb3IgPSBpc0NlbnRlciA/IGNjLmNvbG9yKDI1NSwgOTIsIDU2KSA6IGNjLmNvbG9yKDIyNCwgOTYsIDY2KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjI0LCAxMTgsIDI1NSk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUud2lkdGggPSBpc0NlbnRlciA/IDMuNSA6IDIuMjtcbiAgICAgICAgfSBlbHNlIGlmIChpc0NlbnRlcikge1xuICAgICAgICAgICAgc2xvdC5sYWJlbC5ub2RlLmNvbG9yID0gbXVsdFZhbCA+PSA4ID8gY2MuY29sb3IoMjU1LCAyMzYsIDExOCkgOiBjYy5jb2xvcigyNDYsIDIwNiwgMTI4KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS5jb2xvciA9IGNjLmNvbG9yKDU4LCAyNiwgOCwgMjU1KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS53aWR0aCA9IDMuNTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNsb3QubGFiZWwubm9kZS5jb2xvciA9IGNjLmNvbG9yKDE5OCwgMTUyLCA5NCk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUuY29sb3IgPSBjYy5jb2xvcig0NSwgMjIsIDgsIDIzMCk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUud2lkdGggPSAyLjI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwcml2YXRlIGRyYXdDZW50ZXJTcG90bGlnaHQoaXNIb3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgaWYgKCF0aGlzLl9jZW50ZXJHbG93KSByZXR1cm47XG4gICAgICAgIHRoaXMuX2NlbnRlckdsb3cuY2xlYXIoKTtcbiAgICAgICAgaWYgKGlzSG90KSB7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmZpbGxDb2xvciA9IGNjLmNvbG9yKDI1NSwgMTk1LCA1NSwgNTgpO1xuICAgICAgICAgICAgdGhpcy5fY2VudGVyR2xvdy5jaXJjbGUoMCwgMCwgNTYpO1xuICAgICAgICAgICAgdGhpcy5fY2VudGVyR2xvdy5maWxsKCk7XG5cbiAgICAgICAgICAgIHRoaXMuX2NlbnRlckdsb3cuZmlsbENvbG9yID0gY2MuY29sb3IoMjU1LCAxMjAsIDI1LCAzNik7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmNpcmNsZSgwLCAwLCA4Mik7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmZpbGwoKTtcbiAgICAgICAgfVxuICAgIH1cbn1cbiJdfQ==