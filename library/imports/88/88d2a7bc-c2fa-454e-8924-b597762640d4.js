"use strict";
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