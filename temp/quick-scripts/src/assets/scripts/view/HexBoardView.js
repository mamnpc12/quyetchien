"use strict";
cc._RF.push(module, 'ca0cbomirhGU5AepP9R5oQq', 'HexBoardView');
// scripts/view/HexBoardView.ts

"use strict";
/**
 * HexBoardView.ts
 * Quản lý tổng thể Bàn Quay 6 Cột Lục Giác (3 - 4 - 5 - 5 - 4 - 3):
 * - Lớp 1 (Dưới cùng): Nền gỗ sồi sẫm 6 cột (`hex_board_bg`)
 * - Lớp 2 (Giữa - Gắn cc.Mask IMAGE_STENCIL): Chứa 6 `ReelColumn` được cắt chéo 26.56 độ chuẩn hình lục giác
 * - Lớp 3 (Trên cùng): Khung viền đồng nổi 3D dập chữ `"3600 ĐƯỜNG"` (`hex_board_frame`) che mép cắt mượt mà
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
var AssetRegistry_1 = require("../pool/AssetRegistry");
var ReelColumn_1 = require("./ReelColumn");
var ccclass = cc._decorator.ccclass;
var HexBoardView = /** @class */ (function (_super) {
    __extends(HexBoardView, _super);
    function HexBoardView() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._columns = [];
        _this._maskNode = null;
        _this._frameNode = null;
        _this._boardFlashNode = null;
        return _this;
    }
    Object.defineProperty(HexBoardView.prototype, "columns", {
        get: function () {
            return this._columns;
        },
        enumerable: false,
        configurable: true
    });
    /** Dựng toàn bộ cấu trúc cây Node của bàn quay lục giác */
    HexBoardView.prototype.buildBoard = function () {
        this.node.setContentSize(688, 620);
        // 1. Nền gỗ lục giác phía sau các cuộn quay
        var bgNode = new cc.Node('HexBoardBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(688, 620);
        var bgSprite = bgNode.addComponent(cc.Sprite);
        bgSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/hex_board_bg');
        // 2. Vùng Mask cắt biểu tượng theo đúng đa giác lục giác
        this._maskNode = new cc.Node('HexMaskContainer');
        this._maskNode.parent = this.node;
        this._maskNode.setContentSize(688, 620);
        var mask = this._maskNode.addComponent(cc.Mask);
        var stencilFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/hex_board_stencil');
        if (stencilFrame) {
            mask.type = cc.Mask.Type.IMAGE_STENCIL;
            mask.spriteFrame = stencilFrame;
            mask.alphaThreshold = 0.15;
        }
        else {
            mask.type = cc.Mask.Type.RECT;
        }
        // Tạo 6 cột quay (3-4-5-5-4-3) bên trong HexMaskContainer
        this._columns = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            var colNode = new cc.Node("ReelCol_" + col);
            colNode.parent = this._maskNode;
            var reelCol = colNode.addComponent(ReelColumn_1.default);
            reelCol.initColumn(col);
            this._columns.push(reelCol);
        }
        // 3. Khung viền đồng "3600 ĐƯỜNG" nằm đè lên mép Mask
        this._frameNode = new cc.Node('HexBoardFrame');
        this._frameNode.parent = this.node;
        this._frameNode.setContentSize(688, 620);
        var frameSprite = this._frameNode.addComponent(cc.Sprite);
        frameSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        frameSprite.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/hex_board_frame');
        // 4. Lớp chớp sáng vàng toàn khung lục giác khi kích hoạt Săn Scatter (>= 2 Scatter)
        this._boardFlashNode = new cc.Node('BoardScatterFlash');
        this._boardFlashNode.parent = this.node;
        var fg = this._boardFlashNode.addComponent(cc.Graphics);
        var pts = SlotConfig_1.SlotConfig.HEX_STENCIL_POINTS;
        fg.lineWidth = 10;
        fg.strokeColor = cc.color(255, 232, 98, 240);
        fg.moveTo(pts[0].x, pts[0].y);
        for (var i = 1; i < pts.length; i++) {
            fg.lineTo(pts[i].x, pts[i].y);
        }
        fg.close();
        fg.stroke();
        this._boardFlashNode.active = false;
    };
    /** Bật / tắt hiệu ứng chớp sáng vàng toàn khung bàn quay lục giác */
    HexBoardView.prototype.setBoardScatterFlash = function (active) {
        if (!this._boardFlashNode)
            return;
        cc.Tween.stopAllByTarget(this._boardFlashNode);
        if (active) {
            this._boardFlashNode.active = true;
            this._boardFlashNode.opacity = 255;
            cc.tween(this._boardFlashNode)
                .repeatForever(cc.tween()
                .to(0.14, { opacity: 55 })
                .to(0.14, { opacity: 255 }))
                .start();
        }
        else {
            this._boardFlashNode.active = false;
        }
    };
    /** Điền bàn cờ khởi tạo */
    HexBoardView.prototype.renderInitialGrid = function (grid) {
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            this._columns[col].populateInitial(grid[col]);
        }
    };
    /**
     * Phát hiệu ứng quay 6 cột so le từ trái sang phải.
     * - Nếu tổng số SCATTER đã xuất hiện đạt >= 2 ở bất kỳ cột nào trước cột cuối,
     *   bàn quay lập tức CHỚP SÁNG VÀNG và các cột tiếp theo sẽ RƠI CHẬM DẦN TỪNG CỘT tạo độ hồi hộp cao!
     */
    HexBoardView.prototype.playSpinAllColumns = function (newGrid, isTurbo, onColumnLanded, onScatterAnticipationStart) {
        return __awaiter(this, void 0, Promise, function () {
            var timing, scatterCount, teaseStartCol, col, hasSc, landedScatters, normalTasks, _loop_1, this_1, col, _loop_2, this_2, col;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        timing = isTurbo ? SlotConfig_1.SlotConfig.TIMING.TURBO : SlotConfig_1.SlotConfig.TIMING.NORMAL;
                        scatterCount = 0;
                        teaseStartCol = SlotConfig_1.SlotConfig.REEL_COUNT;
                        for (col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
                            hasSc = newGrid[col].some(function (c) { return c.symbolId === SlotConfig_1.SymbolId.SCATTER; });
                            if (hasSc) {
                                scatterCount++;
                                if (scatterCount >= 2 && teaseStartCol === SlotConfig_1.SlotConfig.REEL_COUNT) {
                                    teaseStartCol = col + 1; // Từ cột kế tiếp trở đi sẽ chớp sáng & rơi chậm!
                                }
                            }
                        }
                        landedScatters = 0;
                        normalTasks = [];
                        _loop_1 = function (col) {
                            var stagger = col * timing.reelStaggerDelay;
                            if (col < teaseStartCol) {
                                var colHasScatter_1 = newGrid[col].some(function (c) { return c.symbolId === SlotConfig_1.SymbolId.SCATTER; });
                                normalTasks.push(this_1._columns[col]
                                    .playSpinDrop(newGrid[col], stagger, timing.dropOutDuration, timing.spinDropDuration, function (landedCol) {
                                    if (onColumnLanded)
                                        onColumnLanded(landedCol);
                                    if (colHasScatter_1) {
                                        landedScatters++;
                                        WesternAudioSynth_1.WesternAudioSynth.playScatterLand(landedScatters);
                                        _this._columns[landedCol].pulseScattersInColumn();
                                    }
                                }));
                            }
                            else {
                                // Thả rơi các biểu tượng cũ ra khỏi cột để chuẩn bị pha chớp sáng rơi chậm
                                this_1._columns[col].dropOutExistingSymbols(stagger, timing.dropOutDuration);
                            }
                        };
                        this_1 = this;
                        for (col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
                            _loop_1(col);
                        }
                        return [4 /*yield*/, Promise.all(normalTasks)];
                    case 1:
                        _a.sent();
                        if (!(teaseStartCol < SlotConfig_1.SlotConfig.REEL_COUNT)) return [3 /*break*/, 6];
                        this.setBoardScatterFlash(true);
                        if (onScatterAnticipationStart) {
                            onScatterAnticipationStart();
                        }
                        _loop_2 = function (col) {
                            var teaseIdx, holdDur, slowDropDur, colHasScatter;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        teaseIdx = col - teaseStartCol;
                                        WesternAudioSynth_1.WesternAudioSynth.playScatterTeasePulse(teaseIdx);
                                        holdDur = isTurbo ? 0.16 + teaseIdx * 0.04 : 0.34 + teaseIdx * 0.08;
                                        slowDropDur = isTurbo ? 0.30 + teaseIdx * 0.06 : 0.56 + teaseIdx * 0.12;
                                        colHasScatter = newGrid[col].some(function (c) { return c.symbolId === SlotConfig_1.SymbolId.SCATTER; });
                                        return [4 /*yield*/, this_2._columns[col].playSlowAnticipationDrop(newGrid[col], holdDur, slowDropDur, function (landedCol) {
                                                if (onColumnLanded)
                                                    onColumnLanded(landedCol);
                                                if (colHasScatter) {
                                                    landedScatters++;
                                                    WesternAudioSynth_1.WesternAudioSynth.playScatterLand(landedScatters);
                                                }
                                            })];
                                    case 1:
                                        _a.sent();
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_2 = this;
                        col = teaseStartCol;
                        _a.label = 2;
                    case 2:
                        if (!(col < SlotConfig_1.SlotConfig.REEL_COUNT)) return [3 /*break*/, 5];
                        return [5 /*yield**/, _loop_2(col)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        col++;
                        return [3 /*break*/, 2];
                    case 5:
                        this.setBoardScatterFlash(false);
                        _a.label = 6;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /** Bật sáng toàn bộ các ô tham gia tổ hợp thắng 3600 Ways */
    HexBoardView.prototype.highlightWinCells = function (evalResult) {
        var rowsByCol = [[], [], [], [], [], []];
        for (var i = 0; i < evalResult.allWinningCells.length; i++) {
            var c = evalResult.allWinningCells[i];
            rowsByCol[c.col].push(c.row);
        }
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            this._columns[col].highlightWinningRows(rowsByCol[col]);
        }
    };
    /** Tắt hiệu ứng làm mờ trên cả 6 cột */
    HexBoardView.prototype.clearAllHighlights = function () {
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            this._columns[col].clearDimming();
        }
    };
    /** Lấy tọa độ World Space của ô `(col, row)` */
    HexBoardView.prototype.getCellWorldPos = function (col, row) {
        return this._columns[col].getCellWorldPosition(row);
    };
    /** Nổ các ô thắng thường & lật thẻ hóa WILD cho các ô Khung Vàng trên cả 6 cột */
    HexBoardView.prototype.playExplodeAndWildMorph = function (evalResult, isTurbo) {
        var dur = isTurbo ? SlotConfig_1.SlotConfig.TIMING.TURBO.explodeDuration : SlotConfig_1.SlotConfig.TIMING.NORMAL.explodeDuration;
        var explodeByCol = [[], [], [], [], [], []];
        var goldByCol = [[], [], [], [], [], []];
        for (var i = 0; i < evalResult.explodeCells.length; i++) {
            var c = evalResult.explodeCells[i];
            explodeByCol[c.col].push(c.row);
        }
        for (var i = 0; i < evalResult.goldToWildCells.length; i++) {
            var c = evalResult.goldToWildCells[i];
            goldByCol[c.col].push(c.row);
        }
        var tasks = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            tasks.push(this._columns[col].playExplodeAndMorph(explodeByCol[col], goldByCol[col], dur));
        }
        return Promise.all(tasks).then(function () { });
    };
    /** Thả rơi dây chuyền (Gravity Tween) cho cả 6 cột */
    HexBoardView.prototype.playCascadeAllColumns = function (cascadeData, isTurbo) {
        var dur = isTurbo
            ? SlotConfig_1.SlotConfig.TIMING.TURBO.cascadeFallDuration
            : SlotConfig_1.SlotConfig.TIMING.NORMAL.cascadeFallDuration;
        var tasks = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            tasks.push(this._columns[col].playCascadeFall(cascadeData.survivorsPerCol[col], cascadeData.spawnedPerCol[col], dur));
        }
        return Promise.all(tasks).then(function () { });
    };
    HexBoardView = __decorate([
        ccclass
    ], HexBoardView);
    return HexBoardView;
}(cc.Component));
exports.default = HexBoardView;

cc._RF.pop();