"use strict";
cc._RF.push(module, '3b04cNEIqtHkboXR3skQfuo', 'ReelColumn');
// scripts/view/ReelColumn.ts

"use strict";
/**
 * ReelColumn.ts
 * Quản lý hiển thị và chuyển động vật lý (Gravity Tween) cho 1 cột quay trên bàn 6 cột.
 * Số hàng của cột được quyết định bởi `SlotConfig.ROW_COUNTS[colIndex]` (3 - 4 - 5 - 5 - 4 - 3).
 *
 * Mảng `_symbolNodes[row]` luôn đồng bộ 1-1 với mảng logic `grid[colIndex][row]`
 * (row = 0 là hàng dưới đáy cột, row = rowCount - 1 là hàng đỉnh cột).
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
var SymbolPool_1 = require("../pool/SymbolPool");
var ccclass = cc._decorator.ccclass;
var ReelColumn = /** @class */ (function (_super) {
    __extends(ReelColumn, _super);
    function ReelColumn() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._colIndex = 0;
        _this._rowCount = 3;
        /** Danh sách SymbolNode đang hiển thị tại các hàng 0..(rowCount-1) */
        _this._symbolNodes = [];
        /** Khung ánh sáng vàng chớp nháy khi cột rơi chậm săn SCATTER thứ 3+ */
        _this._teaseGlowNode = null;
        return _this;
    }
    Object.defineProperty(ReelColumn.prototype, "colIndex", {
        get: function () {
            return this._colIndex;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ReelColumn.prototype, "rowCount", {
        get: function () {
            return this._rowCount;
        },
        enumerable: false,
        configurable: true
    });
    /** Khởi tạo tọa độ X và thông số hàng của cột */
    ReelColumn.prototype.initColumn = function (colIndex) {
        this._colIndex = colIndex;
        this._rowCount = SlotConfig_1.SlotConfig.ROW_COUNTS[colIndex];
        this.node.x = SlotConfig_1.SlotConfig.getColumnCenterX(colIndex);
        this.node.y = 0;
        this.node.setContentSize(SlotConfig_1.SlotConfig.COL_WIDTH, this._rowCount * SlotConfig_1.SlotConfig.ROW_HEIGHT);
        this.ensureTeaseGlowNode();
    };
    ReelColumn.prototype.ensureTeaseGlowNode = function () {
        if (this._teaseGlowNode)
            return;
        var glow = new cc.Node('ScatterTeaseGlow');
        glow.parent = this.node;
        glow.zIndex = -1;
        var w = SlotConfig_1.SlotConfig.COL_WIDTH - 4;
        var h = this._rowCount * SlotConfig_1.SlotConfig.ROW_HEIGHT + 16;
        var g = glow.addComponent(cc.Graphics);
        g.fillColor = cc.color(255, 206, 64, 62);
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.fill();
        g.lineWidth = 4.5;
        g.strokeColor = cc.color(255, 238, 122, 245);
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.stroke();
        glow.active = false;
        this._teaseGlowNode = glow;
    };
    /** Bật / tắt hiệu ứng chớp sáng vàng hồi hộp trên cột đang săn Scatter */
    ReelColumn.prototype.setScatterTeaseActive = function (active) {
        this.ensureTeaseGlowNode();
        cc.Tween.stopAllByTarget(this._teaseGlowNode);
        if (active) {
            this._teaseGlowNode.active = true;
            this._teaseGlowNode.opacity = 255;
            cc.tween(this._teaseGlowNode)
                .repeatForever(cc.tween()
                .to(0.11, { opacity: 90 })
                .to(0.11, { opacity: 255 }))
                .start();
        }
        else {
            this._teaseGlowNode.active = false;
        }
    };
    /** Phát sáng và nảy mạnh các biểu tượng SCATTER đã rơi trên cột này */
    ReelColumn.prototype.pulseScattersInColumn = function () {
        for (var r = 0; r < this._symbolNodes.length; r++) {
            var sym = this._symbolNodes[r];
            if (sym && sym.symbolId === SlotConfig_1.SymbolId.SCATTER) {
                sym.playWinHighlight();
                cc.tween(sym.node)
                    .to(0.14, { scale: 1.18 }, { easing: 'quadOut' })
                    .to(0.16, { scale: 1.0 }, { easing: 'backOut' })
                    .start();
            }
        }
    };
    /** Chỉ thả rơi toàn bộ biểu tượng cũ ra khỏi đáy cột (dùng trước khi thả chậm cột săn Scatter) */
    ReelColumn.prototype.dropOutExistingSymbols = function (staggerDelay, dropOutDur) {
        var oldNodes = this._symbolNodes.slice();
        this._symbolNodes = [];
        var dropDistance = 580;
        var _loop_1 = function (r) {
            var oldSym = oldNodes[r];
            if (!oldSym)
                return "continue";
            var targetOutY = oldSym.node.y - dropDistance;
            cc.tween(oldSym.node)
                .delay(staggerDelay * 0.45)
                .to(dropOutDur, { y: targetOutY }, { easing: 'quadIn' })
                .call(function () {
                SymbolPool_1.SymbolPool.instance.release(oldSym);
            })
                .start();
        };
        for (var r = 0; r < oldNodes.length; r++) {
            _loop_1(r);
        }
    };
    /**
     * Hiệu ứng RƠI CHẬM HỒI HỘP (Scatter Anticipation Slow-Motion Drop):
     * Khi các cột trước đã có >= 2 SCATTER, cột này chớp sáng vàng rực rồi các biểu tượng
     * mới từ từ rơi chậm dần từng ô xuống đáy tạo kịch tính tột độ!
     */
    ReelColumn.prototype.playSlowAnticipationDrop = function (newCells, teaseFlashHold, slowDropDur, onLandedCallback) {
        var _this = this;
        return new Promise(function (resolve) {
            _this.setScatterTeaseActive(true);
            _this._symbolNodes = [];
            var spawnBaseY = 355;
            var finishedCount = 0;
            for (var row = 0; row < _this._rowCount; row++) {
                var newSym = SymbolPool_1.SymbolPool.instance.acquire(newCells[row]);
                newSym.node.parent = _this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnBaseY + row * (SlotConfig_1.SlotConfig.ROW_HEIGHT + 24);
                _this._symbolNodes[row] = newSym;
                var finalY = SlotConfig_1.SlotConfig.getCellCenterY(_this._colIndex, row);
                // Rơi chậm dần từng hàng một với đường cong giảm tốc cubicOut!
                var cellDelay = teaseFlashHold + row * 0.085;
                cc.tween(newSym.node)
                    .delay(cellDelay)
                    .to(slowDropDur, { y: finalY - 6 }, { easing: 'cubicOut' })
                    .to(0.09, { y: finalY }, { easing: 'sineOut' })
                    .call(function () {
                    finishedCount++;
                    if (finishedCount === 1 && onLandedCallback) {
                        onLandedCallback(_this._colIndex);
                    }
                    if (finishedCount >= _this._rowCount) {
                        _this.setScatterTeaseActive(false);
                        _this.pulseScattersInColumn();
                        resolve();
                    }
                })
                    .start();
            }
        });
    };
    /** Đặt bàn cờ ban đầu ngay lập tức không qua hiệu ứng rơi */
    ReelColumn.prototype.populateInitial = function (cells) {
        this.recycleAllNodes();
        for (var row = 0; row < this._rowCount; row++) {
            var sym = SymbolPool_1.SymbolPool.instance.acquire(cells[row]);
            sym.node.parent = this.node;
            sym.node.x = 0;
            sym.node.y = SlotConfig_1.SlotConfig.getCellCenterY(this._colIndex, row);
            this._symbolNodes[row] = sym;
        }
    };
    /**
     * Hiệu ứng Quay Mới (Spin Drop):
     * 1. Toàn bộ biểu tượng cũ trên cột trượt nhanh xuống đáy khỏi vùng Mask lục giác -> Thu hồi về Pool.
     * 2. Các biểu tượng mới của lượt quay lấy từ Pool xếp phía trên đỉnh cột -> Rơi xuống có độ nảy đàn hồi!
     */
    ReelColumn.prototype.playSpinDrop = function (newCells, staggerDelay, dropOutDur, dropInDur, onLandedCallback) {
        var _this = this;
        return new Promise(function (resolve) {
            var oldNodes = _this._symbolNodes.slice();
            _this._symbolNodes = [];
            // Bước 1: Thả rơi các biểu tượng cũ thoát khỏi khung Mask lục giác
            var dropDistance = 580;
            var _loop_2 = function (r) {
                var oldSym = oldNodes[r];
                if (!oldSym)
                    return "continue";
                var targetOutY = oldSym.node.y - dropDistance;
                cc.tween(oldSym.node)
                    .delay(staggerDelay * 0.45)
                    .to(dropOutDur, { y: targetOutY }, { easing: 'quadIn' })
                    .call(function () {
                    SymbolPool_1.SymbolPool.instance.release(oldSym);
                })
                    .start();
            };
            for (var r = 0; r < oldNodes.length; r++) {
                _loop_2(r);
            }
            // Bước 2: Sinh các biểu tượng mới phía trên đỉnh khung Mask và thả rơi trọng lực
            var spawnBaseY = 340;
            var finishedCount = 0;
            for (var row = 0; row < _this._rowCount; row++) {
                var newSym = SymbolPool_1.SymbolPool.instance.acquire(newCells[row]);
                newSym.node.parent = _this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnBaseY + row * (SlotConfig_1.SlotConfig.ROW_HEIGHT + 18);
                _this._symbolNodes[row] = newSym;
                var finalY = SlotConfig_1.SlotConfig.getCellCenterY(_this._colIndex, row);
                var cellDelay = staggerDelay + dropOutDur * 0.55 + row * 0.032;
                cc.tween(newSym.node)
                    .delay(cellDelay)
                    .to(dropInDur, { y: finalY - 10 }, { easing: 'quadIn' })
                    .to(0.085, { y: finalY }, { easing: 'sineOut' })
                    .call(function () {
                    finishedCount++;
                    if (finishedCount === 1 && onLandedCallback) {
                        onLandedCallback(_this._colIndex);
                    }
                    if (finishedCount >= _this._rowCount) {
                        resolve();
                    }
                })
                    .start();
            }
        });
    };
    /** Bật sáng các ô thắng trong cột và làm mờ nhẹ các ô không thắng */
    ReelColumn.prototype.highlightWinningRows = function (winningRows) {
        var winSet = new Set(winningRows);
        for (var row = 0; row < this._symbolNodes.length; row++) {
            var sym = this._symbolNodes[row];
            if (!sym)
                continue;
            if (winSet.has(row)) {
                sym.playWinHighlight();
            }
            else {
                sym.setDimmed(true);
            }
        }
    };
    /** Khôi phục độ sáng 100% cho mọi ô trên cột */
    ReelColumn.prototype.clearDimming = function () {
        for (var row = 0; row < this._symbolNodes.length; row++) {
            var sym = this._symbolNodes[row];
            if (sym) {
                sym.setDimmed(false);
            }
        }
    };
    /** Lấy tọa độ World Space của một ô `(col, row)` để bắn hạt nổ VFX đúng tâm ô */
    ReelColumn.prototype.getCellWorldPosition = function (row) {
        var localY = SlotConfig_1.SlotConfig.getCellCenterY(this._colIndex, row);
        var worldPos3 = this.node.convertToWorldSpaceAR(cc.v3(0, localY, 0));
        return cc.v2(worldPos3.x, worldPos3.y);
    };
    ReelColumn.prototype.getSymbolNodeAt = function (row) {
        return this._symbolNodes[row] || null;
    };
    /**
     * Thực thi pha NỔ & BIẾN HÌNH KHUNG VÀNG -> WILD trên cột hiện tại:
     * - Các hàng trong `explodeRows` phát hoạt ảnh nổ rồi trả Node về `SymbolPool`, đặt slot mảng = `null`.
     * - Các hàng trong `goldToWildRows` phát hoạt ảnh lật thẻ vàng hóa thành `WILD`, GIỮ NGUYÊN Node tại chỗ!
     */
    ReelColumn.prototype.playExplodeAndMorph = function (explodeRows, goldToWildRows, duration) {
        this.clearDimming();
        var tasks = [];
        var _loop_3 = function (i) {
            var r = explodeRows[i];
            var sym = this_1._symbolNodes[r];
            if (sym) {
                this_1._symbolNodes[r] = null;
                tasks.push(sym.playExplode(duration).then(function () {
                    SymbolPool_1.SymbolPool.instance.release(sym);
                }));
            }
        };
        var this_1 = this;
        for (var i = 0; i < explodeRows.length; i++) {
            _loop_3(i);
        }
        for (var i = 0; i < goldToWildRows.length; i++) {
            var r = goldToWildRows[i];
            var sym = this._symbolNodes[r];
            if (sym) {
                tasks.push(sym.playMorphToWild(duration));
            }
        }
        if (tasks.length === 0) {
            return Promise.resolve();
        }
        return Promise.all(tasks).then(function () { });
    };
    /**
     * Thực thi pha RƠI DÂY CHUYỀN (Cascade / Gravity Tween):
     * 1. Dịch chuyển các Node sống sót (bao gồm cả WILD vừa biến hình nếu dưới nó có ô trống) rơi từ `fromRow` xuống `toRow`.
     * 2. Lấy các Node mới từ `SymbolPool` đặt trên đỉnh cột và thả rơi xuống `toRow` lấp đầy đủ `rowCount`.
     */
    ReelColumn.prototype.playCascadeFall = function (survivors, spawned, fallDuration) {
        var _this = this;
        if (spawned.length === 0) {
            // Không có ô nào nổ trên cột này -> không cần dịch chuyển
            return Promise.resolve();
        }
        return new Promise(function (resolve) {
            var nextNodes = new Array(_this._rowCount);
            var tweenCount = 0;
            var completedCount = 0;
            var checkDone = function () {
                completedCount++;
                if (completedCount >= tweenCount) {
                    resolve();
                }
            };
            // 1. Dồn các Node sống sót từ trên rơi xuống đáy
            for (var i = 0; i < survivors.length; i++) {
                var sv = survivors[i];
                var existingSym = _this._symbolNodes[sv.fromRow];
                nextNodes[sv.toRow] = existingSym;
                if (existingSym && sv.fromRow !== sv.toRow) {
                    tweenCount++;
                    var targetY = SlotConfig_1.SlotConfig.getCellCenterY(_this._colIndex, sv.toRow);
                    var dropRows = sv.fromRow - sv.toRow;
                    var dur = fallDuration * (0.75 + dropRows * 0.12);
                    cc.Tween.stopAllByTarget(existingSym.node);
                    cc.tween(existingSym.node)
                        .to(dur, { y: targetY - 8 }, { easing: 'quadIn' })
                        .to(0.075, { y: targetY }, { easing: 'sineOut' })
                        .call(checkDone)
                        .start();
                }
            }
            // 2. Sinh thêm các Node mới từ đỉnh cột rơi xuống lấp đầy
            var topRowY = SlotConfig_1.SlotConfig.getCellCenterY(_this._colIndex, _this._rowCount - 1);
            var spawnStartBaseY = Math.max(topRowY + SlotConfig_1.SlotConfig.ROW_HEIGHT * 1.35, 315);
            for (var i = 0; i < spawned.length; i++) {
                var sp = spawned[i];
                var newSym = SymbolPool_1.SymbolPool.instance.acquire(sp.cell);
                newSym.node.parent = _this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnStartBaseY + sp.spawnOffsetIndex * (SlotConfig_1.SlotConfig.ROW_HEIGHT + 14);
                nextNodes[sp.toRow] = newSym;
                tweenCount++;
                var targetY = SlotConfig_1.SlotConfig.getCellCenterY(_this._colIndex, sp.toRow);
                var delay = sp.spawnOffsetIndex * 0.038;
                cc.tween(newSym.node)
                    .delay(delay)
                    .to(fallDuration * 1.08, { y: targetY - 9 }, { easing: 'quadIn' })
                    .to(0.08, { y: targetY }, { easing: 'sineOut' })
                    .call(checkDone)
                    .start();
            }
            _this._symbolNodes = nextNodes;
            if (tweenCount === 0) {
                resolve();
            }
        });
    };
    /** Thu hồi toàn bộ Node đang giữ về lại SymbolPool */
    ReelColumn.prototype.recycleAllNodes = function () {
        for (var i = 0; i < this._symbolNodes.length; i++) {
            if (this._symbolNodes[i]) {
                SymbolPool_1.SymbolPool.instance.release(this._symbolNodes[i]);
            }
        }
        this._symbolNodes = [];
    };
    ReelColumn.prototype.onDestroy = function () {
        this.recycleAllNodes();
    };
    ReelColumn = __decorate([
        ccclass
    ], ReelColumn);
    return ReelColumn;
}(cc.Component));
exports.default = ReelColumn;

cc._RF.pop();