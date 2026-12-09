"use strict";
cc._RF.push(module, '4f1ccY7YPpPTK7GM0XxjXJ1', 'JackpotBar');
// scripts/view/JackpotBar.ts

"use strict";
/**
 * JackpotBar.ts
 * Thanh 4 Hũ Jackpot phong cách Quán Rượu Miền Tây (Gỗ Đỏ / Gỗ Óc Chó / Xanh Ngọc / Đồng Hun viền Vàng):
 * GRAND, MAJOR, MINOR, MINI — đồng bộ 100% tông màu với nền quán rượu và khung lục giác.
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
var JackpotBar = /** @class */ (function (_super) {
    __extends(JackpotBar, _super);
    function JackpotBar() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._boxes = [];
        _this._currentBet = 2.0;
        return _this;
    }
    JackpotBar_1 = JackpotBar;
    JackpotBar.prototype.buildUI = function (initialBet) {
        this._currentBet = initialBet;
        this.node.setContentSize(696, 76);
        // Nền thanh 4 bảng gỗ vát cạnh viền đồng đinh tán đồng bộ nền quán rượu
        var bgNode = new cc.Node('JackpotBarBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(696, 76);
        var bgSpr = bgNode.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/jackpot_bar_bg');
        this._boxes = [];
        for (var i = 0; i < JackpotBar_1.TIER_STYLES.length; i++) {
            var st = JackpotBar_1.TIER_STYLES[i];
            var boxNode = new cc.Node("Jackpot_" + st.tier);
            boxNode.parent = this.node;
            boxNode.setPosition(st.x, 2);
            // Nhãn tiêu đề bậc hũ (GRAND / MAJOR / MINOR / MINI)
            var titleNode = new cc.Node('Title');
            titleNode.parent = boxNode;
            titleNode.y = 14;
            titleNode.color = st.titleColor;
            var titleLbl = titleNode.addComponent(cc.Label);
            titleLbl.fontFamily = 'Segoe UI';
            titleLbl.string = st.tier;
            titleLbl.fontSize = 13;
            titleLbl.lineHeight = 17;
            titleLbl.enableBold = true;
            titleLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            titleLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var tOut = titleNode.addComponent(cc.LabelOutline);
            tOut.color = cc.color(26, 11, 4, 250);
            tOut.width = 1.8;
            // Nhãn giá trị tiền thưởng hũ căn giữa chuẩn lining-numerals
            var valNode = new cc.Node('Value');
            valNode.parent = boxNode;
            valNode.y = -11;
            valNode.color = st.valueColor;
            var valLbl = valNode.addComponent(cc.Label);
            valLbl.fontFamily = 'Segoe UI';
            valLbl.fontSize = 17;
            valLbl.lineHeight = 22;
            valLbl.enableBold = true;
            valLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            valLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var vOut = valNode.addComponent(cc.LabelOutline);
            vOut.color = cc.color(28, 12, 4, 250);
            vOut.width = 2.0;
            this._boxes.push({
                tier: st.tier,
                valueLabel: valLbl,
                bonusAccum: Math.random() * 12.5,
            });
        }
        this.refreshDisplay();
    };
    JackpotBar.prototype.setBetAmount = function (bet) {
        this._currentBet = bet;
        this.refreshDisplay();
    };
    JackpotBar.prototype.update = function (dt) {
        if (this._boxes.length === 0)
            return;
        this._boxes[0].bonusAccum += dt * 0.37;
        this._boxes[1].bonusAccum += dt * 0.14;
        this._boxes[2].bonusAccum += dt * 0.05;
        this._boxes[3].bonusAccum += dt * 0.02;
        this.refreshDisplay();
    };
    JackpotBar.prototype.refreshDisplay = function () {
        for (var i = 0; i < this._boxes.length; i++) {
            var b = this._boxes[i];
            var baseVal = this._currentBet * SlotConfig_1.SlotConfig.JACKPOT_MULTIPLIERS[b.tier];
            var val = baseVal + b.bonusAccum;
            b.valueLabel.string = this.formatMoney(val);
        }
    };
    JackpotBar.prototype.formatMoney = function (n) {
        var parts = n.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return "\u0111" + parts[0] + "." + parts[1];
    };
    var JackpotBar_1;
    JackpotBar.TIER_STYLES = [
        {
            tier: SlotConfig_1.JackpotTier.GRAND,
            x: -258,
            titleColor: cc.color(255, 224, 108),
            valueColor: cc.color(255, 248, 214),
        },
        {
            tier: SlotConfig_1.JackpotTier.MAJOR,
            x: -86,
            titleColor: cc.color(248, 206, 126),
            valueColor: cc.color(255, 245, 212),
        },
        {
            tier: SlotConfig_1.JackpotTier.MINOR,
            x: 86,
            titleColor: cc.color(198, 232, 178),
            valueColor: cc.color(246, 248, 224),
        },
        {
            tier: SlotConfig_1.JackpotTier.MINI,
            x: 258,
            titleColor: cc.color(228, 194, 138),
            valueColor: cc.color(252, 240, 210),
        },
    ];
    JackpotBar = JackpotBar_1 = __decorate([
        ccclass
    ], JackpotBar);
    return JackpotBar;
}(cc.Component));
exports.default = JackpotBar;

cc._RF.pop();