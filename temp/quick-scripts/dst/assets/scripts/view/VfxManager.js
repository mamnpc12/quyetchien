
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/VfxManager.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '88d2ae8wvpFTokktZd2JkDU', 'VfxManager');
// scripts/view/VfxManager.ts

"use strict";
/**
 * VfxManager.ts
 * Hệ thống Hiệu ứng Hình ảnh (Visual Effects) & Popup Cao Cấp cho "Quyết Chiến Cao Bồi":
 * - Pháo sáng & tia lửa vàng nổ tung tại từng ô thắng (Pooled Particle Sparks + Shockwave Ring)
 * - Hào quang sao vàng sheriff khi ô Khung Viền Vàng hóa thành WILD
 * - Màn hình BIG WIN chuẩn Bảng Gỗ Mũ Cao Bồi + Dây Thừng + Hào Quang Mặt Trời + Đồng Xu PG (Ảnh 1)
 * - Hộp thoại Xác Nhận MUA HŨ (Feature Buy) tính giá tự động theo từng mức cược, có chỉnh cược [-]/[+] và nút HUỶ / ĐỒNG Ý
 * - Màn hình Vinh Danh 10+ VÒNG QUAY MIỄN PHÍ (Free Spins Trophy Board) cực bắt mắt với Súng Đôi Mạ Bạc, Đỉnh Thỏi Vàng 24K & nút BẮT ĐẦU NGAY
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
var WesternAudioSynth_1 = require("../audio/WesternAudioSynth");
var SlotConfig_1 = require("../config/SlotConfig");
var WaysEvaluator_1 = require("../core/WaysEvaluator");
var AssetRegistry_1 = require("../pool/AssetRegistry");
var ccclass = cc._decorator.ccclass;
var VfxManager = /** @class */ (function (_super) {
    __extends(VfxManager, _super);
    function VfxManager() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._sparkPool = new cc.NodePool();
        _this._overlayNode = null;
        return _this;
    }
    VfxManager_1 = VfxManager;
    VfxManager.prototype.onLoad = function () {
        for (var i = 0; i < 60; i++) {
            this._sparkPool.put(this.createSparkNode());
        }
    };
    /** Định dạng số tiền có dấu phẩy hàng nghìn chuẩn Casino (VD: 28,500.00) */
    VfxManager.formatCommaNumber = function (val) {
        var parts = val.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts[0] + "." + parts[1];
    };
    /** Bắn vòng sóng xung kích + chùm tia lửa vàng rực tại tọa độ World Space của ô nổ */
    VfxManager.prototype.spawnCellExplosion = function (worldPos, colorHex) {
        var _this = this;
        if (colorHex === void 0) { colorHex = '#FFD24D'; }
        var localPos3 = this.node.convertToNodeSpaceAR(cc.v3(worldPos.x, worldPos.y, 0));
        var cx = localPos3.x;
        var cy = localPos3.y;
        var tint = cc.Color.WHITE.fromHEX(colorHex);
        var ringNode = new cc.Node('ShockRing');
        ringNode.parent = this.node;
        ringNode.setPosition(cx, cy);
        ringNode.scale = 0.25;
        var rg = ringNode.addComponent(cc.Graphics);
        rg.lineWidth = 4.5;
        rg.strokeColor = cc.color(255, 236, 140, 235);
        rg.circle(0, 0, 44);
        rg.stroke();
        cc.tween(ringNode)
            .to(0.28, { scale: 1.32, opacity: 0 }, { easing: 'quadOut' })
            .call(function () { return ringNode.destroy(); })
            .start();
        var sparkCount = 10;
        var _loop_1 = function (i) {
            var spark = this_1._sparkPool.size() > 0 ? this_1._sparkPool.get() : this_1.createSparkNode();
            spark.parent = this_1.node;
            spark.setPosition(cx, cy);
            spark.opacity = 255;
            spark.scale = 0.7 + Math.random() * 0.75;
            spark.color = i % 2 === 0 ? cc.color(255, 238, 130) : tint;
            var angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.45;
            var dist = 48 + Math.random() * 58;
            var tx = cx + Math.cos(angle) * dist;
            var ty = cy + Math.sin(angle) * dist - 18;
            cc.Tween.stopAllByTarget(spark);
            cc.tween(spark)
                .to(0.34, { x: tx, y: ty, scale: 0.15, opacity: 0 }, { easing: 'cubicOut' })
                .call(function () {
                _this._sparkPool.put(spark);
            })
                .start();
        };
        var this_1 = this;
        for (var i = 0; i < sparkCount; i++) {
            _loop_1(i);
        }
    };
    /** Hiệu ứng tia chớp hoàng kim đặc biệt khi ô Khung Vàng biến thành WILD */
    VfxManager.prototype.spawnWildMorphFlash = function (worldPos) {
        var localPos3 = this.node.convertToNodeSpaceAR(cc.v3(worldPos.x, worldPos.y, 0));
        var flashNode = new cc.Node('WildStarFlash');
        flashNode.parent = this.node;
        flashNode.setPosition(localPos3.x, localPos3.y);
        flashNode.scale = 0.3;
        var g = flashNode.addComponent(cc.Graphics);
        g.fillColor = cc.color(255, 235, 110, 210);
        for (var i = 0; i < 8; i++) {
            var ang = (i * Math.PI) / 4;
            var rOuter = i % 2 === 0 ? 64 : 42;
            var px = Math.cos(ang) * rOuter;
            var py = Math.sin(ang) * rOuter;
            g.moveTo(0, 0);
            g.lineTo(Math.cos(ang - 0.18) * 14, Math.sin(ang - 0.18) * 14);
            g.lineTo(px, py);
            g.lineTo(Math.cos(ang + 0.18) * 14, Math.sin(ang + 0.18) * 14);
            g.close();
            g.fill();
        }
        cc.tween(flashNode)
            .to(0.20, { scale: 1.18, angle: 35 }, { easing: 'quadOut' })
            .to(0.22, { scale: 0.2, opacity: 0, angle: 70 }, { easing: 'quadIn' })
            .call(function () { return flashNode.destroy(); })
            .start();
    };
    /** Hiển thị con số tiền thắng bay lên rõ nét, đều chữ số */
    VfxManager.prototype.spawnFloatingWinPopup = function (amount, appliedMultiplier, yOffset) {
        if (yOffset === void 0) { yOffset = 45; }
        var popNode = new cc.Node('FloatingWinText');
        popNode.parent = this.node;
        popNode.setPosition(0, yOffset);
        popNode.scale = 0.45;
        popNode.color = cc.color(255, 242, 132);
        var lbl = popNode.addComponent(cc.Label);
        lbl.fontFamily = VfxManager_1.UI_FONT;
        var multTag = appliedMultiplier > 1 ? " (x" + appliedMultiplier + ")" : '';
        lbl.string = "+" + VfxManager_1.formatCommaNumber(amount) + multTag;
        lbl.fontSize = 36;
        lbl.lineHeight = 44;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var out = popNode.addComponent(cc.LabelOutline);
        out.color = cc.color(52, 20, 6, 255);
        out.width = 4;
        var sh = popNode.addComponent(cc.LabelShadow);
        sh.color = cc.color(0, 0, 0, 210);
        sh.offset = cc.v2(2, -3);
        sh.blur = 3;
        cc.tween(popNode)
            .to(0.18, { scale: 1.14, y: yOffset + 18 }, { easing: 'backOut' })
            .delay(0.36)
            .to(0.32, { y: yOffset + 68, opacity: 0, scale: 0.92 }, { easing: 'sineIn' })
            .call(function () { return popNode.destroy(); })
            .start();
    };
    /** Rung lắc bàn quay tạo cảm giác uy lực khi nổ dây chuyền lớn */
    VfxManager.prototype.shakeTarget = function (target, intensity) {
        if (intensity === void 0) { intensity = 7; }
        if (!target)
            return;
        var origX = 0;
        var origY = target.y;
        cc.tween(target)
            .to(0.035, { x: origX - intensity, y: origY + intensity * 0.6 })
            .to(0.035, { x: origX + intensity, y: origY - intensity * 0.6 })
            .to(0.035, { x: origX - intensity * 0.5, y: origY + intensity * 0.3 })
            .to(0.035, { x: origX, y: origY })
            .start();
    };
    /**
     * =========================================================================
     * HỘP THOẠI XÁC NHẬN MUA TÍNH NĂNG / MUA HŨ (FEATURE BUY CONFIRMATION MODAL)
     * - Hiển thị giá Mua Hũ tương ứng trực tiếp với từng mức cược (75 x Mức Cược).
     * - Hỗ trợ nút [-] / [+] đổi mức cược ngay trong hộp thoại để người chơi chọn gói phù hợp.
     * - Chỉ khi người chơi nhấn "ĐỒNG Ý" mới trả về `{ confirmed: true, betIndex }`.
     * =========================================================================
     */
    VfxManager.prototype.showFeatureBuyConfirmModal = function (initialBetIndex, currentBalance, onBetIndexChanged) {
        var _this = this;
        return new Promise(function (resolve) {
            _this.clearOverlay();
            var selIdx = initialBetIndex;
            var root = new cc.Node('FeatureBuyConfirmOverlay');
            root.parent = _this.node;
            root.setContentSize(720, 1280);
            _this._overlayNode = root;
            // Lớp nền tối mờ chặn click xuyên xuống bàn quay
            var dimBg = root.addComponent(cc.Graphics);
            dimBg.fillColor = cc.color(8, 4, 2, 218);
            dimBg.rect(-360, -640, 720, 1280);
            dimBg.fill();
            root.on(cc.Node.EventType.TOUCH_START, function (e) { return e.stopPropagation(); }, _this);
            // Khung bảng gỗ vát đồng đính Thỏi Vàng & Súng Đôi (620 x 640)
            var dialog = new cc.Node('FeatureBuyModalCard');
            dialog.parent = root;
            dialog.setContentSize(620, 640);
            dialog.scale = 0.45;
            var dSpr = dialog.addComponent(cc.Sprite);
            dSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            dSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/feature_buy_modal');
            // 1. Tiêu đề chính & mô tả tính năng
            var titleLbl = _this.createStyledLabel(dialog, 'MUA HŨ MIỄN PHÍ', 0, 138, 32, cc.color(255, 228, 118), cc.color(46, 18, 6, 255), 4);
            titleLbl.node.setContentSize(500, 44);
            _this.createStyledLabel(dialog, 'Kích hoạt ngay 10+ Vòng Quay Miễn Phí (Nhân từ x8!)', 0, 94, 18, cc.color(255, 240, 200), cc.color(36, 14, 4, 245), 2.5);
            // 2. Cụm chọn Mức Cược trực tiếp bên trong lòng khung Xanh Ngọc (y = +24)
            var betRowY = 24;
            var betValueLbl = _this.createStyledLabel(dialog, 'Mức cược: đ2.00', 0, betRowY, 21, cc.color(215, 248, 224), cc.color(12, 24, 18, 255), 2.8);
            // Nút [-] giảm mức cược trong popup
            var btnMinus = _this.createWesternButton(dialog, 'BtnModalMinus', -172, betRowY, 56, 46, '−', 28, cc.color(92, 48, 22, 255), cc.color(232, 188, 98, 255));
            // Nút [+] tăng mức cược trong popup
            var btnPlus = _this.createWesternButton(dialog, 'BtnModalPlus', 172, betRowY, 56, 46, '+', 26, cc.color(92, 48, 22, 255), cc.color(232, 188, 98, 255));
            // 3. Nhãn Giá Mua Hũ (75 x Mức cược hiện tại) to rực rỡ ở tâm (y = -48)
            _this.createStyledLabel(dialog, "GI\u00C1 MUA H\u0168 (" + SlotConfig_1.SlotConfig.FEATURE_BUY_COST_MULT + "x M\u1EE8C C\u01AF\u1EE2C):", 0, -14, 15, cc.color(214, 186, 122), cc.color(12, 22, 16, 240), 2);
            var costValueLbl = _this.createStyledLabel(dialog, 'đ150.00', 0, -58, 46, cc.color(255, 232, 106), cc.color(52, 22, 4, 255), 5);
            // 4. Dòng trạng thái Số dư hiện tại (y = -112)
            var balanceStatusLbl = _this.createStyledLabel(dialog, '', 0, -110, 17, cc.color(185, 236, 192), cc.color(10, 20, 15, 245), 2.2);
            // 5. Hai nút hành động chính: [HUỶ] (Trái) và [ĐỒNG Ý] (Phải) ở y = -208
            var btnCancel = _this.createWesternButton(dialog, 'BtnCancelBuy', -132, -208, 212, 68, 'HUỶ BỎ', 23, cc.color(126, 34, 26, 255), cc.color(232, 182, 98, 255));
            var btnConfirm = _this.createWesternButton(dialog, 'BtnConfirmBuy', 132, -208, 212, 68, 'ĐỒNG Ý', 24, cc.color(32, 118, 62, 255), cc.color(255, 226, 108, 255));
            var refreshModalNumbers = function () {
                var bet = SlotConfig_1.SlotConfig.BET_LEVELS[selIdx];
                var buyCost = WaysEvaluator_1.WaysEvaluator.roundCurrency(bet * SlotConfig_1.SlotConfig.FEATURE_BUY_COST_MULT);
                var canAfford = currentBalance >= buyCost;
                betValueLbl.string = "M\u1EE9c c\u01B0\u1EE3c: \u0111" + VfxManager_1.formatCommaNumber(bet);
                costValueLbl.string = "\u0111" + VfxManager_1.formatCommaNumber(buyCost);
                if (canAfford) {
                    balanceStatusLbl.string = "S\u1ED1 d\u01B0 v\u00ED: \u0111" + VfxManager_1.formatCommaNumber(currentBalance) + " (\u0110\u1EE7 \u0111i\u1EC1u ki\u1EC7n mua)";
                    balanceStatusLbl.node.color = cc.color(172, 244, 178);
                    btnConfirm.opacity = 255;
                }
                else {
                    balanceStatusLbl.string = "S\u1ED1 d\u01B0 \u0111" + VfxManager_1.formatCommaNumber(currentBalance) + " kh\u00F4ng \u0111\u1EE7 \u2014 H\u00E3y gi\u1EA3m m\u1EE9c c\u01B0\u1EE3c!";
                    balanceStatusLbl.node.color = cc.color(255, 122, 108);
                    btnConfirm.opacity = 125;
                }
                btnMinus.opacity = selIdx > 0 ? 255 : 115;
                btnPlus.opacity = selIdx < SlotConfig_1.SlotConfig.BET_LEVELS.length - 1 ? 255 : 115;
            };
            refreshModalNumbers();
            // Gắn sự kiện nút [-] và [+]
            _this.bindSimpleTap(btnMinus, function () {
                if (selIdx > 0) {
                    WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                    selIdx--;
                    if (onBetIndexChanged)
                        onBetIndexChanged(selIdx);
                    refreshModalNumbers();
                }
            });
            _this.bindSimpleTap(btnPlus, function () {
                if (selIdx < SlotConfig_1.SlotConfig.BET_LEVELS.length - 1) {
                    WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                    selIdx++;
                    if (onBetIndexChanged)
                        onBetIndexChanged(selIdx);
                    refreshModalNumbers();
                }
            });
            var settled = false;
            var closeWith = function (confirmed) {
                if (settled)
                    return;
                var bet = SlotConfig_1.SlotConfig.BET_LEVELS[selIdx];
                var buyCost = WaysEvaluator_1.WaysEvaluator.roundCurrency(bet * SlotConfig_1.SlotConfig.FEATURE_BUY_COST_MULT);
                if (confirmed && currentBalance < buyCost) {
                    // Nháy đỏ cảnh báo nếu cố bấm Đồng Ý khi thiếu tiền
                    WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                    _this.shakeTarget(dialog, 8);
                    return;
                }
                settled = true;
                WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                cc.tween(dialog)
                    .to(0.16, { scale: 0.5, opacity: 0 }, { easing: 'backIn' })
                    .call(function () {
                    _this.clearOverlay();
                    resolve({ confirmed: confirmed, selectedBetIndex: selIdx });
                })
                    .start();
            };
            _this.bindSimpleTap(btnCancel, function () { return closeWith(false); });
            _this.bindSimpleTap(btnConfirm, function () { return closeWith(true); });
            cc.tween(dialog)
                .to(0.26, { scale: 1.0 }, { easing: 'backOut' })
                .start();
        });
    };
    /**
     * =========================================================================
     * MÀN HÌNH BIG WIN CHUẨN ẢNH 1 (BẢNG GỖ VÒM MŨ CAO BỒI + DÂY THỪNG + XU PG)
     * =========================================================================
     */
    VfxManager.prototype.showBigWinOverlay = function (totalWin, betAmount) {
        var _this = this;
        return new Promise(function (resolve) {
            _this.clearOverlay();
            var ratio = totalWin / Math.max(0.01, betAmount);
            var tierTitle = 'BIG WIN';
            if (ratio >= 60) {
                tierTitle = 'SUPER WIN';
            }
            else if (ratio >= 30) {
                tierTitle = 'MEGA WIN';
            }
            var root = new cc.Node('BigWinOverlay');
            root.parent = _this.node;
            root.setContentSize(720, 1280);
            _this._overlayNode = root;
            var dimBg = root.addComponent(cc.Graphics);
            dimBg.fillColor = cc.color(8, 4, 2, 228);
            dimBg.rect(-360, -640, 720, 1280);
            dimBg.fill();
            var boardHolder = new cc.Node('SaloonBigWinBoard');
            boardHolder.parent = root;
            boardHolder.setContentSize(720, 1280);
            boardHolder.scale = 0.72;
            var boardSpr = boardHolder.addComponent(cc.Sprite);
            boardSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            boardSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/bigwin_board');
            var flareNode = new cc.Node('SunburstPulse');
            flareNode.parent = boardHolder;
            flareNode.y = 22;
            var fg = flareNode.addComponent(cc.Graphics);
            fg.fillColor = cc.color(255, 226, 128, 65);
            fg.circle(0, 0, 148);
            fg.fill();
            cc.tween(flareNode)
                .repeatForever(cc.tween()
                .to(0.55, { scale: 1.18, opacity: 220 })
                .to(0.55, { scale: 0.92, opacity: 145 }))
                .start();
            var titleNode = new cc.Node('BigWinTitle');
            titleNode.parent = boardHolder;
            titleNode.y = 188;
            titleNode.color = cc.color(116, 56, 22);
            var tLbl = titleNode.addComponent(cc.Label);
            tLbl.fontFamily = 'Impact';
            tLbl.string = tierTitle;
            tLbl.fontSize = 82;
            tLbl.lineHeight = 92;
            tLbl.enableBold = true;
            tLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            tLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var tOut = titleNode.addComponent(cc.LabelOutline);
            tOut.color = cc.color(255, 236, 156, 255);
            tOut.width = 5;
            var tSh = titleNode.addComponent(cc.LabelShadow);
            tSh.color = cc.color(38, 14, 4, 230);
            tSh.offset = cc.v2(0, -6);
            tSh.blur = 4;
            cc.tween(titleNode)
                .repeatForever(cc.tween()
                .to(0.45, { scale: 1.07 })
                .to(0.45, { scale: 0.98 }))
                .start();
            var numNode = new cc.Node('BigWinAmount');
            numNode.parent = boardHolder;
            numNode.y = 16;
            numNode.color = cc.color(255, 228, 128);
            var nLbl = numNode.addComponent(cc.Label);
            nLbl.fontFamily = VfxManager_1.UI_FONT;
            nLbl.string = '0.00';
            nLbl.fontSize = 72;
            nLbl.lineHeight = 84;
            nLbl.enableBold = true;
            nLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            nLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var nOut = numNode.addComponent(cc.LabelOutline);
            nOut.color = cc.color(74, 30, 8, 255);
            nOut.width = 6;
            var nSh = numNode.addComponent(cc.LabelShadow);
            nSh.color = cc.color(28, 10, 2, 240);
            nSh.offset = cc.v2(0, -6);
            nSh.blur = 3;
            _this.createStyledLabel(boardHolder, 'Chạm màn hình để thu thưởng', 0, -435, 21, cc.color(246, 214, 152), cc.color(28, 12, 4, 240), 2.5);
            _this.spawnCoinRain(root, 26);
            cc.tween(boardHolder)
                .to(0.32, { scale: 1.0 }, { easing: 'backOut' })
                .start();
            var finished = false;
            var counterObj = { val: 0 };
            var finishNow = function () {
                if (finished)
                    return;
                finished = true;
                cc.Tween.stopAllByTarget(counterObj);
                nLbl.string = VfxManager_1.formatCommaNumber(totalWin);
                cc.tween(root)
                    .delay(0.45)
                    .to(0.24, { opacity: 0 })
                    .call(function () {
                    _this.clearOverlay();
                    resolve();
                })
                    .start();
            };
            root.on(cc.Node.EventType.TOUCH_END, finishNow, _this);
            cc.tween(counterObj)
                .to(1.85, { val: totalWin }, {
                progress: function (start, end, current, ratioP) {
                    var v = start + (end - start) * ratioP;
                    nLbl.string = VfxManager_1.formatCommaNumber(v);
                    return v;
                },
            })
                .delay(0.65)
                .call(finishNow)
                .start();
        });
    };
    /**
     * =========================================================================
     * MÀN HÌNH VINH DANH 10+ LƯỢT QUAY MIỄN PHÍ HOÀNG KIM (FREE SPINS TROPHY)
     * Sử dụng khung 2.5D `ui/freespin_board` (Súng Đôi Mạ Bạc + Đỉnh Vàng 24K + Mũ & Ủng Cao Bồi)
     * kèm con số "10" khổng lồ phát sáng và nút "BẮT ĐẦU NGAY" cực bắt mắt!
     * =========================================================================
     */
    VfxManager.prototype.showFreeSpinsPoster = function (spinsAwarded, isRetrigger) {
        var _this = this;
        if (isRetrigger === void 0) { isRetrigger = false; }
        return new Promise(function (resolve) {
            _this.clearOverlay();
            var root = new cc.Node('FreeSpinsTrophyOverlay');
            root.parent = _this.node;
            root.setContentSize(720, 1280);
            _this._overlayNode = root;
            var bg = root.addComponent(cc.Graphics);
            bg.fillColor = cc.color(8, 4, 2, 232);
            bg.rect(-360, -640, 720, 1280);
            bg.fill();
            root.on(cc.Node.EventType.TOUCH_START, function (e) { return e.stopPropagation(); }, _this);
            // Khung Trophy Hoàng Kim 720x1280
            var trophy = new cc.Node('FreeSpinBoardSprite');
            trophy.parent = root;
            trophy.setContentSize(720, 1280);
            trophy.scale = 0.65;
            var spr = trophy.addComponent(cc.Sprite);
            spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            spr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/freespin_board');
            // Vòng sáng xoay ở tâm sau con số 10
            var aura = new cc.Node('CenterSunAura');
            aura.parent = trophy;
            aura.y = 58;
            var ag = aura.addComponent(cc.Graphics);
            ag.fillColor = cc.color(255, 232, 120, 72);
            ag.circle(0, 0, 138);
            ag.fill();
            cc.tween(aura)
                .repeatForever(cc.tween()
                .to(0.5, { scale: 1.18, opacity: 230 })
                .to(0.5, { scale: 0.92, opacity: 140 }))
                .start();
            // Dòng 1: CHÚC MỪNG!
            _this.createStyledLabel(trophy, isRetrigger ? 'THƯỞNG THÊM LƯỢT!' : 'CHÚC MỪNG CAO BỒI!', 0, 252, 34, cc.color(255, 232, 118), cc.color(56, 18, 6, 255), 4.5);
            // Dòng 2: BẠN ĐÃ GIÀNH ĐƯỢC
            _this.createStyledLabel(trophy, isRetrigger ? 'CỘNG THÊM NGAY' : 'BẠN ĐÃ GIÀNH ĐƯỢC', 0, 198, 22, cc.color(255, 244, 214), cc.color(44, 14, 4, 245), 3);
            // Con số "10" (hoặc +12, +14) KHỔNG LỒ dập nổi vàng kim ở chính giữa tâm mặt trời!
            var bigNumLbl = _this.createStyledLabel(trophy, isRetrigger ? "+" + spinsAwarded : "" + spinsAwarded, 0, 62, 142, cc.color(255, 236, 116), cc.color(72, 26, 6, 255), 8);
            var numShadow = bigNumLbl.node.addComponent(cc.LabelShadow);
            numShadow.color = cc.color(26, 8, 2, 245);
            numShadow.offset = cc.v2(0, -8);
            numShadow.blur = 4;
            cc.tween(bigNumLbl.node)
                .repeatForever(cc.tween()
                .to(0.48, { scale: 1.10 }, { easing: 'sineInOut' })
                .to(0.48, { scale: 0.98 }, { easing: 'sineInOut' }))
                .start();
            // Dòng 3: LƯỢT QUAY MIỄN PHÍ
            _this.createStyledLabel(trophy, 'VÒNG QUAY MIỄN PHÍ', 0, -58, 34, cc.color(255, 224, 112), cc.color(54, 18, 6, 255), 4.5);
            // Huy hiệu Xanh Ngọc viền Vàng thông báo Đặc Quyền Nhân x8 -> x1024
            var perkBadge = new cc.Node('MultiplierPerkPill');
            perkBadge.parent = trophy;
            perkBadge.y = -124;
            var pg = perkBadge.addComponent(cc.Graphics);
            pg.fillColor = cc.color(20, 52, 38, 242);
            pg.roundRect(-228, -25, 456, 50, 25);
            pg.fill();
            pg.lineWidth = 2.6;
            pg.strokeColor = cc.color(246, 204, 102, 255);
            pg.roundRect(-228, -25, 456, 50, 25);
            pg.stroke();
            _this.createStyledLabel(perkBadge, '★ Hệ số nhân khởi điểm nâng lên x8 ➔ x1024!', 0, 0, 19, cc.color(174, 255, 168), cc.color(10, 24, 14, 255), 2.5);
            // Nút "BẮT ĐẦU NGAY" 3D Xanh Lục Bảo viền Vàng Hoàng Kim phía dưới kệ gỗ (y = -396)
            var btnStart = _this.createWesternButton(trophy, 'BtnStartFreeSpins', 0, -396, 292, 76, 'BẮT ĐẦU NGAY', 26, cc.color(28, 122, 60, 255), cc.color(255, 232, 112, 255));
            cc.tween(btnStart)
                .repeatForever(cc.tween()
                .to(0.55, { scale: 1.06 })
                .to(0.55, { scale: 1.0 }))
                .start();
            // Mưa xu vàng PG chúc mừng rực rỡ
            _this.spawnCoinRain(root, 20);
            cc.tween(trophy)
                .to(0.32, { scale: 1.0 }, { easing: 'backOut' })
                .start();
            var closed = false;
            var startNow = function () {
                if (closed)
                    return;
                closed = true;
                WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                cc.tween(root)
                    .to(0.22, { opacity: 0 })
                    .call(function () {
                    _this.clearOverlay();
                    resolve();
                })
                    .start();
            };
            _this.bindSimpleTap(btnStart, startNow);
            root.on(cc.Node.EventType.TOUCH_END, startNow, _this);
        });
    };
    // =========================================================================
    // HÀM TIỆN ÍCH DỰNG NÚT BẤM WESTERN 3D & NHÃN CHỮ CHUẨN TIẾNG VIỆT
    // =========================================================================
    VfxManager.prototype.createStyledLabel = function (parent, text, x, y, fontSize, textColor, outlineColor, outlineWidth) {
        var n = new cc.Node('StyledLbl');
        n.parent = parent;
        n.setPosition(x, y);
        n.color = textColor;
        var lbl = n.addComponent(cc.Label);
        lbl.fontFamily = VfxManager_1.UI_FONT;
        lbl.string = text;
        lbl.fontSize = fontSize;
        lbl.lineHeight = fontSize + 8;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var out = n.addComponent(cc.LabelOutline);
        out.color = outlineColor;
        out.width = outlineWidth;
        return lbl;
    };
    VfxManager.prototype.createWesternButton = function (parent, name, x, y, w, h, caption, fontSize, bgCol, borderCol) {
        var btn = new cc.Node(name);
        btn.parent = parent;
        btn.setPosition(x, y);
        btn.setContentSize(w, h);
        var g = btn.addComponent(cc.Graphics);
        // Bóng đổ 3D dưới đáy nút
        g.fillColor = cc.color(14, 6, 2, 190);
        g.roundRect(-w / 2, -h / 2 - 4, w, h, 16);
        g.fill();
        // Thân nút chính
        g.fillColor = bgCol;
        g.roundRect(-w / 2, -h / 2, w, h, 16);
        g.fill();
        // Lớp bóng gương sáng nửa trên nút
        g.fillColor = cc.color(255, 255, 240, 38);
        g.roundRect(-w / 2 + 4, 0, w - 8, h / 2 - 4, 12);
        g.fill();
        // Viền vàng đồng nổi
        g.lineWidth = 3.5;
        g.strokeColor = borderCol;
        g.roundRect(-w / 2, -h / 2, w, h, 16);
        g.stroke();
        this.createStyledLabel(btn, caption, 0, 1, fontSize, cc.color(255, 248, 222), cc.color(26, 12, 4, 255), 3.2);
        return btn;
    };
    VfxManager.prototype.bindSimpleTap = function (btn, onTap) {
        btn.on(cc.Node.EventType.TOUCH_START, function (e) {
            e.stopPropagation();
            cc.tween(btn).to(0.06, { scale: 0.92 }).start();
        }, this);
        btn.on(cc.Node.EventType.TOUCH_CANCEL, function (e) {
            e.stopPropagation();
            cc.tween(btn).to(0.08, { scale: 1.0 }).start();
        }, this);
        btn.on(cc.Node.EventType.TOUCH_END, function (e) {
            e.stopPropagation();
            cc.tween(btn).to(0.08, { scale: 1.0 }, { easing: 'backOut' }).start();
            onTap();
        }, this);
    };
    VfxManager.prototype.spawnCoinRain = function (parent, count) {
        var coinFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/pg_coin');
        if (!coinFrame)
            return;
        for (var c = 0; c < count; c++) {
            var coin = new cc.Node('PgGoldCoin');
            coin.parent = parent;
            var startX = (Math.random() - 0.5) * 660;
            var startY = 660 + Math.random() * 520;
            coin.setPosition(startX, startY);
            var sz = 44 + Math.random() * 28;
            coin.setContentSize(sz, sz);
            var cs = coin.addComponent(cc.Sprite);
            cs.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            cs.spriteFrame = coinFrame;
            var driftX = startX + (Math.random() - 0.5) * 140;
            cc.tween(coin)
                .delay(Math.random() * 0.9)
                .to(1.5 + Math.random() * 0.9, { x: driftX, y: -700, angle: (Math.random() > 0.5 ? 1 : -1) * 360 }, { easing: 'quadIn' })
                .start();
        }
    };
    VfxManager.prototype.clearOverlay = function () {
        if (this._overlayNode && cc.isValid(this._overlayNode)) {
            this._overlayNode.destroy();
        }
        this._overlayNode = null;
    };
    VfxManager.prototype.createSparkNode = function () {
        var n = new cc.Node('GoldSpark');
        var g = n.addComponent(cc.Graphics);
        g.fillColor = cc.Color.WHITE;
        g.moveTo(0, 7);
        g.lineTo(5, 0);
        g.lineTo(0, -7);
        g.lineTo(-5, 0);
        g.close();
        g.fill();
        return n;
    };
    VfxManager.prototype.onDestroy = function () {
        this._sparkPool.clear();
        this.clearOverlay();
    };
    var VfxManager_1;
    VfxManager.UI_FONT = 'Segoe UI';
    VfxManager = VfxManager_1 = __decorate([
        ccclass
    ], VfxManager);
    return VfxManager;
}(cc.Component));
exports.default = VfxManager;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcVmZ4TWFuYWdlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7Ozs7O0dBUUc7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILGdFQUErRDtBQUMvRCxtREFBa0Q7QUFDbEQsdURBQXNEO0FBQ3RELHVEQUFzRDtBQUU5QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQUdsQztJQUF3Qyw4QkFBWTtJQUFwRDtRQUFBLHFFQWczQkM7UUE5MkJXLGdCQUFVLEdBQWdCLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDO1FBQzVDLGtCQUFZLEdBQVksSUFBSSxDQUFDOztJQTYyQnpDLENBQUM7bUJBaDNCb0IsVUFBVTtJQUtqQiwyQkFBTSxHQUFoQjtRQUNJLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDekIsSUFBSSxDQUFDLFVBQVUsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLGVBQWUsRUFBRSxDQUFDLENBQUM7U0FDL0M7SUFDTCxDQUFDO0lBRUQsNEVBQTRFO0lBQzlELDRCQUFpQixHQUEvQixVQUFnQyxHQUFXO1FBQ3ZDLElBQU0sS0FBSyxHQUFHLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hDLEtBQUssQ0FBQyxDQUFDLENBQUMsR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLHVCQUF1QixFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQzFELE9BQVUsS0FBSyxDQUFDLENBQUMsQ0FBQyxTQUFJLEtBQUssQ0FBQyxDQUFDLENBQUcsQ0FBQztJQUNyQyxDQUFDO0lBRUQsc0ZBQXNGO0lBQy9FLHVDQUFrQixHQUF6QixVQUEwQixRQUFpQixFQUFFLFFBQTRCO1FBQXpFLGlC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QUFDLEtBQUssR0FBRyxHQUFHLENBQUM7UUFFdEIsSUFBTSxDQUFDLEdBQUcsU0FBUyxDQUFDLFlBQVksQ0FBQyxFQUFFLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDOUMsQ0FBQyxDQUFDLFNBQVMsR0FBRyxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQzNDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDeEIsSUFBTSxHQUFHLEdBQUcsQ0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLEVBQUUsQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUM5QixJQUFNLE1BQU0sR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDckMsSUFBTSxFQUFFLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsR0FBRyxNQUFNLENBQUM7WUFDbEMsSUFBTSxFQUFFLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsR0FBRyxNQUFNLENBQUM7WUFDbEMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDZixDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQztZQUMvRCxDQUFDLENBQUMsTUFBTSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUNqQixDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsR0FBRyxJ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LFlBQVksQ0FBQyxPQUFPLEVBQUUsQ0FBQztTQUMvQjtRQUNELElBQUksQ0FBQyxZQUFZLEdBQUcsSUFBSSxDQUFDO0lBQzdCLENBQUM7SUFFTyxvQ0FBZSxHQUF2QjtRQUNJLElBQU0sQ0FBQyxHQUFHLElBQUksRUFBRSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUNuQyxJQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN0QyxDQUFDLENBQUMsU0FBUyxHQUFHLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1FBQzdCLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ2YsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDZixDQUFDLENBQUMsTUFBTSxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2hCLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDaEIsQ0FBQyxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ1YsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQ1QsT0FBTyxDQUFDLENBQUM7SUFDYixDQUFDO0lBRVMsOEJBQVMsR0FBbkI7UUFDSSxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3hCLElBQUksQ0FBQyxZQUFZLEVBQUUsQ0FBQztJQUN4QixDQUFDOztJQTkyQnVCLGtCQUFPLEdBQVcsVUFBVSxDQUFDO0lBRHBDLFVBQVU7UUFEOUIsT0FBTztPQUNhLFVBQVUsQ0FnM0I5QjtJQUFELGlCQUFDO0NBaDNCRCxBQWczQkMsQ0FoM0J1QyxFQUFFLENBQUMsU0FBUyxHQWczQm5EO2tCQWgzQm9CLFVBQVUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFZmeE1hbmFnZXIudHNcbiAqIEjhu4cgdGjhu5FuZyBIaeG7h3Ug4bupbmcgSMOsbmgg4bqjbmggKFZpc3VhbCBFZmZlY3RzKSAmIFBvcHVwIENhbyBD4bqlcCBjaG8gXCJRdXnhur90IENoaeG6v24gQ2FvIELhu5NpXCI6XG4gKiAtIFBow6FvIHPDoW5nICYgdGlhIGzhu61hIHbDoG5nIG7hu5UgdHVuZyB04bqhaSB04burbmcgw7QgdGjhuq9uZyAoUG9vbGVkIFBhcnRpY2xlIFNwYXJrcyArIFNob2Nrd2F2ZSBSaW5nKVxuICogLSBIw6BvIHF1YW5nIHNhbyB2w6BuZyBzaGVyaWZmIGtoaSDDtCBLaHVuZyBWaeG7gW4gVsOgbmcgaMOzYSB0aMOgbmggV0lMRFxuICogLSBNw6BuIGjDrG5oIEJJRyBXSU4gY2h14bqpbiBC4bqjbmcgR+G7lyBNxakgQ2FvIELhu5NpICsgRMOieSBUaOG7q25nICsgSMOgbyBRdWFuZyBN4bq3dCBUcuG7nWkgKyDEkOG7k25nIFh1IFBHICjhuqJuaCAxKVxuICogLSBI4buZcCB0aG/huqFpIFjDoWMgTmjhuq1uIE1VQSBIxaggKEZlYXR1cmUgQnV5KSB0w61uaCBnacOhIHThu7EgxJHhu5luZyB0aGVvIHThu6tuZyBt4bupYyBjxrDhu6NjLCBjw7MgY2jhu4luaCBjxrDhu6NjIFstXS9bK10gdsOgIG7DunQgSFXhu7YgLyDEkOG7kk5HIMOdXG4gKiAtIE3DoG4gaMOsbmggVmluaCBEYW5oIDEwKyBWw5JORyBRVUFZIE1J4buETiBQSMONIChGcmVlIFNwaW5zIFRyb3BoeSBCb2FyZCkgY+G7sWMgYuG6r3QgbeG6r3QgduG7m2kgU8O6bmcgxJDDtGkgTeG6oSBC4bqhYywgxJDhu4luaCBUaOG7j2kgVsOgbmcgMjRLICYgbsO6dCBC4bquVCDEkOG6plUgTkdBWVxuICovXG5cbmltcG9ydCB7IFdlc3Rlcm5BdWRpb1N5bnRoIH0gZnJvbSAnLi4vYXVkaW8vV2VzdGVybkF1ZGlvU3ludGgnO1xuaW1wb3J0IHsgU2xvdENvbmZpZyB9IGZyb20gJy4uL2NvbmZpZy9TbG90Q29uZmlnJztcbmltcG9ydCB7IFdheXNFdmFsdWF0b3IgfSBmcm9tICcuLi9jb3JlL1dheXNFdmFsdWF0b3InO1xuaW1wb3J0IHsgQXNzZXRSZWdpc3RyeSB9IGZyb20gJy4uL3Bvb2wvQXNzZXRSZWdpc3RyeSc7XG5cbmNvbnN0IHsgY2NjbGFzcyB9ID0gY2MuX2RlY29yYXRvcjtcblxuQGNjY2xhc3NcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFZmeE1hbmFnZXIgZXh0ZW5kcyBjYy5Db21wb25lbnQge1xuICAgIHByaXZhdGUgc3RhdGljIHJlYWRvbmx5IFVJX0ZPTlQ6IHN0cmluZyA9ICdTZWdvZSBVSSc7XG4gICAgcHJpdmF0ZSBfc3BhcmtQb29sOiBjYy5Ob2RlUG9vbCA9IG5ldyBjYy5Ob2RlUG9vbCgpO1xuICAgIHByaXZhdGUgX292ZXJsYXlOb2RlOiBjYy5Ob2RlID0gbnVsbDtcblxuICAgIHByb3RlY3RlZCBvbkxvYWQoKTogdm9pZCB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjA7IGkrKykge1xuICAgICAgICAgICAgdGhpcy5fc3BhcmtQb29sLnB1dCh0aGlzLmNyZWF0ZVNwYXJrTm9kZSgpKTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiDEkOG7i25oIGThuqFuZyBz4buRIHRp4buBbiBjw7MgZOG6pXUgcGjhuql5IGjDoG5nIG5naMOsbiBjaHXhuqluIENhc2lubyAoVkQ6IDI4LDUwMC4wMCkgKi9cbiAgICBwdWJsaWMgc3RhdGljIGZvcm1hdENvbW1hTnVtYmVyKHZhbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgICAgICAgY29uc3QgcGFydHMgPSB2YWwudG9GaXhlZCgyKS5zcGxpdCgnLicpO1xuICAgICAgICBwYXJ0c1swXSA9IHBhcnRzWzBdLnJlcGxhY2UoL1xcQig/PShcXGR7M30pKyg/IVxcZCkpL2csICcsJyk7XG4gICAgICAgIHJldHVybiBgJHtwYXJ0c1swXX0uJHtwYXJ0c1sxXX1gO1xuICAgIH1cblxuICAgIC8qKiBC4bqvbiB2w7JuZyBzw7NuZyB4dW5nIGvDrWNoICsgY2jDuW0gdGlhIGzhu61hIHbDoG5nIHLhu7FjIHThuqFpIHThu41hIMSR4buZIFdvcmxkIFNwYWNlIGPhu6dhIMO0IG7hu5UgKi9cbiAgICBwdWJsaWMgc3Bhd25DZWxsRXhwbG9zaW9uKHdvcmxkUG9zOiBjYy5WZWMyLCBjb2xvckhleDogc3RyaW5nID0gJyNGRkQyNEQnKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGxvY2FsUG9zMyA9IHRoaXMubm9kZS5jb252ZXJ0VG9Ob2RlU3BhY2VBUihjYy52Myh3b3JsZFBvcy54LCB3b3JsZFBvcy55LCAwKSk7XG4gICAgICAgIGNvbnN0IGN4ID0gbG9jYWxQb3MzLng7XG4gICAgICAgIGNvbnN0IGN5ID0gbG9jYWxQb3MzLnk7XG4gICAgICAgIGNvbnN0IHRpbnQgPSBjYy5Db2xvci5XSElURS5mcm9tSEVYKGNvbG9ySGV4KTtcblxuICAgICAgICBjb25zdCByaW5nTm9kZSA9IG5ldyBjYy5Ob2RlKCdTaG9ja1JpbmcnKTtcbiAgICAgICAgcmluZ05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICByaW5nTm9kZS5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgICByaW5nTm9kZS5zY2FsZSA9IDAuMjU7XG4gICAgICAgIGNvbnN0IHJnID0gcmluZ05vZGUuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgcmcubGluZVdpZHRoID0gNC41O1xuICAgICAgICByZy5zdHJva2VDb2xvciA9IGNjLmNvbG9yKDI1NSwgMjM2LCAxNDAsIDIzNSk7XG4gICAgICAgIHJnLmNpcmNsZSgwLCAwLCA0NCk7XG4gICAgICAgIHJnLnN0cm9rZSgpO1xuXG4gICAgICAgIGNjLnR3ZWVuKHJpbmdOb2RlKVxuICAgICAgICAgICAgLnRvKDAuMjgsIHsgc2NhbGU6IDEuMzIsIG9wYWNpdHk6IDAgfSwgeyBlYXNpbmc6ICdxdWFkT3V0JyB9KVxuICAgICAgICAgICAgLmNhbGwoKCkgPT4gcmluZ05vZGUuZGVzdHJveSgpKVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG5cbiAgICAgICAgY29uc3Qgc3BhcmtDb3VudCA9IDEwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwYXJrQ291bnQ7IGkrKykge1xuICAgICAgICAgICAgY29uc3Qgc3BhcmsgPSB0aGlzLl9zcGFya1Bvb2wuc2l6ZSgpID4gMCA/IHRoaXMuX3NwYXJrUG9vbC5nZXQoKSA6IHRoaXMuY3JlYXRlU3BhcmtOb2RlKCk7XG4gICAgICAgICAgICBzcGFyay5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICBzcGFyay5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgICAgICAgc3Bhcmsub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgICAgIHNwYXJrLnNjYWxlID0gMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNzU7XG4gICAgICAgICAgICBzcGFyay5jb2xvciA9IGkgJSAyID09PSAwID8gY2MuY29sb3IoMjU1LCAyMzgsIDEzMCkgOiB0aW50O1xuXG4gICAgICAgICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gc3BhcmtDb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICAgICAgICBjb25zdCBkaXN0ID0gNDggKyBNYXRoLnJhbmRvbSgpICogNTg7XG4gICAgICAgICAgICBjb25zdCB0eCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdDtcbiAgICAgICAgICAgIGNvbnN0IHR5ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMTg7XG5cbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldChzcGFyayk7XG4gICAgICAgICAgICBjYy50d2VlbihzcGFyaylcbiAgICAgICAgICAgICAgICAudG8oMC4zNCwgeyB4OiB0eCwgeTogdHksIHNjYWxlOiAwLjE1LCBvcGFjaXR5OiAwIH0sIHsgZWFzaW5nOiAnY3ViaWNPdXQnIH0pXG4gICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICB0aGlzLl9zcGFya1Bvb2wucHV0KHNwYXJrKTtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqIEhp4buHdSDhu6luZyB0aWEgY2jhu5twIGhvw6BuZyBraW0gxJHhurdjIGJp4buHdCBraGkgw7QgS2h1bmcgVsOgbmcgYmnhur9uIHRow6BuaCBXSUxEICovXG4gICAgcHVibGljIHNwYXduV2lsZE1vcnBoRmxhc2god29ybGRQb3M6IGNjLlZlYzIpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgbG9jYWxQb3MzID0gdGhpcy5ub2RlLmNvbnZlcnRUb05vZGVTcGFjZUFSKGNjLnYzKHdvcmxkUG9zLngsIHdvcmxkUG9zLnksIDApKTtcbiAgICAgICAgY29uc3QgZmxhc2hOb2RlID0gbmV3IGNjLk5vZGUoJ1dpbGRTdGFyRmxhc2gnKTtcbiAgICAgICAgZmxhc2hOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgZmxhc2hOb2RlLnNldFBvc2l0aW9uKGxvY2FsUG9zMy54LCBsb2NhbFBvczMueSk7XG4gICAgICAgIGZsYXNoTm9kZS5zY2FsZSA9IDAuMztcblxuICAgICAgICBjb25zdCBnID0gZmxhc2hOb2RlLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgIGcuZmlsbENvbG9yID0gY2MuY29sb3IoMjU1LCAyMzUsIDExMCwgMjEwKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGFuZyA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgICAgICAgY29uc3Qgck91dGVyID0gaSAlIDIgPT09IDAgPyA2NCA6IDQyO1xuICAgICAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhbmcpICogck91dGVyO1xuICAgICAgICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihhbmcpICogck91dGVyO1xuICAgICAgICAgICAgZy5tb3ZlVG8oMCwgMCk7XG4gICAgICAgICAgICBnLmxpbmVUbyhNYXRoLmNvcyhhbmcgLSAwLjE4KSAqIDE0LCBNYXRoLnNpbihhbmcgLSAwLjE4KSAqIDE0KTtcbiAgICAgICAgICAgIGcubGluZVRvKHB4LCBweSk7XG4gICAgICAgICAgICBnLmxpbmVUbyhNYXRoLmNvcyhhbmcgKyAwLjE4KSAqIDE0LCBNYXRoLnNpbihhbmcgKyAwLjE4KSAqIDE0KTtcbiAgICAgICAgICAgIGcuY2xvc2UoKTtcbiAgICAgICAgICAgIGcuZmlsbCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2MudHdlZW4oZmxhc2hOb2RlKVxuICAgICAgICAgICAgLnRvKDAuMjAsIHsgc2NhbGU6IDEuMTgsIGFuZ2xlOiAzNSB9LCB7IGVhc2luZzogJ3F1YWRPdXQnIH0pXG4gICAgICAgICAgICAudG8oMC4yMiwgeyBzY2FsZTogMC4yLCBvcGFjaXR5OiAwLCBhbmdsZTogNzAgfSwgeyBlYXNpbmc6ICdxdWFkSW4nIH0pXG4gICAgICAgICAgICAuY2FsbCgoKSA9PiBmbGFzaE5vZGUuZGVzdHJveSgpKVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLyoqIEhp4buDbiB0aOG7iyBjb24gc+G7kSB0aeG7gW4gdGjhuq9uZyBiYXkgbMOqbiByw7UgbsOpdCwgxJHhu4F1IGNo4buvIHPhu5EgKi9cbiAgICBwdWJsaWMgc3Bhd25GbG9hdGluZ1dpblBvcHVwKGFtb3VudDogbnVtYmVyLCBhcHBsaWVkTXVsdGlwbGllcjogbnVtYmVyLCB5T2Zmc2V0OiBudW1iZXIgPSA0NSk6IHZvaWQge1xuICAgICAgICBjb25zdCBwb3BOb2RlID0gbmV3IGNjLk5vZGUoJ0Zsb2F0aW5nV2luVGV4dCcpO1xuICAgICAgICBwb3BOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgcG9wTm9kZS5zZXRQb3NpdGlvbigwLCB5T2Zmc2V0KTtcbiAgICAgICAgcG9wTm9kZS5zY2FsZSA9IDAuNDU7XG4gICAgICAgIHBvcE5vZGUuY29sb3IgPSBjYy5jb2xvcigyNTUsIDI0MiwgMTMyKTtcblxuICAgICAgICBjb25zdCBsYmwgPSBwb3BOb2RlLmFkZENvbXBvbmVudChjYy5MYWJlbCk7XG4gICAgICAgIGxibC5mb250RmFtaWx5ID0gVmZ4TWFuYWdlci5VSV9GT05UO1xuICAgICAgICBjb25zdCBtdWx0VGFnID0gYXBwbGllZE11bHRpcGxpZXIgPiAxID8gYCAoeCR7YXBwbGllZE11bHRpcGxpZXJ9KWAgOiAnJztcbiAgICAgICAgbGJsLnN0cmluZyA9IGArJHtWZnhNYW5hZ2VyLmZvcm1hdENvbW1hTnVtYmVyKGFtb3VudCl9JHttdWx0VGFnfWA7XG4gICAgICAgIGxibC5mb250U2l6ZSA9IDM2O1xuICAgICAgICBsYmwubGluZUhlaWdodCA9IDQ0O1xuICAgICAgICBsYmwuZW5hYmxlQm9sZCA9IHRydWU7XG4gICAgICAgIGxibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICBsYmwudmVydGljYWxBbGlnbiA9IGNjLkxhYmVsLlZlcnRpY2FsQWxpZ24uQ0VOVEVSO1xuXG4gICAgICAgIGNvbnN0IG91dCA9IHBvcE5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsT3V0bGluZSk7XG4gICAgICAgIG91dC5jb2xvciA9IGNjLmNvbG9yKDUyLCAyMCwgNiwgMjU1KTtcbiAgICAgICAgb3V0LndpZHRoID0gNDtcblxuICAgICAgICBjb25zdCBzaCA9IHBvcE5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsU2hhZG93KTtcbiAgICAgICAgc2guY29sb3IgPSBjYy5jb2xvcigwLCAwLCAwLCAyMTApO1xuICAgICAgICBzaC5vZmZzZXQgPSBjYy52MigyLCAtMyk7XG4gICAgICAgIHNoLmJsdXIgPSAzO1xuXG4gICAgICAgIGNjLnR3ZWVuKHBvcE5vZGUpXG4gICAgICAgICAgICAudG8oMC4xOCwgeyBzY2FsZTogMS4xNCwgeTogeU9mZnNldCArIDE4IH0sIHsgZWFzaW5nOiAnYmFja091dCcgfSlcbiAgICAgICAgICAgIC5kZWxheSgwLjM2KVxuICAgICAgICAgICAgLnRvKDAuMzIsIHsgeTogeU9mZnNldCArIDY4LCBvcGFjaXR5OiAwLCBzY2FsZTogMC45MiB9LCB7IGVhc2luZzogJ3NpbmVJbicgfSlcbiAgICAgICAgICAgIC5jYWxsKCgpID0+IHBvcE5vZGUuZGVzdHJveSgpKVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLyoqIFJ1bmcgbOG6r2MgYsOgbiBxdWF5IHThuqFvIGPhuqNtIGdpw6FjIHV5IGzhu7FjIGtoaSBu4buVIGTDonkgY2h1eeG7gW4gbOG7m24gKi9cbiAgICBwdWJsaWMgc2hha2VUYXJnZXQodGFyZ2V0OiBjYy5Ob2RlLCBpbnRlbnNpdHk6IG51bWJlciA9IDcpOiB2b2lkIHtcbiAgICAgICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICAgICAgY29uc3Qgb3JpZ1ggPSAwO1xuICAgICAgICBjb25zdCBvcmlnWSA9IHRhcmdldC55O1xuICAgICAgICBjYy50d2Vlbih0YXJnZXQpXG4gICAgICAgICAgICAudG8oMC4wMzUsIHsgeDogb3JpZ1ggLSBpbnRlbnNpdHksIHk6IG9yaWdZICsgaW50ZW5zaXR5ICogMC42IH0pXG4gICAgICAgICAgICAudG8oMC4wMzUsIHsgeDogb3JpZ1ggKyBpbnRlbnNpdHksIHk6IG9yaWdZIC0gaW50ZW5zaXR5ICogMC42IH0pXG4gICAgICAgICAgICAudG8oMC4wMzUsIHsgeDogb3JpZ1ggLSBpbnRlbnNpdHkgKiAwLjUsIHk6IG9yaWdZICsgaW50ZW5zaXR5ICogMC4zIH0pXG4gICAgICAgICAgICAudG8oMC4wMzUsIHsgeDogb3JpZ1gsIHk6IG9yaWdZIH0pXG4gICAgICAgICAgICAuc3RhcnQoKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICogSOG7mFAgVEhP4bqgSSBYw4FDIE5I4bqsTiBNVUEgVMONTkggTsSCTkcgLyBNVUEgSMWoIChGRUFUVVJFIEJVWSBDT05GSVJNQVRJT04gTU9EQUwpXG4gICAgICogLSBIaeG7g24gdGjhu4sgZ2nDoSBNdWEgSMWpIHTGsMahbmcg4bupbmcgdHLhu7FjIHRp4bq/cCB24bubaSB04burbmcgbeG7qWMgY8aw4bujYyAoNzUgeCBN4bupYyBDxrDhu6NjKS5cbiAgICAgKiAtIEjhu5cgdHLhu6MgbsO6dCBbLV0gLyBbK10gxJHhu5VpIG3hu6ljIGPGsOG7o2MgbmdheSB0cm9uZyBo4buZcCB0aG/huqFpIMSR4buDIG5nxrDhu51pIGNoxqFpIGNo4buNbiBnw7NpIHBow7kgaOG7o3AuXG4gICAgICogLSBDaOG7iSBraGkgbmfGsOG7nWkgY2jGoWkgbmjhuqVuIFwixJDhu5JORyDDnVwiIG3hu5tpIHRy4bqjIHbhu4EgYHsgY29uZmlybWVkOiB0cnVlLCBiZXRJbmRleCB9YC5cbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICovXG4gICAgcHVibGljIHNob3dGZWF0dXJlQnV5Q29uZmlybU1vZGFsKFxuICAgICAgICBpbml0aWFsQmV0SW5kZXg6IG51bWJlcixcbiAgICAgICAgY3VycmVudEJhbGFuY2U6IG51bWJlcixcbiAgICAgICAgb25CZXRJbmRleENoYW5nZWQ/OiAobmV3SWR4OiBudW1iZXIpID0+IHZvaWRcbiAgICApOiBQcm9taXNlPHsgY29uZmlybWVkOiBib29sZWFuOyBzZWxlY3RlZEJldEluZGV4OiBudW1iZXIgfT4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgICAgICAgICBsZXQgc2VsSWR4ID0gaW5pdGlhbEJldEluZGV4O1xuXG4gICAgICAgICAgICBjb25zdCByb290ID0gbmV3IGNjLk5vZGUoJ0ZlYXR1cmVCdXlDb25maXJtT3ZlcmxheScpO1xuICAgICAgICAgICAgcm9vdC5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICByb290LnNldENvbnRlbnRTaXplKDcyMCwgMTI4MCk7XG4gICAgICAgICAgICB0aGlzLl9vdmVybGF5Tm9kZSA9IHJvb3Q7XG5cbiAgICAgICAgICAgIC8vIEzhu5twIG7hu4FuIHThu5FpIG3hu50gY2jhurduIGNsaWNrIHh1ecOqbiB4deG7kW5nIGLDoG4gcXVheVxuICAgICAgICAgICAgY29uc3QgZGltQmcgPSByb290LmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgICAgICBkaW1CZy5maWxsQ29sb3IgPSBjYy5jb2xvcig4LCA0LCAyLCAyMTgpO1xuICAgICAgICAgICAgZGltQmcucmVjdCgtMzYwLCAtNjQwLCA3MjAsIDEyODApO1xuICAgICAgICAgICAgZGltQmcuZmlsbCgpO1xuICAgICAgICAgICAgcm9vdC5vbihjYy5Ob2RlLkV2ZW50VHlwZS5UT1VDSF9TVEFSVCwgKGU6IGNjLkV2ZW50LkV2ZW50VG91Y2gpID0+IGUuc3RvcFByb3BhZ2F0aW9uKCksIHRoaXMpO1xuXG4gICAgICAgICAgICAvLyBLaHVuZyBi4bqjbmcgZ+G7lyB2w6F0IMSR4buTbmcgxJHDrW5oIFRo4buPaSBWw6BuZyAmIFPDum5nIMSQw7RpICg2MjAgeCA2NDApXG4gICAgICAgICAgICBjb25zdCBkaWFsb2cgPSBuZXcgY2MuTm9kZSgnRmVhdHVyZUJ1eU1vZGFsQ2FyZCcpO1xuICAgICAgICAgICAgZGlhbG9nLnBhcmVudCA9IHJvb3Q7XG4gICAgICAgICAgICBkaWFsb2cuc2V0Q29udGVudFNpemUoNjIwLCA2NDApO1xuICAgICAgICAgICAgZGlhbG9nLnNjYWxlID0gMC40NTtcbiAgICAgICAgICAgIGNvbnN0IGRTcHIgPSBkaWFsb2cuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgICAgICBkU3ByLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgICAgIGRTcHIuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL2ZlYXR1cmVfYnV5X21vZGFsJyk7XG5cbiAgICAgICAgICAgIC8vIDEuIFRpw6p1IMSR4buBIGNow61uaCAmIG3DtCB04bqjIHTDrW5oIG7Eg25nXG4gICAgICAgICAgICBjb25zdCB0aXRsZUxibCA9IHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgICdNVUEgSMWoIE1J4buETiBQSMONJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIDEzOCxcbiAgICAgICAgICAgICAgICAzMixcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDIyOCwgMTE4KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcig0NiwgMTgsIDYsIDI1NSksXG4gICAgICAgICAgICAgICAgNFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHRpdGxlTGJsLm5vZGUuc2V0Q29udGVudFNpemUoNTAwLCA0NCk7XG5cbiAgICAgICAgICAgIHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgICdLw61jaCBob+G6oXQgbmdheSAxMCsgVsOybmcgUXVheSBNaeG7hW4gUGjDrSAoTmjDom4gdOG7qyB4OCEpJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIDk0LFxuICAgICAgICAgICAgICAgIDE4LFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDI1NSwgMjQwLCAyMDApLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDM2LCAxNCwgNCwgMjQ1KSxcbiAgICAgICAgICAgICAgICAyLjVcbiAgICAgICAgICAgICk7XG5cbiAgICAgICAgICAgIC8vIDIuIEPhu6VtIGNo4buNbiBN4bupYyBDxrDhu6NjIHRy4buxYyB0aeG6v3AgYsOqbiB0cm9uZyBsw7JuZyBraHVuZyBYYW5oIE5n4buNYyAoeSA9ICsyNClcbiAgICAgICAgICAgIGNvbnN0IGJldFJvd1kgPSAyNDtcbiAgICAgICAgICAgIGNvbnN0IGJldFZhbHVlTGJsID0gdGhpcy5jcmVhdGVTdHlsZWRMYWJlbChcbiAgICAgICAgICAgICAgICBkaWFsb2csXG4gICAgICAgICAgICAgICAgJ03hu6ljIGPGsOG7o2M6IMSRMi4wMCcsXG4gICAgICAgICAgICAgICAgMCxcbiAgICAgICAgICAgICAgICBiZXRSb3dZLFxuICAgICAgICAgICAgICAgIDIxLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDIxNSwgMjQ4LCAyMjQpLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDEyLCAyNCwgMTgsIDI1NSksXG4gICAgICAgICAgICAgICAgMi44XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICAvLyBOw7p0IFstXSBnaeG6o20gbeG7qWMgY8aw4bujYyB0cm9uZyBwb3B1cFxuICAgICAgICAgICAgY29uc3QgYnRuTWludXMgPSB0aGlzLmNyZWF0ZVdlc3Rlcm5CdXR0b24oXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgICdCdG5Nb2RhbE1pbnVzJyxcbiAgICAgICAgICAgICAgICAtMTcyLFxuICAgICAgICAgICAgICAgIGJldFJvd1ksXG4gICAgICAgICAgICAgICAgNTYsXG4gICAgICAgICAgICAgICAgNDYsXG4gICAgICAgICAgICAgICAgJ+KIkicsXG4gICAgICAgICAgICAgICAgMjgsXG4gICAgICAgICAgICAgICAgY2MuY29sb3IoOTIsIDQ4LCAyMiwgMjU1KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyMzIsIDE4OCwgOTgsIDI1NSlcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICAvLyBOw7p0IFsrXSB0xINuZyBt4bupYyBjxrDhu6NjIHRyb25nIHBvcHVwXG4gICAgICAgICAgICBjb25zdCBidG5QbHVzID0gdGhpcy5jcmVhdGVXZXN0ZXJuQnV0dG9uKFxuICAgICAgICAgICAgICAgIGRpYWxvZyxcbiAgICAgICAgICAgICAgICAnQnRuTW9kYWxQbHVzJyxcbiAgICAgICAgICAgICAgICAxNzIsXG4gICAgICAgICAgICAgICAgYmV0Um93WSxcbiAgICAgICAgICAgICAgICA1NixcbiAgICAgICAgICAgICAgICA0NixcbiAgICAgICAgICAgICAgICAnKycsXG4gICAgICAgICAgICAgICAgMjYsXG4gICAgICAgICAgICAgICAgY2MuY29sb3IoOTIsIDQ4LCAyMiwgMjU1KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyMzIsIDE4OCwgOTgsIDI1NSlcbiAgICAgICAgICAgICk7XG5cbiAgICAgICAgICAgIC8vIDMuIE5ow6NuIEdpw6EgTXVhIEjFqSAoNzUgeCBN4bupYyBjxrDhu6NjIGhp4buHbiB04bqhaSkgdG8gcuG7sWMgcuG7oSDhu58gdMOibSAoeSA9IC00OClcbiAgICAgICAgICAgIHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgIGBHScOBIE1VQSBIxaggKCR7U2xvdENvbmZpZy5GRUFUVVJFX0JVWV9DT1NUX01VTFR9eCBN4buoQyBDxq/hu6JDKTpgLFxuICAgICAgICAgICAgICAgIDAsXG4gICAgICAgICAgICAgICAgLTE0LFxuICAgICAgICAgICAgICAgIDE1LFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDIxNCwgMTg2LCAxMjIpLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDEyLCAyMiwgMTYsIDI0MCksXG4gICAgICAgICAgICAgICAgMlxuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgY29uc3QgY29zdFZhbHVlTGJsID0gdGhpcy5jcmVhdGVTdHlsZWRMYWJlbChcbiAgICAgICAgICAgICAgICBkaWFsb2csXG4gICAgICAgICAgICAgICAgJ8SRMTUwLjAwJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIC01OCxcbiAgICAgICAgICAgICAgICA0NixcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDIzMiwgMTA2KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcig1MiwgMjIsIDQsIDI1NSksXG4gICAgICAgICAgICAgICAgNVxuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgLy8gNC4gRMOybmcgdHLhuqFuZyB0aMOhaSBT4buRIGTGsCBoaeG7h24gdOG6oWkgKHkgPSAtMTEyKVxuICAgICAgICAgICAgY29uc3QgYmFsYW5jZVN0YXR1c0xibCA9IHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgICcnLFxuICAgICAgICAgICAgICAgIDAsXG4gICAgICAgICAgICAgICAgLTExMCxcbiAgICAgICAgICAgICAgICAxNyxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigxODUsIDIzNiwgMTkyKSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigxMCwgMjAsIDE1LCAyNDUpLFxuICAgICAgICAgICAgICAgIDIuMlxuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgLy8gNS4gSGFpIG7DunQgaMOgbmggxJHhu5luZyBjaMOtbmg6IFtIVeG7tl0gKFRyw6FpKSB2w6AgW8SQ4buSTkcgw51dIChQaOG6o2kpIOG7nyB5ID0gLTIwOFxuICAgICAgICAgICAgY29uc3QgYnRuQ2FuY2VsID0gdGhpcy5jcmVhdGVXZXN0ZXJuQnV0dG9uKFxuICAgICAgICAgICAgICAgIGRpYWxvZyxcbiAgICAgICAgICAgICAgICAnQnRuQ2FuY2VsQnV5JyxcbiAgICAgICAgICAgICAgICAtMTMyLFxuICAgICAgICAgICAgICAgIC0yMDgsXG4gICAgICAgICAgICAgICAgMjEyLFxuICAgICAgICAgICAgICAgIDY4LFxuICAgICAgICAgICAgICAgICdIVeG7tiBC4buOJyxcbiAgICAgICAgICAgICAgICAyMyxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigxMjYsIDM0LCAyNiwgMjU1KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyMzIsIDE4MiwgOTgsIDI1NSlcbiAgICAgICAgICAgICk7XG5cbiAgICAgICAgICAgIGNvbnN0IGJ0bkNvbmZpcm0gPSB0aGlzLmNyZWF0ZVdlc3Rlcm5CdXR0b24oXG4gICAgICAgICAgICAgICAgZGlhbG9nLFxuICAgICAgICAgICAgICAgICdCdG5Db25maXJtQnV5JyxcbiAgICAgICAgICAgICAgICAxMzIsXG4gICAgICAgICAgICAgICAgLTIwOCxcbiAgICAgICAgICAgICAgICAyMTIsXG4gICAgICAgICAgICAgICAgNjgsXG4gICAgICAgICAgICAgICAgJ8SQ4buSTkcgw50nLFxuICAgICAgICAgICAgICAgIDI0LFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDMyLCAxMTgsIDYyLCAyNTUpLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDI1NSwgMjI2LCAxMDgsIDI1NSlcbiAgICAgICAgICAgICk7XG5cbiAgICAgICAgICAgIGNvbnN0IHJlZnJlc2hNb2RhbE51bWJlcnMgPSAoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgYmV0ID0gU2xvdENvbmZpZy5CRVRfTEVWRUxTW3NlbElkeF07XG4gICAgICAgICAgICAgICAgY29uc3QgYnV5Q29zdCA9IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeShiZXQgKiBTbG90Q29uZmlnLkZFQVRVUkVfQlVZX0NPU1RfTVVMVCk7XG4gICAgICAgICAgICAgICAgY29uc3QgY2FuQWZmb3JkID0gY3VycmVudEJhbGFuY2UgPj0gYnV5Q29zdDtcblxuICAgICAgICAgICAgICAgIGJldFZhbHVlTGJsLnN0cmluZyA9IGBN4bupYyBjxrDhu6NjOiDEkSR7VmZ4TWFuYWdlci5mb3JtYXRDb21tYU51bWJlcihiZXQpfWA7XG4gICAgICAgICAgICAgICAgY29zdFZhbHVlTGJsLnN0cmluZyA9IGDEkSR7VmZ4TWFuYWdlci5mb3JtYXRDb21tYU51bWJlcihidXlDb3N0KX1gO1xuXG4gICAgICAgICAgICAgICAgaWYgKGNhbkFmZm9yZCkge1xuICAgICAgICAgICAgICAgICAgICBiYWxhbmNlU3RhdHVzTGJsLnN0cmluZyA9IGBT4buRIGTGsCB2w606IMSRJHtWZnhNYW5hZ2VyLmZvcm1hdENvbW1hTnVtYmVyKGN1cnJlbnRCYWxhbmNlKX0gKMSQ4bunIMSRaeG7gXUga2nhu4duIG11YSlgO1xuICAgICAgICAgICAgICAgICAgICBiYWxhbmNlU3RhdHVzTGJsLm5vZGUuY29sb3IgPSBjYy5jb2xvcigxNzIsIDI0NCwgMTc4KTtcbiAgICAgICAgICAgICAgICAgICAgYnRuQ29uZmlybS5vcGFjaXR5ID0gMjU1O1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIGJhbGFuY2VTdGF0dXNMYmwuc3RyaW5nID0gYFPhu5EgZMawIMSRJHtWZnhNYW5hZ2VyLmZvcm1hdENvbW1hTnVtYmVyKGN1cnJlbnRCYWxhbmNlKX0ga2jDtG5nIMSR4bunIOKAlCBIw6N5IGdp4bqjbSBt4bupYyBjxrDhu6NjIWA7XG4gICAgICAgICAgICAgICAgICAgIGJhbGFuY2VTdGF0dXNMYmwubm9kZS5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMTIyLCAxMDgpO1xuICAgICAgICAgICAgICAgICAgICBidG5Db25maXJtLm9wYWNpdHkgPSAxMjU7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgYnRuTWludXMub3BhY2l0eSA9IHNlbElkeCA+IDAgPyAyNTUgOiAxMTU7XG4gICAgICAgICAgICAgICAgYnRuUGx1cy5vcGFjaXR5ID0gc2VsSWR4IDwgU2xvdENvbmZpZy5CRVRfTEVWRUxTLmxlbmd0aCAtIDEgPyAyNTUgOiAxMTU7XG4gICAgICAgICAgICB9O1xuXG4gICAgICAgICAgICByZWZyZXNoTW9kYWxOdW1iZXJzKCk7XG5cbiAgICAgICAgICAgIC8vIEfhuq9uIHPhu7Ega2nhu4duIG7DunQgWy1dIHbDoCBbK11cbiAgICAgICAgICAgIHRoaXMuYmluZFNpbXBsZVRhcChidG5NaW51cywgKCkgPT4ge1xuICAgICAgICAgICAgICAgIGlmIChzZWxJZHggPiAwKSB7XG4gICAgICAgICAgICAgICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgICAgICAgICAgIHNlbElkeC0tO1xuICAgICAgICAgICAgICAgICAgICBpZiAob25CZXRJbmRleENoYW5nZWQpIG9uQmV0SW5kZXhDaGFuZ2VkKHNlbElkeCk7XG4gICAgICAgICAgICAgICAgICAgIHJlZnJlc2hNb2RhbE51bWJlcnMoKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgdGhpcy5iaW5kU2ltcGxlVGFwKGJ0blBsdXMsICgpID0+IHtcbiAgICAgICAgICAgICAgICBpZiAoc2VsSWR4IDwgU2xvdENvbmZpZy5CRVRfTEVWRUxTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICAgICAgICAgICAgc2VsSWR4Kys7XG4gICAgICAgICAgICAgICAgICAgIGlmIChvbkJldEluZGV4Q2hhbmdlZCkgb25CZXRJbmRleENoYW5nZWQoc2VsSWR4KTtcbiAgICAgICAgICAgICAgICAgICAgcmVmcmVzaE1vZGFsTnVtYmVycygpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgICAgICAgICAgY29uc3QgY2xvc2VXaXRoID0gKGNvbmZpcm1lZDogYm9vbGVhbikgPT4ge1xuICAgICAgICAgICAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICAgICAgICAgICAgY29uc3QgYmV0ID0gU2xvdENvbmZpZy5CRVRfTEVWRUxTW3NlbElkeF07XG4gICAgICAgICAgICAgICAgY29uc3QgYnV5Q29zdCA9IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeShiZXQgKiBTbG90Q29uZmlnLkZFQVRVUkVfQlVZX0NPU1RfTVVMVCk7XG4gICAgICAgICAgICAgICAgaWYgKGNvbmZpcm1lZCAmJiBjdXJyZW50QmFsYW5jZSA8IGJ1eUNvc3QpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gTmjDoXkgxJHhu48gY+G6o25oIGLDoW8gbuG6v3UgY+G7kSBi4bqlbSDEkOG7k25nIMOdIGtoaSB0aGnhur91IHRp4buBblxuICAgICAgICAgICAgICAgICAgICBXZXN0ZXJuQXVkaW9TeW50aC5wbGF5VWlDbGljaygpO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnNoYWtlVGFyZ2V0KGRpYWxvZywgOCk7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICAgICAgICBjYy50d2VlbihkaWFsb2cpXG4gICAgICAgICAgICAgICAgICAgIC50bygwLjE2LCB7IHNjYWxlOiAwLjUsIG9wYWNpdHk6IDAgfSwgeyBlYXNpbmc6ICdiYWNrSW4nIH0pXG4gICAgICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgICAgICAgICAgICAgICAgICAgICByZXNvbHZlKHsgY29uZmlybWVkLCBzZWxlY3RlZEJldEluZGV4OiBzZWxJZHggfSk7XG4gICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICAgICAgfTtcblxuICAgICAgICAgICAgdGhpcy5iaW5kU2ltcGxlVGFwKGJ0bkNhbmNlbCwgKCkgPT4gY2xvc2VXaXRoKGZhbHNlKSk7XG4gICAgICAgICAgICB0aGlzLmJpbmRTaW1wbGVUYXAoYnRuQ29uZmlybSwgKCkgPT4gY2xvc2VXaXRoKHRydWUpKTtcblxuICAgICAgICAgICAgY2MudHdlZW4oZGlhbG9nKVxuICAgICAgICAgICAgICAgIC50bygwLjI2LCB7IHNjYWxlOiAxLjAgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICogTcOATiBIw4xOSCBCSUcgV0lOIENIVeG6qE4g4bqiTkggMSAoQuG6ok5HIEfhu5YgVsOSTSBNxaggQ0FPIELhu5JJICsgRMOCWSBUSOG7qk5HICsgWFUgUEcpXG4gICAgICogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgICAqL1xuICAgIHB1YmxpYyBzaG93QmlnV2luT3ZlcmxheSh0b3RhbFdpbjogbnVtYmVyLCBiZXRBbW91bnQ6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG5cbiAgICAgICAgICAgIGNvbnN0IHJhdGlvID0gdG90YWxXaW4gLyBNYXRoLm1heCgwLjAxLCBiZXRBbW91bnQpO1xuICAgICAgICAgICAgbGV0IHRpZXJUaXRsZSA9ICdCSUcgV0lOJztcbiAgICAgICAgICAgIGlmIChyYXRpbyA+PSA2MCkge1xuICAgICAgICAgICAgICAgIHRpZXJUaXRsZSA9ICdTVVBFUiBXSU4nO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChyYXRpbyA+PSAzMCkge1xuICAgICAgICAgICAgICAgIHRpZXJUaXRsZSA9ICdNRUdBIFdJTic7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnN0IHJvb3QgPSBuZXcgY2MuTm9kZSgnQmlnV2luT3ZlcmxheScpO1xuICAgICAgICAgICAgcm9vdC5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICByb290LnNldENvbnRlbnRTaXplKDcyMCwgMTI4MCk7XG4gICAgICAgICAgICB0aGlzLl9vdmVybGF5Tm9kZSA9IHJvb3Q7XG5cbiAgICAgICAgICAgIGNvbnN0IGRpbUJnID0gcm9vdC5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICAgICAgZGltQmcuZmlsbENvbG9yID0gY2MuY29sb3IoOCwgNCwgMiwgMjI4KTtcbiAgICAgICAgICAgIGRpbUJnLnJlY3QoLTM2MCwgLTY0MCwgNzIwLCAxMjgwKTtcbiAgICAgICAgICAgIGRpbUJnLmZpbGwoKTtcblxuICAgICAgICAgICAgY29uc3QgYm9hcmRIb2xkZXIgPSBuZXcgY2MuTm9kZSgnU2Fsb29uQmlnV2luQm9hcmQnKTtcbiAgICAgICAgICAgIGJvYXJkSG9sZGVyLnBhcmVudCA9IHJvb3Q7XG4gICAgICAgICAgICBib2FyZEhvbGRlci5zZXRDb250ZW50U2l6ZSg3MjAsIDEyODApO1xuICAgICAgICAgICAgYm9hcmRIb2xkZXIuc2NhbGUgPSAwLjcyO1xuICAgICAgICAgICAgY29uc3QgYm9hcmRTcHIgPSBib2FyZEhvbGRlci5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgICAgIGJvYXJkU3ByLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgICAgIGJvYXJkU3ByLnNwcml0ZUZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9iaWd3aW5fYm9hcmQnKTtcblxuICAgICAgICAgICAgY29uc3QgZmxhcmVOb2RlID0gbmV3IGNjLk5vZGUoJ1N1bmJ1cnN0UHVsc2UnKTtcbiAgICAgICAgICAgIGZsYXJlTm9kZS5wYXJlbnQgPSBib2FyZEhvbGRlcjtcbiAgICAgICAgICAgIGZsYXJlTm9kZS55ID0gMjI7XG4gICAgICAgICAgICBjb25zdCBmZyA9IGZsYXJlTm9kZS5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICAgICAgZmcuZmlsbENvbG9yID0gY2MuY29sb3IoMjU1LCAyMjYsIDEyOCwgNjUpO1xuICAgICAgICAgICAgZmcuY2lyY2xlKDAsIDAsIDE0OCk7XG4gICAgICAgICAgICBmZy5maWxsKCk7XG4gICAgICAgICAgICBjYy50d2VlbihmbGFyZU5vZGUpXG4gICAgICAgICAgICAgICAgLnJlcGVhdEZvcmV2ZXIoXG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKClcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjU1LCB7IHNjYWxlOiAxLjE4LCBvcGFjaXR5OiAyMjAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjU1LCB7IHNjYWxlOiAwLjkyLCBvcGFjaXR5OiAxNDUgfSlcbiAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG5cbiAgICAgICAgICAgIGNvbnN0IHRpdGxlTm9kZSA9IG5ldyBjYy5Ob2RlKCdCaWdXaW5UaXRsZScpO1xuICAgICAgICAgICAgdGl0bGVOb2RlLnBhcmVudCA9IGJvYXJkSG9sZGVyO1xuICAgICAgICAgICAgdGl0bGVOb2RlLnkgPSAxODg7XG4gICAgICAgICAgICB0aXRsZU5vZGUuY29sb3IgPSBjYy5jb2xvcigxMTYsIDU2LCAyMik7XG4gICAgICAgICAgICBjb25zdCB0TGJsID0gdGl0bGVOb2RlLmFkZENvbXBvbmVudChjYy5MYWJlbCk7XG4gICAgICAgICAgICB0TGJsLmZvbnRGYW1pbHkgPSAnSW1wYWN0JztcbiAgICAgICAgICAgIHRMYmwuc3RyaW5nID0gdGllclRpdGxlO1xuICAgICAgICAgICAgdExibC5mb250U2l6ZSA9IDgyO1xuICAgICAgICAgICAgdExibC5saW5lSGVpZ2h0ID0gOTI7XG4gICAgICAgICAgICB0TGJsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICAgICAgdExibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICAgICAgdExibC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgICAgIGNvbnN0IHRPdXQgPSB0aXRsZU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsT3V0bGluZSk7XG4gICAgICAgICAgICB0T3V0LmNvbG9yID0gY2MuY29sb3IoMjU1LCAyMzYsIDE1NiwgMjU1KTtcbiAgICAgICAgICAgIHRPdXQud2lkdGggPSA1O1xuXG4gICAgICAgICAgICBjb25zdCB0U2ggPSB0aXRsZU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsU2hhZG93KTtcbiAgICAgICAgICAgIHRTaC5jb2xvciA9IGNjLmNvbG9yKDM4LCAxNCwgNCwgMjMwKTtcbiAgICAgICAgICAgIHRTaC5vZmZzZXQgPSBjYy52MigwLCAtNik7XG4gICAgICAgICAgICB0U2guYmx1ciA9IDQ7XG5cbiAgICAgICAgICAgIGNjLnR3ZWVuKHRpdGxlTm9kZSlcbiAgICAgICAgICAgICAgICAucmVwZWF0Rm9yZXZlcihcbiAgICAgICAgICAgICAgICAgICAgY2MudHdlZW4oKVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuNDUsIHsgc2NhbGU6IDEuMDcgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjQ1LCB7IHNjYWxlOiAwLjk4IH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuXG4gICAgICAgICAgICBjb25zdCBudW1Ob2RlID0gbmV3IGNjLk5vZGUoJ0JpZ1dpbkFtb3VudCcpO1xuICAgICAgICAgICAgbnVtTm9kZS5wYXJlbnQgPSBib2FyZEhvbGRlcjtcbiAgICAgICAgICAgIG51bU5vZGUueSA9IDE2O1xuICAgICAgICAgICAgbnVtTm9kZS5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjI4LCAxMjgpO1xuICAgICAgICAgICAgY29uc3QgbkxibCA9IG51bU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgICAgIG5MYmwuZm9udEZhbWlseSA9IFZmeE1hbmFnZXIuVUlfRk9OVDtcbiAgICAgICAgICAgIG5MYmwuc3RyaW5nID0gJzAuMDAnO1xuICAgICAgICAgICAgbkxibC5mb250U2l6ZSA9IDcyO1xuICAgICAgICAgICAgbkxibC5saW5lSGVpZ2h0ID0gODQ7XG4gICAgICAgICAgICBuTGJsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICAgICAgbkxibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICAgICAgbkxibC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgICAgIGNvbnN0IG5PdXQgPSBudW1Ob2RlLmFkZENvbXBvbmVudChjYy5MYWJlbE91dGxpbmUpO1xuICAgICAgICAgICAgbk91dC5jb2xvciA9IGNjLmNvbG9yKDc0LCAzMCwgOCwgMjU1KTtcbiAgICAgICAgICAgIG5PdXQud2lkdGggPSA2O1xuXG4gICAgICAgICAgICBjb25zdCBuU2ggPSBudW1Ob2RlLmFkZENvbXBvbmVudChjYy5MYWJlbFNoYWRvdyk7XG4gICAgICAgICAgICBuU2guY29sb3IgPSBjYy5jb2xvcigyOCwgMTAsIDIsIDI0MCk7XG4gICAgICAgICAgICBuU2gub2Zmc2V0ID0gY2MudjIoMCwgLTYpO1xuICAgICAgICAgICAgblNoLmJsdXIgPSAzO1xuXG4gICAgICAgICAgICB0aGlzLmNyZWF0ZVN0eWxlZExhYmVsKFxuICAgICAgICAgICAgICAgIGJvYXJkSG9sZGVyLFxuICAgICAgICAgICAgICAgICdDaOG6oW0gbcOgbiBow6xuaCDEkeG7gyB0aHUgdGjGsOG7n25nJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIC00MzUsXG4gICAgICAgICAgICAgICAgMjEsXG4gICAgICAgICAgICAgICAgY2MuY29sb3IoMjQ2LCAyMTQsIDE1MiksXG4gICAgICAgICAgICAgICAgY2MuY29sb3IoMjgsIDEyLCA0LCAyNDApLFxuICAgICAgICAgICAgICAgIDIuNVxuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgdGhpcy5zcGF3bkNvaW5SYWluKHJvb3QsIDI2KTtcblxuICAgICAgICAgICAgY2MudHdlZW4oYm9hcmRIb2xkZXIpXG4gICAgICAgICAgICAgICAgLnRvKDAuMzIsIHsgc2NhbGU6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG5cbiAgICAgICAgICAgIGxldCBmaW5pc2hlZCA9IGZhbHNlO1xuICAgICAgICAgICAgY29uc3QgY291bnRlck9iaiA9IHsgdmFsOiAwIH07XG5cbiAgICAgICAgICAgIGNvbnN0IGZpbmlzaE5vdyA9ICgpID0+IHtcbiAgICAgICAgICAgICAgICBpZiAoZmluaXNoZWQpIHJldHVybjtcbiAgICAgICAgICAgICAgICBmaW5pc2hlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KGNvdW50ZXJPYmopO1xuICAgICAgICAgICAgICAgIG5MYmwuc3RyaW5nID0gVmZ4TWFuYWdlci5mb3JtYXRDb21tYU51bWJlcih0b3RhbFdpbik7XG4gICAgICAgICAgICAgICAgY2MudHdlZW4ocm9vdClcbiAgICAgICAgICAgICAgICAgICAgLmRlbGF5KDAuNDUpXG4gICAgICAgICAgICAgICAgICAgIC50bygwLjI0LCB7IG9wYWNpdHk6IDAgfSlcbiAgICAgICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5jbGVhck92ZXJsYXkoKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgICAgICB9O1xuXG4gICAgICAgICAgICByb290Lm9uKGNjLk5vZGUuRXZlbnRUeXBlLlRPVUNIX0VORCwgZmluaXNoTm93LCB0aGlzKTtcblxuICAgICAgICAgICAgY2MudHdlZW4oY291bnRlck9iailcbiAgICAgICAgICAgICAgICAudG8oXG4gICAgICAgICAgICAgICAgICAgIDEuODUsXG4gICAgICAgICAgICAgICAgICAgIHsgdmFsOiB0b3RhbFdpbiB9LFxuICAgICAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICAgICAgICBwcm9ncmVzczogKHN0YXJ0OiBudW1iZXIsIGVuZDogbnVtYmVyLCBjdXJyZW50OiBudW1iZXIsIHJhdGlvUDogbnVtYmVyKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgdiA9IHN0YXJ0ICsgKGVuZCAtIHN0YXJ0KSAqIHJhdGlvUDtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBuTGJsLnN0cmluZyA9IFZmeE1hbmFnZXIuZm9ybWF0Q29tbWFOdW1iZXIodik7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHY7XG4gICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5kZWxheSgwLjY1KVxuICAgICAgICAgICAgICAgIC5jYWxsKGZpbmlzaE5vdylcbiAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgICAqIE3DgE4gSMOMTkggVklOSCBEQU5IIDEwKyBMxq/hu6JUIFFVQVkgTUnhu4ROIFBIw40gSE/DgE5HIEtJTSAoRlJFRSBTUElOUyBUUk9QSFkpXG4gICAgICogU+G7rSBk4bulbmcga2h1bmcgMi41RCBgdWkvZnJlZXNwaW5fYm9hcmRgIChTw7puZyDEkMO0aSBN4bqhIELhuqFjICsgxJDhu4luaCBWw6BuZyAyNEsgKyBNxakgJiDhu6ZuZyBDYW8gQuG7k2kpXG4gICAgICoga8OobSBjb24gc+G7kSBcIjEwXCIga2jhu5VuZyBs4buTIHBow6F0IHPDoW5nIHbDoCBuw7p0IFwiQuG6rlQgxJDhuqZVIE5HQVlcIiBj4buxYyBi4bqvdCBt4bqvdCFcbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICovXG4gICAgcHVibGljIHNob3dGcmVlU3BpbnNQb3N0ZXIoc3BpbnNBd2FyZGVkOiBudW1iZXIsIGlzUmV0cmlnZ2VyOiBib29sZWFuID0gZmFsc2UpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsZWFyT3ZlcmxheSgpO1xuXG4gICAgICAgICAgICBjb25zdCByb290ID0gbmV3IGNjLk5vZGUoJ0ZyZWVTcGluc1Ryb3BoeU92ZXJsYXknKTtcbiAgICAgICAgICAgIHJvb3QucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICAgICAgcm9vdC5zZXRDb250ZW50U2l6ZSg3MjAsIDEyODApO1xuICAgICAgICAgICAgdGhpcy5fb3ZlcmxheU5vZGUgPSByb290O1xuXG4gICAgICAgICAgICBjb25zdCBiZyA9IHJvb3QuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgICAgIGJnLmZpbGxDb2xvciA9IGNjLmNvbG9yKDgsIDQsIDIsIDIzMik7XG4gICAgICAgICAgICBiZy5yZWN0KC0zNjAsIC02NDAsIDcyMCwgMTI4MCk7XG4gICAgICAgICAgICBiZy5maWxsKCk7XG4gICAgICAgICAgICByb290Lm9uKGNjLk5vZGUuRXZlbnRUeXBlLlRPVUNIX1NUQVJULCAoZTogY2MuRXZlbnQuRXZlbnRUb3VjaCkgPT4gZS5zdG9wUHJvcGFnYXRpb24oKSwgdGhpcyk7XG5cbiAgICAgICAgICAgIC8vIEtodW5nIFRyb3BoeSBIb8OgbmcgS2ltIDcyMHgxMjgwXG4gICAgICAgICAgICBjb25zdCB0cm9waHkgPSBuZXcgY2MuTm9kZSgnRnJlZVNwaW5Cb2FyZFNwcml0ZScpO1xuICAgICAgICAgICAgdHJvcGh5LnBhcmVudCA9IHJvb3Q7XG4gICAgICAgICAgICB0cm9waHkuc2V0Q29udGVudFNpemUoNzIwLCAxMjgwKTtcbiAgICAgICAgICAgIHRyb3BoeS5zY2FsZSA9IDAuNjU7XG4gICAgICAgICAgICBjb25zdCBzcHIgPSB0cm9waHkuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgICAgICBzcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICAgICAgc3ByLnNwcml0ZUZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9mcmVlc3Bpbl9ib2FyZCcpO1xuXG4gICAgICAgICAgICAvLyBWw7JuZyBzw6FuZyB4b2F5IOG7nyB0w6JtIHNhdSBjb24gc+G7kSAxMFxuICAgICAgICAgICAgY29uc3QgYXVyYSA9IG5ldyBjYy5Ob2RlKCdDZW50ZXJTdW5BdXJhJyk7XG4gICAgICAgICAgICBhdXJhLnBhcmVudCA9IHRyb3BoeTtcbiAgICAgICAgICAgIGF1cmEueSA9IDU4O1xuICAgICAgICAgICAgY29uc3QgYWcgPSBhdXJhLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgICAgICBhZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIzMiwgMTIwLCA3Mik7XG4gICAgICAgICAgICBhZy5jaXJjbGUoMCwgMCwgMTM4KTtcbiAgICAgICAgICAgIGFnLmZpbGwoKTtcbiAgICAgICAgICAgIGNjLnR3ZWVuKGF1cmEpXG4gICAgICAgICAgICAgICAgLnJlcGVhdEZvcmV2ZXIoXG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKClcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjUsIHsgc2NhbGU6IDEuMTgsIG9wYWNpdHk6IDIzMCB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuNSwgeyBzY2FsZTogMC45Miwgb3BhY2l0eTogMTQwIH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuXG4gICAgICAgICAgICAvLyBEw7JuZyAxOiBDSMOaQyBN4buqTkchXG4gICAgICAgICAgICB0aGlzLmNyZWF0ZVN0eWxlZExhYmVsKFxuICAgICAgICAgICAgICAgIHRyb3BoeSxcbiAgICAgICAgICAgICAgICBpc1JldHJpZ2dlciA/ICdUSMav4bueTkcgVEjDik0gTMav4buiVCEnIDogJ0NIw5pDIE3hu6pORyBDQU8gQuG7kkkhJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIDI1MixcbiAgICAgICAgICAgICAgICAzNCxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDIzMiwgMTE4KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcig1NiwgMTgsIDYsIDI1NSksXG4gICAgICAgICAgICAgICAgNC41XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICAvLyBEw7JuZyAyOiBC4bqgTiDEkMODIEdJw4BOSCDEkMav4buiQ1xuICAgICAgICAgICAgdGhpcy5jcmVhdGVTdHlsZWRMYWJlbChcbiAgICAgICAgICAgICAgICB0cm9waHksXG4gICAgICAgICAgICAgICAgaXNSZXRyaWdnZXIgPyAnQ+G7mE5HIFRIw4pNIE5HQVknIDogJ0LhuqBOIMSQw4MgR0nDgE5IIMSQxq/hu6JDJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIDE5OCxcbiAgICAgICAgICAgICAgICAyMixcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDI0NCwgMjE0KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcig0NCwgMTQsIDQsIDI0NSksXG4gICAgICAgICAgICAgICAgM1xuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgLy8gQ29uIHPhu5EgXCIxMFwiIChob+G6t2MgKzEyLCArMTQpIEtI4buUTkcgTOG7kiBk4bqtcCBu4buVaSB2w6BuZyBraW0g4bufIGNow61uaCBnaeG7r2EgdMOibSBt4bq3dCB0cuG7nWkhXG4gICAgICAgICAgICBjb25zdCBiaWdOdW1MYmwgPSB0aGlzLmNyZWF0ZVN0eWxlZExhYmVsKFxuICAgICAgICAgICAgICAgIHRyb3BoeSxcbiAgICAgICAgICAgICAgICBpc1JldHJpZ2dlciA/IGArJHtzcGluc0F3YXJkZWR9YCA6IGAke3NwaW5zQXdhcmRlZH1gLFxuICAgICAgICAgICAgICAgIDAsXG4gICAgICAgICAgICAgICAgNjIsXG4gICAgICAgICAgICAgICAgMTQyLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDI1NSwgMjM2LCAxMTYpLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDcyLCAyNiwgNiwgMjU1KSxcbiAgICAgICAgICAgICAgICA4XG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgY29uc3QgbnVtU2hhZG93ID0gYmlnTnVtTGJsLm5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsU2hhZG93KTtcbiAgICAgICAgICAgIG51bVNoYWRvdy5jb2xvciA9IGNjLmNvbG9yKDI2LCA4LCAyLCAyNDUpO1xuICAgICAgICAgICAgbnVtU2hhZG93Lm9mZnNldCA9IGNjLnYyKDAsIC04KTtcbiAgICAgICAgICAgIG51bVNoYWRvdy5ibHVyID0gNDtcblxuICAgICAgICAgICAgY2MudHdlZW4oYmlnTnVtTGJsLm5vZGUpXG4gICAgICAgICAgICAgICAgLnJlcGVhdEZvcmV2ZXIoXG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKClcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjQ4LCB7IHNjYWxlOiAxLjEwIH0sIHsgZWFzaW5nOiAnc2luZUluT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuNDgsIHsgc2NhbGU6IDAuOTggfSwgeyBlYXNpbmc6ICdzaW5lSW5PdXQnIH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuXG4gICAgICAgICAgICAvLyBEw7JuZyAzOiBMxq/hu6JUIFFVQVkgTUnhu4ROIFBIw41cbiAgICAgICAgICAgIHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgdHJvcGh5LFxuICAgICAgICAgICAgICAgICdWw5JORyBRVUFZIE1J4buETiBQSMONJyxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIC01OCxcbiAgICAgICAgICAgICAgICAzNCxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDIyNCwgMTEyKSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcig1NCwgMTgsIDYsIDI1NSksXG4gICAgICAgICAgICAgICAgNC41XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICAvLyBIdXkgaGnhu4d1IFhhbmggTmfhu41jIHZp4buBbiBWw6BuZyB0aMO0bmcgYsOhbyDEkOG6t2MgUXV54buBbiBOaMOibiB4OCAtPiB4MTAyNFxuICAgICAgICAgICAgY29uc3QgcGVya0JhZGdlID0gbmV3IGNjLk5vZGUoJ011bHRpcGxpZXJQZXJrUGlsbCcpO1xuICAgICAgICAgICAgcGVya0JhZGdlLnBhcmVudCA9IHRyb3BoeTtcbiAgICAgICAgICAgIHBlcmtCYWRnZS55ID0gLTEyNDtcbiAgICAgICAgICAgIGNvbnN0IHBnID0gcGVya0JhZGdlLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgICAgICBwZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyMCwgNTIsIDM4LCAyNDIpO1xuICAgICAgICAgICAgcGcucm91bmRSZWN0KC0yMjgsIC0yNSwgNDU2LCA1MCwgMjUpO1xuICAgICAgICAgICAgcGcuZmlsbCgpO1xuICAgICAgICAgICAgcGcubGluZVdpZHRoID0gMi42O1xuICAgICAgICAgICAgcGcuc3Ryb2tlQ29sb3IgPSBjYy5jb2xvcigyNDYsIDIwNCwgMTAyLCAyNTUpO1xuICAgICAgICAgICAgcGcucm91bmRSZWN0KC0yMjgsIC0yNSwgNDU2LCA1MCwgMjUpO1xuICAgICAgICAgICAgcGcuc3Ryb2tlKCk7XG5cbiAgICAgICAgICAgIHRoaXMuY3JlYXRlU3R5bGVkTGFiZWwoXG4gICAgICAgICAgICAgICAgcGVya0JhZGdlLFxuICAgICAgICAgICAgICAgICfimIUgSOG7hyBz4buRIG5ow6JuIGto4bufaSDEkWnhu4NtIG7Dom5nIGzDqm4geDgg4p6UIHgxMDI0IScsXG4gICAgICAgICAgICAgICAgMCxcbiAgICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAgIDE5LFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDE3NCwgMjU1LCAxNjgpLFxuICAgICAgICAgICAgICAgIGNjLmNvbG9yKDEwLCAyNCwgMTQsIDI1NSksXG4gICAgICAgICAgICAgICAgMi41XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICAvLyBOw7p0IFwiQuG6rlQgxJDhuqZVIE5HQVlcIiAzRCBYYW5oIEzhu6VjIELhuqNvIHZp4buBbiBWw6BuZyBIb8OgbmcgS2ltIHBow61hIGTGsOG7m2kga+G7hyBn4buXICh5ID0gLTM5NilcbiAgICAgICAgICAgIGNvbnN0IGJ0blN0YXJ0ID0gdGhpcy5jcmVhdGVXZXN0ZXJuQnV0dG9uKFxuICAgICAgICAgICAgICAgIHRyb3BoeSxcbiAgICAgICAgICAgICAgICAnQnRuU3RhcnRGcmVlU3BpbnMnLFxuICAgICAgICAgICAgICAgIDAsXG4gICAgICAgICAgICAgICAgLTM5NixcbiAgICAgICAgICAgICAgICAyOTIsXG4gICAgICAgICAgICAgICAgNzYsXG4gICAgICAgICAgICAgICAgJ0Lhuq5UIMSQ4bqmVSBOR0FZJyxcbiAgICAgICAgICAgICAgICAyNixcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyOCwgMTIyLCA2MCwgMjU1KSxcbiAgICAgICAgICAgICAgICBjYy5jb2xvcigyNTUsIDIzMiwgMTEyLCAyNTUpXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgY2MudHdlZW4oYnRuU3RhcnQpXG4gICAgICAgICAgICAgICAgLnJlcGVhdEZvcmV2ZXIoXG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKClcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjU1LCB7IHNjYWxlOiAxLjA2IH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC41NSwgeyBzY2FsZTogMS4wIH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuXG4gICAgICAgICAgICAvLyBNxrBhIHh1IHbDoG5nIFBHIGNow7pjIG3hu6tuZyBy4buxYyBy4buhXG4gICAgICAgICAgICB0aGlzLnNwYXduQ29pblJhaW4ocm9vdCwgMjApO1xuXG4gICAgICAgICAgICBjYy50d2Vlbih0cm9waHkpXG4gICAgICAgICAgICAgICAgLnRvKDAuMzIsIHsgc2NhbGU6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG5cbiAgICAgICAgICAgIGxldCBjbG9zZWQgPSBmYWxzZTtcbiAgICAgICAgICAgIGNvbnN0IHN0YXJ0Tm93ID0gKCkgPT4ge1xuICAgICAgICAgICAgICAgIGlmIChjbG9zZWQpIHJldHVybjtcbiAgICAgICAgICAgICAgICBjbG9zZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgICAgICAgICAgY2MudHdlZW4ocm9vdClcbiAgICAgICAgICAgICAgICAgICAgLnRvKDAuMjIsIHsgb3BhY2l0eTogMCB9KVxuICAgICAgICAgICAgICAgICAgICAuY2FsbCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICB0aGlzLmNsZWFyT3ZlcmxheSgpO1xuICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH07XG5cbiAgICAgICAgICAgIHRoaXMuYmluZFNpbXBsZVRhcChidG5TdGFydCwgc3RhcnROb3cpO1xuICAgICAgICAgICAgcm9vdC5vbihjYy5Ob2RlLkV2ZW50VHlwZS5UT1VDSF9FTkQsIHN0YXJ0Tm93LCB0aGlzKTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIEjDgE0gVEnhu4ZOIMONQ0ggROG7sE5HIE7DmlQgQuG6pE0gV0VTVEVSTiAzRCAmIE5Iw4NOIENI4buuIENIVeG6qE4gVEnhur5ORyBWSeG7hlRcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHJpdmF0ZSBjcmVhdGVTdHlsZWRMYWJlbChcbiAgICAgICAgcGFyZW50OiBjYy5Ob2RlLFxuICAgICAgICB0ZXh0OiBzdHJpbmcsXG4gICAgICAgIHg6IG51bWJlcixcbiAgICAgICAgeTogbnVtYmVyLFxuICAgICAgICBmb250U2l6ZTogbnVtYmVyLFxuICAgICAgICB0ZXh0Q29sb3I6IGNjLkNvbG9yLFxuICAgICAgICBvdXRsaW5lQ29sb3I6IGNjLkNvbG9yLFxuICAgICAgICBvdXRsaW5lV2lkdGg6IG51bWJlclxuICAgICk6IGNjLkxhYmVsIHtcbiAgICAgICAgY29uc3QgbiA9IG5ldyBjYy5Ob2RlKCdTdHlsZWRMYmwnKTtcbiAgICAgICAgbi5wYXJlbnQgPSBwYXJlbnQ7XG4gICAgICAgIG4uc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgICAgIG4uY29sb3IgPSB0ZXh0Q29sb3I7XG4gICAgICAgIGNvbnN0IGxibCA9IG4uYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgbGJsLmZvbnRGYW1pbHkgPSBWZnhNYW5hZ2VyLlVJX0ZPTlQ7XG4gICAgICAgIGxibC5zdHJpbmcgPSB0ZXh0O1xuICAgICAgICBsYmwuZm9udFNpemUgPSBmb250U2l6ZTtcbiAgICAgICAgbGJsLmxpbmVIZWlnaHQgPSBmb250U2l6ZSArIDg7XG4gICAgICAgIGxibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgbGJsLmhvcml6b250YWxBbGlnbiA9IGNjLkxhYmVsLkhvcml6b250YWxBbGlnbi5DRU5URVI7XG4gICAgICAgIGxibC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgY29uc3Qgb3V0ID0gbi5hZGRDb21wb25lbnQoY2MuTGFiZWxPdXRsaW5lKTtcbiAgICAgICAgb3V0LmNvbG9yID0gb3V0bGluZUNvbG9yO1xuICAgICAgICBvdXQud2lkdGggPSBvdXRsaW5lV2lkdGg7XG4gICAgICAgIHJldHVybiBsYmw7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVXZXN0ZXJuQnV0dG9uKFxuICAgICAgICBwYXJlbnQ6IGNjLk5vZGUsXG4gICAgICAgIG5hbWU6IHN0cmluZyxcbiAgICAgICAgeDogbnVtYmVyLFxuICAgICAgICB5OiBudW1iZXIsXG4gICAgICAgIHc6IG51bWJlcixcbiAgICAgICAgaDogbnVtYmVyLFxuICAgICAgICBjYXB0aW9uOiBzdHJpbmcsXG4gICAgICAgIGZvbnRTaXplOiBudW1iZXIsXG4gICAgICAgIGJnQ29sOiBjYy5Db2xvcixcbiAgICAgICAgYm9yZGVyQ29sOiBjYy5Db2xvclxuICAgICk6IGNjLk5vZGUge1xuICAgICAgICBjb25zdCBidG4gPSBuZXcgY2MuTm9kZShuYW1lKTtcbiAgICAgICAgYnRuLnBhcmVudCA9IHBhcmVudDtcbiAgICAgICAgYnRuLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgICBidG4uc2V0Q29udGVudFNpemUodywgaCk7XG5cbiAgICAgICAgY29uc3QgZyA9IGJ0bi5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICAvLyBCw7NuZyDEkeG7lSAzRCBkxrDhu5tpIMSRw6F5IG7DunRcbiAgICAgICAgZy5maWxsQ29sb3IgPSBjYy5jb2xvcigxNCwgNiwgMiwgMTkwKTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIgLSA0LCB3LCBoLCAxNik7XG4gICAgICAgIGcuZmlsbCgpO1xuXG4gICAgICAgIC8vIFRow6JuIG7DunQgY2jDrW5oXG4gICAgICAgIGcuZmlsbENvbG9yID0gYmdDb2w7XG4gICAgICAgIGcucm91bmRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNik7XG4gICAgICAgIGcuZmlsbCgpO1xuXG4gICAgICAgIC8vIEzhu5twIGLDs25nIGfGsMahbmcgc8OhbmcgbuG7rWEgdHLDqm4gbsO6dFxuICAgICAgICBnLmZpbGxDb2xvciA9IGNjLmNvbG9yKDI1NSwgMjU1LCAyNDAsIDM4KTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyICsgNCwgMCwgdyAtIDgsIGggLyAyIC0gNCwgMTIpO1xuICAgICAgICBnLmZpbGwoKTtcblxuICAgICAgICAvLyBWaeG7gW4gdsOgbmcgxJHhu5NuZyBu4buVaVxuICAgICAgICBnLmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgICAgZy5zdHJva2VDb2xvciA9IGJvcmRlckNvbDtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE2KTtcbiAgICAgICAgZy5zdHJva2UoKTtcblxuICAgICAgICB0aGlzLmNyZWF0ZVN0eWxlZExhYmVsKFxuICAgICAgICAgICAgYnRuLFxuICAgICAgICAgICAgY2FwdGlvbixcbiAgICAgICAgICAgIDAsXG4gICAgICAgICAgICAxLFxuICAgICAgICAgICAgZm9udFNpemUsXG4gICAgICAgICAgICBjYy5jb2xvcigyNTUsIDI0OCwgMjIyKSxcbiAgICAgICAgICAgIGNjLmNvbG9yKDI2LCAxMiwgNCwgMjU1KSxcbiAgICAgICAgICAgIDMuMlxuICAgICAgICApO1xuXG4gICAgICAgIHJldHVybiBidG47XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBiaW5kU2ltcGxlVGFwKGJ0bjogY2MuTm9kZSwgb25UYXA6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICAgICAgYnRuLm9uKFxuICAgICAgICAgICAgY2MuTm9kZS5FdmVudFR5cGUuVE9VQ0hfU1RBUlQsXG4gICAgICAgICAgICAoZTogY2MuRXZlbnQuRXZlbnRUb3VjaCkgPT4ge1xuICAgICAgICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgICAgICAgY2MudHdlZW4oYnRuKS50bygwLjA2LCB7IHNjYWxlOiAwLjkyIH0pLnN0YXJ0KCk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgdGhpc1xuICAgICAgICApO1xuICAgICAgICBidG4ub24oXG4gICAgICAgICAgICBjYy5Ob2RlLkV2ZW50VHlwZS5UT1VDSF9DQU5DRUwsXG4gICAgICAgICAgICAoZTogY2MuRXZlbnQuRXZlbnRUb3VjaCkgPT4ge1xuICAgICAgICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgICAgICAgY2MudHdlZW4oYnRuKS50bygwLjA4LCB7IHNjYWxlOiAxLjAgfSkuc3RhcnQoKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB0aGlzXG4gICAgICAgICk7XG4gICAgICAgIGJ0bi5vbihcbiAgICAgICAgICAgIGNjLk5vZGUuRXZlbnRUeXBlLlRPVUNIX0VORCxcbiAgICAgICAgICAgIChlOiBjYy5FdmVudC5FdmVudFRvdWNoKSA9PiB7XG4gICAgICAgICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICAgICAgICBjYy50d2VlbihidG4pLnRvKDAuMDgsIHsgc2NhbGU6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pLnN0YXJ0KCk7XG4gICAgICAgICAgICAgICAgb25UYXAoKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB0aGlzXG4gICAgICAgICk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBzcGF3bkNvaW5SYWluKHBhcmVudDogY2MuTm9kZSwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBjb2luRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL3BnX2NvaW4nKTtcbiAgICAgICAgaWYgKCFjb2luRnJhbWUpIHJldHVybjtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb3VudDsgYysrKSB7XG4gICAgICAgICAgICBjb25zdCBjb2luID0gbmV3IGNjLk5vZGUoJ1BnR29sZENvaW4nKTtcbiAgICAgICAgICAgIGNvaW4ucGFyZW50ID0gcGFyZW50O1xuICAgICAgICAgICAgY29uc3Qgc3RhcnRYID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjYwO1xuICAgICAgICAgICAgY29uc3Qgc3RhcnRZID0gNjYwICsgTWF0aC5yYW5kb20oKSAqIDUyMDtcbiAgICAgICAgICAgIGNvaW4uc2V0UG9zaXRpb24oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgICAgICAgY29uc3Qgc3ogPSA0NCArIE1hdGgucmFuZG9tKCkgKiAyODtcbiAgICAgICAgICAgIGNvaW4uc2V0Q29udGVudFNpemUoc3osIHN6KTtcblxuICAgICAgICAgICAgY29uc3QgY3MgPSBjb2luLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICAgICAgY3Muc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICAgICAgY3Muc3ByaXRlRnJhbWUgPSBjb2luRnJhbWU7XG5cbiAgICAgICAgICAgIGNvbnN0IGRyaWZ0WCA9IHN0YXJ0WCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MDtcbiAgICAgICAgICAgIGNjLnR3ZWVuKGNvaW4pXG4gICAgICAgICAgICAgICAgLmRlbGF5KE1hdGgucmFuZG9tKCkgKiAwLjkpXG4gICAgICAgICAgICAgICAgLnRvKFxuICAgICAgICAgICAgICAgICAgICAxLjUgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICAgICAgICAgICAgICB7IHg6IGRyaWZ0WCwgeTogLTcwMCwgYW5nbGU6IChNYXRoLnJhbmRvbSgpID4gMC41ID8gMSA6IC0xKSAqIDM2MCB9LFxuICAgICAgICAgICAgICAgICAgICB7IGVhc2luZzogJ3F1YWRJbicgfVxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgY2xlYXJPdmVybGF5KCk6IHZvaWQge1xuICAgICAgICBpZiAodGhpcy5fb3ZlcmxheU5vZGUgJiYgY2MuaXNWYWxpZCh0aGlzLl9vdmVybGF5Tm9kZSkpIHtcbiAgICAgICAgICAgIHRoaXMuX292ZXJsYXlOb2RlLmRlc3Ryb3koKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLl9vdmVybGF5Tm9kZSA9IG51bGw7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVTcGFya05vZGUoKTogY2MuTm9kZSB7XG4gICAgICAgIGNvbnN0IG4gPSBuZXcgY2MuTm9kZSgnR29sZFNwYXJrJyk7XG4gICAgICAgIGNvbnN0IGcgPSBuLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgIGcuZmlsbENvbG9yID0gY2MuQ29sb3IuV0hJVEU7XG4gICAgICAgIGcubW92ZVRvKDAsIDcpO1xuICAgICAgICBnLmxpbmVUbyg1LCAwKTtcbiAgICAgICAgZy5saW5lVG8oMCwgLTcpO1xuICAgICAgICBnLmxpbmVUbygtNSwgMCk7XG4gICAgICAgIGcuY2xvc2UoKTtcbiAgICAgICAgZy5maWxsKCk7XG4gICAgICAgIHJldHVybiBuO1xuICAgIH1cblxuICAgIHByb3RlY3RlZCBvbkRlc3Ryb3koKTogdm9pZCB7XG4gICAgICAgIHRoaXMuX3NwYXJrUG9vbC5jbGVhcigpO1xuICAgICAgICB0aGlzLmNsZWFyT3ZlcmxheSgpO1xuICAgIH1cbn1cbiJdfQ==