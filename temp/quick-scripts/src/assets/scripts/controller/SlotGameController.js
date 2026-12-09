"use strict";
cc._RF.push(module, 'e1b90/rohdEk4SdmmEZANaD', 'SlotGameController');
// scripts/controller/SlotGameController.ts

"use strict";
/**
 * SlotGameController.ts
 * Bộ điều khiển trung tâm (State Machine & Main Controller) của tựa game "Quyết Chiến Cao Bồi".
 *
 * Luồng State Machine chuẩn Casino:
 * IDLE -> SPINNING -> EVALUATING -> (nếu thắng) EXPLODING -> CASCADING -> tăng Multiplier -> EVALUATING ...
 *      -> (khi hết tổ hợp thắng) kiểm tra SCATTER Free Spins / Big Win -> quay về IDLE (hoặc tự quay tiếp nếu Auto/FreeSpins).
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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var WesternAudioSynth_1 = require("../audio/WesternAudioSynth");
var SlotConfig_1 = require("../config/SlotConfig");
var WaysEvaluator_1 = require("../core/WaysEvaluator");
var AssetRegistry_1 = require("../pool/AssetRegistry");
var SymbolPool_1 = require("../pool/SymbolPool");
var HexBoardView_1 = require("../view/HexBoardView");
var JackpotBar_1 = require("../view/JackpotBar");
var MultiplierWheel_1 = require("../view/MultiplierWheel");
var VfxManager_1 = require("../view/VfxManager");
var _a = cc._decorator, ccclass = _a.ccclass, property = _a.property;
var SlotGameController = /** @class */ (function (_super) {
    __extends(SlotGameController, _super);
    function SlotGameController() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        /** Cho phép Designer kéo thả Prefab SymbolNode tùy chỉnh nếu muốn (mặc định tự tạo tối ưu) */
        _this.customSymbolPrefab = null;
        // --- Dữ liệu trạng thái Game (Model & State) ---
        _this._state = SlotConfig_1.SlotState.IDLE;
        _this._grid = [];
        _this._balance = SlotConfig_1.SlotConfig.INITIAL_BALANCE;
        _this._betIndex = SlotConfig_1.SlotConfig.DEFAULT_BET_INDEX;
        _this._roundTotalWin = 0;
        _this._isTurbo = false;
        _this._isAutoSpin = false;
        _this._freeSpinsRemaining = 0;
        _this._isInFreeSpinsMode = false;
        // --- Các thành phần hiển thị (View Components) ---
        _this._jackpotBar = null;
        _this._multiplierWheel = null;
        _this._hexBoard = null;
        _this._vfxManager = null;
        // --- Các nhãn & nút HUD điều khiển ---
        _this._balanceLabel = null;
        _this._betLabel = null;
        _this._roundWinLabel = null;
        _this._marqueeLabel = null;
        _this._spinBtnNode = null;
        _this._turboSprite = null;
        _this._turboIndicator = null;
        _this._autoLabel = null;
        _this._freeSpinBadgeNode = null;
        _this._freeSpinCountLabel = null;
        _this._featureBuyNode = null;
        _this._featureBuyPriceLabel = null;
        _this._demoBigWinNode = null;
        _this._bottomDeckNode = null;
        return _this;
    }
    Object.defineProperty(SlotGameController.prototype, "currentBet", {
        get: function () {
            return SlotConfig_1.SlotConfig.BET_LEVELS[this._betIndex];
        },
        enumerable: false,
        configurable: true
    });
    // =========================================================================
    // VÒNG ĐỜI COMPONENT COCOS CREATOR
    // =========================================================================
    SlotGameController.prototype.onLoad = function () {
        // Bật độ phân giải Retina / HiDPI giúp toàn bộ chữ và hình ảnh sắc nét tối đa
        if (cc.view && cc.view.enableRetina) {
            cc.view.enableRetina(true);
        }
        var cam = cc.Camera.main;
        if (cam) {
            cam.backgroundColor = cc.color(24, 16, 10, 255);
        }
        // Phím tắt 'B' trên bàn phím để xem nhanh hiệu ứng BIG WIN (Bảng Gỗ Mũ Cao Bồi) bất kỳ lúc nào
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
    };
    SlotGameController.prototype.start = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // 1. Tải toàn bộ SpriteFrame từ assets/resources/
                    return [4 /*yield*/, AssetRegistry_1.AssetRegistry.preloadAll()];
                    case 1:
                        // 1. Tải toàn bộ SpriteFrame từ assets/resources/
                        _a.sent();
                        // 2. Khởi tạo Object Pool cho 48 SymbolNode
                        SymbolPool_1.SymbolPool.instance.init(this.customSymbolPrefab, 48);
                        // 3. Dựng toàn bộ cây giao diện chuẩn màn hình dọc 720x1280
                        this.buildFullPortraitScene();
                        // 4. Sinh bàn cờ khởi điểm và hiển thị lên 6 cột lục giác
                        this._grid = WaysEvaluator_1.WaysEvaluator.generateInitialGrid(false);
                        this._hexBoard.renderInitialGrid(this._grid);
                        this.refreshHudLabels();
                        this.setMarqueeText('Số nhân tăng gấp đôi sau mỗi lượt thắng!');
                        return [2 /*return*/];
                }
            });
        });
    };
    SlotGameController.prototype.onDestroy = function () {
        cc.systemEvent.off(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        SymbolPool_1.SymbolPool.instance.clear();
    };
    SlotGameController.prototype.onKeyDown = function (event) {
        if (event.keyCode === cc.macro.KEY.b && this._state === SlotConfig_1.SlotState.IDLE) {
            this.previewBigWinShowcase();
        }
    };
    SlotGameController.prototype.previewBigWinShowcase = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this._state !== SlotConfig_1.SlotState.IDLE)
                            return [2 /*return*/];
                        this._state = SlotConfig_1.SlotState.BIG_WIN_PRESENT;
                        WesternAudioSynth_1.WesternAudioSynth.playBigWinFanfare();
                        return [4 /*yield*/, this._vfxManager.showBigWinOverlay(28500.00, this.currentBet)];
                    case 1:
                        _a.sent();
                        this._state = SlotConfig_1.SlotState.IDLE;
                        return [2 /*return*/];
                }
            });
        });
    };
    // =========================================================================
    // XÂY DỰNG CÂY NODE GIAO DIỆN MÀN HÌNH DỌC (720 x 1280)
    // =========================================================================
    SlotGameController.prototype.buildFullPortraitScene = function () {
        var _this = this;
        // Lưu lại tọa độ các cụm UI phòng trường hợp Designer kéo chỉnh vị trí trực tiếp trên Scene Editor,
        // sau đó dọn các Node preview tĩnh để thay bằng hệ thống Component tương tác động (không bị nhân đôi Node!)
        var readPos = function (name, defX, defY) {
            var existing = _this.node.getChildByName(name);
            return existing ? cc.v2(existing.x, existing.y) : cc.v2(defX, defY);
        };
        var jpPos = readPos('JackpotBar', 0, 590);
        var multPos = readPos('MultiplierWheel', 0, 476);
        var boardPos = readPos('HexBoardContainer', 0, 82);
        var fbPos = readPos('BtnFeatureBuy', 264, -184);
        var bannerPos = readPos('WinMarqueeBanner', 0, -274);
        var walletPos = readPos('WalletInfoRow', 0, -354);
        var deckPos = readPos('BottomControlDeck', 0, -496);
        var childrenCopy = this.node.children.slice();
        for (var i = 0; i < childrenCopy.length; i++) {
            var ch = childrenCopy[i];
            if (ch.name !== 'Main Camera' && !ch.getComponent(cc.Camera)) {
                ch.removeFromParent();
                ch.destroy();
            }
        }
        // 1. Ảnh nền Thị Trấn / Quán Rượu Cao Bồi
        var bgNode = new cc.Node('WesternBackground');
        bgNode.parent = this.node;
        bgNode.setContentSize(720, 1280);
        var bgSpr = bgNode.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/bg_western');
        // 2. Thanh 4 Hũ Jackpot trên đỉnh
        var jpNode = new cc.Node('JackpotBar');
        jpNode.parent = this.node;
        jpNode.setPosition(jpPos);
        this._jackpotBar = jpNode.addComponent(JackpotBar_1.default);
        this._jackpotBar.buildUI(this.currentBet);
        // 3. Thanh Bảng Gỗ Cong Xoay Hệ Số Nhân x1 -> x1024
        var multNode = new cc.Node('MultiplierWheel');
        multNode.parent = this.node;
        multNode.setPosition(multPos);
        this._multiplierWheel = multNode.addComponent(MultiplierWheel_1.default);
        this._multiplierWheel.buildUI();
        // 4. Bàn Quay 6 Cột Lục Giác 3600 Ways
        var boardNode = new cc.Node('HexBoardContainer');
        boardNode.parent = this.node;
        boardNode.setPosition(boardPos);
        this._hexBoard = boardNode.addComponent(HexBoardView_1.default);
        this._hexBoard.buildBoard();
        // 5. Nút "TÍNH NĂNG MUA" (Feature Buy)
        this.buildFeatureBuyButton(fbPos);
        // 6. Huy hiệu đếm vòng Free Spins (ẩn ở Base Game, hiện sáng ở Free Spins)
        this.buildFreeSpinCounterBadge();
        // 7. Bảng Gỗ Thông Báo & Móng Ngựa Vàng
        this.buildMarqueeWinBanner(bannerPos);
        // 8. Thanh Ví Tiền - Tiền Thắng Lượt - Mức Cược
        this.buildWalletAndBetRow(walletPos);
        // 9. Bàn Điều Khiển Phía Dưới: Turbo | Trừ Cược | SPIN | Cộng Cược | Auto
        this.buildBottomControlDeck(deckPos);
        // 10. Lớp Hiệu ứng VFX & Popup Thắng Lớn trên cùng
        var vfxNode = new cc.Node('VfxLayer');
        vfxNode.parent = this.node;
        this._vfxManager = vfxNode.addComponent(VfxManager_1.default);
    };
    SlotGameController.prototype.buildFeatureBuyButton = function (pos) {
        var _this = this;
        if (pos === void 0) { pos = cc.v2(264, -184); }
        var fbNode = new cc.Node('BtnFeatureBuy');
        fbNode.parent = this.node;
        fbNode.setPosition(pos);
        fbNode.setContentSize(172, 74);
        this._featureBuyNode = fbNode;
        var spr = fbNode.addComponent(cc.Sprite);
        spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/feature_buy_btn');
        var lblNode = new cc.Node('FbLabel');
        lblNode.parent = fbNode;
        lblNode.x = 6;
        lblNode.y = 11;
        lblNode.color = cc.color(255, 232, 148);
        var lbl = lblNode.addComponent(cc.Label);
        lbl.fontFamily = 'Segoe UI';
        lbl.string = 'TÍNH NĂNG MUA';
        lbl.fontSize = 14;
        lbl.lineHeight = 18;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var out = lblNode.addComponent(cc.LabelOutline);
        out.color = cc.color(42, 18, 6, 255);
        out.width = 2.2;
        // Nhãn giá Mua Hũ tương ứng trực tiếp với mức cược hiện tại (75x Bet)
        var priceNode = new cc.Node('FbPriceLbl');
        priceNode.parent = fbNode;
        priceNode.x = 6;
        priceNode.y = -13;
        priceNode.color = cc.color(170, 255, 160);
        this._featureBuyPriceLabel = priceNode.addComponent(cc.Label);
        this._featureBuyPriceLabel.fontFamily = 'Segoe UI';
        this._featureBuyPriceLabel.fontSize = 17;
        this._featureBuyPriceLabel.lineHeight = 20;
        this._featureBuyPriceLabel.enableBold = true;
        this._featureBuyPriceLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._featureBuyPriceLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var pOut = priceNode.addComponent(cc.LabelOutline);
        pOut.color = cc.color(20, 32, 14, 255);
        pOut.width = 2.2;
        this.bindButtonScaleFeedback(fbNode, function () { return _this.onFeatureBuyClicked(); });
        // Nút nhỏ góc trái dưới bàn lục giác để test nhanh màn hình BIG WIN (28,500.00) đúng mẫu Ảnh 1
        var demoBw = new cc.Node('BtnDemoBigWin');
        demoBw.parent = this.node;
        demoBw.setPosition(-262, -214);
        demoBw.setContentSize(148, 42);
        this._demoBigWinNode = demoBw;
        var dg = demoBw.addComponent(cc.Graphics);
        dg.fillColor = cc.color(78, 42, 18, 228);
        dg.roundRect(-74, -21, 148, 42, 10);
        dg.fill();
        dg.lineWidth = 2;
        dg.strokeColor = cc.color(238, 194, 98, 240);
        dg.roundRect(-74, -21, 148, 42, 10);
        dg.stroke();
        var dTxt = new cc.Node('DemoLbl');
        dTxt.parent = demoBw;
        dTxt.y = 0;
        dTxt.color = cc.color(255, 228, 132);
        var dLbl = dTxt.addComponent(cc.Label);
        dLbl.fontFamily = 'Segoe UI';
        dLbl.string = '★ XEM BIG WIN';
        dLbl.fontSize = 15;
        dLbl.lineHeight = 19;
        dLbl.enableBold = true;
        dLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        dLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        this.bindButtonScaleFeedback(demoBw, function () { return _this.previewBigWinShowcase(); });
    };
    /**
     * Bảng gỗ đếm VÒNG QUAY MIỄN PHÍ CÒN LẠI phong cách Ảnh 2:
     * Tự động thay thế cụm nút Spin ở quầy gỗ phía dưới (`y = -496`) khi đang trong chế độ Free Spins!
     */
    SlotGameController.prototype.buildFreeSpinCounterBadge = function () {
        var panel = new cc.Node('FreeSpinCounterPanel');
        panel.parent = this.node;
        panel.setPosition(0, -496);
        panel.setContentSize(660, 176);
        panel.active = false;
        this._freeSpinBadgeNode = panel;
        var bgSpr = panel.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/freespin_counter_panel');
        // Cụm chữ bên trái: "VÒNG QUAY MIỄN" / "PHÍ CÒN LẠI:" màu vàng đồng dập nổi 3D như Ảnh 2
        var txtNode = new cc.Node('FsTitleLabel');
        txtNode.parent = panel;
        txtNode.setPosition(-96, 2);
        txtNode.color = cc.color(238, 188, 92);
        var tLbl = txtNode.addComponent(cc.Label);
        tLbl.fontFamily = 'Segoe UI';
        tLbl.string = 'VÒNG QUAY MIỄN\nPHÍ CÒN LẠI:';
        tLbl.fontSize = 31;
        tLbl.lineHeight = 40;
        tLbl.enableBold = true;
        tLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        tLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var tOut = txtNode.addComponent(cc.LabelOutline);
        tOut.color = cc.color(42, 16, 4, 255);
        tOut.width = 4.2;
        var tSh = txtNode.addComponent(cc.LabelShadow);
        tSh.color = cc.color(18, 6, 2, 235);
        tSh.offset = cc.v2(0, -4);
        tSh.blur = 3;
        // Con số lượt quay còn lại KHỔNG LỒ dập nổi vàng kim bên phải (như số 8 trong Ảnh 2!)
        var numNode = new cc.Node('FsBigCountLbl');
        numNode.parent = panel;
        numNode.setPosition(174, 2);
        numNode.color = cc.color(255, 224, 108);
        this._freeSpinCountLabel = numNode.addComponent(cc.Label);
        this._freeSpinCountLabel.fontFamily = 'Segoe UI';
        this._freeSpinCountLabel.string = '10';
        this._freeSpinCountLabel.fontSize = 96;
        this._freeSpinCountLabel.lineHeight = 104;
        this._freeSpinCountLabel.enableBold = true;
        this._freeSpinCountLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._freeSpinCountLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var nOut = numNode.addComponent(cc.LabelOutline);
        nOut.color = cc.color(68, 28, 6, 255);
        nOut.width = 6.5;
        var nSh = numNode.addComponent(cc.LabelShadow);
        nSh.color = cc.color(20, 8, 2, 245);
        nSh.offset = cc.v2(0, -6);
        nSh.blur = 4;
    };
    SlotGameController.prototype.buildMarqueeWinBanner = function (pos) {
        if (pos === void 0) { pos = cc.v2(0, -274); }
        var bannerNode = new cc.Node('WinMarqueeBanner');
        bannerNode.parent = this.node;
        bannerNode.setPosition(pos);
        bannerNode.setContentSize(640, 92);
        var spr = bannerNode.addComponent(cc.Sprite);
        spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/win_banner');
        var txtNode = new cc.Node('MarqueeText');
        txtNode.parent = bannerNode;
        txtNode.y = -8;
        txtNode.color = cc.color(255, 236, 188);
        this._marqueeLabel = txtNode.addComponent(cc.Label);
        this._marqueeLabel.fontFamily = 'Segoe UI';
        this._marqueeLabel.overflow = cc.Label.Overflow.NONE;
        this._marqueeLabel.fontSize = 20;
        this._marqueeLabel.lineHeight = 26;
        this._marqueeLabel.enableBold = true;
        this._marqueeLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._marqueeLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        var out = txtNode.addComponent(cc.LabelOutline);
        out.color = cc.color(36, 16, 6, 255);
        out.width = 2.4;
    };
    SlotGameController.prototype.buildWalletAndBetRow = function (pos) {
        if (pos === void 0) { pos = cc.v2(0, -354); }
        var rowNode = new cc.Node('WalletInfoRow');
        rowNode.parent = this.node;
        rowNode.setPosition(pos);
        // 1. Khung Số Dư Ví (bên trái) - dùng đúng sticker ui_khung_so_du.png đã làm sạch nền chữ
        var balBox = new cc.Node('BalancePill');
        balBox.parent = rowNode;
        balBox.setPosition(-224, 0);
        balBox.setContentSize(218, 46);
        var balSpr = balBox.addComponent(cc.Sprite);
        balSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        balSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_khung_so_du');
        var balTxt = new cc.Node('BalanceLabel');
        balTxt.parent = balBox;
        balTxt.x = 16;
        balTxt.y = 0;
        balTxt.color = cc.color(255, 228, 138);
        this._balanceLabel = balTxt.addComponent(cc.Label);
        this._balanceLabel.fontFamily = 'Segoe UI';
        this._balanceLabel.fontSize = 18;
        this._balanceLabel.lineHeight = 22;
        this._balanceLabel.enableBold = true;
        this._balanceLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._balanceLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        // 2. Ô Tiền Thắng Lượt Quay ở chính giữa
        var winBox = new cc.Node('RoundWinPill');
        winBox.parent = rowNode;
        winBox.setPosition(0, 0);
        var wg = winBox.addComponent(cc.Graphics);
        wg.fillColor = cc.color(74, 54, 34, 238);
        wg.roundRect(-96, -23, 192, 46, 23);
        wg.fill();
        wg.lineWidth = 2;
        wg.strokeColor = cc.color(208, 166, 94, 220);
        wg.roundRect(-96, -23, 192, 46, 23);
        wg.stroke();
        var winTxt = new cc.Node('RoundWinLabel');
        winTxt.parent = winBox;
        winTxt.x = 0;
        winTxt.y = 0;
        winTxt.color = cc.color(165, 245, 148);
        this._roundWinLabel = winTxt.addComponent(cc.Label);
        this._roundWinLabel.fontFamily = 'Segoe UI';
        this._roundWinLabel.fontSize = 18;
        this._roundWinLabel.lineHeight = 22;
        this._roundWinLabel.enableBold = true;
        this._roundWinLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._roundWinLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        // 3. Khung Mức Cược (bên phải) - dùng đúng sticker ui_muc_cuoc.png
        var betBox = new cc.Node('BetPill');
        betBox.parent = rowNode;
        betBox.setPosition(224, 0);
        betBox.setContentSize(218, 46);
        var betSpr = betBox.addComponent(cc.Sprite);
        betSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        betSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_muc_cuoc');
        var betTxt = new cc.Node('BetLabel');
        betTxt.parent = betBox;
        betTxt.x = -16;
        betTxt.y = 0;
        betTxt.color = cc.color(255, 228, 138);
        this._betLabel = betTxt.addComponent(cc.Label);
        this._betLabel.fontFamily = 'Segoe UI';
        this._betLabel.fontSize = 18;
        this._betLabel.lineHeight = 22;
        this._betLabel.enableBold = true;
        this._betLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._betLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
    };
    SlotGameController.prototype.buildBottomControlDeck = function (pos) {
        var _this = this;
        if (pos === void 0) { pos = cc.v2(0, -496); }
        var deck = new cc.Node('BottomControlDeck');
        deck.parent = this.node;
        deck.setPosition(pos);
        this._bottomDeckNode = deck;
        // 1. Nút TURBO (Tăng tốc) - tự đổi giữa icon có gạch (TẮT) và tia sét vàng không gạch (BẬT)
        var btnTurbo = new cc.Node('BtnTurbo');
        btnTurbo.parent = deck;
        btnTurbo.setPosition(-258, 0);
        btnTurbo.setContentSize(74, 74);
        var turboSpr = btnTurbo.addComponent(cc.Sprite);
        turboSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        turboSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame(this._isTurbo ? 'ui/ui_nut_tang_toc_on' : 'ui/ui_nut_tang_toc');
        this._turboSprite = turboSpr;
        // Vòng sáng vàng báo hiệu khi bật Turbo
        var turboRing = new cc.Node('TurboActiveRing');
        turboRing.parent = btnTurbo;
        turboRing.active = false;
        var trg = turboRing.addComponent(cc.Graphics);
        trg.lineWidth = 4;
        trg.strokeColor = cc.color(255, 218, 75, 255);
        trg.circle(0, 0, 39);
        trg.stroke();
        this._turboIndicator = turboRing;
        this.bindButtonScaleFeedback(btnTurbo, function () { return _this.onToggleTurbo(); });
        // 2. Nút Giảm Cược (-) - dùng sticker ui_nut_tru.png
        var btnMinus = new cc.Node('BtnBetMinus');
        btnMinus.parent = deck;
        btnMinus.setPosition(-142, 0);
        btnMinus.setContentSize(72, 72);
        var minusSpr = btnMinus.addComponent(cc.Sprite);
        minusSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        minusSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_nut_tru');
        this.bindButtonScaleFeedback(btnMinus, function () { return _this.onAdjustBet(-1); });
        // 3. Nút SPIN Chính Giữa - dùng sticker ui_nut_quay.png
        var btnSpin = new cc.Node('BtnSpinMain');
        btnSpin.parent = deck;
        btnSpin.setPosition(0, 0);
        btnSpin.setContentSize(148, 148);
        var spinSpr = btnSpin.addComponent(cc.Sprite);
        spinSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spinSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_nut_quay');
        this._spinBtnNode = btnSpin;
        this.bindButtonScaleFeedback(btnSpin, function () { return _this.onSpinButtonClicked(); });
        // 4. Nút Tăng Cược (+) - dùng sticker ui_nut_cong.png
        var btnPlus = new cc.Node('BtnBetPlus');
        btnPlus.parent = deck;
        btnPlus.setPosition(142, 0);
        btnPlus.setContentSize(72, 72);
        var plusSpr = btnPlus.addComponent(cc.Sprite);
        plusSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        plusSpr.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_nut_cong');
        this.bindButtonScaleFeedback(btnPlus, function () { return _this.onAdjustBet(1); });
        // 5. Nút AUTO SPIN (Tự động quay) đồng bộ phong cách tròn viền đồng bên phải
        var btnAuto = new cc.Node('BtnAutoSpin');
        btnAuto.parent = deck;
        btnAuto.setPosition(258, 0);
        btnAuto.setContentSize(74, 74);
        var ag = btnAuto.addComponent(cc.Graphics);
        ag.fillColor = cc.color(46, 52, 46, 245);
        ag.circle(0, 0, 36);
        ag.fill();
        ag.lineWidth = 2.5;
        ag.strokeColor = cc.color(205, 168, 96, 225);
        ag.circle(0, 0, 36);
        ag.stroke();
        var autoTxt = new cc.Node('AutoLbl');
        autoTxt.parent = btnAuto;
        autoTxt.y = 0;
        autoTxt.color = cc.color(242, 232, 210);
        this._autoLabel = autoTxt.addComponent(cc.Label);
        this._autoLabel.fontFamily = 'Segoe UI';
        this._autoLabel.string = 'AUTO';
        this._autoLabel.fontSize = 17;
        this._autoLabel.lineHeight = 22;
        this._autoLabel.enableBold = true;
        this._autoLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._autoLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        this.bindButtonScaleFeedback(btnAuto, function () { return _this.onToggleAutoSpin(); });
    };
    // =========================================================================
    // XỬ LÝ SỰ KIỆN TƯƠNG TÁC NGƯỜI CHƠI
    // =========================================================================
    SlotGameController.prototype.onSpinButtonClicked = function () {
        if (this._state !== SlotConfig_1.SlotState.IDLE) {
            return;
        }
        this.executeSpinRound(false);
    };
    SlotGameController.prototype.onAdjustBet = function (delta) {
        if (this._state !== SlotConfig_1.SlotState.IDLE || this._isInFreeSpinsMode) {
            return;
        }
        WesternAudioSynth_1.WesternAudioSynth.playUiClick();
        var nextIdx = Math.max(0, Math.min(SlotConfig_1.SlotConfig.BET_LEVELS.length - 1, this._betIndex + delta));
        if (nextIdx !== this._betIndex) {
            this._betIndex = nextIdx;
            this._jackpotBar.setBetAmount(this.currentBet);
            this.refreshHudLabels();
        }
    };
    SlotGameController.prototype.onToggleTurbo = function () {
        WesternAudioSynth_1.WesternAudioSynth.playUiClick();
        this._isTurbo = !this._isTurbo;
        if (this._turboSprite) {
            this._turboSprite.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame(this._isTurbo ? 'ui/ui_nut_tang_toc_on' : 'ui/ui_nut_tang_toc');
        }
        if (this._turboIndicator) {
            this._turboIndicator.active = this._isTurbo;
        }
        this.setMarqueeText(this._isTurbo ? 'Đã BẬT chế độ Quay Siêu Tốc (Turbo)!' : 'Đã TẮT chế độ Quay Siêu Tốc.');
    };
    SlotGameController.prototype.onToggleAutoSpin = function () {
        WesternAudioSynth_1.WesternAudioSynth.playUiClick();
        this._isAutoSpin = !this._isAutoSpin;
        if (this._autoLabel) {
            this._autoLabel.string = this._isAutoSpin ? 'DỪNG' : 'AUTO';
            this._autoLabel.node.color = this._isAutoSpin ? cc.color(255, 214, 78) : cc.color(242, 232, 210);
        }
        if (this._isAutoSpin && this._state === SlotConfig_1.SlotState.IDLE) {
            this.executeSpinRound(false);
        }
    };
    SlotGameController.prototype.onFeatureBuyClicked = function () {
        return __awaiter(this, void 0, Promise, function () {
            var modalResult;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this._state !== SlotConfig_1.SlotState.IDLE || this._isInFreeSpinsMode) {
                            return [2 /*return*/];
                        }
                        // Tạm tắt Auto Spin nếu đang bật để người chơi xác nhận mua hũ an toàn
                        if (this._isAutoSpin) {
                            this._isAutoSpin = false;
                            if (this._autoLabel) {
                                this._autoLabel.string = 'AUTO';
                                this._autoLabel.node.color = cc.color(242, 232, 210);
                            }
                        }
                        WesternAudioSynth_1.WesternAudioSynth.playUiClick();
                        // Tạm khóa state để chặn nhấn quay trong lúc hộp thoại xác nhận đang mở
                        this._state = SlotConfig_1.SlotState.FREE_SPIN_INTRO;
                        return [4 /*yield*/, this._vfxManager.showFeatureBuyConfirmModal(this._betIndex, this._balance, function (newBetIdx) {
                                _this._betIndex = newBetIdx;
                                _this._jackpotBar.setBetAmount(_this.currentBet);
                                _this.refreshHudLabels();
                            })];
                    case 1:
                        modalResult = _a.sent();
                        this._state = SlotConfig_1.SlotState.IDLE;
                        // Chỉ khi người chơi nhấn nút "ĐỒNG Ý" mới tiến hành trừ tiền mua hũ và quay Scatter!
                        if (modalResult.confirmed) {
                            this._betIndex = modalResult.selectedBetIndex;
                            this._jackpotBar.setBetAmount(this.currentBet);
                            this.refreshHudLabels();
                            this.executeSpinRound(true);
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    // =========================================================================
    // VÒNG LẶP CỐT LÕI: SPIN -> EVALUATE 3600 WAYS -> EXPLODE/WILD -> CASCADE
    // =========================================================================
    SlotGameController.prototype.executeSpinRound = function (isFeatureBuy) {
        return __awaiter(this, void 0, Promise, function () {
            var cost, startMultIdx, cascadeStep, currentMult, evalResult, mainWin, symName, holdTime, i, c, symId, hex, wPos, i, c, wPos, cascadeData, finalCheck, isRetrigger;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // 1. Trừ tiền cược (hoặc trừ lượt Free Spin)
                        if (this._isInFreeSpinsMode && this._freeSpinsRemaining > 0) {
                            this._freeSpinsRemaining--;
                            this.updateFreeSpinBadge();
                        }
                        else {
                            cost = isFeatureBuy
                                ? WaysEvaluator_1.WaysEvaluator.roundCurrency(this.currentBet * SlotConfig_1.SlotConfig.FEATURE_BUY_COST_MULT)
                                : this.currentBet;
                            if (this._balance < cost) {
                                this._isAutoSpin = false;
                                if (this._autoLabel)
                                    this._autoLabel.string = 'AUTO';
                                this.setMarqueeText('Số dư không đủ, vui lòng giảm mức cược!');
                                return [2 /*return*/];
                            }
                            this._balance = WaysEvaluator_1.WaysEvaluator.roundCurrency(this._balance - cost);
                            this._roundTotalWin = 0;
                        }
                        startMultIdx = this._isInFreeSpinsMode
                            ? SlotConfig_1.SlotConfig.FREESPIN_START_MULTIPLIER_IDX
                            : SlotConfig_1.SlotConfig.BASE_START_MULTIPLIER_IDX;
                        this._multiplierWheel.resetToIndex(startMultIdx, true);
                        this.refreshHudLabels();
                        // 3. Chuyển sang trạng thái SPINNING
                        this._state = SlotConfig_1.SlotState.SPINNING;
                        WesternAudioSynth_1.WesternAudioSynth.playSpinStart();
                        this.animateSpinButtonRotation(true);
                        this.setMarqueeText(isFeatureBuy
                            ? 'Đang săn Kho Vàng SCATTER kích hoạt Free Spins...'
                            : '3600 ĐƯỜNG THẮNG - Chúc Cao Bồi Đại Thắng!');
                        // Sinh bàn cờ mới và thả rơi 6 cột lục giác (tự chớp sáng & rơi chậm dần nếu ra >= 2 SCATTER!)
                        this._grid = WaysEvaluator_1.WaysEvaluator.generateInitialGrid(isFeatureBuy);
                        return [4 /*yield*/, this._hexBoard.playSpinAllColumns(this._grid, this._isTurbo, function (col) {
                                WesternAudioSynth_1.WesternAudioSynth.playReelLand(col);
                            }, function () {
                                _this.setMarqueeText('★ Đã có 2 SCATTER! Hồi hộp săn Kho Vàng thứ 3...');
                            })];
                    case 1:
                        _a.sent();
                        this.animateSpinButtonRotation(false);
                        cascadeStep = 0;
                        _a.label = 2;
                    case 2:
                        if (!true) return [3 /*break*/, 6];
                        this._state = SlotConfig_1.SlotState.EVALUATING;
                        currentMult = this._multiplierWheel.currentMultiplier;
                        evalResult = WaysEvaluator_1.WaysEvaluator.evaluate(this._grid, this.currentBet, currentMult);
                        // Không còn tổ hợp nào thắng -> kết thúc chuỗi Cascade!
                        if (!evalResult.hasWin) {
                            return [3 /*break*/, 6];
                        }
                        cascadeStep++;
                        // 4a. Cộng tiền thắng của bước nổ hiện tại & phát sáng các ô thắng
                        this._roundTotalWin = WaysEvaluator_1.WaysEvaluator.roundCurrency(this._roundTotalWin + evalResult.totalMultipliedWin);
                        this._balance = WaysEvaluator_1.WaysEvaluator.roundCurrency(this._balance + evalResult.totalMultipliedWin);
                        this.refreshHudLabels();
                        this._hexBoard.highlightWinCells(evalResult);
                        this._multiplierWheel.pulseActiveSlot();
                        mainWin = evalResult.winDetails[0];
                        symName = SlotConfig_1.SlotConfig.SYMBOLS[mainWin.symbolId].nameVi;
                        this.setMarqueeText(symName + " (" + mainWin.waysCount + " \u0110\u01B0\u1EDDng) x" + currentMult + " = +\u0111" + evalResult.totalMultipliedWin.toFixed(2) + "!");
                        this._vfxManager.spawnFloatingWinPopup(evalResult.totalMultipliedWin, currentMult);
                        holdTime = this._isTurbo
                            ? SlotConfig_1.SlotConfig.TIMING.TURBO.winHighlightHold
                            : SlotConfig_1.SlotConfig.TIMING.NORMAL.winHighlightHold;
                        return [4 /*yield*/, this.waitSeconds(holdTime)];
                    case 3:
                        _a.sent();
                        // 4b. Pha EXPLODING: Nổ tung các ô thắng thường & Biến hình Khung Vàng -> WILD!
                        this._state = SlotConfig_1.SlotState.EXPLODING;
                        WesternAudioSynth_1.WesternAudioSynth.playCascadeExplode(cascadeStep);
                        if (evalResult.goldToWildCells.length > 0) {
                            WesternAudioSynth_1.WesternAudioSynth.playWildMorph();
                        }
                        // Bắn tia lửa VFX tại từng ô nổ & tia sao vàng tại từng ô hóa WILD
                        for (i = 0; i < evalResult.explodeCells.length; i++) {
                            c = evalResult.explodeCells[i];
                            symId = this._grid[c.col][c.row].symbolId;
                            hex = SlotConfig_1.SlotConfig.SYMBOLS[symId].glowColorHex;
                            wPos = this._hexBoard.getCellWorldPos(c.col, c.row);
                            this._vfxManager.spawnCellExplosion(wPos, hex);
                        }
                        for (i = 0; i < evalResult.goldToWildCells.length; i++) {
                            c = evalResult.goldToWildCells[i];
                            wPos = this._hexBoard.getCellWorldPos(c.col, c.row);
                            this._vfxManager.spawnWildMorphFlash(wPos);
                        }
                        if (currentMult >= 4 || cascadeStep >= 2) {
                            this._vfxManager.shakeTarget(this._hexBoard.node, Math.min(12, 4 + cascadeStep * 2));
                        }
                        return [4 /*yield*/, this._hexBoard.playExplodeAndWildMorph(evalResult, this._isTurbo)];
                    case 4:
                        _a.sent();
                        // 4c. Pha CASCADING: Cập nhật mảng logic 2D và thả rơi biểu tượng phía trên + sinh mới
                        this._state = SlotConfig_1.SlotState.CASCADING;
                        cascadeData = WaysEvaluator_1.WaysEvaluator.applyCascadeToGrid(this._grid, evalResult);
                        // Đồng thời xoay Thanh Multiplier sang mốc nhân đôi tiếp theo (x1 -> x2 -> x4 ... -> x1024)
                        WesternAudioSynth_1.WesternAudioSynth.playMultiplierUp(this._multiplierWheel.currentIndex + 1);
                        return [4 /*yield*/, Promise.all([
                                this._hexBoard.playCascadeAllColumns(cascadeData, this._isTurbo),
                                this._multiplierWheel.advanceNext(this._isTurbo),
                            ])];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 2];
                    case 6:
                        this._hexBoard.clearAllHighlights();
                        finalCheck = WaysEvaluator_1.WaysEvaluator.evaluate(this._grid, this.currentBet, 1);
                        if (!(finalCheck.triggeredFreeSpins > 0)) return [3 /*break*/, 8];
                        this._state = SlotConfig_1.SlotState.FREE_SPIN_INTRO;
                        WesternAudioSynth_1.WesternAudioSynth.playBigWinFanfare();
                        isRetrigger = this._isInFreeSpinsMode;
                        this._freeSpinsRemaining += finalCheck.triggeredFreeSpins;
                        this._isInFreeSpinsMode = true;
                        this.updateFreeSpinBadge();
                        return [4 /*yield*/, this._vfxManager.showFreeSpinsPoster(finalCheck.triggeredFreeSpins, isRetrigger)];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        if (!(!this._isInFreeSpinsMode && this._roundTotalWin >= this.currentBet * 10)) return [3 /*break*/, 10];
                        this._state = SlotConfig_1.SlotState.BIG_WIN_PRESENT;
                        WesternAudioSynth_1.WesternAudioSynth.playBigWinFanfare();
                        return [4 /*yield*/, this._vfxManager.showBigWinOverlay(this._roundTotalWin, this.currentBet)];
                    case 9:
                        _a.sent();
                        _a.label = 10;
                    case 10:
                        if (!(this._isInFreeSpinsMode && this._freeSpinsRemaining <= 0)) return [3 /*break*/, 13];
                        this._isInFreeSpinsMode = false;
                        this.updateFreeSpinBadge();
                        if (!(this._roundTotalWin > 0)) return [3 /*break*/, 12];
                        this._state = SlotConfig_1.SlotState.BIG_WIN_PRESENT;
                        WesternAudioSynth_1.WesternAudioSynth.playBigWinFanfare();
                        return [4 /*yield*/, this._vfxManager.showBigWinOverlay(this._roundTotalWin, this.currentBet)];
                    case 11:
                        _a.sent();
                        _a.label = 12;
                    case 12:
                        this._multiplierWheel.resetToIndex(SlotConfig_1.SlotConfig.BASE_START_MULTIPLIER_IDX, true);
                        this.setMarqueeText('Kết thúc Vòng Quay Miễn Phí! Sẵn sàng lượt săn mới.');
                        return [3 /*break*/, 14];
                    case 13:
                        if (this._roundTotalWin > 0 && !this._isInFreeSpinsMode) {
                            this.setMarqueeText("T\u1ED5ng th\u1EAFng l\u01B0\u1EE3t n\u00E0y: \u0111" + this._roundTotalWin.toFixed(2) + "!");
                        }
                        _a.label = 14;
                    case 14:
                        // 7. Đưa State Machine về IDLE (hoặc tự động quay tiếp nếu còn Free Spins / đang bật Auto)
                        this._state = SlotConfig_1.SlotState.IDLE;
                        if (!(this._isInFreeSpinsMode && this._freeSpinsRemaining > 0)) return [3 /*break*/, 16];
                        return [4 /*yield*/, this.waitSeconds(this._isTurbo ? 0.22 : 0.45)];
                    case 15:
                        _a.sent();
                        this.executeSpinRound(false);
                        return [3 /*break*/, 18];
                    case 16:
                        if (!this._isAutoSpin) return [3 /*break*/, 18];
                        return [4 /*yield*/, this.waitSeconds(this._isTurbo ? 0.20 : 0.42)];
                    case 17:
                        _a.sent();
                        if (this._isAutoSpin && this._state === SlotConfig_1.SlotState.IDLE) {
                            this.executeSpinRound(false);
                        }
                        _a.label = 18;
                    case 18: return [2 /*return*/];
                }
            });
        });
    };
    // =========================================================================
    // CÁC HÀM BỔ TRỢ GIAO DIỆN HUD
    // =========================================================================
    SlotGameController.prototype.refreshHudLabels = function () {
        if (this._balanceLabel) {
            this._balanceLabel.string = "\u0111" + VfxManager_1.default.formatCommaNumber(this._balance);
        }
        if (this._betLabel) {
            this._betLabel.string = "\u0111" + VfxManager_1.default.formatCommaNumber(this.currentBet);
        }
        if (this._roundWinLabel) {
            this._roundWinLabel.string = "\u0111" + VfxManager_1.default.formatCommaNumber(this._roundTotalWin);
        }
        if (this._featureBuyPriceLabel) {
            var buyCost = WaysEvaluator_1.WaysEvaluator.roundCurrency(this.currentBet * SlotConfig_1.SlotConfig.FEATURE_BUY_COST_MULT);
            this._featureBuyPriceLabel.string = "\u0111" + VfxManager_1.default.formatCommaNumber(buyCost);
        }
    };
    SlotGameController.prototype.updateFreeSpinBadge = function () {
        if (!this._freeSpinBadgeNode || !this._freeSpinCountLabel)
            return;
        var inFs = this._isInFreeSpinsMode;
        // Khi vào Free Spins: Ẩn cụm nút Spin/Cược & nút Mua Hũ/Demo, thay bằng bảng gỗ "VÒNG QUAY MIỄN PHÍ CÒN LẠI" như Ảnh 2!
        this._freeSpinBadgeNode.active = inFs;
        if (this._bottomDeckNode) {
            this._bottomDeckNode.active = !inFs;
        }
        if (this._featureBuyNode) {
            this._featureBuyNode.active = !inFs;
        }
        if (this._demoBigWinNode) {
            this._demoBigWinNode.active = !inFs;
        }
        this._freeSpinCountLabel.string = "" + this._freeSpinsRemaining;
        if (inFs) {
            cc.Tween.stopAllByTarget(this._freeSpinCountLabel.node);
            this._freeSpinCountLabel.node.scale = 1.24;
            cc.tween(this._freeSpinCountLabel.node)
                .to(0.22, { scale: 1.0 }, { easing: 'backOut' })
                .start();
        }
    };
    SlotGameController.prototype.setMarqueeText = function (msg) {
        if (this._marqueeLabel) {
            this._marqueeLabel.string = msg;
            // Tự động co tỷ lệ nhẹ nếu câu thông báo dài để luôn gọn đẹp trong khung 560px
            var estWidth = msg.length * 11.2;
            var scale = estWidth > 540 ? Math.max(0.74, 540 / estWidth) : 1.0;
            this._marqueeLabel.node.scale = scale;
        }
    };
    SlotGameController.prototype.animateSpinButtonRotation = function (spinning) {
        if (!this._spinBtnNode)
            return;
        cc.Tween.stopAllByTarget(this._spinBtnNode);
        if (spinning) {
            cc.tween(this._spinBtnNode)
                .repeatForever(cc.tween().by(0.55, { angle: -360 }))
                .start();
        }
        else {
            this._spinBtnNode.angle = 0;
        }
    };
    SlotGameController.prototype.bindButtonScaleFeedback = function (node, callback) {
        node.on(cc.Node.EventType.TOUCH_START, function () {
            cc.tween(node).to(0.06, { scale: 0.91 }).start();
        }, this);
        node.on(cc.Node.EventType.TOUCH_CANCEL, function () {
            cc.tween(node).to(0.08, { scale: 1.0 }).start();
        }, this);
        node.on(cc.Node.EventType.TOUCH_END, function () {
            cc.tween(node).to(0.08, { scale: 1.0 }, { easing: 'backOut' }).start();
            callback();
        }, this);
    };
    SlotGameController.prototype.waitSeconds = function (sec) {
        var _this = this;
        return new Promise(function (resolve) {
            _this.scheduleOnce(function () { return resolve(); }, sec);
        });
    };
    __decorate([
        property(cc.Prefab)
    ], SlotGameController.prototype, "customSymbolPrefab", void 0);
    SlotGameController = __decorate([
        ccclass
    ], SlotGameController);
    return SlotGameController;
}(cc.Component));
exports.default = SlotGameController;

cc._RF.pop();