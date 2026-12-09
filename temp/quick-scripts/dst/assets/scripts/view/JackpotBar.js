
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/JackpotBar.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcSmFja3BvdEJhci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7R0FJRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUgsbURBQStEO0FBQy9ELHVEQUFzRDtBQUU5QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQVNsQztJQUF3Qyw4QkFBWTtJQUFwRDtRQUFBLHFFQWlJQztRQWhJVyxZQUFNLEdBQWtCLEVBQUUsQ0FBQztRQUMzQixpQkFBVyxHQUFXLEdBQUcsQ0FBQzs7SUErSHRDLENBQUM7bUJBaklvQixVQUFVO0lBb0NwQiw0QkFBTyxHQUFkLFVBQWUsVUFBa0I7UUFDN0IsSUFBSSxDQUFDLFdBQVcsR0FBRyxVQUFVLENBQUM7UUFDOUIsSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBRWxDLHdFQUF3RTtRQUN4RSxJQUFNLE1BQU0sR0FBRyxJQUFJLEVBQUUsQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDM0MsTUFBTSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDO1FBQzFCLE1BQU0sQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQy9CLElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQzdDLEtBQUssQ0FBQyxRQUFRLEdBQUcsRUFBRSxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDO1FBQzNDLEtBQUssQ0FBQyxXQUFXLEdBQUcsNkJBQWEsQ0FBQyxVQUFVLENBQUMsbUJBQW1CLENBQUMsQ0FBQztRQUVsRSxJQUFJLENBQUMsTUFBTSxHQUFHLEVBQUUsQ0FBQztRQUVqQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcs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QUFJLEVBQUUsd0JBQVcsQ0FBQyxLQUFLO1lBQ3ZCLENBQUMsRUFBRSxFQUFFO1lBQ0wsVUFBVSxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLENBQUM7WUFDbkMsVUFBVSxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLENBQUM7U0FDdEM7UUFDRDtZQUNJLElBQUksRUFBRSx3QkFBVyxDQUFDLElBQUk7WUFDdEIsQ0FBQyxFQUFFLEdBQUc7WUFDTixVQUFVLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQztZQUNuQyxVQUFVLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQztTQUN0QztLQUNKLENBQUM7SUFsQ2UsVUFBVTtRQUQ5QixPQUFPO09BQ2EsVUFBVSxDQWlJOUI7SUFBRCxpQkFBQztDQWpJRCxBQWlJQyxDQWpJdUMsRUFBRSxDQUFDLFNBQVMsR0FpSW5EO2tCQWpJb0IsVUFBVSIsImZpbGUiOiIiLCJzb3VyY2VSb290IjoiLyIsInNvdXJjZXNDb250ZW50IjpbIi8qKlxuICogSmFja3BvdEJhci50c1xuICogVGhhbmggNCBIxakgSmFja3BvdCBwaG9uZyBjw6FjaCBRdcOhbiBSxrDhu6N1IE1p4buBbiBUw6J5IChH4buXIMSQ4buPIC8gR+G7lyDDk2MgQ2jDsyAvIFhhbmggTmfhu41jIC8gxJDhu5NuZyBIdW4gdmnhu4FuIFbDoG5nKTpcbiAqIEdSQU5ELCBNQUpPUiwgTUlOT1IsIE1JTkkg4oCUIMSR4buTbmcgYuG7mSAxMDAlIHTDtG5nIG3DoHUgduG7m2kgbuG7gW4gcXXDoW4gcsaw4bujdSB2w6Aga2h1bmcgbOG7pWMgZ2nDoWMuXG4gKi9cblxuaW1wb3J0IHsgSmFja3BvdFRpZXIsIFNsb3RDb25maWcgfSBmcm9tICcuLi9jb25maWcvU2xvdENvbmZpZyc7XG5pbXBvcnQgeyBBc3NldFJlZ2lzdHJ5IH0gZnJvbSAnLi4vcG9vbC9Bc3NldFJlZ2lzdHJ5JztcblxuY29uc3QgeyBjY2NsYXNzIH0gPSBjYy5fZGVjb3JhdG9yO1xuXG5pbnRlcmZhY2UgSUphY2twb3RCb3gge1xuICAgIHRpZXI6IEphY2twb3RUaWVyO1xuICAgIHZhbHVlTGFiZWw6IGNjLkxhYmVsO1xuICAgIGJvbnVzQWNjdW06IG51bWJlcjtcbn1cblxuQGNjY2xhc3NcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIEphY2twb3RCYXIgZXh0ZW5kcyBjYy5Db21wb25lbnQge1xuICAgIHByaXZhdGUgX2JveGVzOiBJSmFja3BvdEJveFtdID0gW107XG4gICAgcHJpdmF0ZSBfY3VycmVudEJldDogbnVtYmVyID0gMi4wO1xuXG4gICAgcHJpdmF0ZSBzdGF0aWMgcmVhZG9ubHkgVElFUl9TVFlMRVM6IFJlYWRvbmx5QXJyYXk8e1xuICAgICAgICB0aWVyOiBKYWNrcG90VGllcjtcbiAgICAgICAgeDogbnVtYmVyO1xuICAgICAgICB0aXRsZUNvbG9yOiBjYy5Db2xvcjtcbiAgICAgICAgdmFsdWVDb2xvcjogY2MuQ29sb3I7XG4gICAgfT4gPSBbXG4gICAgICAgIHtcbiAgICAgICAgICAgIHRpZXI6IEphY2twb3RUaWVyLkdSQU5ELFxuICAgICAgICAgICAgeDogLTI1OCxcbiAgICAgICAgICAgIHRpdGxlQ29sb3I6IGNjLmNvbG9yKDI1NSwgMjI0LCAxMDgpLFxuICAgICAgICAgICAgdmFsdWVDb2xvcjogY2MuY29sb3IoMjU1LCAyNDgsIDIxNCksXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICAgIHRpZXI6IEphY2twb3RUaWVyLk1BSk9SLFxuICAgICAgICAgICAgeDogLTg2LFxuICAgICAgICAgICAgdGl0bGVDb2xvcjogY2MuY29sb3IoMjQ4LCAyMDYsIDEyNiksXG4gICAgICAgICAgICB2YWx1ZUNvbG9yOiBjYy5jb2xvcigyNTUsIDI0NSwgMjEyKSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgICAgdGllcjogSmFja3BvdFRpZXIuTUlOT1IsXG4gICAgICAgICAgICB4OiA4NixcbiAgICAgICAgICAgIHRpdGxlQ29sb3I6IGNjLmNvbG9yKDE5OCwgMjMyLCAxNzgpLFxuICAgICAgICAgICAgdmFsdWVDb2xvcjogY2MuY29sb3IoMjQ2LCAyNDgsIDIyNCksXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICAgIHRpZXI6IEphY2twb3RUaWVyLk1JTkksXG4gICAgICAgICAgICB4OiAyNTgsXG4gICAgICAgICAgICB0aXRsZUNvbG9yOiBjYy5jb2xvcigyMjgsIDE5NCwgMTM4KSxcbiAgICAgICAgICAgIHZhbHVlQ29sb3I6IGNjLmNvbG9yKDI1MiwgMjQwLCAyMTApLFxuICAgICAgICB9LFxuICAgIF07XG5cbiAgICBwdWJsaWMgYnVpbGRVSShpbml0aWFsQmV0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5fY3VycmVudEJldCA9IGluaXRpYWxCZXQ7XG4gICAgICAgIHRoaXMubm9kZS5zZXRDb250ZW50U2l6ZSg2OTYsIDc2KTtcblxuICAgICAgICAvLyBO4buBbiB0aGFuaCA0IGLhuqNuZyBn4buXIHbDoXQgY+G6oW5oIHZp4buBbiDEkeG7k25nIMSRaW5oIHTDoW4gxJHhu5NuZyBi4buZIG7hu4FuIHF1w6FuIHLGsOG7o3VcbiAgICAgICAgY29uc3QgYmdOb2RlID0gbmV3IGNjLk5vZGUoJ0phY2twb3RCYXJCZycpO1xuICAgICAgICBiZ05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBiZ05vZGUuc2V0Q29udGVudFNpemUoNjk2LCA3Nik7XG4gICAgICAgIGNvbnN0IGJnU3ByID0gYmdOb2RlLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBiZ1Nwci5zaXplTW9kZSA9IGNjLlNwcml0ZS5TaXplTW9kZS5DVVNUT007XG4gICAgICAgIGJnU3ByLnNwcml0ZUZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9qYWNrcG90X2Jhcl9iZycpO1xuXG4gICAgICAgIHRoaXMuX2JveGVzID0gW107XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBKYWNrcG90QmFyLlRJRVJfU1RZTEVTLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBzdCA9IEphY2twb3RCYXIuVElFUl9TVFlMRVNbaV07XG4gICAgICAgICAgICBjb25zdCBib3hOb2RlID0gbmV3IGNjLk5vZGUoYEphY2twb3RfJHtzdC50aWVyfWApO1xuICAgICAgICAgICAgYm94Tm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICBib3hOb2RlLnNldFBvc2l0aW9uKHN0LngsIDIpO1xuXG4gICAgICAgICAgICAvLyBOaMOjbiB0acOqdSDEkeG7gSBi4bqtYyBoxakgKEdSQU5EIC8gTUFKT1IgLyBNSU5PUiAvIE1JTkkpXG4gICAgICAgICAgICBjb25zdCB0aXRsZU5vZGUgPSBuZXcgY2MuTm9kZSgnVGl0bGUnKTtcbiAgICAgICAgICAgIHRpdGxlTm9kZS5wYXJlbnQgPSBib3hOb2RlO1xuICAgICAgICAgICAgdGl0bGVOb2RlLnkgPSAxNDtcbiAgICAgICAgICAgIHRpdGxlTm9kZS5jb2xvciA9IHN0LnRpdGxlQ29sb3I7XG4gICAgICAgICAgICBjb25zdCB0aXRsZUxibCA9IHRpdGxlTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICAgICAgdGl0bGVMYmwuZm9udEZhbWlseSA9ICdTZWdvZSBVSSc7XG4gICAgICAgICAgICB0aXRsZUxibC5zdHJpbmcgPSBzdC50aWVyO1xuICAgICAgICAgICAgdGl0bGVMYmwuZm9udFNpemUgPSAxMztcbiAgICAgICAgICAgIHRpdGxlTGJsLmxpbmVIZWlnaHQgPSAxNztcbiAgICAgICAgICAgIHRpdGxlTGJsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICAgICAgdGl0bGVMYmwuaG9yaXpvbnRhbEFsaWduID0gY2MuTGFiZWwuSG9yaXpvbnRhbEFsaWduLkNFTlRFUjtcbiAgICAgICAgICAgIHRpdGxlTGJsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICAgICAgY29uc3QgdE91dCA9IHRpdGxlTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxPdXRsaW5lKTtcbiAgICAgICAgICAgIHRPdXQuY29sb3IgPSBjYy5jb2xvcigyNiwgMTEsIDQsIDI1MCk7XG4gICAgICAgICAgICB0T3V0LndpZHRoID0gMS44O1xuXG4gICAgICAgICAgICAvLyBOaMOjbiBnacOhIHRy4buLIHRp4buBbiB0aMaw4bufbmcgaMWpIGPEg24gZ2nhu69hIGNodeG6qW4gbGluaW5nLW51bWVyYWxzXG4gICAgICAgICAgICBjb25zdCB2YWxOb2RlID0gbmV3IGNjLk5vZGUoJ1ZhbHVlJyk7XG4gICAgICAgICAgICB2YWxOb2RlLnBhcmVudCA9IGJveE5vZGU7XG4gICAgICAgICAgICB2YWxOb2RlLnkgPSAtMTE7XG4gICAgICAgICAgICB2YWxOb2RlLmNvbG9yID0gc3QudmFsdWVDb2xvcjtcbiAgICAgICAgICAgIGNvbnN0IHZhbExibCA9IHZhbE5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgICAgIHZhbExibC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgICAgIHZhbExibC5mb250U2l6ZSA9IDE3O1xuICAgICAgICAgICAgdmFsTGJsLmxpbmVIZWlnaHQgPSAyMjtcbiAgICAgICAgICAgIHZhbExibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgICAgIHZhbExibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICAgICAgdmFsTGJsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICAgICAgY29uc3Qgdk91dCA9IHZhbE5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsT3V0bGluZSk7XG4gICAgICAgICAgICB2T3V0LmNvbG9yID0gY2MuY29sb3IoMjgsIDEyLCA0LCAyNTApO1xuICAgICAgICAgICAgdk91dC53aWR0aCA9IDIuMDtcblxuICAgICAgICAgICAgdGhpcy5fYm94ZXMucHVzaCh7XG4gICAgICAgICAgICAgICAgdGllcjogc3QudGllcixcbiAgICAgICAgICAgICAgICB2YWx1ZUxhYmVsOiB2YWxMYmwsXG4gICAgICAgICAgICAgICAgYm9udXNBY2N1bTogTWF0aC5yYW5kb20oKSAqIDEyLjUsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMucmVmcmVzaERpc3BsYXkoKTtcbiAgICB9XG5cbiAgICBwdWJsaWMgc2V0QmV0QW1vdW50KGJldDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHRoaXMuX2N1cnJlbnRCZXQgPSBiZXQ7XG4gICAgICAgIHRoaXMucmVmcmVzaERpc3BsYXkoKTtcbiAgICB9XG5cbiAgICBwcm90ZWN0ZWQgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgaWYgKHRoaXMuX2JveGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgICAgICB0aGlzLl9ib3hlc1swXS5ib251c0FjY3VtICs9IGR0ICogMC4zNztcbiAgICAgICAgdGhpcy5fYm94ZXNbMV0uYm9udXNBY2N1bSArPSBkdCAqIDAuMTQ7XG4gICAgICAgIHRoaXMuX2JveGVzWzJdLmJvbnVzQWNjdW0gKz0gZHQgKiAwLjA1O1xuICAgICAgICB0aGlzLl9ib3hlc1szXS5ib251c0FjY3VtICs9IGR0ICogMC4wMjtcbiAgICAgICAgdGhpcy5yZWZyZXNoRGlzcGxheSgpO1xuICAgIH1cblxuICAgIHByaXZhdGUgcmVmcmVzaERpc3BsYXkoKTogdm9pZCB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5fYm94ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLl9ib3hlc1tpXTtcbiAgICAgICAgICAgIGNvbnN0IGJhc2VWYWwgPSB0aGlzLl9jdXJyZW50QmV0ICogU2xvdENvbmZpZy5KQUNLUE9UX01VTFRJUExJRVJTW2IudGllcl07XG4gICAgICAgICAgICBjb25zdCB2YWwgPSBiYXNlVmFsICsgYi5ib251c0FjY3VtO1xuICAgICAgICAgICAgYi52YWx1ZUxhYmVsLnN0cmluZyA9IHRoaXMuZm9ybWF0TW9uZXkodmFsKTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgZm9ybWF0TW9uZXkobjogbnVtYmVyKTogc3RyaW5nIHtcbiAgICAgICAgY29uc3QgcGFydHMgPSBuLnRvRml4ZWQoMikuc3BsaXQoJy4nKTtcbiAgICAgICAgcGFydHNbMF0gPSBwYXJ0c1swXS5yZXBsYWNlKC9cXEIoPz0oXFxkezN9KSsoPyFcXGQpKS9nLCAnLCcpO1xuICAgICAgICByZXR1cm4gYMSRJHtwYXJ0c1swXX0uJHtwYXJ0c1sxXX1gO1xuICAgIH1cbn1cbiJdfQ==