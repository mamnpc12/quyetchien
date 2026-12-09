
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/HexBoardView.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcSGV4Qm9hcmRWaWV3LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7Ozs7O0dBTUc7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILGdFQUErRDtBQUMvRCxtREFBMEY7QUFDMUYsdURBQXNEO0FBQ3RELDJDQUFzQztBQUU5QixJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQUdsQztJQUEwQyxnQ0FBWTtJQUF0RDtRQUFBLHFFQXNRQztRQXJRVyxjQUFRLEdBQWlCLEVBQUUsQ0FBQztRQUM1QixlQUFTLEdBQVksSUFBSSxDQUFDO1FBQzFCLGdCQUFVLEdBQVksSUFBSSxDQUFDO1FBQzNCLHFCQUFlLEdBQVksSUFBSSxDQUFDOztJQWtRNUMsQ0FBQztJQWhRRyxzQkFBVyxpQ0FBTzthQUFsQjtZQUNJLE9BQU8sSUFBSSxDQUFDLFFBQVEsQ0FBQztRQUN6QixDQUFDOzs7T0FBQTtJQUVELDJEQUEyRDtJQUNwRCxpQ0FBVSxHQUFqQjtRQUNJLElBQUksQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUVuQyw0Q0FBNEM7UUFDNUMsSUFBTSxNQUFNLEdBQUcsSUFBSSxFQUFFLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO1FBQ3pDLE1BQU0sQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLElBQUksQ0FBQztRQUMxQixNQUFNLENBQUMsY0FBYyxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUNoQyxJQUFNLFFBQVEsR0FBRyxNQUFNLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUNoRCxRQUFRLENBQUMsUUFBUSxHQUFHLEVBQUUsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQztRQUM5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QUFhLENBQUMsR0FBRyxDQUFDLEVBQzlCLEdBQUcsQ0FDTixDQUNKLENBQUM7U0FDTDtRQUVELE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsY0FBTyxDQUFDLENBQUMsQ0FBQztJQUM3QyxDQUFDO0lBclFnQixZQUFZO1FBRGhDLE9BQU87T0FDYSxZQUFZLENBc1FoQztJQUFELG1CQUFDO0NBdFFELEFBc1FDLENBdFF5QyxFQUFFLENBQUMsU0FBUyxHQXNRckQ7a0JBdFFvQixZQUFZIiwiZmlsZSI6IiIsInNvdXJjZVJvb3QiOiIvIiwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBIZXhCb2FyZFZpZXcudHNcbiAqIFF14bqjbiBsw70gdOG7lW5nIHRo4buDIELDoG4gUXVheSA2IEPhu5l0IEzhu6VjIEdpw6FjICgzIC0gNCAtIDUgLSA1IC0gNCAtIDMpOlxuICogLSBM4bubcCAxIChExrDhu5tpIGPDuW5nKTogTuG7gW4gZ+G7lyBz4buTaSBz4bqrbSA2IGPhu5l0IChgaGV4X2JvYXJkX2JnYClcbiAqIC0gTOG7m3AgMiAoR2nhu69hIC0gR+G6r24gY2MuTWFzayBJTUFHRV9TVEVOQ0lMKTogQ2jhu6lhIDYgYFJlZWxDb2x1bW5gIMSRxrDhu6NjIGPhuq90IGNow6lvIDI2LjU2IMSR4buZIGNodeG6qW4gaMOsbmggbOG7pWMgZ2nDoWNcbiAqIC0gTOG7m3AgMyAoVHLDqm4gY8O5bmcpOiBLaHVuZyB2aeG7gW4gxJHhu5NuZyBu4buVaSAzRCBk4bqtcCBjaOG7ryBgXCIzNjAwIMSQxq/hu5xOR1wiYCAoYGhleF9ib2FyZF9mcmFtZWApIGNoZSBtw6lwIGPhuq90IG3GsOG7o3QgbcOgXG4gKi9cblxuaW1wb3J0IHsgV2VzdGVybkF1ZGlvU3ludGggfSBmcm9tICcuLi9hdWRpby9XZXN0ZXJuQXVkaW9TeW50aCc7XG5pbXBvcnQgeyBJRXZhbHVhdGlvblJlc3VsdCwgSUdyaWRDZWxsLCBTbG90Q29uZmlnLCBTeW1ib2xJZCB9IGZyb20gJy4uL2NvbmZpZy9TbG90Q29uZmlnJztcbmltcG9ydCB7IEFzc2V0UmVnaXN0cnkgfSBmcm9tICcuLi9wb29sL0Fzc2V0UmVnaXN0cnknO1xuaW1wb3J0IFJlZWxDb2x1bW4gZnJvbSAnLi9SZWVsQ29sdW1uJztcblxuY29uc3QgeyBjY2NsYXNzIH0gPSBjYy5fZGVjb3JhdG9yO1xuXG5AY2NjbGFzc1xuZXhwb3J0IGRlZmF1bHQgY2xhc3MgSGV4Qm9hcmRWaWV3IGV4dGVuZHMgY2MuQ29tcG9uZW50IHtcbiAgICBwcml2YXRlIF9jb2x1bW5zOiBSZWVsQ29sdW1uW10gPSBbXTtcbiAgICBwcml2YXRlIF9tYXNrTm9kZTogY2MuTm9kZSA9IG51bGw7XG4gICAgcHJpdmF0ZSBfZnJhbWVOb2RlOiBjYy5Ob2RlID0gbnVsbDtcbiAgICBwcml2YXRlIF9ib2FyZEZsYXNoTm9kZTogY2MuTm9kZSA9IG51bGw7XG5cbiAgICBwdWJsaWMgZ2V0IGNvbHVtbnMoKTogUmVhZG9ubHlBcnJheTxSZWVsQ29sdW1uPiB7XG4gICAgICAgIHJldHVybiB0aGlzLl9jb2x1bW5zO1xuICAgIH1cblxuICAgIC8qKiBE4buxbmcgdG/DoG4gYuG7mSBj4bqldSB0csO6YyBjw6J5IE5vZGUgY+G7p2EgYsOgbiBxdWF5IGzhu6VjIGdpw6FjICovXG4gICAgcHVibGljIGJ1aWxkQm9hcmQoKTogdm9pZCB7XG4gICAgICAgIHRoaXMubm9kZS5zZXRDb250ZW50U2l6ZSg2ODgsIDYyMCk7XG5cbiAgICAgICAgLy8gMS4gTuG7gW4gZ+G7lyBs4bulYyBnacOhYyBwaMOtYSBzYXUgY8OhYyBjdeG7mW4gcXVheVxuICAgICAgICBjb25zdCBiZ05vZGUgPSBuZXcgY2MuTm9kZSgnSGV4Qm9hcmRCZycpO1xuICAgICAgICBiZ05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBiZ05vZGUuc2V0Q29udGVudFNpemUoNjg4LCA2MjApO1xuICAgICAgICBjb25zdCBiZ1Nwcml0ZSA9IGJnTm9kZS5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgYmdTcHJpdGUuc2l6ZU1vZGUgPSBjYy5TcHJpdGUuU2l6ZU1vZGUuQ1VTVE9NO1xuICAgICAgICBiZ1Nwcml0ZS5zcHJpdGVGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvaGV4X2JvYXJkX2JnJyk7XG5cbiAgICAgICAgLy8gMi4gVsO5bmcgTWFzayBj4bqvdCBiaeG7g3UgdMaw4bujbmcgdGhlbyDEkcO6bmcgxJFhIGdpw6FjIGzhu6VjIGdpw6FjXG4gICAgICAgIHRoaXMuX21hc2tOb2RlID0gbmV3IGNjLk5vZGUoJ0hleE1hc2tDb250YWluZXInKTtcbiAgICAgICAgdGhpcy5fbWFza05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICB0aGlzLl9tYXNrTm9kZS5zZXRDb250ZW50U2l6ZSg2ODgsIDYyMCk7XG4gICAgICAgIGNvbnN0IG1hc2sgPSB0aGlzLl9tYXNrTm9kZS5hZGRDb21wb25lbnQoY2MuTWFzayk7XG4gICAgICAgIGNvbnN0IHN0ZW5jaWxGcmFtZSA9IEFzc2V0UmVnaXN0cnkuZ2V0VUlGcmFtZSgndWkvaGV4X2JvYXJkX3N0ZW5jaWwnKTtcbiAgICAgICAgaWYgKHN0ZW5jaWxGcmFtZSkge1xuICAgICAgICAgICAgbWFzay50eXBlID0gY2MuTWFzay5UeXBlLklNQUdFX1NURU5DSUw7XG4gICAgICAgICAgICBtYXNrLnNwcml0ZUZyYW1lID0gc3RlbmNpbEZyYW1lO1xuICAgICAgICAgICAgbWFzay5hbHBoYVRocmVzaG9sZCA9IDAuMTU7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtYXNrLnR5cGUgPSBjYy5NYXNrLlR5cGUuUkVDVDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFThuqFvIDYgY+G7mXQgcXVheSAoMy00LTUtNS00LTMpIGLDqm4gdHJvbmcgSGV4TWFza0NvbnRhaW5lclxuICAgICAgICB0aGlzLl9jb2x1bW5zID0gW107XG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGNvbE5vZGUgPSBuZXcgY2MuTm9kZShgUmVlbENvbF8ke2NvbH1gKTtcbiAgICAgICAgICAgIGNvbE5vZGUucGFyZW50ID0gdGhpcy5fbWFza05vZGU7XG4gICAgICAgICAgICBjb25zdCByZWVsQ29sID0gY29sTm9kZS5hZGRDb21wb25lbnQoUmVlbENvbHVtbik7XG4gICAgICAgICAgICByZWVsQ29sLmluaXRDb2x1bW4oY29sKTtcbiAgICAgICAgICAgIHRoaXMuX2NvbHVtbnMucHVzaChyZWVsQ29sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDMuIEtodW5nIHZp4buBbiDEkeG7k25nIFwiMzYwMCDEkMav4bucTkdcIiBu4bqxbSDEkcOoIGzDqm4gbcOpcCBNYXNrXG4gICAgICAgIHRoaXMuX2ZyYW1lTm9kZSA9IG5ldyBjYy5Ob2RlKCdIZXhCb2FyZEZyYW1lJyk7XG4gICAgICAgIHRoaXMuX2ZyYW1lTm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgIHRoaXMuX2ZyYW1lTm9kZS5zZXRDb250ZW50U2l6ZSg2ODgsIDYyMCk7XG4gICAgICAgIGNvbnN0IGZyYW1lU3ByaXRlID0gdGhpcy5fZnJhbWVOb2RlLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICBmcmFtZVNwcml0ZS5zaXplTW9kZSA9IGNjLlNwcml0ZS5TaXplTW9kZS5DVVNUT007XG4gICAgICAgIGZyYW1lU3ByaXRlLnNwcml0ZUZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9oZXhfYm9hcmRfZnJhbWUnKTtcblxuICAgICAgICAvLyA0LiBM4bubcCBjaOG7m3Agc8OhbmcgdsOgbmcgdG/DoG4ga2h1bmcgbOG7pWMgZ2nDoWMga2hpIGvDrWNoIGhv4bqhdCBTxINuIFNjYXR0ZXIgKD49IDIgU2NhdHRlcilcbiAgICAgICAgdGhpcy5fYm9hcmRGbGFzaE5vZGUgPSBuZXcgY2MuTm9kZSgnQm9hcmRTY2F0dGVyRmxhc2gnKTtcbiAgICAgICAgdGhpcy5fYm9hcmRGbGFzaE5vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBjb25zdCBmZyA9IHRoaXMuX2JvYXJkRmxhc2hOb2RlLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgIGNvbnN0IHB0cyA9IFNsb3RDb25maWcuSEVYX1NURU5DSUxfUE9JTlRTO1xuICAgICAgICBmZy5saW5lV2lkdGggPSAxMDtcbiAgICAgICAgZmcuc3Ryb2tlQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIzMiwgOTgsIDI0MCk7XG4gICAgICAgIGZnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgZmcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICAgIH1cbiAgICAgICAgZmcuY2xvc2UoKTtcbiAgICAgICAgZmcuc3Ryb2tlKCk7XG4gICAgICAgIHRoaXMuX2JvYXJkRmxhc2hOb2RlLmFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8qKiBC4bqtdCAvIHThuq90IGhp4buHdSDhu6luZyBjaOG7m3Agc8OhbmcgdsOgbmcgdG/DoG4ga2h1bmcgYsOgbiBxdWF5IGzhu6VjIGdpw6FjICovXG4gICAgcHVibGljIHNldEJvYXJkU2NhdHRlckZsYXNoKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgICAgICBpZiAoIXRoaXMuX2JvYXJkRmxhc2hOb2RlKSByZXR1cm47XG4gICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLl9ib2FyZEZsYXNoTm9kZSk7XG4gICAgICAgIGlmIChhY3RpdmUpIHtcbiAgICAgICAgICAgIHRoaXMuX2JvYXJkRmxhc2hOb2RlLmFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLl9ib2FyZEZsYXNoTm9kZS5vcGFjaXR5ID0gMjU1O1xuICAgICAgICAgICAgY2MudHdlZW4odGhpcy5fYm9hcmRGbGFzaE5vZGUpXG4gICAgICAgICAgICAgICAgLnJlcGVhdEZvcmV2ZXIoXG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKClcbiAgICAgICAgICAgICAgICAgICAgICAgIC50bygwLjE0LCB7IG9wYWNpdHk6IDU1IH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC4xNCwgeyBvcGFjaXR5OiAyNTUgfSlcbiAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLl9ib2FyZEZsYXNoTm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiDEkGnhu4FuIGLDoG4gY+G7nSBraOG7n2kgdOG6oW8gKi9cbiAgICBwdWJsaWMgcmVuZGVySW5pdGlhbEdyaWQoZ3JpZDogUmVhZG9ubHlBcnJheTxSZWFkb25seUFycmF5PElHcmlkQ2VsbD4+KTogdm9pZCB7XG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIHRoaXMuX2NvbHVtbnNbY29sXS5wb3B1bGF0ZUluaXRpYWwoZ3JpZFtjb2xdKTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFBow6F0IGhp4buHdSDhu6luZyBxdWF5IDYgY+G7mXQgc28gbGUgdOG7qyB0csOhaSBzYW5nIHBo4bqjaS5cbiAgICAgKiAtIE7hur91IHThu5VuZyBz4buRIFNDQVRURVIgxJHDoyB4deG6pXQgaGnhu4duIMSR4bqhdCA+PSAyIOG7nyBi4bqldCBr4buzIGPhu5l0IG7DoG8gdHLGsOG7m2MgY+G7mXQgY3Xhu5FpLFxuICAgICAqICAgYsOgbiBxdWF5IGzhuq1wIHThu6ljIENI4buaUCBTw4FORyBWw4BORyB2w6AgY8OhYyBj4buZdCB0aeG6v3AgdGhlbyBz4bq9IFLGoEkgQ0jhuqxNIEThuqZOIFThu6pORyBD4buYVCB04bqhbyDEkeG7mSBo4buTaSBo4buZcCBjYW8hXG4gICAgICovXG4gICAgcHVibGljIGFzeW5jIHBsYXlTcGluQWxsQ29sdW1ucyhcbiAgICAgICAgbmV3R3JpZDogUmVhZG9ubHlBcnJheTxSZWFkb25seUFycmF5PElHcmlkQ2VsbD4+LFxuICAgICAgICBpc1R1cmJvOiBib29sZWFuLFxuICAgICAgICBvbkNvbHVtbkxhbmRlZD86IChjb2w6IG51bWJlcikgPT4gdm9pZCxcbiAgICAgICAgb25TY2F0dGVyQW50aWNpcGF0aW9uU3RhcnQ/OiAoKSA9PiB2b2lkXG4gICAgKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIGNvbnN0IHRpbWluZyA9IGlzVHVyYm8gPyBTbG90Q29uZmlnLlRJTUlORy5UVVJCTyA6IFNsb3RDb25maWcuVElNSU5HLk5PUk1BTDtcblxuICAgICAgICAvLyBYw6FjIMSR4buLbmggY+G7mXQgxJHhuqd1IHRpw6puIG3DoCB04buVbmcgU2NhdHRlciB0w61jaCBsxal5IMSR4bqhdCA+PSAyXG4gICAgICAgIGxldCBzY2F0dGVyQ291bnQgPSAwO1xuICAgICAgICBsZXQgdGVhc2VTdGFydENvbCA9IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgLy8gTeG6t2MgxJHhu4tuaCBraMO0bmcgY8OzIGPhu5l0IHLGoWkgY2jhuq1tXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGhhc1NjID0gbmV3R3JpZFtjb2xdLnNvbWUoKGMpID0+IGMuc3ltYm9sSWQgPT09IFN5bWJvbElkLlNDQVRURVIpO1xuICAgICAgICAgICAgaWYgKGhhc1NjKSB7XG4gICAgICAgICAgICAgICAgc2NhdHRlckNvdW50Kys7XG4gICAgICAgICAgICAgICAgaWYgKHNjYXR0ZXJDb3VudCA+PSAyICYmIHRlYXNlU3RhcnRDb2wgPT09IFNsb3RDb25maWcuUkVFTF9DT1VOVCkge1xuICAgICAgICAgICAgICAgICAgICB0ZWFzZVN0YXJ0Q29sID0gY29sICsgMTsgLy8gVOG7qyBj4buZdCBr4bq/IHRp4bq/cCB0cuG7nyDEkWkgc+G6vSBjaOG7m3Agc8OhbmcgJiByxqFpIGNo4bqtbSFcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyAxLiBDw6FjIGPhu5l0IHRyxrDhu5tjIG3hu5FjIGB0ZWFzZVN0YXJ0Q29sYCByxqFpIHbhu5tpIHThu5FjIMSR4buZIGLDrG5oIHRoxrDhu51uZzsgY8OhYyBj4buZdCBzYXUgdGjhuqMgY8WpIHJhIHPhurVuXG4gICAgICAgIGxldCBsYW5kZWRTY2F0dGVycyA9IDA7XG4gICAgICAgIGNvbnN0IG5vcm1hbFRhc2tzOiBBcnJheTxQcm9taXNlPHZvaWQ+PiA9IFtdO1xuXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHN0YWdnZXIgPSBjb2wgKiB0aW1pbmcucmVlbFN0YWdnZXJEZWxheTtcbiAgICAgICAgICAgIGlmIChjb2wgPCB0ZWFzZVN0YXJ0Q29sKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgY29sSGFzU2NhdHRlciA9IG5ld0dyaWRbY29sXS5zb21lKChjKSA9PiBjLnN5bWJvbElkID09PSBTeW1ib2xJZC5TQ0FUVEVSKTtcbiAgICAgICAgICAgICAgICBub3JtYWxUYXNrcy5wdXNoKFxuICAgICAgICAgICAgICAgICAgICB0aGlzLl9jb2x1bW5zW2NvbF1cbiAgICAgICAgICAgICAgICAgICAgICAgIC5wbGF5U3BpbkRyb3AoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbmV3R3JpZFtjb2xdLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0YWdnZXIsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdGltaW5nLmRyb3BPdXREdXJhdGlvbixcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0aW1pbmcuc3BpbkRyb3BEdXJhdGlvbixcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAobGFuZGVkQ29sKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGlmIChvbkNvbHVtbkxhbmRlZCkgb25Db2x1bW5MYW5kZWQobGFuZGVkQ29sKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgaWYgKGNvbEhhc1NjYXR0ZXIpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGxhbmRlZFNjYXR0ZXJzKys7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBXZXN0ZXJuQXVkaW9TeW50aC5wbGF5U2NhdHRlckxhbmQobGFuZGVkU2NhdHRlcnMpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5fY29sdW1uc1tsYW5kZWRDb2xdLnB1bHNlU2NhdHRlcnNJbkNvbHVtbigpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIC8vIFRo4bqjIHLGoWkgY8OhYyBiaeG7g3UgdMaw4bujbmcgY8WpIHJhIGto4buPaSBj4buZdCDEkeG7gyBjaHXhuqluIGLhu4sgcGhhIGNo4bubcCBzw6FuZyByxqFpIGNo4bqtbVxuICAgICAgICAgICAgICAgIHRoaXMuX2NvbHVtbnNbY29sXS5kcm9wT3V0RXhpc3RpbmdTeW1ib2xzKHN0YWdnZXIsIHRpbWluZy5kcm9wT3V0RHVyYXRpb24pO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgYXdhaXQgUHJvbWlzZS5hbGwobm9ybWFsVGFza3MpO1xuXG4gICAgICAgIC8vIDIuIFBoYSBI4buSSSBI4buYUCBTxIJOIFNDQVRURVI6IENo4bubcCBzw6FuZyB0b8OgbiBraHVuZyAmIHLGoWkgY2jhuq1tIGThuqduIHThu6tuZyBj4buZdCB0aeG6v3AgdGhlbyFcbiAgICAgICAgaWYgKHRlYXNlU3RhcnRDb2wgPCBTbG90Q29uZmlnLlJFRUxfQ09VTlQpIHtcbiAgICAgICAgICAgIHRoaXMuc2V0Qm9hcmRTY2F0dGVyRmxhc2godHJ1ZSk7XG4gICAgICAgICAgICBpZiAob25TY2F0dGVyQW50aWNpcGF0aW9uU3RhcnQpIHtcbiAgICAgICAgICAgICAgICBvblNjYXR0ZXJBbnRpY2lwYXRpb25TdGFydCgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBmb3IgKGxldCBjb2wgPSB0ZWFzZVN0YXJ0Q29sOyBjb2wgPCBTbG90Q29uZmlnLlJFRUxfQ09VTlQ7IGNvbCsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgdGVhc2VJZHggPSBjb2wgLSB0ZWFzZVN0YXJ0Q29sO1xuICAgICAgICAgICAgICAgIFdlc3Rlcm5BdWRpb1N5bnRoLnBsYXlTY2F0dGVyVGVhc2VQdWxzZSh0ZWFzZUlkeCk7XG5cbiAgICAgICAgICAgICAgICAvLyBUaOG7nWkgZ2lhbiBjaOG7m3AgZ2nhu68gJiByxqFpIGNo4bqtbSB0xINuZyBk4bqnbiBuaOG6uSB0aGVvIHThu6tuZyBj4buZdCDEkeG7gyB0xINuZyBr4buLY2ggdMOtbmhcbiAgICAgICAgICAgICAgICBjb25zdCBob2xkRHVyID0gaXNUdXJibyA/IDAuMTYgKyB0ZWFzZUlkeCAqIDAuMDQgOiAwLjM0ICsgdGVhc2VJZHggKiAwLjA4O1xuICAgICAgICAgICAgICAgIGNvbnN0IHNsb3dEcm9wRHVyID0gaXNUdXJibyA/IDAuMzAgKyB0ZWFzZUlkeCAqIDAuMDYgOiAwLjU2ICsgdGVhc2VJZHggKiAwLjEyO1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvbEhhc1NjYXR0ZXIgPSBuZXdHcmlkW2NvbF0uc29tZSgoYykgPT4gYy5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuU0NBVFRFUik7XG5cbiAgICAgICAgICAgICAgICBhd2FpdCB0aGlzLl9jb2x1bW5zW2NvbF0ucGxheVNsb3dBbnRpY2lwYXRpb25Ecm9wKFxuICAgICAgICAgICAgICAgICAgICBuZXdHcmlkW2NvbF0sXG4gICAgICAgICAgICAgICAgICAgIGhvbGREdXIsXG4gICAgICAgICAgICAgICAgICAgIHNsb3dEcm9wRHVyLFxuICAgICAgICAgICAgICAgICAgICAobGFuZGVkQ29sKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAob25Db2x1bW5MYW5kZWQpIG9uQ29sdW1uTGFuZGVkKGxhbmRlZENvbCk7XG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAoY29sSGFzU2NhdHRlcikge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGxhbmRlZFNjYXR0ZXJzKys7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGgucGxheVNjYXR0ZXJMYW5kKGxhbmRlZFNjYXR0ZXJzKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHRoaXMuc2V0Qm9hcmRTY2F0dGVyRmxhc2goZmFsc2UpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqIELhuq10IHPDoW5nIHRvw6BuIGLhu5kgY8OhYyDDtCB0aGFtIGdpYSB04buVIGjhu6NwIHRo4bqvbmcgMzYwMCBXYXlzICovXG4gICAgcHVibGljIGhpZ2hsaWdodFdpbkNlbGxzKGV2YWxSZXN1bHQ6IElFdmFsdWF0aW9uUmVzdWx0KTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHJvd3NCeUNvbDogbnVtYmVyW11bXSA9IFtbXSwgW10sIFtdLCBbXSwgW10sIFtdXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBldmFsUmVzdWx0LmFsbFdpbm5pbmdDZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYyA9IGV2YWxSZXN1bHQuYWxsV2lubmluZ0NlbGxzW2ldO1xuICAgICAgICAgICAgcm93c0J5Q29sW2MuY29sXS5wdXNoKGMucm93KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIHRoaXMuX2NvbHVtbnNbY29sXS5oaWdobGlnaHRXaW5uaW5nUm93cyhyb3dzQnlDb2xbY29sXSk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogVOG6r3QgaGnhu4d1IOG7qW5nIGzDoG0gbeG7nSB0csOqbiBj4bqjIDYgY+G7mXQgKi9cbiAgICBwdWJsaWMgY2xlYXJBbGxIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCBTbG90Q29uZmlnLlJFRUxfQ09VTlQ7IGNvbCsrKSB7XG4gICAgICAgICAgICB0aGlzLl9jb2x1bW5zW2NvbF0uY2xlYXJEaW1taW5nKCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogTOG6pXkgdOG7jWEgxJHhu5kgV29ybGQgU3BhY2UgY+G7p2Egw7QgYChjb2wsIHJvdylgICovXG4gICAgcHVibGljIGdldENlbGxXb3JsZFBvcyhjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBjYy5WZWMyIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX2NvbHVtbnNbY29sXS5nZXRDZWxsV29ybGRQb3NpdGlvbihyb3cpO1xuICAgIH1cblxuICAgIC8qKiBO4buVIGPDoWMgw7QgdGjhuq9uZyB0aMaw4budbmcgJiBs4bqtdCB0aOG6uyBow7NhIFdJTEQgY2hvIGPDoWMgw7QgS2h1bmcgVsOgbmcgdHLDqm4gY+G6oyA2IGPhu5l0ICovXG4gICAgcHVibGljIHBsYXlFeHBsb2RlQW5kV2lsZE1vcnBoKGV2YWxSZXN1bHQ6IElFdmFsdWF0aW9uUmVzdWx0LCBpc1R1cmJvOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIGNvbnN0IGR1ciA9IGlzVHVyYm8gPyBTbG90Q29uZmlnLlRJTUlORy5UVVJCTy5leHBsb2RlRHVyYXRpb24gOiBTbG90Q29uZmlnLlRJTUlORy5OT1JNQUwuZXhwbG9kZUR1cmF0aW9uO1xuICAgICAgICBjb25zdCBleHBsb2RlQnlDb2w6IG51bWJlcltdW10gPSBbW10sIFtdLCBbXSwgW10sIFtdLCBbXV07XG4gICAgICAgIGNvbnN0IGdvbGRCeUNvbDogbnVtYmVyW11bXSA9IFtbXSwgW10sIFtdLCBbXSwgW10sIFtdXTtcblxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV2YWxSZXN1bHQuZXhwbG9kZUNlbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBjID0gZXZhbFJlc3VsdC5leHBsb2RlQ2VsbHNbaV07XG4gICAgICAgICAgICBleHBsb2RlQnlDb2xbYy5jb2xdLnB1c2goYy5yb3cpO1xuICAgICAgICB9XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXZhbFJlc3VsdC5nb2xkVG9XaWxkQ2VsbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGMgPSBldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxsc1tpXTtcbiAgICAgICAgICAgIGdvbGRCeUNvbFtjLmNvbF0ucHVzaChjLnJvdyk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCB0YXNrczogQXJyYXk8UHJvbWlzZTx2b2lkPj4gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgdGFza3MucHVzaCh0aGlzLl9jb2x1bW5zW2NvbF0ucGxheUV4cGxvZGVBbmRNb3JwaChleHBsb2RlQnlDb2xbY29sXSwgZ29sZEJ5Q29sW2NvbF0sIGR1cikpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIFByb21pc2UuYWxsKHRhc2tzKS50aGVuKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICAvKiogVGjhuqMgcsahaSBkw6J5IGNodXnhu4FuIChHcmF2aXR5IFR3ZWVuKSBjaG8gY+G6oyA2IGPhu5l0ICovXG4gICAgcHVibGljIHBsYXlDYXNjYWRlQWxsQ29sdW1ucyhcbiAgICAgICAgY2FzY2FkZURhdGE6IHtcbiAgICAgICAgICAgIHN1cnZpdm9yc1BlckNvbDogQXJyYXk8QXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IGZyb21Sb3c6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9Pj47XG4gICAgICAgICAgICBzcGF3bmVkUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgc3Bhd25PZmZzZXRJbmRleDogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PjtcbiAgICAgICAgfSxcbiAgICAgICAgaXNUdXJibzogYm9vbGVhblxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICBjb25zdCBkdXIgPSBpc1R1cmJvXG4gICAgICAgICAgICA/IFNsb3RDb25maWcuVElNSU5HLlRVUkJPLmNhc2NhZGVGYWxsRHVyYXRpb25cbiAgICAgICAgICAgIDogU2xvdENvbmZpZy5USU1JTkcuTk9STUFMLmNhc2NhZGVGYWxsRHVyYXRpb247XG4gICAgICAgIGNvbnN0IHRhc2tzOiBBcnJheTxQcm9taXNlPHZvaWQ+PiA9IFtdO1xuXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIHRhc2tzLnB1c2goXG4gICAgICAgICAgICAgICAgdGhpcy5fY29sdW1uc1tjb2xdLnBsYXlDYXNjYWRlRmFsbChcbiAgICAgICAgICAgICAgICAgICAgY2FzY2FkZURhdGEuc3Vydml2b3JzUGVyQ29sW2NvbF0sXG4gICAgICAgICAgICAgICAgICAgIGNhc2NhZGVEYXRhLnNwYXduZWRQZXJDb2xbY29sXSxcbiAgICAgICAgICAgICAgICAgICAgZHVyXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBQcm9taXNlLmFsbCh0YXNrcykudGhlbigoKSA9PiB7fSk7XG4gICAgfVxufVxuIl19