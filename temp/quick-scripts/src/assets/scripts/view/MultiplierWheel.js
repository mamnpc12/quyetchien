"use strict";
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