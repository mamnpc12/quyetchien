
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/controller/SlotGameController.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcY29udHJvbGxlclxcU2xvdEdhbWVDb250cm9sbGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7Ozs7OztHQU9HOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFFSCxnRUFBK0Q7QUFDL0QsbURBSzhCO0FBQzlCLHVEQUFzRDtBQUN0RCx1REFBc0Q7QUFDdEQsaURBQWdEO0FBQ2hELHFEQUFnRDtBQUNoRCxpREFBNEM7QUFDNUMsMkRBQXNEO0FBQ3RELGlEQUE0QztBQUV0QyxJQUFBLEtBQXdCLEVBQUUsQ0FBQyxVQUFVLEVBQW5DLE9BQU8sYUFBQSxFQUFFLFFBQVEsY0FBa0IsQ0FBQztBQUc1QztJQUFnRCxzQ0FBWTtJQUE1RDtRQUFBLHFFQSsyQkM7UUE5MkJHLDhGQUE4RjtRQUV2Rix3QkFBa0IsR0FBYyxJQUFJLENBQUM7UUFFNUMsa0RBQWtEO1FBQzFDLFlBQU0sR0FBYyxzQkFBUyxDQUFDLElBQUksQ0FBQztRQUNuQyxXQUFLLEdBQWtCLEVBQUUsQ0FBQztRQUMxQixjQUFRLEdBQVcsdUJBQVUsQ0FBQyxlQUFlLENBQUM7UUFDOUMsZUFBUyxHQUFXLHVCQUFVLENBQUMsaUJBQWlCLENBQUM7UUFDakQsb0JBQWMsR0FBVyxDQUFDLENBQUM7UUFFM0IsY0FBUSxHQUFZLEtBQUssQ0FBQztRQUMxQixpQkFBVyxHQUFZLEtBQUssQ0FBQztRQUM3Qix5QkFBbUIsR0FBVyxDQUFDLENBQUM7UUFDaEMsd0JBQWtCLEdBQVksS0FBSyxDQUFDO1FBRTVDLG9EQUFvRDtRQUM1QyxpQkFBVyxHQUFlLElBQUksQ0FBQztRQUMvQixzQkFBZ0IsR0FBb0IsSUFBSSxDQUFDO1FBQ3pDLGVBQVMsR0FBaUIsSUFBSSxDQUFDO1FBQy9CLGlCQUFXLEdBQWUsSUFBSSxDQUFDO1FBRXZDLHdDQUF3QztRQUNoQyxtQkFBYSxHQUFhLElBQUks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LEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUN2RSxRQUFRLEVBQUUsQ0FBQztRQUNmLENBQUMsRUFDRCxJQUFJLENBQ1AsQ0FBQztJQUNOLENBQUM7SUFFTyx3Q0FBVyxHQUFuQixVQUFvQixHQUFXO1FBQS9CLGlCQUlDO1FBSEcsT0FBTyxJQUFJLE9BQU8sQ0FBQyxVQUFDLE9BQU87WUFDdkIsS0FBSSxDQUFDLFlBQVksQ0FBQyxjQUFNLE9BQUEsT0FBTyxFQUFFLEVBQVQsQ0FBUyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQzVDLENBQUMsQ0FBQyxDQUFDO0lBQ1AsQ0FBQztJQTMyQkQ7UUFEQyxRQUFRLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQztrRUFDd0I7SUFIM0Isa0JBQWtCO1FBRHRDLE9BQU87T0FDYSxrQkFBa0IsQ0ErMkJ0QztJQUFELHlCQUFDO0NBLzJCRCxBQSsyQkMsQ0EvMkIrQyxFQUFFLENBQUMsU0FBUyxHQSsyQjNEO2tCQS8yQm9CLGtCQUFrQiIsImZpbGUiOiIiLCJzb3VyY2VSb290IjoiLyIsInNvdXJjZXNDb250ZW50IjpbIi8qKlxuICogU2xvdEdhbWVDb250cm9sbGVyLnRzXG4gKiBC4buZIMSRaeG7gXUga2hp4buDbiB0cnVuZyB0w6JtIChTdGF0ZSBNYWNoaW5lICYgTWFpbiBDb250cm9sbGVyKSBj4bunYSB04buxYSBnYW1lIFwiUXV54bq/dCBDaGnhur9uIENhbyBC4buTaVwiLlxuICpcbiAqIEx14buTbmcgU3RhdGUgTWFjaGluZSBjaHXhuqluIENhc2lubzpcbiAqIElETEUgLT4gU1BJTk5JTkcgLT4gRVZBTFVBVElORyAtPiAobuG6v3UgdGjhuq9uZykgRVhQTE9ESU5HIC0+IENBU0NBRElORyAtPiB0xINuZyBNdWx0aXBsaWVyIC0+IEVWQUxVQVRJTkcgLi4uXG4gKiAgICAgIC0+IChraGkgaOG6v3QgdOG7lSBo4bujcCB0aOG6r25nKSBraeG7g20gdHJhIFNDQVRURVIgRnJlZSBTcGlucyAvIEJpZyBXaW4gLT4gcXVheSB24buBIElETEUgKGhv4bq3YyB04buxIHF1YXkgdGnhur9wIG7hur91IEF1dG8vRnJlZVNwaW5zKS5cbiAqL1xuXG5pbXBvcnQgeyBXZXN0ZXJuQXVkaW9TeW50aCB9IGZyb20gJy4uL2F1ZGlvL1dlc3Rlcm5BdWRpb1N5bnRoJztcbmltcG9ydCB7XG4gICAgSUV2YWx1YXRpb25SZXN1bHQsXG4gICAgSUdyaWRDZWxsLFxuICAgIFNsb3RDb25maWcsXG4gICAgU2xvdFN0YXRlLFxufSBmcm9tICcuLi9jb25maWcvU2xvdENvbmZpZyc7XG5pbXBvcnQgeyBXYXlzRXZhbHVhdG9yIH0gZnJvbSAnLi4vY29yZS9XYXlzRXZhbHVhdG9yJztcbmltcG9ydCB7IEFzc2V0UmVnaXN0cnkgfSBmcm9tICcuLi9wb29sL0Fzc2V0UmVnaXN0cnknO1xuaW1wb3J0IHsgU3ltYm9sUG9vbCB9IGZyb20gJy4uL3Bvb2wvU3ltYm9sUG9vbCc7XG5pbXBvcnQgSGV4Qm9hcmRWaWV3IGZyb20gJy4uL3ZpZXcvSGV4Qm9hcmRWaWV3JztcbmltcG9ydCBKYWNrcG90QmFyIGZyb20gJy4uL3ZpZXcvSmFja3BvdEJhcic7XG5pbXBvcnQgTXVsdGlwbGllcldoZWVsIGZyb20gJy4uL3ZpZXcvTXVsdGlwbGllcldoZWVsJztcbmltcG9ydCBWZnhNYW5hZ2VyIGZyb20gJy4uL3ZpZXcvVmZ4TWFuYWdlcic7XG5cbmNvbnN0IHsgY2NjbGFzcywgcHJvcGVydHkgfSA9IGNjLl9kZWNvcmF0b3I7XG5cbkBjY2NsYXNzXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBTbG90R2FtZUNvbnRyb2xsZXIgZXh0ZW5kcyBjYy5Db21wb25lbnQge1xuICAgIC8qKiBDaG8gcGjDqXAgRGVzaWduZXIga8OpbyB0aOG6oyBQcmVmYWIgU3ltYm9sTm9kZSB0w7l5IGNo4buJbmggbuG6v3UgbXXhu5FuICht4bq3YyDEkeG7i25oIHThu7EgdOG6oW8gdOG7kWkgxrB1KSAqL1xuICAgIEBwcm9wZXJ0eShjYy5QcmVmYWIpXG4gICAgcHVibGljIGN1c3RvbVN5bWJvbFByZWZhYjogY2MuUHJlZmFiID0gbnVsbDtcblxuICAgIC8vIC0tLSBE4buvIGxp4buHdSB0cuG6oW5nIHRow6FpIEdhbWUgKE1vZGVsICYgU3RhdGUpIC0tLVxuICAgIHByaXZhdGUgX3N0YXRlOiBTbG90U3RhdGUgPSBTbG90U3RhdGUuSURMRTtcbiAgICBwcml2YXRlIF9ncmlkOiBJR3JpZENlbGxbXVtdID0gW107XG4gICAgcHJpdmF0ZSBfYmFsYW5jZTogbnVtYmVyID0gU2xvdENvbmZpZy5JTklUSUFMX0JBTEFOQ0U7XG4gICAgcHJpdmF0ZSBfYmV0SW5kZXg6IG51bWJlciA9IFNsb3RDb25maWcuREVGQVVMVF9CRVRfSU5ERVg7XG4gICAgcHJpdmF0ZSBfcm91bmRUb3RhbFdpbjogbnVtYmVyID0gMDtcblxuICAgIHByaXZhdGUgX2lzVHVyYm86IGJvb2xlYW4gPSBmYWxzZTtcbiAgICBwcml2YXRlIF9pc0F1dG9TcGluOiBib29sZWFuID0gZmFsc2U7XG4gICAgcHJpdmF0ZSBfZnJlZVNwaW5zUmVtYWluaW5nOiBudW1iZXIgPSAwO1xuICAgIHByaXZhdGUgX2lzSW5GcmVlU3BpbnNNb2RlOiBib29sZWFuID0gZmFsc2U7XG5cbiAgICAvLyAtLS0gQ8OhYyB0aMOgbmggcGjhuqduIGhp4buDbiB0aOG7iyAoVmlldyBDb21wb25lbnRzKSAtLS1cbiAgICBwcml2YXRlIF9qYWNrcG90QmFyOiBKYWNrcG90QmFyID0gbnVsbDtcbiAgICBwcml2YXRlIF9tdWx0aXBsaWVyV2hlZWw6IE11bHRpcGxpZXJXaGVlbCA9IG51bGw7XG4gICAgcHJpdmF0ZSBfaGV4Qm9hcmQ6IEhleEJvYXJkVmlldyA9IG51bGw7XG4gICAgcHJpdmF0ZSBfdmZ4TWFuYWdlcjogVmZ4TWFuYWdlciA9IG51bGw7XG5cbiAgICAvLyAtLS0gQ8OhYyBuaMOjbiAmIG7DunQgSFVEIMSRaeG7gXUga2hp4buDbiAtLS1cbiAgICBwcml2YXRlIF9iYWxhbmNlTGFiZWw6IGNjLkxhYmVsID0gbnVsbDtcbiAgICBwcml2YXRlIF9iZXRMYWJlbDogY2MuTGFiZWwgPSBudWxsO1xuICAgIHByaXZhdGUgX3JvdW5kV2luTGFiZWw6IGNjLkxhYmVsID0gbnVsbDtcbiAgICBwcml2YXRlIF9tYXJxdWVlTGFiZWw6IGNjLkxhYmVsID0gbnVsbDtcbiAgICBwcml2YXRlIF9zcGluQnRuTm9kZTogY2MuTm9kZSA9IG51bGw7XG4gICAgcHJpdmF0ZSBfdHVyYm9TcHJpdGU6IGNjLlNwcml0ZSA9IG51bGw7XG4gICAgcHJpdmF0ZSBfdHVyYm9JbmRpY2F0b3I6IGNjLk5vZGUgPSBudWxsO1xuICAgIHByaXZhdGUgX2F1dG9MYWJlbDogY2MuTGFiZWwgPSBudWxsO1xuICAgIHByaXZhdGUgX2ZyZWVTcGluQmFkZ2VOb2RlOiBjYy5Ob2RlID0gbnVsbDtcbiAgICBwcml2YXRlIF9mcmVlU3BpbkNvdW50TGFiZWw6IGNjLkxhYmVsID0gbnVsbDtcbiAgICBwcml2YXRlIF9mZWF0dXJlQnV5Tm9kZTogY2MuTm9kZSA9IG51bGw7XG4gICAgcHJpdmF0ZSBfZmVhdHVyZUJ1eVByaWNlTGFiZWw6IGNjLkxhYmVsID0gbnVsbDtcbiAgICBwcml2YXRlIF9kZW1vQmlnV2luTm9kZTogY2MuTm9kZSA9IG51bGw7XG4gICAgcHJpdmF0ZSBfYm90dG9tRGVja05vZGU6IGNjLk5vZGUgPSBudWxsO1xuXG4gICAgcHVibGljIGdldCBjdXJyZW50QmV0KCk6IG51bWJlciB7XG4gICAgICAgIHJldHVybiBTbG90Q29uZmlnLkJFVF9MRVZFTFNbdGhpcy5fYmV0SW5kZXhdO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBWw5JORyDEkOG7nEkgQ09NUE9ORU5UIENPQ09TIENSRUFUT1JcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHJvdGVjdGVkIG9uTG9hZCgpOiB2b2lkIHtcbiAgICAgICAgLy8gQuG6rXQgxJHhu5kgcGjDom4gZ2nhuqNpIFJldGluYSAvIEhpRFBJIGdpw7pwIHRvw6BuIGLhu5kgY2jhu68gdsOgIGjDrG5oIOG6o25oIHPhuq9jIG7DqXQgdOG7kWkgxJFhXG4gICAgICAgIGlmIChjYy52aWV3ICYmIGNjLnZpZXcuZW5hYmxlUmV0aW5hKSB7XG4gICAgICAgICAgICBjYy52aWV3LmVuYWJsZVJldGluYSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBjYW0gPSBjYy5DYW1lcmEubWFpbjtcbiAgICAgICAgaWYgKGNhbSkge1xuICAgICAgICAgICAgY2FtLmJhY2tncm91bmRDb2xvciA9IGNjLmNvbG9yKDI0LCAxNiwgMTAsIDI1NSk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUGjDrW0gdOG6r3QgJ0InIHRyw6puIGLDoG4gcGjDrW0gxJHhu4MgeGVtIG5oYW5oIGhp4buHdSDhu6luZyBCSUcgV0lOIChC4bqjbmcgR+G7lyBNxakgQ2FvIELhu5NpKSBi4bqldCBr4buzIGzDumMgbsOgb1xuICAgICAgICBjYy5zeXN0ZW1FdmVudC5vbihjYy5TeXN0ZW1FdmVudC5FdmVudFR5cGUuS0VZX0RPV04sIHRoaXMub25LZXlEb3duLCB0aGlzKTtcbiAgICB9XG5cbiAgICBwcm90ZWN0ZWQgYXN5bmMgc3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIC8vIDEuIFThuqNpIHRvw6BuIGLhu5kgU3ByaXRlRnJhbWUgdOG7qyBhc3NldHMvcmVzb3VyY2VzL1xuICAgICAgICBhd2FpdCBBc3NldFJlZ2lzdHJ5LnByZWxvYWRBbGwoKTtcblxuICAgICAgICAvLyAyLiBLaOG7n2kgdOG6oW8gT2JqZWN0IFBvb2wgY2hvIDQ4IFN5bWJvbE5vZGVcbiAgICAgICAgU3ltYm9sUG9vbC5pbnN0YW5jZS5pbml0KHRoaXMuY3VzdG9tU3ltYm9sUHJlZmFiLCA0OCk7XG5cbiAgICAgICAgLy8gMy4gROG7sW5nIHRvw6BuIGLhu5kgY8OieSBnaWFvIGRp4buHbiBjaHXhuqluIG3DoG4gaMOsbmggZOG7jWMgNzIweDEyODBcbiAgICAgICAgdGhpcy5idWlsZEZ1bGxQb3J0cmFpdFNjZW5lKCk7XG5cbiAgICAgICAgLy8gNC4gU2luaCBiw6BuIGPhu50ga2jhu59pIMSRaeG7g20gdsOgIGhp4buDbiB0aOG7iyBsw6puIDYgY+G7mXQgbOG7pWMgZ2nDoWNcbiAgICAgICAgdGhpcy5fZ3JpZCA9IFdheXNFdmFsdWF0b3IuZ2VuZXJhdGVJbml0aWFsR3JpZChmYWxzZSk7XG4gICAgICAgIHRoaXMuX2hleEJvYXJkLnJlbmRlckluaXRpYWxHcmlkKHRoaXMuX2dyaWQpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRMYWJlbHMoKTtcbiAgICAgICAgdGhpcy5zZXRNYXJxdWVlVGV4dCgnU+G7kSBuaMOibiB0xINuZyBn4bqlcCDEkcO0aSBzYXUgbeG7l2kgbMaw4bujdCB0aOG6r25nIScpO1xuICAgIH1cblxuICAgIHByb3RlY3RlZCBvbkRlc3Ryb3koKTogdm9pZCB7XG4gICAgICAgIGNjLnN5c3RlbUV2ZW50Lm9mZihjYy5TeXN0ZW1FdmVudC5FdmVudFR5cGUuS0VZX0RPV04sIHRoaXMub25LZXlEb3duLCB0aGlzKTtcbiAgICAgICAgU3ltYm9sUG9vbC5pbnN0YW5jZS5jbGVhcigpO1xuICAgIH1cblxuICAgIHByaXZhdGUgb25LZXlEb3duKGV2ZW50OiBjYy5FdmVudC5FdmVudEtleWJvYXJkKTogdm9pZCB7XG4gICAgICAgIGlmIChldmVudC5rZXlDb2RlID09PSBjYy5tYWNyby5LRVkuYiAmJiB0aGlzLl9zdGF0ZSA9PT0gU2xvdFN0YXRlLklETEUpIHtcbiAgICAgICAgICAgIHRoaXMucHJldmlld0JpZ1dpblNob3djYXNlKCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwcml2YXRlIGFzeW5jIHByZXZpZXdCaWdXaW5TaG93Y2FzZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgaWYgKHRoaXMuX3N0YXRlICE9PSBTbG90U3RhdGUuSURMRSkgcmV0dXJuO1xuICAgICAgICB0aGlzLl9zdGF0ZSA9IFNsb3RTdGF0ZS5CSUdfV0lOX1BSRVNFTlQ7XG4gICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlCaWdXaW5GYW5mYXJlKCk7XG4gICAgICAgIGF3YWl0IHRoaXMuX3ZmeE1hbmFnZXIuc2hvd0JpZ1dpbk92ZXJsYXkoMjg1MDAuMDAsIHRoaXMuY3VycmVudEJldCk7XG4gICAgICAgIHRoaXMuX3N0YXRlID0gU2xvdFN0YXRlLklETEU7XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIFjDglkgROG7sE5HIEPDglkgTk9ERSBHSUFPIERJ4buGTiBNw4BOIEjDjE5IIEThu4xDICg3MjAgeCAxMjgwKVxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICBwcml2YXRlIGJ1aWxkRnVsbFBvcnRyYWl0U2NlbmUoKTogdm9pZCB7XG4gICAgICAgIC8vIEzGsHUgbOG6oWkgdOG7jWEgxJHhu5kgY8OhYyBj4bulbSBVSSBwaMOybmcgdHLGsOG7nW5nIGjhu6NwIERlc2lnbmVyIGvDqW8gY2jhu4luaCB24buLIHRyw60gdHLhu7FjIHRp4bq/cCB0csOqbiBTY2VuZSBFZGl0b3IsXG4gICAgICAgIC8vIHNhdSDEkcOzIGThu41uIGPDoWMgTm9kZSBwcmV2aWV3IHTEqW5oIMSR4buDIHRoYXkgYuG6sW5nIGjhu4cgdGjhu5FuZyBDb21wb25lbnQgdMawxqFuZyB0w6FjIMSR4buZbmcgKGtow7RuZyBi4buLIG5ow6JuIMSRw7RpIE5vZGUhKVxuICAgICAgICBjb25zdCByZWFkUG9zID0gKG5hbWU6IHN0cmluZywgZGVmWDogbnVtYmVyLCBkZWZZOiBudW1iZXIpOiBjYy5WZWMyID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5ub2RlLmdldENoaWxkQnlOYW1lKG5hbWUpO1xuICAgICAgICAgICAgcmV0dXJuIGV4aXN0aW5nID8gY2MudjIoZXhpc3RpbmcueCwgZXhpc3RpbmcueSkgOiBjYy52MihkZWZYLCBkZWZZKTtcbiAgICAgICAgfTtcblxuICAgICAgICBjb25zdCBqcFBvcyAgICAgPSByZWFkUG9zKCdKYWNrcG90QmFyJywgMCwgNTkwKTtcbiAgICAgICAgY29uc3QgbXVsdFBvcyAgID0gcmVhZFBvcygnTXVsdGlwbGllcldoZWVsJywgMCwgNDc2KTtcbiAgICAgICAgY29uc3QgYm9hcmRQb3MgID0gcmVhZFBvcygnSGV4Qm9hcmRDb250YWluZXInLCAwLCA4Mik7XG4gICAgICAgIGNvbnN0IGZiUG9zICAgICA9IHJlYWRQb3MoJ0J0bkZlYXR1cmVCdXknLCAyNjQsIC0xODQpO1xuICAgICAgICBjb25zdCBiYW5uZXJQb3MgPSByZWFkUG9zKCdXaW5NYXJxdWVlQmFubmVyJywgMCwgLTI3NCk7XG4gICAgICAgIGNvbnN0IHdhbGxldFBvcyA9IHJlYWRQb3MoJ1dhbGxldEluZm9Sb3cnLCAwLCAtMzU0KTtcbiAgICAgICAgY29uc3QgZGVja1BvcyAgID0gcmVhZFBvcygnQm90dG9tQ29udHJvbERlY2snLCAwLCAtNDk2KTtcblxuICAgICAgICBjb25zdCBjaGlsZHJlbkNvcHkgPSB0aGlzLm5vZGUuY2hpbGRyZW4uc2xpY2UoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjaGlsZHJlbkNvcHkubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGNoID0gY2hpbGRyZW5Db3B5W2ldO1xuICAgICAgICAgICAgaWYgKGNoLm5hbWUgIT09ICdNYWluIENhbWVyYScgJiYgIWNoLmdldENvbXBvbmVudChjYy5DYW1lcmEpKSB7XG4gICAgICAgICAgICAgICAgY2gucmVtb3ZlRnJvbVBhcmVudCgpO1xuICAgICAgICAgICAgICAgIGNoLmRlc3Ryb3koKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDEuIOG6om5oIG7hu4FuIFRo4buLIFRy4bqlbiAvIFF1w6FuIFLGsOG7o3UgQ2FvIELhu5NpXG4gICAgICAgIGNvbnN0IGJnTm9kZSA9IG5ldyBjYy5Ob2RlKCdXZXN0ZXJuQmFja2dyb3VuZCcpO1xuICAgICAgICBiZ05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBiZ05vZGUuc2V0Q29udGVudFNpemUoNzIwLCAxMjgwKTtcbiAgICAgICAgY29uc3QgYmdTcHIgPSBiZ05vZGUuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgIGJnU3ByLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgYmdTcHIuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL2JnX3dlc3Rlcm4nKTtcblxuICAgICAgICAvLyAyLiBUaGFuaCA0IEjFqSBKYWNrcG90IHRyw6puIMSR4buJbmhcbiAgICAgICAgY29uc3QganBOb2RlID0gbmV3IGNjLk5vZGUoJ0phY2twb3RCYXInKTtcbiAgICAgICAganBOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAganBOb2RlLnNldFBvc2l0aW9uKGpwUG9zKTtcbiAgICAgICAgdGhpcy5famFja3BvdEJhciA9IGpwTm9kZS5hZGRDb21wb25lbnQoSmFja3BvdEJhcik7XG4gICAgICAgIHRoaXMuX2phY2twb3RCYXIuYnVpbGRVSSh0aGlzLmN1cnJlbnRCZXQpO1xuXG4gICAgICAgIC8vIDMuIFRoYW5oIELhuqNuZyBH4buXIENvbmcgWG9heSBI4buHIFPhu5EgTmjDom4geDEgLT4geDEwMjRcbiAgICAgICAgY29uc3QgbXVsdE5vZGUgPSBuZXcgY2MuTm9kZSgnTXVsdGlwbGllcldoZWVsJyk7XG4gICAgICAgIG11bHROb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgbXVsdE5vZGUuc2V0UG9zaXRpb24obXVsdFBvcyk7XG4gICAgICAgIHRoaXMuX211bHRpcGxpZXJXaGVlbCA9IG11bHROb2RlLmFkZENvbXBvbmVudChNdWx0aXBsaWVyV2hlZWwpO1xuICAgICAgICB0aGlzLl9tdWx0aXBsaWVyV2hlZWwuYnVpbGRVSSgpO1xuXG4gICAgICAgIC8vIDQuIELDoG4gUXVheSA2IEPhu5l0IEzhu6VjIEdpw6FjIDM2MDAgV2F5c1xuICAgICAgICBjb25zdCBib2FyZE5vZGUgPSBuZXcgY2MuTm9kZSgnSGV4Qm9hcmRDb250YWluZXInKTtcbiAgICAgICAgYm9hcmROb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgYm9hcmROb2RlLnNldFBvc2l0aW9uKGJvYXJkUG9zKTtcbiAgICAgICAgdGhpcy5faGV4Qm9hcmQgPSBib2FyZE5vZGUuYWRkQ29tcG9uZW50KEhleEJvYXJkVmlldyk7XG4gICAgICAgIHRoaXMuX2hleEJvYXJkLmJ1aWxkQm9hcmQoKTtcblxuICAgICAgICAvLyA1LiBOw7p0IFwiVMONTkggTsSCTkcgTVVBXCIgKEZlYXR1cmUgQnV5KVxuICAgICAgICB0aGlzLmJ1aWxkRmVhdHVyZUJ1eUJ1dHRvbihmYlBvcyk7XG5cbiAgICAgICAgLy8gNi4gSHV5IGhp4buHdSDEkeG6v20gdsOybmcgRnJlZSBTcGlucyAo4bqpbiDhu58gQmFzZSBHYW1lLCBoaeG7h24gc8Ohbmcg4bufIEZyZWUgU3BpbnMpXG4gICAgICAgIHRoaXMuYnVpbGRGcmVlU3BpbkNvdW50ZXJCYWRnZSgpO1xuXG4gICAgICAgIC8vIDcuIELhuqNuZyBH4buXIFRow7RuZyBCw6FvICYgTcOzbmcgTmfhu7FhIFbDoG5nXG4gICAgICAgIHRoaXMuYnVpbGRNYXJxdWVlV2luQmFubmVyKGJhbm5lclBvcyk7XG5cbiAgICAgICAgLy8gOC4gVGhhbmggVsOtIFRp4buBbiAtIFRp4buBbiBUaOG6r25nIEzGsOG7o3QgLSBN4bupYyBDxrDhu6NjXG4gICAgICAgIHRoaXMuYnVpbGRXYWxsZXRBbmRCZXRSb3cod2FsbGV0UG9zKTtcblxuICAgICAgICAvLyA5LiBCw6BuIMSQaeG7gXUgS2hp4buDbiBQaMOtYSBExrDhu5tpOiBUdXJibyB8IFRy4burIEPGsOG7o2MgfCBTUElOIHwgQ+G7mW5nIEPGsOG7o2MgfCBBdXRvXG4gICAgICAgIHRoaXMuYnVpbGRCb3R0b21Db250cm9sRGVjayhkZWNrUG9zKTtcblxuICAgICAgICAvLyAxMC4gTOG7m3AgSGnhu4d1IOG7qW5nIFZGWCAmIFBvcHVwIFRo4bqvbmcgTOG7m24gdHLDqm4gY8O5bmdcbiAgICAgICAgY29uc3QgdmZ4Tm9kZSA9IG5ldyBjYy5Ob2RlKCdWZnhMYXllcicpO1xuICAgICAgICB2ZnhOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgdGhpcy5fdmZ4TWFuYWdlciA9IHZmeE5vZGUuYWRkQ29tcG9uZW50KFZmeE1hbmFnZXIpO1xuICAgIH1cblxuICAgIHByaXZhdGUgYnVpbGRGZWF0dXJlQnV5QnV0dG9uKHBvczogY2MuVmVjMiA9IGNjLnYyKDI2NCwgLTE4NCkpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgZmJOb2RlID0gbmV3IGNjLk5vZGUoJ0J0bkZlYXR1cmVCdXknKTtcbiAgICAgICAgZmJOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgZmJOb2RlLnNldFBvc2l0aW9uKHBvcyk7XG4gICAgICAgIGZiTm9kZS5zZXRDb250ZW50U2l6ZSgxNzIsIDc0KTtcbiAgICAgICAgdGhpcy5fZmVhdHVyZUJ1eU5vZGUgPSBmYk5vZGU7XG5cbiAgICAgICAgY29uc3Qgc3ByID0gZmJOb2RlLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBzcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBzcHIuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL2ZlYXR1cmVfYnV5X2J0bicpO1xuXG4gICAgICAgIGNvbnN0IGxibE5vZGUgPSBuZXcgY2MuTm9kZSgnRmJMYWJlbCcpO1xuICAgICAgICBsYmxOb2RlLnBhcmVudCA9IGZiTm9kZTtcbiAgICAgICAgbGJsTm9kZS54ID0gNjtcbiAgICAgICAgbGJsTm9kZS55ID0gMTE7XG4gICAgICAgIGxibE5vZGUuY29sb3IgPSBjYy5jb2xvcigyNTUsIDIzMiwgMTQ4KTtcbiAgICAgICAgY29uc3QgbGJsID0gbGJsTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICBsYmwuZm9udEZhbWlseSA9ICdTZWdvZSBVSSc7XG4gICAgICAgIGxibC5zdHJpbmcgPSAnVMONTkggTsSCTkcgTVVBJztcbiAgICAgICAgbGJsLmZvbnRTaXplID0gMTQ7XG4gICAgICAgIGxibC5saW5lSGVpZ2h0ID0gMTg7XG4gICAgICAgIGxibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgbGJsLmhvcml6b250YWxBbGlnbiA9IGNjLkxhYmVsLkhvcml6b250YWxBbGlnbi5DRU5URVI7XG4gICAgICAgIGxibC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgY29uc3Qgb3V0ID0gbGJsTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxPdXRsaW5lKTtcbiAgICAgICAgb3V0LmNvbG9yID0gY2MuY29sb3IoNDIsIDE4LCA2LCAyNTUpO1xuICAgICAgICBvdXQud2lkdGggPSAyLjI7XG5cbiAgICAgICAgLy8gTmjDo24gZ2nDoSBNdWEgSMWpIHTGsMahbmcg4bupbmcgdHLhu7FjIHRp4bq/cCB24bubaSBt4bupYyBjxrDhu6NjIGhp4buHbiB04bqhaSAoNzV4IEJldClcbiAgICAgICAgY29uc3QgcHJpY2VOb2RlID0gbmV3IGNjLk5vZGUoJ0ZiUHJpY2VMYmwnKTtcbiAgICAgICAgcHJpY2VOb2RlLnBhcmVudCA9IGZiTm9kZTtcbiAgICAgICAgcHJpY2VOb2RlLnggPSA2O1xuICAgICAgICBwcmljZU5vZGUueSA9IC0xMztcbiAgICAgICAgcHJpY2VOb2RlLmNvbG9yID0gY2MuY29sb3IoMTcwLCAyNTUsIDE2MCk7XG4gICAgICAgIHRoaXMuX2ZlYXR1cmVCdXlQcmljZUxhYmVsID0gcHJpY2VOb2RlLmFkZENvbXBvbmVudChjYy5MYWJlbCk7XG4gICAgICAgIHRoaXMuX2ZlYXR1cmVCdXlQcmljZUxhYmVsLmZvbnRGYW1pbHkgPSAnU2Vnb2UgVUknO1xuICAgICAgICB0aGlzLl9mZWF0dXJlQnV5UHJpY2VMYWJlbC5mb250U2l6ZSA9IDE3O1xuICAgICAgICB0aGlzLl9mZWF0dXJlQnV5UHJpY2VMYWJlbC5saW5lSGVpZ2h0ID0gMjA7XG4gICAgICAgIHRoaXMuX2ZlYXR1cmVCdXlQcmljZUxhYmVsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICB0aGlzLl9mZWF0dXJlQnV5UHJpY2VMYWJlbC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICB0aGlzLl9mZWF0dXJlQnV5UHJpY2VMYWJlbC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG4gICAgICAgIGNvbnN0IHBPdXQgPSBwcmljZU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsT3V0bGluZSk7XG4gICAgICAgIHBPdXQuY29sb3IgPSBjYy5jb2xvcigyMCwgMzIsIDE0LCAyNTUpO1xuICAgICAgICBwT3V0LndpZHRoID0gMi4yO1xuXG4gICAgICAgIHRoaXMuYmluZEJ1dHRvblNjYWxlRmVlZGJhY2soZmJOb2RlLCAoKSA9PiB0aGlzLm9uRmVhdHVyZUJ1eUNsaWNrZWQoKSk7XG5cbiAgICAgICAgLy8gTsO6dCBuaOG7jyBnw7NjIHRyw6FpIGTGsOG7m2kgYsOgbiBs4bulYyBnacOhYyDEkeG7gyB0ZXN0IG5oYW5oIG3DoG4gaMOsbmggQklHIFdJTiAoMjgsNTAwLjAwKSDEkcO6bmcgbeG6q3Ug4bqibmggMVxuICAgICAgICBjb25zdCBkZW1vQncgPSBuZXcgY2MuTm9kZSgnQnRuRGVtb0JpZ1dpbicpO1xuICAgICAgICBkZW1vQncucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBkZW1vQncuc2V0UG9zaXRpb24oLTI2MiwgLTIxNCk7XG4gICAgICAgIGRlbW9Cdy5zZXRDb250ZW50U2l6ZSgxNDgsIDQyKTtcbiAgICAgICAgdGhpcy5fZGVtb0JpZ1dpbk5vZGUgPSBkZW1vQnc7XG4gICAgICAgIGNvbnN0IGRnID0gZGVtb0J3LmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgIGRnLmZpbGxDb2xvciA9IGNjLmNvbG9yKDc4LCA0MiwgMTgsIDIyOCk7XG4gICAgICAgIGRnLnJvdW5kUmVjdCgtNzQsIC0yMSwgMTQ4LCA0MiwgMTApO1xuICAgICAgICBkZy5maWxsKCk7XG4gICAgICAgIGRnLmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGRnLnN0cm9rZUNvbG9yID0gY2MuY29sb3IoMjM4LCAxOTQsIDk4LCAyNDApO1xuICAgICAgICBkZy5yb3VuZFJlY3QoLTc0LCAtMjEsIDE0OCwgNDIsIDEwKTtcbiAgICAgICAgZGcuc3Ryb2tlKCk7XG5cbiAgICAgICAgY29uc3QgZFR4dCA9IG5ldyBjYy5Ob2RlKCdEZW1vTGJsJyk7XG4gICAgICAgIGRUeHQucGFyZW50ID0gZGVtb0J3O1xuICAgICAgICBkVHh0LnkgPSAwO1xuICAgICAgICBkVHh0LmNvbG9yID0gY2MuY29sb3IoMjU1LCAyMjgsIDEzMik7XG4gICAgICAgIGNvbnN0IGRMYmwgPSBkVHh0LmFkZENvbXBvbmVudChjYy5MYWJlbCk7XG4gICAgICAgIGRMYmwuZm9udEZhbWlseSA9ICdTZWdvZSBVSSc7XG4gICAgICAgIGRMYmwuc3RyaW5nID0gJ+KYhSBYRU0gQklHIFdJTic7XG4gICAgICAgIGRMYmwuZm9udFNpemUgPSAxNTtcbiAgICAgICAgZExibC5saW5lSGVpZ2h0ID0gMTk7XG4gICAgICAgIGRMYmwuZW5hYmxlQm9sZCA9IHRydWU7XG4gICAgICAgIGRMYmwuaG9yaXpvbnRhbEFsaWduID0gY2MuTGFiZWwuSG9yaXpvbnRhbEFsaWduLkNFTlRFUjtcbiAgICAgICAgZExibC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG4gICAgICAgIHRoaXMuYmluZEJ1dHRvblNjYWxlRmVlZGJhY2soZGVtb0J3LCAoKSA9PiB0aGlzLnByZXZpZXdCaWdXaW5TaG93Y2FzZSgpKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBC4bqjbmcgZ+G7lyDEkeG6v20gVsOSTkcgUVVBWSBNSeG7hE4gUEjDjSBDw5JOIEzhuqBJIHBob25nIGPDoWNoIOG6om5oIDI6XG4gICAgICogVOG7sSDEkeG7mW5nIHRoYXkgdGjhur8gY+G7pW0gbsO6dCBTcGluIOG7nyBxdeG6p3kgZ+G7lyBwaMOtYSBkxrDhu5tpIChgeSA9IC00OTZgKSBraGkgxJFhbmcgdHJvbmcgY2jhur8gxJHhu5kgRnJlZSBTcGlucyFcbiAgICAgKi9cbiAgICBwcml2YXRlIGJ1aWxkRnJlZVNwaW5Db3VudGVyQmFkZ2UoKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHBhbmVsID0gbmV3IGNjLk5vZGUoJ0ZyZWVTcGluQ291bnRlclBhbmVsJyk7XG4gICAgICAgIHBhbmVsLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgcGFuZWwuc2V0UG9zaXRpb24oMCwgLTQ5Nik7XG4gICAgICAgIHBhbmVsLnNldENvbnRlbnRTaXplKDY2MCwgMTc2KTtcbiAgICAgICAgcGFuZWwuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuX2ZyZWVTcGluQmFkZ2VOb2RlID0gcGFuZWw7XG5cbiAgICAgICAgY29uc3QgYmdTcHIgPSBwYW5lbC5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgYmdTcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBiZ1Nwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvZnJlZXNwaW5fY291bnRlcl9wYW5lbCcpO1xuXG4gICAgICAgIC8vIEPhu6VtIGNo4buvIGLDqm4gdHLDoWk6IFwiVsOSTkcgUVVBWSBNSeG7hE5cIiAvIFwiUEjDjSBDw5JOIEzhuqBJOlwiIG3DoHUgdsOgbmcgxJHhu5NuZyBk4bqtcCBu4buVaSAzRCBuaMawIOG6om5oIDJcbiAgICAgICAgY29uc3QgdHh0Tm9kZSA9IG5ldyBjYy5Ob2RlKCdGc1RpdGxlTGFiZWwnKTtcbiAgICAgICAgdHh0Tm9kZS5wYXJlbnQgPSBwYW5lbDtcbiAgICAgICAgdHh0Tm9kZS5zZXRQb3NpdGlvbigtOTYsIDIpO1xuICAgICAgICB0eHROb2RlLmNvbG9yID0gY2MuY29sb3IoMjM4LCAxODgsIDkyKTtcbiAgICAgICAgY29uc3QgdExibCA9IHR4dE5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgdExibC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgdExibC5zdHJpbmcgPSAnVsOSTkcgUVVBWSBNSeG7hE5cXG5QSMONIEPDkk4gTOG6oEk6JztcbiAgICAgICAgdExibC5mb250U2l6ZSA9IDMxO1xuICAgICAgICB0TGJsLmxpbmVIZWlnaHQgPSA0MDtcbiAgICAgICAgdExibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgdExibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICB0TGJsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICBjb25zdCB0T3V0ID0gdHh0Tm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxPdXRsaW5lKTtcbiAgICAgICAgdE91dC5jb2xvciA9IGNjLmNvbG9yKDQyLCAxNiwgNCwgMjU1KTtcbiAgICAgICAgdE91dC53aWR0aCA9IDQuMjtcblxuICAgICAgICBjb25zdCB0U2ggPSB0eHROb2RlLmFkZENvbXBvbmVudChjYy5MYWJlbFNoYWRvdyk7XG4gICAgICAgIHRTaC5jb2xvciA9IGNjLmNvbG9yKDE4LCA2LCAyLCAyMzUpO1xuICAgICAgICB0U2gub2Zmc2V0ID0gY2MudjIoMCwgLTQpO1xuICAgICAgICB0U2guYmx1ciA9IDM7XG5cbiAgICAgICAgLy8gQ29uIHPhu5EgbMaw4bujdCBxdWF5IGPDsm4gbOG6oWkgS0jhu5RORyBM4buSIGThuq1wIG7hu5VpIHbDoG5nIGtpbSBiw6puIHBo4bqjaSAobmjGsCBz4buRIDggdHJvbmcg4bqibmggMiEpXG4gICAgICAgIGNvbnN0IG51bU5vZGUgPSBuZXcgY2MuTm9kZSgnRnNCaWdDb3VudExibCcpO1xuICAgICAgICBudW1Ob2RlLnBhcmVudCA9IHBhbmVsO1xuICAgICAgICBudW1Ob2RlLnNldFBvc2l0aW9uKDE3NCwgMik7XG4gICAgICAgIG51bU5vZGUuY29sb3IgPSBjYy5jb2xvcigyNTUsIDIyNCwgMTA4KTtcbiAgICAgICAgdGhpcy5fZnJlZVNwaW5Db3VudExhYmVsID0gbnVtTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICB0aGlzLl9mcmVlU3BpbkNvdW50TGFiZWwuZm9udEZhbWlseSA9ICdTZWdvZSBVSSc7XG4gICAgICAgIHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC5zdHJpbmcgPSAnMTAnO1xuICAgICAgICB0aGlzLl9mcmVlU3BpbkNvdW50TGFiZWwuZm9udFNpemUgPSA5NjtcbiAgICAgICAgdGhpcy5fZnJlZVNwaW5Db3VudExhYmVsLmxpbmVIZWlnaHQgPSAxMDQ7XG4gICAgICAgIHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5fZnJlZVNwaW5Db3VudExhYmVsLmhvcml6b250YWxBbGlnbiA9IGNjLkxhYmVsLkhvcml6b250YWxBbGlnbi5DRU5URVI7XG4gICAgICAgIHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgY29uc3Qgbk91dCA9IG51bU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsT3V0bGluZSk7XG4gICAgICAgIG5PdXQuY29sb3IgPSBjYy5jb2xvcig2OCwgMjgsIDYsIDI1NSk7XG4gICAgICAgIG5PdXQud2lkdGggPSA2LjU7XG5cbiAgICAgICAgY29uc3QgblNoID0gbnVtTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxTaGFkb3cpO1xuICAgICAgICBuU2guY29sb3IgPSBjYy5jb2xvcigyMCwgOCwgMiwgMjQ1KTtcbiAgICAgICAgblNoLm9mZnNldCA9IGNjLnYyKDAsIC02KTtcbiAgICAgICAgblNoLmJsdXIgPSA0O1xuICAgIH1cblxuICAgIHByaXZhdGUgYnVpbGRNYXJxdWVlV2luQmFubmVyKHBvczogY2MuVmVjMiA9IGNjLnYyKDAsIC0yNzQpKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGJhbm5lck5vZGUgPSBuZXcgY2MuTm9kZSgnV2luTWFycXVlZUJhbm5lcicpO1xuICAgICAgICBiYW5uZXJOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgYmFubmVyTm9kZS5zZXRQb3NpdGlvbihwb3MpO1xuICAgICAgICBiYW5uZXJOb2RlLnNldENvbnRlbnRTaXplKDY0MCwgOTIpO1xuXG4gICAgICAgIGNvbnN0IHNwciA9IGJhbm5lck5vZGUuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgIHNwci5zaXplTW9kZSA9IGNjLlNwcml0ZS5TaXplTW9kZS5DVVNUT007XG4gICAgICAgIHNwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvd2luX2Jhbm5lcicpO1xuXG4gICAgICAgIGNvbnN0IHR4dE5vZGUgPSBuZXcgY2MuTm9kZSgnTWFycXVlZVRleHQnKTtcbiAgICAgICAgdHh0Tm9kZS5wYXJlbnQgPSBiYW5uZXJOb2RlO1xuICAgICAgICB0eHROb2RlLnkgPSAtODtcbiAgICAgICAgdHh0Tm9kZS5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjM2LCAxODgpO1xuICAgICAgICB0aGlzLl9tYXJxdWVlTGFiZWwgPSB0eHROb2RlLmFkZENvbXBvbmVudChjYy5MYWJlbCk7XG4gICAgICAgIHRoaXMuX21hcnF1ZWVMYWJlbC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgdGhpcy5fbWFycXVlZUxhYmVsLm92ZXJmbG93ID0gY2MuTGFiZWwuT3ZlcmZsb3cuTk9ORTtcbiAgICAgICAgdGhpcy5fbWFycXVlZUxhYmVsLmZvbnRTaXplID0gMjA7XG4gICAgICAgIHRoaXMuX21hcnF1ZWVMYWJlbC5saW5lSGVpZ2h0ID0gMjY7XG4gICAgICAgIHRoaXMuX21hcnF1ZWVMYWJlbC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5fbWFycXVlZUxhYmVsLmhvcml6b250YWxBbGlnbiA9IGNjLkxhYmVsLkhvcml6b250YWxBbGlnbi5DRU5URVI7XG4gICAgICAgIHRoaXMuX21hcnF1ZWVMYWJlbC52ZXJ0aWNhbEFsaWduID0gY2MuTGFiZWwuVmVydGljYWxBbGlnbi5DRU5URVI7XG5cbiAgICAgICAgY29uc3Qgb3V0ID0gdHh0Tm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxPdXRsaW5lKTtcbiAgICAgICAgb3V0LmNvbG9yID0gY2MuY29sb3IoMzYsIDE2LCA2LCAyNTUpO1xuICAgICAgICBvdXQud2lkdGggPSAyLjQ7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBidWlsZFdhbGxldEFuZEJldFJvdyhwb3M6IGNjLlZlYzIgPSBjYy52MigwLCAtMzU0KSk6IHZvaWQge1xuICAgICAgICBjb25zdCByb3dOb2RlID0gbmV3IGNjLk5vZGUoJ1dhbGxldEluZm9Sb3cnKTtcbiAgICAgICAgcm93Tm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgIHJvd05vZGUuc2V0UG9zaXRpb24ocG9zKTtcblxuICAgICAgICAvLyAxLiBLaHVuZyBT4buRIETGsCBWw60gKGLDqm4gdHLDoWkpIC0gZMO5bmcgxJHDum5nIHN0aWNrZXIgdWlfa2h1bmdfc29fZHUucG5nIMSRw6MgbMOgbSBz4bqhY2ggbuG7gW4gY2jhu69cbiAgICAgICAgY29uc3QgYmFsQm94ID0gbmV3IGNjLk5vZGUoJ0JhbGFuY2VQaWxsJyk7XG4gICAgICAgIGJhbEJveC5wYXJlbnQgPSByb3dOb2RlO1xuICAgICAgICBiYWxCb3guc2V0UG9zaXRpb24oLTIyNCwgMCk7XG4gICAgICAgIGJhbEJveC5zZXRDb250ZW50U2l6ZSgyMTgsIDQ2KTtcbiAgICAgICAgY29uc3QgYmFsU3ByID0gYmFsQm94LmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBiYWxTcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBiYWxTcHIuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL3VpX2todW5nX3NvX2R1Jyk7XG5cbiAgICAgICAgY29uc3QgYmFsVHh0ID0gbmV3IGNjLk5vZGUoJ0JhbGFuY2VMYWJlbCcpO1xuICAgICAgICBiYWxUeHQucGFyZW50ID0gYmFsQm94O1xuICAgICAgICBiYWxUeHQueCA9IDE2O1xuICAgICAgICBiYWxUeHQueSA9IDA7XG4gICAgICAgIGJhbFR4dC5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjI4LCAxMzgpO1xuICAgICAgICB0aGlzLl9iYWxhbmNlTGFiZWwgPSBiYWxUeHQuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgdGhpcy5fYmFsYW5jZUxhYmVsLmZvbnRGYW1pbHkgPSAnU2Vnb2UgVUknO1xuICAgICAgICB0aGlzLl9iYWxhbmNlTGFiZWwuZm9udFNpemUgPSAxODtcbiAgICAgICAgdGhpcy5fYmFsYW5jZUxhYmVsLmxpbmVIZWlnaHQgPSAyMjtcbiAgICAgICAgdGhpcy5fYmFsYW5jZUxhYmVsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICB0aGlzLl9iYWxhbmNlTGFiZWwuaG9yaXpvbnRhbEFsaWduID0gY2MuTGFiZWwuSG9yaXpvbnRhbEFsaWduLkNFTlRFUjtcbiAgICAgICAgdGhpcy5fYmFsYW5jZUxhYmVsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICAvLyAyLiDDlCBUaeG7gW4gVGjhuq9uZyBMxrDhu6N0IFF1YXkg4bufIGNow61uaCBnaeG7r2FcbiAgICAgICAgY29uc3Qgd2luQm94ID0gbmV3IGNjLk5vZGUoJ1JvdW5kV2luUGlsbCcpO1xuICAgICAgICB3aW5Cb3gucGFyZW50ID0gcm93Tm9kZTtcbiAgICAgICAgd2luQm94LnNldFBvc2l0aW9uKDAsIDApO1xuICAgICAgICBjb25zdCB3ZyA9IHdpbkJveC5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICB3Zy5maWxsQ29sb3IgPSBjYy5jb2xvcig3NCwgNTQsIDM0LCAyMzgpO1xuICAgICAgICB3Zy5yb3VuZFJlY3QoLTk2LCAtMjMsIDE5MiwgNDYsIDIzKTtcbiAgICAgICAgd2cuZmlsbCgpO1xuICAgICAgICB3Zy5saW5lV2lkdGggPSAyO1xuICAgICAgICB3Zy5zdHJva2VDb2xvciA9IGNjLmNvbG9yKDIwOCwgMTY2LCA5NCwgMjIwKTtcbiAgICAgICAgd2cucm91bmRSZWN0KC05NiwgLTIzLCAxOTIsIDQ2LCAyMyk7XG4gICAgICAgIHdnLnN0cm9rZSgpO1xuXG4gICAgICAgIGNvbnN0IHdpblR4dCA9IG5ldyBjYy5Ob2RlKCdSb3VuZFdpbkxhYmVsJyk7XG4gICAgICAgIHdpblR4dC5wYXJlbnQgPSB3aW5Cb3g7XG4gICAgICAgIHdpblR4dC54ID0gMDtcbiAgICAgICAgd2luVHh0LnkgPSAwO1xuICAgICAgICB3aW5UeHQuY29sb3IgPSBjYy5jb2xvcigxNjUsIDI0NSwgMTQ4KTtcbiAgICAgICAgdGhpcy5fcm91bmRXaW5MYWJlbCA9IHdpblR4dC5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICB0aGlzLl9yb3VuZFdpbkxhYmVsLmZvbnRGYW1pbHkgPSAnU2Vnb2UgVUknO1xuICAgICAgICB0aGlzLl9yb3VuZFdpbkxhYmVsLmZvbnRTaXplID0gMTg7XG4gICAgICAgIHRoaXMuX3JvdW5kV2luTGFiZWwubGluZUhlaWdodCA9IDIyO1xuICAgICAgICB0aGlzLl9yb3VuZFdpbkxhYmVsLmVuYWJsZUJvbGQgPSB0cnVlO1xuICAgICAgICB0aGlzLl9yb3VuZFdpbkxhYmVsLmhvcml6b250YWxBbGlnbiA9IGNjLkxhYmVsLkhvcml6b250YWxBbGlnbi5DRU5URVI7XG4gICAgICAgIHRoaXMuX3JvdW5kV2luTGFiZWwudmVydGljYWxBbGlnbiA9IGNjLkxhYmVsLlZlcnRpY2FsQWxpZ24uQ0VOVEVSO1xuXG4gICAgICAgIC8vIDMuIEtodW5nIE3hu6ljIEPGsOG7o2MgKGLDqm4gcGjhuqNpKSAtIGTDuW5nIMSRw7puZyBzdGlja2VyIHVpX211Y19jdW9jLnBuZ1xuICAgICAgICBjb25zdCBiZXRCb3ggPSBuZXcgY2MuTm9kZSgnQmV0UGlsbCcpO1xuICAgICAgICBiZXRCb3gucGFyZW50ID0gcm93Tm9kZTtcbiAgICAgICAgYmV0Qm94LnNldFBvc2l0aW9uKDIyNCwgMCk7XG4gICAgICAgIGJldEJveC5zZXRDb250ZW50U2l6ZSgyMTgsIDQ2KTtcbiAgICAgICAgY29uc3QgYmV0U3ByID0gYmV0Qm94LmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBiZXRTcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBiZXRTcHIuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL3VpX211Y19jdW9jJyk7XG5cbiAgICAgICAgY29uc3QgYmV0VHh0ID0gbmV3IGNjLk5vZGUoJ0JldExhYmVsJyk7XG4gICAgICAgIGJldFR4dC5wYXJlbnQgPSBiZXRCb3g7XG4gICAgICAgIGJldFR4dC54ID0gLTE2O1xuICAgICAgICBiZXRUeHQueSA9IDA7XG4gICAgICAgIGJldFR4dC5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjI4LCAxMzgpO1xuICAgICAgICB0aGlzLl9iZXRMYWJlbCA9IGJldFR4dC5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICB0aGlzLl9iZXRMYWJlbC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgdGhpcy5fYmV0TGFiZWwuZm9udFNpemUgPSAxODtcbiAgICAgICAgdGhpcy5fYmV0TGFiZWwubGluZUhlaWdodCA9IDIyO1xuICAgICAgICB0aGlzLl9iZXRMYWJlbC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5fYmV0TGFiZWwuaG9yaXpvbnRhbEFsaWduID0gY2MuTGFiZWwuSG9yaXpvbnRhbEFsaWduLkNFTlRFUjtcbiAgICAgICAgdGhpcy5fYmV0TGFiZWwudmVydGljYWxBbGlnbiA9IGNjLkxhYmVsLlZlcnRpY2FsQWxpZ24uQ0VOVEVSO1xuICAgIH1cblxuICAgIHByaXZhdGUgYnVpbGRCb3R0b21Db250cm9sRGVjayhwb3M6IGNjLlZlYzIgPSBjYy52MigwLCAtNDk2KSk6IHZvaWQge1xuICAgICAgICBjb25zdCBkZWNrID0gbmV3IGNjLk5vZGUoJ0JvdHRvbUNvbnRyb2xEZWNrJyk7XG4gICAgICAgIGRlY2sucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBkZWNrLnNldFBvc2l0aW9uKHBvcyk7XG4gICAgICAgIHRoaXMuX2JvdHRvbURlY2tOb2RlID0gZGVjaztcblxuICAgICAgICAvLyAxLiBOw7p0IFRVUkJPIChUxINuZyB04buRYykgLSB04buxIMSR4buVaSBnaeG7r2EgaWNvbiBjw7MgZ+G6oWNoIChU4bquVCkgdsOgIHRpYSBzw6l0IHbDoG5nIGtow7RuZyBn4bqhY2ggKELhuqxUKVxuICAgICAgICBjb25zdCBidG5UdXJibyA9IG5ldyBjYy5Ob2RlKCdCdG5UdXJibycpO1xuICAgICAgICBidG5UdXJiby5wYXJlbnQgPSBkZWNrO1xuICAgICAgICBidG5UdXJiby5zZXRQb3NpdGlvbigtMjU4LCAwKTtcbiAgICAgICAgYnRuVHVyYm8uc2V0Q29udGVudFNpemUoNzQsIDc0KTtcbiAgICAgICAgY29uc3QgdHVyYm9TcHIgPSBidG5UdXJiby5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgdHVyYm9TcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICB0dXJib1Nwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZShcbiAgICAgICAgICAgIHRoaXMuX2lzVHVyYm8gPyAndWkvdWlfbnV0X3RhbmdfdG9jX29uJyA6ICd1aS91aV9udXRfdGFuZ190b2MnXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuX3R1cmJvU3ByaXRlID0gdHVyYm9TcHI7XG5cbiAgICAgICAgLy8gVsOybmcgc8OhbmcgdsOgbmcgYsOhbyBoaeG7h3Uga2hpIGLhuq10IFR1cmJvXG4gICAgICAgIGNvbnN0IHR1cmJvUmluZyA9IG5ldyBjYy5Ob2RlKCdUdXJib0FjdGl2ZVJpbmcnKTtcbiAgICAgICAgdHVyYm9SaW5nLnBhcmVudCA9IGJ0blR1cmJvO1xuICAgICAgICB0dXJib1JpbmcuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IHRyZyA9IHR1cmJvUmluZy5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICB0cmcubGluZVdpZHRoID0gNDtcbiAgICAgICAgdHJnLnN0cm9rZUNvbG9yID0gY2MuY29sb3IoMjU1LCAyMTgsIDc1LCAyNTUpO1xuICAgICAgICB0cmcuY2lyY2xlKDAsIDAsIDM5KTtcbiAgICAgICAgdHJnLnN0cm9rZSgpO1xuICAgICAgICB0aGlzLl90dXJib0luZGljYXRvciA9IHR1cmJvUmluZztcbiAgICAgICAgdGhpcy5iaW5kQnV0dG9uU2NhbGVGZWVkYmFjayhidG5UdXJibywgKCkgPT4gdGhpcy5vblRvZ2dsZVR1cmJvKCkpO1xuXG4gICAgICAgIC8vIDIuIE7DunQgR2nhuqNtIEPGsOG7o2MgKC0pIC0gZMO5bmcgc3RpY2tlciB1aV9udXRfdHJ1LnBuZ1xuICAgICAgICBjb25zdCBidG5NaW51cyA9IG5ldyBjYy5Ob2RlKCdCdG5CZXRNaW51cycpO1xuICAgICAgICBidG5NaW51cy5wYXJlbnQgPSBkZWNrO1xuICAgICAgICBidG5NaW51cy5zZXRQb3NpdGlvbigtMTQyLCAwKTtcbiAgICAgICAgYnRuTWludXMuc2V0Q29udGVudFNpemUoNzIsIDcyKTtcbiAgICAgICAgY29uc3QgbWludXNTcHIgPSBidG5NaW51cy5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgbWludXNTcHIuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBtaW51c1Nwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvdWlfbnV0X3RydScpO1xuICAgICAgICB0aGlzLmJpbmRCdXR0b25TY2FsZUZlZWRiYWNrKGJ0bk1pbnVzLCAoKSA9PiB0aGlzLm9uQWRqdXN0QmV0KC0xKSk7XG5cbiAgICAgICAgLy8gMy4gTsO6dCBTUElOIENow61uaCBHaeG7r2EgLSBkw7luZyBzdGlja2VyIHVpX251dF9xdWF5LnBuZ1xuICAgICAgICBjb25zdCBidG5TcGluID0gbmV3IGNjLk5vZGUoJ0J0blNwaW5NYWluJyk7XG4gICAgICAgIGJ0blNwaW4ucGFyZW50ID0gZGVjaztcbiAgICAgICAgYnRuU3Bpbi5zZXRQb3NpdGlvbigwLCAwKTtcbiAgICAgICAgYnRuU3Bpbi5zZXRDb250ZW50U2l6ZSgxNDgsIDE0OCk7XG4gICAgICAgIGNvbnN0IHNwaW5TcHIgPSBidG5TcGluLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBzcGluU3ByLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgc3BpblNwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvdWlfbnV0X3F1YXknKTtcbiAgICAgICAgdGhpcy5fc3BpbkJ0bk5vZGUgPSBidG5TcGluO1xuICAgICAgICB0aGlzLmJpbmRCdXR0b25TY2FsZUZlZWRiYWNrKGJ0blNwaW4sICgpID0+IHRoaXMub25TcGluQnV0dG9uQ2xpY2tlZCgpKTtcblxuICAgICAgICAvLyA0LiBOw7p0IFTEg25nIEPGsOG7o2MgKCspIC0gZMO5bmcgc3RpY2tlciB1aV9udXRfY29uZy5wbmdcbiAgICAgICAgY29uc3QgYnRuUGx1cyA9IG5ldyBjYy5Ob2RlKCdCdG5CZXRQbHVzJyk7XG4gICAgICAgIGJ0blBsdXMucGFyZW50ID0gZGVjaztcbiAgICAgICAgYnRuUGx1cy5zZXRQb3NpdGlvbigxNDIsIDApO1xuICAgICAgICBidG5QbHVzLnNldENvbnRlbnRTaXplKDcyLCA3Mik7XG4gICAgICAgIGNvbnN0IHBsdXNTcHIgPSBidG5QbHVzLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBwbHVzU3ByLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgcGx1c1Nwci5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvdWlfbnV0X2NvbmcnKTtcbiAgICAgICAgdGhpcy5iaW5kQnV0dG9uU2NhbGVGZWVkYmFjayhidG5QbHVzLCAoKSA9PiB0aGlzLm9uQWRqdXN0QmV0KDEpKTtcblxuICAgICAgICAvLyA1LiBOw7p0IEFVVE8gU1BJTiAoVOG7sSDEkeG7mW5nIHF1YXkpIMSR4buTbmcgYuG7mSBwaG9uZyBjw6FjaCB0csOybiB2aeG7gW4gxJHhu5NuZyBiw6puIHBo4bqjaVxuICAgICAgICBjb25zdCBidG5BdXRvID0gbmV3IGNjLk5vZGUoJ0J0bkF1dG9TcGluJyk7XG4gICAgICAgIGJ0bkF1dG8ucGFyZW50ID0gZGVjaztcbiAgICAgICAgYnRuQXV0by5zZXRQb3NpdGlvbigyNTgsIDApO1xuICAgICAgICBidG5BdXRvLnNldENvbnRlbnRTaXplKDc0LCA3NCk7XG4gICAgICAgIGNvbnN0IGFnID0gYnRuQXV0by5hZGRDb21wb25lbnQoY2MuR3JhcGhpY3MpO1xuICAgICAgICBhZy5maWxsQ29sb3IgPSBjYy5jb2xvcig0NiwgNTIsIDQ2LCAyNDUpO1xuICAgICAgICBhZy5jaXJjbGUoMCwgMCwgMzYpO1xuICAgICAgICBhZy5maWxsKCk7XG4gICAgICAgIGFnLmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgYWcuc3Ryb2tlQ29sb3IgPSBjYy5jb2xvcigyMDUsIDE2OCwgOTYsIDIyNSk7XG4gICAgICAgIGFnLmNpcmNsZSgwLCAwLCAzNik7XG4gICAgICAgIGFnLnN0cm9rZSgpO1xuXG4gICAgICAgIGNvbnN0IGF1dG9UeHQgPSBuZXcgY2MuTm9kZSgnQXV0b0xibCcpO1xuICAgICAgICBhdXRvVHh0LnBhcmVudCA9IGJ0bkF1dG87XG4gICAgICAgIGF1dG9UeHQueSA9IDA7XG4gICAgICAgIGF1dG9UeHQuY29sb3IgPSBjYy5jb2xvcigyNDIsIDIzMiwgMjEwKTtcbiAgICAgICAgdGhpcy5fYXV0b0xhYmVsID0gYXV0b1R4dC5hZGRDb21wb25lbnQoY2MuTGFiZWwpO1xuICAgICAgICB0aGlzLl9hdXRvTGFiZWwuZm9udEZhbWlseSA9ICdTZWdvZSBVSSc7XG4gICAgICAgIHRoaXMuX2F1dG9MYWJlbC5zdHJpbmcgPSAnQVVUTyc7XG4gICAgICAgIHRoaXMuX2F1dG9MYWJlbC5mb250U2l6ZSA9IDE3O1xuICAgICAgICB0aGlzLl9hdXRvTGFiZWwubGluZUhlaWdodCA9IDIyO1xuICAgICAgICB0aGlzLl9hdXRvTGFiZWwuZW5hYmxlQm9sZCA9IHRydWU7XG4gICAgICAgIHRoaXMuX2F1dG9MYWJlbC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICB0aGlzLl9hdXRvTGFiZWwudmVydGljYWxBbGlnbiA9IGNjLkxhYmVsLlZlcnRpY2FsQWxpZ24uQ0VOVEVSO1xuICAgICAgICB0aGlzLmJpbmRCdXR0b25TY2FsZUZlZWRiYWNrKGJ0bkF1dG8sICgpID0+IHRoaXMub25Ub2dnbGVBdXRvU3BpbigpKTtcbiAgICB9XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gWOG7rCBMw50gU+G7sCBLSeG7hk4gVMavxqBORyBUw4FDIE5Hxq/hu5xJIENIxqBJXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIHByaXZhdGUgb25TcGluQnV0dG9uQ2xpY2tlZCgpOiB2b2lkIHtcbiAgICAgICAgaWYgKHRoaXMuX3N0YXRlICE9PSBTbG90U3RhdGUuSURMRSkge1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZXhlY3V0ZVNwaW5Sb3VuZChmYWxzZSk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBvbkFkanVzdEJldChkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGlmICh0aGlzLl9zdGF0ZSAhPT0gU2xvdFN0YXRlLklETEUgfHwgdGhpcy5faXNJbkZyZWVTcGluc01vZGUpIHtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBXZXN0ZXJuQXVkaW9TeW50aC5wbGF5VWlDbGljaygpO1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU2xvdENvbmZpZy5CRVRfTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMuX2JldEluZGV4ICsgZGVsdGEpKTtcbiAgICAgICAgaWYgKG5leHRJZHggIT09IHRoaXMuX2JldEluZGV4KSB7XG4gICAgICAgICAgICB0aGlzLl9iZXRJbmRleCA9IG5leHRJZHg7XG4gICAgICAgICAgICB0aGlzLl9qYWNrcG90QmFyLnNldEJldEFtb3VudCh0aGlzLmN1cnJlbnRCZXQpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoSHVkTGFiZWxzKCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwcml2YXRlIG9uVG9nZ2xlVHVyYm8oKTogdm9pZCB7XG4gICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuX2lzVHVyYm8gPSAhdGhpcy5faXNUdXJibztcbiAgICAgICAgaWYgKHRoaXMuX3R1cmJvU3ByaXRlKSB7XG4gICAgICAgICAgICB0aGlzLl90dXJib1Nwcml0ZS5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZShcbiAgICAgICAgICAgICAgICB0aGlzLl9pc1R1cmJvID8gJ3VpL3VpX251dF90YW5nX3RvY19vbicgOiAndWkvdWlfbnV0X3RhbmdfdG9jJ1xuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5fdHVyYm9JbmRpY2F0b3IpIHtcbiAgICAgICAgICAgIHRoaXMuX3R1cmJvSW5kaWNhdG9yLmFjdGl2ZSA9IHRoaXMuX2lzVHVyYm87XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zZXRNYXJxdWVlVGV4dCh0aGlzLl9pc1R1cmJvID8gJ8SQw6MgQuG6rFQgY2jhur8gxJHhu5kgUXVheSBTacOqdSBU4buRYyAoVHVyYm8pIScgOiAnxJDDoyBU4bquVCBjaOG6vyDEkeG7mSBRdWF5IFNpw6p1IFThu5FjLicpO1xuICAgIH1cblxuICAgIHByaXZhdGUgb25Ub2dnbGVBdXRvU3BpbigpOiB2b2lkIHtcbiAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5faXNBdXRvU3BpbiA9ICF0aGlzLl9pc0F1dG9TcGluO1xuICAgICAgICBpZiAodGhpcy5fYXV0b0xhYmVsKSB7XG4gICAgICAgICAgICB0aGlzLl9hdXRvTGFiZWwuc3RyaW5nID0gdGhpcy5faXNBdXRvU3BpbiA/ICdE4buqTkcnIDogJ0FVVE8nO1xuICAgICAgICAgICAgdGhpcy5fYXV0b0xhYmVsLm5vZGUuY29sb3IgPSB0aGlzLl9pc0F1dG9TcGluID8gY2MuY29sb3IoMjU1LCAyMTQsIDc4KSA6IGNjLmNvbG9yKDI0MiwgMjMyLCAyMTApO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLl9pc0F1dG9TcGluICYmIHRoaXMuX3N0YXRlID09PSBTbG90U3RhdGUuSURMRSkge1xuICAgICAgICAgICAgdGhpcy5leGVjdXRlU3BpblJvdW5kKGZhbHNlKTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgYXN5bmMgb25GZWF0dXJlQnV5Q2xpY2tlZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgaWYgKHRoaXMuX3N0YXRlICE9PSBTbG90U3RhdGUuSURMRSB8fCB0aGlzLl9pc0luRnJlZVNwaW5zTW9kZSkge1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIC8vIFThuqFtIHThuq90IEF1dG8gU3BpbiBu4bq/dSDEkWFuZyBi4bqtdCDEkeG7gyBuZ8aw4budaSBjaMahaSB4w6FjIG5o4bqtbiBtdWEgaMWpIGFuIHRvw6BuXG4gICAgICAgIGlmICh0aGlzLl9pc0F1dG9TcGluKSB7XG4gICAgICAgICAgICB0aGlzLl9pc0F1dG9TcGluID0gZmFsc2U7XG4gICAgICAgICAgICBpZiAodGhpcy5fYXV0b0xhYmVsKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fYXV0b0xhYmVsLnN0cmluZyA9ICdBVVRPJztcbiAgICAgICAgICAgICAgICB0aGlzLl9hdXRvTGFiZWwubm9kZS5jb2xvciA9IGNjLmNvbG9yKDI0MiwgMjMyLCAyMTApO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVVpQ2xpY2soKTtcbiAgICAgICAgLy8gVOG6oW0ga2jDs2Egc3RhdGUgxJHhu4MgY2jhurduIG5o4bqlbiBxdWF5IHRyb25nIGzDumMgaOG7mXAgdGhv4bqhaSB4w6FjIG5o4bqtbiDEkWFuZyBt4bufXG4gICAgICAgIHRoaXMuX3N0YXRlID0gU2xvdFN0YXRlLkZSRUVfU1BJTl9JTlRSTztcblxuICAgICAgICBjb25zdCBtb2RhbFJlc3VsdCA9IGF3YWl0IHRoaXMuX3ZmeE1hbmFnZXIuc2hvd0ZlYXR1cmVCdXlDb25maXJtTW9kYWwoXG4gICAgICAgICAgICB0aGlzLl9iZXRJbmRleCxcbiAgICAgICAgICAgIHRoaXMuX2JhbGFuY2UsXG4gICAgICAgICAgICAobmV3QmV0SWR4OiBudW1iZXIpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLl9iZXRJbmRleCA9IG5ld0JldElkeDtcbiAgICAgICAgICAgICAgICB0aGlzLl9qYWNrcG90QmFyLnNldEJldEFtb3VudCh0aGlzLmN1cnJlbnRCZXQpO1xuICAgICAgICAgICAgICAgIHRoaXMucmVmcmVzaEh1ZExhYmVscygpO1xuICAgICAgICAgICAgfVxuICAgICAgICApO1xuXG4gICAgICAgIHRoaXMuX3N0YXRlID0gU2xvdFN0YXRlLklETEU7XG5cbiAgICAgICAgLy8gQ2jhu4kga2hpIG5nxrDhu51pIGNoxqFpIG5o4bqlbiBuw7p0IFwixJDhu5JORyDDnVwiIG3hu5tpIHRp4bq/biBow6BuaCB0cuG7qyB0aeG7gW4gbXVhIGjFqSB2w6AgcXVheSBTY2F0dGVyIVxuICAgICAgICBpZiAobW9kYWxSZXN1bHQuY29uZmlybWVkKSB7XG4gICAgICAgICAgICB0aGlzLl9iZXRJbmRleCA9IG1vZGFsUmVzdWx0LnNlbGVjdGVkQmV0SW5kZXg7XG4gICAgICAgICAgICB0aGlzLl9qYWNrcG90QmFyLnNldEJldEFtb3VudCh0aGlzLmN1cnJlbnRCZXQpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoSHVkTGFiZWxzKCk7XG4gICAgICAgICAgICB0aGlzLmV4ZWN1dGVTcGluUm91bmQodHJ1ZSk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gVsOSTkcgTOG6tlAgQ+G7kFQgTMOVSTogU1BJTiAtPiBFVkFMVUFURSAzNjAwIFdBWVMgLT4gRVhQTE9ERS9XSUxEIC0+IENBU0NBREVcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHJpdmF0ZSBhc3luYyBleGVjdXRlU3BpblJvdW5kKGlzRmVhdHVyZUJ1eTogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICAvLyAxLiBUcuG7qyB0aeG7gW4gY8aw4bujYyAoaG/hurdjIHRy4burIGzGsOG7o3QgRnJlZSBTcGluKVxuICAgICAgICBpZiAodGhpcy5faXNJbkZyZWVTcGluc01vZGUgJiYgdGhpcy5fZnJlZVNwaW5zUmVtYWluaW5nID4gMCkge1xuICAgICAgICAgICAgdGhpcy5fZnJlZVNwaW5zUmVtYWluaW5nLS07XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUZyZWVTcGluQmFkZ2UoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IGNvc3QgPSBpc0ZlYXR1cmVCdXlcbiAgICAgICAgICAgICAgICA/IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeSh0aGlzLmN1cnJlbnRCZXQgKiBTbG90Q29uZmlnLkZFQVRVUkVfQlVZX0NPU1RfTVVMVClcbiAgICAgICAgICAgICAgICA6IHRoaXMuY3VycmVudEJldDtcblxuICAgICAgICAgICAgaWYgKHRoaXMuX2JhbGFuY2UgPCBjb3N0KSB7XG4gICAgICAgICAgICAgICAgdGhpcy5faXNBdXRvU3BpbiA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIGlmICh0aGlzLl9hdXRvTGFiZWwpIHRoaXMuX2F1dG9MYWJlbC5zdHJpbmcgPSAnQVVUTyc7XG4gICAgICAgICAgICAgICAgdGhpcy5zZXRNYXJxdWVlVGV4dCgnU+G7kSBkxrAga2jDtG5nIMSR4bunLCB2dWkgbMOybmcgZ2nhuqNtIG3hu6ljIGPGsOG7o2MhJyk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgdGhpcy5fYmFsYW5jZSA9IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeSh0aGlzLl9iYWxhbmNlIC0gY29zdCk7XG4gICAgICAgICAgICB0aGlzLl9yb3VuZFRvdGFsV2luID0gMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIMSQ4bq3dCBo4buHIHPhu5EgbmjDom4ga2jhu59pIMSRaeG7g20gY+G7p2EgbMaw4bujdCBxdWF5OlxuICAgICAgICAvLyAgICAtIEJhc2UgR2FtZTogeDEgKGluZGV4IDApXG4gICAgICAgIC8vICAgIC0gRnJlZSBTcGluczogeDggKGluZGV4IDMpXG4gICAgICAgIGNvbnN0IHN0YXJ0TXVsdElkeCA9IHRoaXMuX2lzSW5GcmVlU3BpbnNNb2RlXG4gICAgICAgICAgICA/IFNsb3RDb25maWcuRlJFRVNQSU5fU1RBUlRfTVVMVElQTElFUl9JRFhcbiAgICAgICAgICAgIDogU2xvdENvbmZpZy5CQVNFX1NUQVJUX01VTFRJUExJRVJfSURYO1xuICAgICAgICB0aGlzLl9tdWx0aXBsaWVyV2hlZWwucmVzZXRUb0luZGV4KHN0YXJ0TXVsdElkeCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZExhYmVscygpO1xuXG4gICAgICAgIC8vIDMuIENodXnhu4NuIHNhbmcgdHLhuqFuZyB0aMOhaSBTUElOTklOR1xuICAgICAgICB0aGlzLl9zdGF0ZSA9IFNsb3RTdGF0ZS5TUElOTklORztcbiAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVNwaW5TdGFydCgpO1xuICAgICAgICB0aGlzLmFuaW1hdGVTcGluQnV0dG9uUm90YXRpb24odHJ1ZSk7XG4gICAgICAgIHRoaXMuc2V0TWFycXVlZVRleHQoXG4gICAgICAgICAgICBpc0ZlYXR1cmVCdXlcbiAgICAgICAgICAgICAgICA/ICfEkGFuZyBzxINuIEtobyBWw6BuZyBTQ0FUVEVSIGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zLi4uJ1xuICAgICAgICAgICAgICAgIDogJzM2MDAgxJDGr+G7nE5HIFRI4bquTkcgLSBDaMO6YyBDYW8gQuG7k2kgxJDhuqFpIFRo4bqvbmchJ1xuICAgICAgICApO1xuXG4gICAgICAgIC8vIFNpbmggYsOgbiBj4budIG3hu5tpIHbDoCB0aOG6oyByxqFpIDYgY+G7mXQgbOG7pWMgZ2nDoWMgKHThu7EgY2jhu5twIHPDoW5nICYgcsahaSBjaOG6rW0gZOG6p24gbuG6v3UgcmEgPj0gMiBTQ0FUVEVSISlcbiAgICAgICAgdGhpcy5fZ3JpZCA9IFdheXNFdmFsdWF0b3IuZ2VuZXJhdGVJbml0aWFsR3JpZChpc0ZlYXR1cmVCdXkpO1xuICAgICAgICBhd2FpdCB0aGlzLl9oZXhCb2FyZC5wbGF5U3BpbkFsbENvbHVtbnMoXG4gICAgICAgICAgICB0aGlzLl9ncmlkLFxuICAgICAgICAgICAgdGhpcy5faXNUdXJibyxcbiAgICAgICAgICAgIChjb2wpID0+IHtcbiAgICAgICAgICAgICAgICBXZXN0ZXJuQXVkaW9TeW50aC5wbGF5UmVlbExhbmQoY29sKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgICAgICAgdGhpcy5zZXRNYXJxdWVlVGV4dCgn4piFIMSQw6MgY8OzIDIgU0NBVFRFUiEgSOG7k2kgaOG7mXAgc8SDbiBLaG8gVsOgbmcgdGjhu6kgMy4uLicpO1xuICAgICAgICAgICAgfVxuICAgICAgICApO1xuICAgICAgICB0aGlzLmFuaW1hdGVTcGluQnV0dG9uUm90YXRpb24oZmFsc2UpO1xuXG4gICAgICAgIC8vIDQuIFbDsm5nIGzhurdwIE7hu5UgRMOieSBDaHV54buBbiAoQ2FzY2FkZSAvIFR1bWJsZSBMb29wKVxuICAgICAgICBsZXQgY2FzY2FkZVN0ZXAgPSAwO1xuICAgICAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgICAgICAgdGhpcy5fc3RhdGUgPSBTbG90U3RhdGUuRVZBTFVBVElORztcbiAgICAgICAgICAgIGNvbnN0IGN1cnJlbnRNdWx0ID0gdGhpcy5fbXVsdGlwbGllcldoZWVsLmN1cnJlbnRNdWx0aXBsaWVyO1xuICAgICAgICAgICAgY29uc3QgZXZhbFJlc3VsdDogSUV2YWx1YXRpb25SZXN1bHQgPSBXYXlzRXZhbHVhdG9yLmV2YWx1YXRlKFxuICAgICAgICAgICAgICAgIHRoaXMuX2dyaWQsXG4gICAgICAgICAgICAgICAgdGhpcy5jdXJyZW50QmV0LFxuICAgICAgICAgICAgICAgIGN1cnJlbnRNdWx0XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICAvLyBLaMO0bmcgY8OybiB04buVIGjhu6NwIG7DoG8gdGjhuq9uZyAtPiBr4bq/dCB0aMO6YyBjaHXhu5dpIENhc2NhZGUhXG4gICAgICAgICAgICBpZiAoIWV2YWxSZXN1bHQuaGFzV2luKSB7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNhc2NhZGVTdGVwKys7XG5cbiAgICAgICAgICAgIC8vIDRhLiBD4buZbmcgdGnhu4FuIHRo4bqvbmcgY+G7p2EgYsaw4bubYyBu4buVIGhp4buHbiB04bqhaSAmIHBow6F0IHPDoW5nIGPDoWMgw7QgdGjhuq9uZ1xuICAgICAgICAgICAgdGhpcy5fcm91bmRUb3RhbFdpbiA9IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeShcbiAgICAgICAgICAgICAgICB0aGlzLl9yb3VuZFRvdGFsV2luICsgZXZhbFJlc3VsdC50b3RhbE11bHRpcGxpZWRXaW5cbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICB0aGlzLl9iYWxhbmNlID0gV2F5c0V2YWx1YXRvci5yb3VuZEN1cnJlbmN5KHRoaXMuX2JhbGFuY2UgKyBldmFsUmVzdWx0LnRvdGFsTXVsdGlwbGllZFdpbik7XG4gICAgICAgICAgICB0aGlzLnJlZnJlc2hIdWRMYWJlbHMoKTtcblxuICAgICAgICAgICAgdGhpcy5faGV4Qm9hcmQuaGlnaGxpZ2h0V2luQ2VsbHMoZXZhbFJlc3VsdCk7XG4gICAgICAgICAgICB0aGlzLl9tdWx0aXBsaWVyV2hlZWwucHVsc2VBY3RpdmVTbG90KCk7XG5cbiAgICAgICAgICAgIC8vIEhp4buDbiB0aOG7iyB0aMO0bmcgdGluIMSRxrDhu51uZyB0aOG6r25nIGzDqm4gdGhhbmggTWFycXVlZVxuICAgICAgICAgICAgY29uc3QgbWFpbldpbiA9IGV2YWxSZXN1bHQud2luRGV0YWlsc1swXTtcbiAgICAgICAgICAgIGNvbnN0IHN5bU5hbWUgPSBTbG90Q29uZmlnLlNZTUJPTFNbbWFpbldpbi5zeW1ib2xJZF0ubmFtZVZpO1xuICAgICAgICAgICAgdGhpcy5zZXRNYXJxdWVlVGV4dChcbiAgICAgICAgICAgICAgICBgJHtzeW1OYW1lfSAoJHttYWluV2luLndheXNDb3VudH0gxJDGsOG7nW5nKSB4JHtjdXJyZW50TXVsdH0gPSArxJEke2V2YWxSZXN1bHQudG90YWxNdWx0aXBsaWVkV2luLnRvRml4ZWQoMil9IWBcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICB0aGlzLl92ZnhNYW5hZ2VyLnNwYXduRmxvYXRpbmdXaW5Qb3B1cChldmFsUmVzdWx0LnRvdGFsTXVsdGlwbGllZFdpbiwgY3VycmVudE11bHQpO1xuXG4gICAgICAgICAgICBjb25zdCBob2xkVGltZSA9IHRoaXMuX2lzVHVyYm9cbiAgICAgICAgICAgICAgICA/IFNsb3RDb25maWcuVElNSU5HLlRVUkJPLndpbkhpZ2hsaWdodEhvbGRcbiAgICAgICAgICAgICAgICA6IFNsb3RDb25maWcuVElNSU5HLk5PUk1BTC53aW5IaWdobGlnaHRIb2xkO1xuICAgICAgICAgICAgYXdhaXQgdGhpcy53YWl0U2Vjb25kcyhob2xkVGltZSk7XG5cbiAgICAgICAgICAgIC8vIDRiLiBQaGEgRVhQTE9ESU5HOiBO4buVIHR1bmcgY8OhYyDDtCB0aOG6r25nIHRoxrDhu51uZyAmIEJp4bq/biBow6xuaCBLaHVuZyBWw6BuZyAtPiBXSUxEIVxuICAgICAgICAgICAgdGhpcy5fc3RhdGUgPSBTbG90U3RhdGUuRVhQTE9ESU5HO1xuICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheUNhc2NhZGVFeHBsb2RlKGNhc2NhZGVTdGVwKTtcbiAgICAgICAgICAgIGlmIChldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxscy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVdpbGRNb3JwaCgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBC4bqvbiB0aWEgbOG7rWEgVkZYIHThuqFpIHThu6tuZyDDtCBu4buVICYgdGlhIHNhbyB2w6BuZyB04bqhaSB04burbmcgw7QgaMOzYSBXSUxEXG4gICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV2YWxSZXN1bHQuZXhwbG9kZUNlbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYyA9IGV2YWxSZXN1bHQuZXhwbG9kZUNlbGxzW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IHN5bUlkID0gdGhpcy5fZ3JpZFtjLmNvbF1bYy5yb3ddLnN5bWJvbElkO1xuICAgICAgICAgICAgICAgIGNvbnN0IGhleCA9IFNsb3RDb25maWcuU1lNQk9MU1tzeW1JZF0uZ2xvd0NvbG9ySGV4O1xuICAgICAgICAgICAgICAgIGNvbnN0IHdQb3MgPSB0aGlzLl9oZXhCb2FyZC5nZXRDZWxsV29ybGRQb3MoYy5jb2wsIGMucm93KTtcbiAgICAgICAgICAgICAgICB0aGlzLl92ZnhNYW5hZ2VyLnNwYXduQ2VsbEV4cGxvc2lvbih3UG9zLCBoZXgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGMgPSBldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxsc1tpXTtcbiAgICAgICAgICAgICAgICBjb25zdCB3UG9zID0gdGhpcy5faGV4Qm9hcmQuZ2V0Q2VsbFdvcmxkUG9zKGMuY29sLCBjLnJvdyk7XG4gICAgICAgICAgICAgICAgdGhpcy5fdmZ4TWFuYWdlci5zcGF3bldpbGRNb3JwaEZsYXNoKHdQb3MpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoY3VycmVudE11bHQgPj0gNCB8fCBjYXNjYWRlU3RlcCA+PSAyKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fdmZ4TWFuYWdlci5zaGFrZVRhcmdldCh0aGlzLl9oZXhCb2FyZC5ub2RlLCBNYXRoLm1pbigxMiwgNCArIGNhc2NhZGVTdGVwICogMikpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBhd2FpdCB0aGlzLl9oZXhCb2FyZC5wbGF5RXhwbG9kZUFuZFdpbGRNb3JwaChldmFsUmVzdWx0LCB0aGlzLl9pc1R1cmJvKTtcblxuICAgICAgICAgICAgLy8gNGMuIFBoYSBDQVNDQURJTkc6IEPhuq1wIG5o4bqtdCBt4bqjbmcgbG9naWMgMkQgdsOgIHRo4bqjIHLGoWkgYmnhu4N1IHTGsOG7o25nIHBow61hIHRyw6puICsgc2luaCBt4bubaVxuICAgICAgICAgICAgdGhpcy5fc3RhdGUgPSBTbG90U3RhdGUuQ0FTQ0FESU5HO1xuICAgICAgICAgICAgY29uc3QgY2FzY2FkZURhdGEgPSBXYXlzRXZhbHVhdG9yLmFwcGx5Q2FzY2FkZVRvR3JpZCh0aGlzLl9ncmlkLCBldmFsUmVzdWx0KTtcblxuICAgICAgICAgICAgLy8gxJDhu5NuZyB0aOG7nWkgeG9heSBUaGFuaCBNdWx0aXBsaWVyIHNhbmcgbeG7kWMgbmjDom4gxJHDtGkgdGnhur9wIHRoZW8gKHgxIC0+IHgyIC0+IHg0IC4uLiAtPiB4MTAyNClcbiAgICAgICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlNdWx0aXBsaWVyVXAodGhpcy5fbXVsdGlwbGllcldoZWVsLmN1cnJlbnRJbmRleCArIDEpO1xuICAgICAgICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgICAgICAgICAgIHRoaXMuX2hleEJvYXJkLnBsYXlDYXNjYWRlQWxsQ29sdW1ucyhjYXNjYWRlRGF0YSwgdGhpcy5faXNUdXJibyksXG4gICAgICAgICAgICAgICAgdGhpcy5fbXVsdGlwbGllcldoZWVsLmFkdmFuY2VOZXh0KHRoaXMuX2lzVHVyYm8pLFxuICAgICAgICAgICAgXSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLl9oZXhCb2FyZC5jbGVhckFsbEhpZ2hsaWdodHMoKTtcblxuICAgICAgICAvLyA1LiBLaeG7g20gdHJhIGvDrWNoIGhv4bqhdCBTQ0FUVEVSIEZyZWUgU3BpbnMgc2F1IGtoaSBiw6BuIGPhu50gxJHDoyDhu5VuIMSR4buLbmhcbiAgICAgICAgY29uc3QgZmluYWxDaGVjayA9IFdheXNFdmFsdWF0b3IuZXZhbHVhdGUodGhpcy5fZ3JpZCwgdGhpcy5jdXJyZW50QmV0LCAxKTtcbiAgICAgICAgaWYgKGZpbmFsQ2hlY2sudHJpZ2dlcmVkRnJlZVNwaW5zID4gMCkge1xuICAgICAgICAgICAgdGhpcy5fc3RhdGUgPSBTbG90U3RhdGUuRlJFRV9TUElOX0lOVFJPO1xuICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheUJpZ1dpbkZhbmZhcmUoKTtcbiAgICAgICAgICAgIGNvbnN0IGlzUmV0cmlnZ2VyID0gdGhpcy5faXNJbkZyZWVTcGluc01vZGU7XG4gICAgICAgICAgICB0aGlzLl9mcmVlU3BpbnNSZW1haW5pbmcgKz0gZmluYWxDaGVjay50cmlnZ2VyZWRGcmVlU3BpbnM7XG4gICAgICAgICAgICB0aGlzLl9pc0luRnJlZVNwaW5zTW9kZSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUZyZWVTcGluQmFkZ2UoKTtcblxuICAgICAgICAgICAgYXdhaXQgdGhpcy5fdmZ4TWFuYWdlci5zaG93RnJlZVNwaW5zUG9zdGVyKGZpbmFsQ2hlY2sudHJpZ2dlcmVkRnJlZVNwaW5zLCBpc1JldHJpZ2dlcik7XG4gICAgICAgIH1cblxuICAgICAgICAvLyA2LiBLaeG7g20gdHJhIFZpbmggRGFuaCBUaOG6r25nIEzhu5tuIChCaWcgV2luID49IDEweCBt4bupYyBjxrDhu6NjKVxuICAgICAgICBpZiAoIXRoaXMuX2lzSW5GcmVlU3BpbnNNb2RlICYmIHRoaXMuX3JvdW5kVG90YWxXaW4gPj0gdGhpcy5jdXJyZW50QmV0ICogMTApIHtcbiAgICAgICAgICAgIHRoaXMuX3N0YXRlID0gU2xvdFN0YXRlLkJJR19XSU5fUFJFU0VOVDtcbiAgICAgICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlCaWdXaW5GYW5mYXJlKCk7XG4gICAgICAgICAgICBhd2FpdCB0aGlzLl92ZnhNYW5hZ2VyLnNob3dCaWdXaW5PdmVybGF5KHRoaXMuX3JvdW5kVG90YWxXaW4sIHRoaXMuY3VycmVudEJldCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBO4bq/dSB24burYSBr4bq/dCB0aMO6YyBsxrDhu6N0IEZyZWUgU3BpbiBjdeG7kWkgY8O5bmcgLT4gVOG7lW5nIGvhur90IHRvw6BuIGLhu5kgY2hp4bq/biBs4bujaSBwaOG6qW0gRnJlZSBTcGlucyFcbiAgICAgICAgaWYgKHRoaXMuX2lzSW5GcmVlU3BpbnNNb2RlICYmIHRoaXMuX2ZyZWVTcGluc1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLl9pc0luRnJlZVNwaW5zTW9kZSA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVGcmVlU3BpbkJhZGdlKCk7XG4gICAgICAgICAgICBpZiAodGhpcy5fcm91bmRUb3RhbFdpbiA+IDApIHtcbiAgICAgICAgICAgICAgICB0aGlzLl9zdGF0ZSA9IFNsb3RTdGF0ZS5CSUdfV0lOX1BSRVNFTlQ7XG4gICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheUJpZ1dpbkZhbmZhcmUoKTtcbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLl92ZnhNYW5hZ2VyLnNob3dCaWdXaW5PdmVybGF5KHRoaXMuX3JvdW5kVG90YWxXaW4sIHRoaXMuY3VycmVudEJldCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLl9tdWx0aXBsaWVyV2hlZWwucmVzZXRUb0luZGV4KFNsb3RDb25maWcuQkFTRV9TVEFSVF9NVUxUSVBMSUVSX0lEWCwgdHJ1ZSk7XG4gICAgICAgICAgICB0aGlzLnNldE1hcnF1ZWVUZXh0KCdL4bq/dCB0aMO6YyBWw7JuZyBRdWF5IE1p4buFbiBQaMOtISBT4bq1biBzw6BuZyBsxrDhu6N0IHPEg24gbeG7m2kuJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5fcm91bmRUb3RhbFdpbiA+IDAgJiYgIXRoaXMuX2lzSW5GcmVlU3BpbnNNb2RlKSB7XG4gICAgICAgICAgICB0aGlzLnNldE1hcnF1ZWVUZXh0KGBU4buVbmcgdGjhuq9uZyBsxrDhu6N0IG7DoHk6IMSRJHt0aGlzLl9yb3VuZFRvdGFsV2luLnRvRml4ZWQoMil9IWApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gNy4gxJDGsGEgU3RhdGUgTWFjaGluZSB24buBIElETEUgKGhv4bq3YyB04buxIMSR4buZbmcgcXVheSB0aeG6v3AgbuG6v3UgY8OybiBGcmVlIFNwaW5zIC8gxJFhbmcgYuG6rXQgQXV0bylcbiAgICAgICAgdGhpcy5fc3RhdGUgPSBTbG90U3RhdGUuSURMRTtcblxuICAgICAgICBpZiAodGhpcy5faXNJbkZyZWVTcGluc01vZGUgJiYgdGhpcy5fZnJlZVNwaW5zUmVtYWluaW5nID4gMCkge1xuICAgICAgICAgICAgYXdhaXQgdGhpcy53YWl0U2Vjb25kcyh0aGlzLl9pc1R1cmJvID8gMC4yMiA6IDAuNDUpO1xuICAgICAgICAgICAgdGhpcy5leGVjdXRlU3BpblJvdW5kKGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLl9pc0F1dG9TcGluKSB7XG4gICAgICAgICAgICBhd2FpdCB0aGlzLndhaXRTZWNvbmRzKHRoaXMuX2lzVHVyYm8gPyAwLjIwIDogMC40Mik7XG4gICAgICAgICAgICBpZiAodGhpcy5faXNBdXRvU3BpbiAmJiB0aGlzLl9zdGF0ZSA9PT0gU2xvdFN0YXRlLklETEUpIHtcbiAgICAgICAgICAgICAgICB0aGlzLmV4ZWN1dGVTcGluUm91bmQoZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIEPDgUMgSMOATSBC4buUIFRS4buiIEdJQU8gREnhu4ZOIEhVRFxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICBwcml2YXRlIHJlZnJlc2hIdWRMYWJlbHMoKTogdm9pZCB7XG4gICAgICAgIGlmICh0aGlzLl9iYWxhbmNlTGFiZWwpIHtcbiAgICAgICAgICAgIHRoaXMuX2JhbGFuY2VMYWJlbC5zdHJpbmcgPSBgxJEke1ZmeE1hbmFnZXIuZm9ybWF0Q29tbWFOdW1iZXIodGhpcy5fYmFsYW5jZSl9YDtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5fYmV0TGFiZWwpIHtcbiAgICAgICAgICAgIHRoaXMuX2JldExhYmVsLnN0cmluZyA9IGDEkSR7VmZ4TWFuYWdlci5mb3JtYXRDb21tYU51bWJlcih0aGlzLmN1cnJlbnRCZXQpfWA7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuX3JvdW5kV2luTGFiZWwpIHtcbiAgICAgICAgICAgIHRoaXMuX3JvdW5kV2luTGFiZWwuc3RyaW5nID0gYMSRJHtWZnhNYW5hZ2VyLmZvcm1hdENvbW1hTnVtYmVyKHRoaXMuX3JvdW5kVG90YWxXaW4pfWA7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuX2ZlYXR1cmVCdXlQcmljZUxhYmVsKSB7XG4gICAgICAgICAgICBjb25zdCBidXlDb3N0ID0gV2F5c0V2YWx1YXRvci5yb3VuZEN1cnJlbmN5KHRoaXMuY3VycmVudEJldCAqIFNsb3RDb25maWcuRkVBVFVSRV9CVVlfQ09TVF9NVUxUKTtcbiAgICAgICAgICAgIHRoaXMuX2ZlYXR1cmVCdXlQcmljZUxhYmVsLnN0cmluZyA9IGDEkSR7VmZ4TWFuYWdlci5mb3JtYXRDb21tYU51bWJlcihidXlDb3N0KX1gO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgcHJpdmF0ZSB1cGRhdGVGcmVlU3BpbkJhZGdlKCk6IHZvaWQge1xuICAgICAgICBpZiAoIXRoaXMuX2ZyZWVTcGluQmFkZ2VOb2RlIHx8ICF0aGlzLl9mcmVlU3BpbkNvdW50TGFiZWwpIHJldHVybjtcbiAgICAgICAgY29uc3QgaW5GcyA9IHRoaXMuX2lzSW5GcmVlU3BpbnNNb2RlO1xuXG4gICAgICAgIC8vIEtoaSB2w6BvIEZyZWUgU3BpbnM6IOG6qG4gY+G7pW0gbsO6dCBTcGluL0PGsOG7o2MgJiBuw7p0IE11YSBIxakvRGVtbywgdGhheSBi4bqxbmcgYuG6o25nIGfhu5cgXCJWw5JORyBRVUFZIE1J4buETiBQSMONIEPDkk4gTOG6oElcIiBuaMawIOG6om5oIDIhXG4gICAgICAgIHRoaXMuX2ZyZWVTcGluQmFkZ2VOb2RlLmFjdGl2ZSA9IGluRnM7XG4gICAgICAgIGlmICh0aGlzLl9ib3R0b21EZWNrTm9kZSkge1xuICAgICAgICAgICAgdGhpcy5fYm90dG9tRGVja05vZGUuYWN0aXZlID0gIWluRnM7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuX2ZlYXR1cmVCdXlOb2RlKSB7XG4gICAgICAgICAgICB0aGlzLl9mZWF0dXJlQnV5Tm9kZS5hY3RpdmUgPSAhaW5GcztcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5fZGVtb0JpZ1dpbk5vZGUpIHtcbiAgICAgICAgICAgIHRoaXMuX2RlbW9CaWdXaW5Ob2RlLmFjdGl2ZSA9ICFpbkZzO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5fZnJlZVNwaW5Db3VudExhYmVsLnN0cmluZyA9IGAke3RoaXMuX2ZyZWVTcGluc1JlbWFpbmluZ31gO1xuICAgICAgICBpZiAoaW5Gcykge1xuICAgICAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC5ub2RlKTtcbiAgICAgICAgICAgIHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC5ub2RlLnNjYWxlID0gMS4yNDtcbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMuX2ZyZWVTcGluQ291bnRMYWJlbC5ub2RlKVxuICAgICAgICAgICAgICAgIC50bygwLjIyLCB7IHNjYWxlOiAxLjAgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBzZXRNYXJxdWVlVGV4dChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgICAgICBpZiAodGhpcy5fbWFycXVlZUxhYmVsKSB7XG4gICAgICAgICAgICB0aGlzLl9tYXJxdWVlTGFiZWwuc3RyaW5nID0gbXNnO1xuICAgICAgICAgICAgLy8gVOG7sSDEkeG7mW5nIGNvIHThu7cgbOG7hyBuaOG6uSBu4bq/dSBjw6J1IHRow7RuZyBiw6FvIGTDoGkgxJHhu4MgbHXDtG4gZ+G7jW4gxJHhurlwIHRyb25nIGtodW5nIDU2MHB4XG4gICAgICAgICAgICBjb25zdCBlc3RXaWR0aCA9IG1zZy5sZW5ndGggKiAxMS4yO1xuICAgICAgICAgICAgY29uc3Qgc2NhbGUgPSBlc3RXaWR0aCA+IDU0MCA/IE1hdGgubWF4KDAuNzQsIDU0MCAvIGVzdFdpZHRoKSA6IDEuMDtcbiAgICAgICAgICAgIHRoaXMuX21hcnF1ZWVMYWJlbC5ub2RlLnNjYWxlID0gc2NhbGU7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwcml2YXRlIGFuaW1hdGVTcGluQnV0dG9uUm90YXRpb24oc3Bpbm5pbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgaWYgKCF0aGlzLl9zcGluQnRuTm9kZSkgcmV0dXJuO1xuICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5fc3BpbkJ0bk5vZGUpO1xuICAgICAgICBpZiAoc3Bpbm5pbmcpIHtcbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMuX3NwaW5CdG5Ob2RlKVxuICAgICAgICAgICAgICAgIC5yZXBlYXRGb3JldmVyKGNjLnR3ZWVuKCkuYnkoMC41NSwgeyBhbmdsZTogLTM2MCB9KSlcbiAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuX3NwaW5CdG5Ob2RlLmFuZ2xlID0gMDtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgYmluZEJ1dHRvblNjYWxlRmVlZGJhY2sobm9kZTogY2MuTm9kZSwgY2FsbGJhY2s6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICAgICAgbm9kZS5vbihcbiAgICAgICAgICAgIGNjLk5vZGUuRXZlbnRUeXBlLlRPVUNIX1NUQVJULFxuICAgICAgICAgICAgKCkgPT4ge1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG5vZGUpLnRvKDAuMDYsIHsgc2NhbGU6IDAuOTEgfSkuc3RhcnQoKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB0aGlzXG4gICAgICAgICk7XG4gICAgICAgIG5vZGUub24oXG4gICAgICAgICAgICBjYy5Ob2RlLkV2ZW50VHlwZS5UT1VDSF9DQU5DRUwsXG4gICAgICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgICAgICAgY2MudHdlZW4obm9kZSkudG8oMC4wOCwgeyBzY2FsZTogMS4wIH0pLnN0YXJ0KCk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgdGhpc1xuICAgICAgICApO1xuICAgICAgICBub2RlLm9uKFxuICAgICAgICAgICAgY2MuTm9kZS5FdmVudFR5cGUuVE9VQ0hfRU5ELFxuICAgICAgICAgICAgKCkgPT4ge1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG5vZGUpLnRvKDAuMDgsIHsgc2NhbGU6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pLnN0YXJ0KCk7XG4gICAgICAgICAgICAgICAgY2FsbGJhY2soKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB0aGlzXG4gICAgICAgICk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSB3YWl0U2Vjb25kcyhzZWM6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIHRoaXMuc2NoZWR1bGVPbmNlKCgpID0+IHJlc29sdmUoKSwgc2VjKTtcbiAgICAgICAgfSk7XG4gICAgfVxufVxuIl19