
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/ReelColumn.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcUmVlbENvbHVtbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7Ozs7R0FPRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUgsbURBQXVFO0FBQ3ZFLGlEQUFnRDtBQUd4QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQUdsQztJQUF3Qyw4QkFBWTtJQUFwRDtRQUFBLHFFQXFZQztRQXBZVyxlQUFTLEdBQVcsQ0FBQyxDQUFDO1FBQ3RCLGVBQVMsR0FBVyxDQUFDLENBQUM7UUFDOUIsc0VBQXNFO1FBQzlELGtCQUFZLEdBQWlCLEVBQUUsQ0FBQztRQUN4Qyx3RUFBd0U7UUFDaEUsb0JBQWMsR0FBWSxJQUFJLENBQUM7O0lBK1gzQyxDQUFDO0lBN1hHLHNCQUFXLGdDQUFRO2FBQW5CO1lBQ0ksT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDO1FBQzFCLENBQUM7OztPQUFBO0lBRUQsc0JBQVcsZ0NBQVE7YUFBbkI7WUFDSSxPQUFPLElBQUksQ0FBQyxTQUFTLENBQUM7UUFDMUIsQ0FBQzs7O09BQUE7SUFFRCxpREFBaUQ7SUFDMUMsK0JBQVUsR0FBakIsVUFBa0IsUUFBZ0I7UUFDOUIsSUFBSSxDQUFDLFNBQVMsR0FBRyxRQUFRLENBQUM7UUFDMUIsSUFBSSxDQUFDLFNBQVMsR0FBRyx1QkFBVSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUNqRCxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyx1QkFBVSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ3BELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUNoQixJQUFJLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyx1QkFBVSxDQUFDLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUyxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDLENBQUM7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QUMsQ0FBQzthQUNyRDtTQUNKO1FBQ0QsSUFBSSxDQUFDLFlBQVksR0FBRyxFQUFFLENBQUM7SUFDM0IsQ0FBQztJQUVTLDhCQUFTLEdBQW5CO1FBQ0ksSUFBSSxDQUFDLGVBQWUsRUFBRSxDQUFDO0lBQzNCLENBQUM7SUFwWWdCLFVBQVU7UUFEOUIsT0FBTztPQUNhLFVBQVUsQ0FxWTlCO0lBQUQsaUJBQUM7Q0FyWUQsQUFxWUMsQ0FyWXVDLEVBQUUsQ0FBQyxTQUFTLEdBcVluRDtrQkFyWW9CLFVBQVUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFJlZWxDb2x1bW4udHNcbiAqIFF14bqjbiBsw70gaGnhu4NuIHRo4buLIHbDoCBjaHV54buDbiDEkeG7mW5nIHbhuq10IGzDvSAoR3Jhdml0eSBUd2VlbikgY2hvIDEgY+G7mXQgcXVheSB0csOqbiBiw6BuIDYgY+G7mXQuXG4gKiBT4buRIGjDoG5nIGPhu6dhIGPhu5l0IMSRxrDhu6NjIHF1eeG6v3QgxJHhu4tuaCBi4bufaSBgU2xvdENvbmZpZy5ST1dfQ09VTlRTW2NvbEluZGV4XWAgKDMgLSA0IC0gNSAtIDUgLSA0IC0gMykuXG4gKlxuICogTeG6o25nIGBfc3ltYm9sTm9kZXNbcm93XWAgbHXDtG4gxJHhu5NuZyBi4buZIDEtMSB24bubaSBt4bqjbmcgbG9naWMgYGdyaWRbY29sSW5kZXhdW3Jvd11gXG4gKiAocm93ID0gMCBsw6AgaMOgbmcgZMaw4bubaSDEkcOheSBj4buZdCwgcm93ID0gcm93Q291bnQgLSAxIGzDoCBow6BuZyDEkeG7iW5oIGPhu5l0KS5cbiAqL1xuXG5pbXBvcnQgeyBJR3JpZENlbGwsIFNsb3RDb25maWcsIFN5bWJvbElkIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgU3ltYm9sUG9vbCB9IGZyb20gJy4uL3Bvb2wvU3ltYm9sUG9vbCc7XG5pbXBvcnQgU3ltYm9sTm9kZSBmcm9tICcuL1N5bWJvbE5vZGUnO1xuXG5jb25zdCB7IGNjY2xhc3MgfSA9IGNjLl9kZWNvcmF0b3I7XG5cbkBjY2NsYXNzXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBSZWVsQ29sdW1uIGV4dGVuZHMgY2MuQ29tcG9uZW50IHtcbiAgICBwcml2YXRlIF9jb2xJbmRleDogbnVtYmVyID0gMDtcbiAgICBwcml2YXRlIF9yb3dDb3VudDogbnVtYmVyID0gMztcbiAgICAvKiogRGFuaCBzw6FjaCBTeW1ib2xOb2RlIMSRYW5nIGhp4buDbiB0aOG7iyB04bqhaSBjw6FjIGjDoG5nIDAuLihyb3dDb3VudC0xKSAqL1xuICAgIHByaXZhdGUgX3N5bWJvbE5vZGVzOiBTeW1ib2xOb2RlW10gPSBbXTtcbiAgICAvKiogS2h1bmcgw6FuaCBzw6FuZyB2w6BuZyBjaOG7m3AgbmjDoXkga2hpIGPhu5l0IHLGoWkgY2jhuq1tIHPEg24gU0NBVFRFUiB0aOG7qSAzKyAqL1xuICAgIHByaXZhdGUgX3RlYXNlR2xvd05vZGU6IGNjLk5vZGUgPSBudWxsO1xuXG4gICAgcHVibGljIGdldCBjb2xJbmRleCgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5fY29sSW5kZXg7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCByb3dDb3VudCgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5fcm93Q291bnQ7XG4gICAgfVxuXG4gICAgLyoqIEto4bufaSB04bqhbyB04buNYSDEkeG7mSBYIHbDoCB0aMO0bmcgc+G7kSBow6BuZyBj4bunYSBj4buZdCAqL1xuICAgIHB1YmxpYyBpbml0Q29sdW1uKGNvbEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5fY29sSW5kZXggPSBjb2xJbmRleDtcbiAgICAgICAgdGhpcy5fcm93Q291bnQgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sSW5kZXhdO1xuICAgICAgICB0aGlzLm5vZGUueCA9IFNsb3RDb25maWcuZ2V0Q29sdW1uQ2VudGVyWChjb2xJbmRleCk7XG4gICAgICAgIHRoaXMubm9kZS55ID0gMDtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKFNsb3RDb25maWcuQ09MX1dJRFRILCB0aGlzLl9yb3dDb3VudCAqIFNsb3RDb25maWcuUk9XX0hFSUdIVCk7XG4gICAgICAgIHRoaXMuZW5zdXJlVGVhc2VHbG93Tm9kZSgpO1xuICAgIH1cblxuICAgIHByaXZhdGUgZW5zdXJlVGVhc2VHbG93Tm9kZSgpOiB2b2lkIHtcbiAgICAgICAgaWYgKHRoaXMuX3RlYXNlR2xvd05vZGUpIHJldHVybjtcbiAgICAgICAgY29uc3QgZ2xvdyA9IG5ldyBjYy5Ob2RlKCdTY2F0dGVyVGVhc2VHbG93Jyk7XG4gICAgICAgIGdsb3cucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBnbG93LnpJbmRleCA9IC0xO1xuICAgICAgICBjb25zdCB3ID0gU2xvdENvbmZpZy5DT0xfV0lEVEggLSA0O1xuICAgICAgICBjb25zdCBoID0gdGhpcy5fcm93Q291bnQgKiBTbG90Q29uZmlnLlJPV19IRUlHSFQgKyAxNjtcbiAgICAgICAgY29uc3QgZyA9IGdsb3cuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIwNiwgNjQsIDYyKTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICAgICAgZy5maWxsKCk7XG4gICAgICAgIGcubGluZVdpZHRoID0gNC41O1xuICAgICAgICBnLnN0cm9rZUNvbG9yID0gY2MuY29sb3IoMjU1LCAyMzgsIDEyMiwgMjQ1KTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICAgICAgZy5zdHJva2UoKTtcbiAgICAgICAgZ2xvdy5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5fdGVhc2VHbG93Tm9kZSA9IGdsb3c7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IC8gdOG6r3QgaGnhu4d1IOG7qW5nIGNo4bubcCBzw6FuZyB2w6BuZyBo4buTaSBo4buZcCB0csOqbiBj4buZdCDEkWFuZyBzxINuIFNjYXR0ZXIgKi9cbiAgICBwdWJsaWMgc2V0U2NhdHRlclRlYXNlQWN0aXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgICAgICB0aGlzLmVuc3VyZVRlYXNlR2xvd05vZGUoKTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuX3RlYXNlR2xvd05vZGUpO1xuICAgICAgICBpZiAoYWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLl90ZWFzZUdsb3dOb2RlLmFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLl90ZWFzZUdsb3dOb2RlLm9wYWNpdHkgPSAyNTU7XG4gICAgICAgICAgICBjYy50d2Vlbih0aGlzLl90ZWFzZUdsb3dOb2RlKVxuICAgICAgICAgICAgICAgIC5yZXBlYXRGb3JldmVyKFxuICAgICAgICAgICAgICAgICAgICBjYy50d2VlbigpXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC4xMSwgeyBvcGFjaXR5OiA5MCB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuMTEsIHsgb3BhY2l0eTogMjU1IH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5fdGVhc2VHbG93Tm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBQaMOhdCBzw6FuZyB2w6AgbuG6o3kgbeG6oW5oIGPDoWMgYmnhu4N1IHTGsOG7o25nIFNDQVRURVIgxJHDoyByxqFpIHRyw6puIGPhu5l0IG7DoHkgKi9cbiAgICBwdWJsaWMgcHVsc2VTY2F0dGVyc0luQ29sdW1uKCk6IHZvaWQge1xuICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMuX3N5bWJvbE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSB0aGlzLl9zeW1ib2xOb2Rlc1tyXTtcbiAgICAgICAgICAgIGlmIChzeW0gJiYgc3ltLnN5bWJvbElkID09PSBTeW1ib2xJZC5TQ0FUVEVSKSB7XG4gICAgICAgICAgICAgICAgc3ltLnBsYXlXaW5IaWdobGlnaHQoKTtcbiAgICAgICAgICAgICAgICBjYy50d2VlbihzeW0ubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKDAuMTQsIHsgc2NhbGU6IDEuMTggfSwgeyBlYXNpbmc6ICdxdWFkT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAudG8oMC4xNiwgeyBzY2FsZTogMS4wIH0sIHsgZWFzaW5nOiAnYmFja091dCcgfSlcbiAgICAgICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogQ2jhu4kgdGjhuqMgcsahaSB0b8OgbiBi4buZIGJp4buDdSB0xrDhu6NuZyBjxakgcmEga2jhu49pIMSRw6F5IGPhu5l0IChkw7luZyB0csaw4bubYyBraGkgdGjhuqMgY2jhuq1tIGPhu5l0IHPEg24gU2NhdHRlcikgKi9cbiAgICBwdWJsaWMgZHJvcE91dEV4aXN0aW5nU3ltYm9scyhzdGFnZ2VyRGVsYXk6IG51bWJlciwgZHJvcE91dER1cjogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IG9sZE5vZGVzID0gdGhpcy5fc3ltYm9sTm9kZXMuc2xpY2UoKTtcbiAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBbXTtcbiAgICAgICAgY29uc3QgZHJvcERpc3RhbmNlID0gNTgwO1xuICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IG9sZE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICBjb25zdCBvbGRTeW0gPSBvbGROb2Rlc1tyXTtcbiAgICAgICAgICAgIGlmICghb2xkU3ltKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldE91dFkgPSBvbGRTeW0ubm9kZS55IC0gZHJvcERpc3RhbmNlO1xuICAgICAgICAgICAgY2MudHdlZW4ob2xkU3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgLmRlbGF5KHN0YWdnZXJEZWxheSAqIDAuNDUpXG4gICAgICAgICAgICAgICAgLnRvKGRyb3BPdXREdXIsIHsgeTogdGFyZ2V0T3V0WSB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAuY2FsbCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIFN5bWJvbFBvb2wuaW5zdGFuY2UucmVsZWFzZShvbGRTeW0pO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBIaeG7h3Ug4bupbmcgUsagSSBDSOG6rE0gSOG7kkkgSOG7mFAgKFNjYXR0ZXIgQW50aWNpcGF0aW9uIFNsb3ctTW90aW9uIERyb3ApOlxuICAgICAqIEtoaSBjw6FjIGPhu5l0IHRyxrDhu5tjIMSRw6MgY8OzID49IDIgU0NBVFRFUiwgY+G7mXQgbsOgeSBjaOG7m3Agc8OhbmcgdsOgbmcgcuG7sWMgcuG7k2kgY8OhYyBiaeG7g3UgdMaw4bujbmdcbiAgICAgKiBt4bubaSB04burIHThu6sgcsahaSBjaOG6rW0gZOG6p24gdOG7q25nIMO0IHh14buRbmcgxJHDoXkgdOG6oW8ga+G7i2NoIHTDrW5oIHThu5l0IMSR4buZIVxuICAgICAqL1xuICAgIHB1YmxpYyBwbGF5U2xvd0FudGljaXBhdGlvbkRyb3AoXG4gICAgICAgIG5ld0NlbGxzOiBSZWFkb25seUFycmF5PElHcmlkQ2VsbD4sXG4gICAgICAgIHRlYXNlRmxhc2hIb2xkOiBudW1iZXIsXG4gICAgICAgIHNsb3dEcm9wRHVyOiBudW1iZXIsXG4gICAgICAgIG9uTGFuZGVkQ2FsbGJhY2s/OiAoY29sSW5kZXg6IG51bWJlcikgPT4gdm9pZFxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIHRoaXMuc2V0U2NhdHRlclRlYXNlQWN0aXZlKHRydWUpO1xuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBbXTtcblxuICAgICAgICAgICAgY29uc3Qgc3Bhd25CYXNlWSA9IDM1NTtcbiAgICAgICAgICAgIGxldCBmaW5pc2hlZENvdW50ID0gMDtcblxuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fcm93Q291bnQ7IHJvdysrKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgbmV3U3ltID0gU3ltYm9sUG9vbC5pbnN0YW5jZS5hY3F1aXJlKG5ld0NlbGxzW3Jvd10pO1xuICAgICAgICAgICAgICAgIG5ld1N5bS5ub2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS54ID0gMDtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS55ID0gc3Bhd25CYXNlWSArIHJvdyAqIChTbG90Q29uZmlnLlJPV19IRUlHSFQgKyAyNCk7XG4gICAgICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcm93XSA9IG5ld1N5bTtcblxuICAgICAgICAgICAgICAgIGNvbnN0IGZpbmFsWSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHJvdyk7XG4gICAgICAgICAgICAgICAgLy8gUsahaSBjaOG6rW0gZOG6p24gdOG7q25nIGjDoG5nIG3hu5l0IHbhu5tpIMSRxrDhu51uZyBjb25nIGdp4bqjbSB04buRYyBjdWJpY091dCFcbiAgICAgICAgICAgICAgICBjb25zdCBjZWxsRGVsYXkgPSB0ZWFzZUZsYXNoSG9sZCArIHJvdyAqIDAuMDg1O1xuXG4gICAgICAgICAgICAgICAgY2MudHdlZW4obmV3U3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgICAgIC5kZWxheShjZWxsRGVsYXkpXG4gICAgICAgICAgICAgICAgICAgIC50byhzbG93RHJvcER1ciwgeyB5OiBmaW5hbFkgLSA2IH0sIHsgZWFzaW5nOiAnY3ViaWNPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC50bygwLjA5LCB7IHk6IGZpbmFsWSB9LCB7IGVhc2luZzogJ3NpbmVPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGZpbmlzaGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID09PSAxICYmIG9uTGFuZGVkQ2FsbGJhY2spIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkxhbmRlZENhbGxiYWNrKHRoaXMuX2NvbEluZGV4KTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID49IHRoaXMuX3Jvd0NvdW50KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5zZXRTY2F0dGVyVGVhc2VBY3RpdmUoZmFsc2UpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMucHVsc2VTY2F0dGVyc0luQ29sdW1uKCk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIMSQ4bq3dCBiw6BuIGPhu50gYmFuIMSR4bqndSBuZ2F5IGzhuq1wIHThu6ljIGtow7RuZyBxdWEgaGnhu4d1IOG7qW5nIHLGoWkgKi9cbiAgICBwdWJsaWMgcG9wdWxhdGVJbml0aWFsKGNlbGxzOiBSZWFkb25seUFycmF5PElHcmlkQ2VsbD4pOiB2b2lkIHtcbiAgICAgICAgdGhpcy5yZWN5Y2xlQWxsTm9kZXMoKTtcbiAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fcm93Q291bnQ7IHJvdysrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSBTeW1ib2xQb29sLmluc3RhbmNlLmFjcXVpcmUoY2VsbHNbcm93XSk7XG4gICAgICAgICAgICBzeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICBzeW0ubm9kZS54ID0gMDtcbiAgICAgICAgICAgIHN5bS5ub2RlLnkgPSBTbG90Q29uZmlnLmdldENlbGxDZW50ZXJZKHRoaXMuX2NvbEluZGV4LCByb3cpO1xuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcm93XSA9IHN5bTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIEhp4buHdSDhu6luZyBRdWF5IE3hu5tpIChTcGluIERyb3ApOlxuICAgICAqIDEuIFRvw6BuIGLhu5kgYmnhu4N1IHTGsOG7o25nIGPFqSB0csOqbiBj4buZdCB0csaw4bujdCBuaGFuaCB4deG7kW5nIMSRw6F5IGto4buPaSB2w7luZyBNYXNrIGzhu6VjIGdpw6FjIC0+IFRodSBo4buTaSB24buBIFBvb2wuXG4gICAgICogMi4gQ8OhYyBiaeG7g3UgdMaw4bujbmcgbeG7m2kgY+G7p2EgbMaw4bujdCBxdWF5IGzhuqV5IHThu6sgUG9vbCB44bq/cCBwaMOtYSB0csOqbiDEkeG7iW5oIGPhu5l0IC0+IFLGoWkgeHXhu5FuZyBjw7MgxJHhu5kgbuG6o3kgxJHDoG4gaOG7k2khXG4gICAgICovXG4gICAgcHVibGljIHBsYXlTcGluRHJvcChcbiAgICAgICAgbmV3Q2VsbHM6IFJlYWRvbmx5QXJyYXk8SUdyaWRDZWxsPixcbiAgICAgICAgc3RhZ2dlckRlbGF5OiBudW1iZXIsXG4gICAgICAgIGRyb3BPdXREdXI6IG51bWJlcixcbiAgICAgICAgZHJvcEluRHVyOiBudW1iZXIsXG4gICAgICAgIG9uTGFuZGVkQ2FsbGJhY2s/OiAoY29sSW5kZXg6IG51bWJlcikgPT4gdm9pZFxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG9sZE5vZGVzID0gdGhpcy5fc3ltYm9sTm9kZXMuc2xpY2UoKTtcbiAgICAgICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzID0gW107XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgMTogVGjhuqMgcsahaSBjw6FjIGJp4buDdSB0xrDhu6NuZyBjxakgdGhvw6F0IGto4buPaSBraHVuZyBNYXNrIGzhu6VjIGdpw6FjXG4gICAgICAgICAgICBjb25zdCBkcm9wRGlzdGFuY2UgPSA1ODA7XG4gICAgICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IG9sZE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgb2xkU3ltID0gb2xkTm9kZXNbcl07XG4gICAgICAgICAgICAgICAgaWYgKCFvbGRTeW0pIGNvbnRpbnVlO1xuICAgICAgICAgICAgICAgIGNvbnN0IHRhcmdldE91dFkgPSBvbGRTeW0ubm9kZS55IC0gZHJvcERpc3RhbmNlO1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG9sZFN5bS5ub2RlKVxuICAgICAgICAgICAgICAgICAgICAuZGVsYXkoc3RhZ2dlckRlbGF5ICogMC40NSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKGRyb3BPdXREdXIsIHsgeTogdGFyZ2V0T3V0WSB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgU3ltYm9sUG9vbC5pbnN0YW5jZS5yZWxlYXNlKG9sZFN5bSk7XG4gICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBCxrDhu5tjIDI6IFNpbmggY8OhYyBiaeG7g3UgdMaw4bujbmcgbeG7m2kgcGjDrWEgdHLDqm4gxJHhu4luaCBraHVuZyBNYXNrIHbDoCB0aOG6oyByxqFpIHRy4buNbmcgbOG7sWNcbiAgICAgICAgICAgIGNvbnN0IHNwYXduQmFzZVkgPSAzNDA7XG4gICAgICAgICAgICBsZXQgZmluaXNoZWRDb3VudCA9IDA7XG5cbiAgICAgICAgICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHRoaXMuX3Jvd0NvdW50OyByb3crKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IG5ld1N5bSA9IFN5bWJvbFBvb2wuaW5zdGFuY2UuYWNxdWlyZShuZXdDZWxsc1tyb3ddKTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueCA9IDA7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueSA9IHNwYXduQmFzZVkgKyByb3cgKiAoU2xvdENvbmZpZy5ST1dfSEVJR0hUICsgMTgpO1xuICAgICAgICAgICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzW3Jvd10gPSBuZXdTeW07XG5cbiAgICAgICAgICAgICAgICBjb25zdCBmaW5hbFkgPSBTbG90Q29uZmlnLmdldENlbGxDZW50ZXJZKHRoaXMuX2NvbEluZGV4LCByb3cpO1xuICAgICAgICAgICAgICAgIGNvbnN0IGNlbGxEZWxheSA9IHN0YWdnZXJEZWxheSArIGRyb3BPdXREdXIgKiAwLjU1ICsgcm93ICogMC4wMzI7XG5cbiAgICAgICAgICAgICAgICBjYy50d2VlbihuZXdTeW0ubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLmRlbGF5KGNlbGxEZWxheSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKGRyb3BJbkR1ciwgeyB5OiBmaW5hbFkgLSAxMCB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKDAuMDg1LCB7IHk6IGZpbmFsWSB9LCB7IGVhc2luZzogJ3NpbmVPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGZpbmlzaGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID09PSAxICYmIG9uTGFuZGVkQ2FsbGJhY2spIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkxhbmRlZENhbGxiYWNrKHRoaXMuX2NvbEluZGV4KTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID49IHRoaXMuX3Jvd0NvdW50KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IHPDoW5nIGPDoWMgw7QgdGjhuq9uZyB0cm9uZyBj4buZdCB2w6AgbMOgbSBt4budIG5o4bq5IGPDoWMgw7Qga2jDtG5nIHRo4bqvbmcgKi9cbiAgICBwdWJsaWMgaGlnaGxpZ2h0V2lubmluZ1Jvd3Mod2lubmluZ1Jvd3M6IFJlYWRvbmx5QXJyYXk8bnVtYmVyPik6IHZvaWQge1xuICAgICAgICBjb25zdCB3aW5TZXQgPSBuZXcgU2V0PG51bWJlcj4od2lubmluZ1Jvd3MpO1xuICAgICAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCB0aGlzLl9zeW1ib2xOb2Rlcy5sZW5ndGg7IHJvdysrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSB0aGlzLl9zeW1ib2xOb2Rlc1tyb3ddO1xuICAgICAgICAgICAgaWYgKCFzeW0pIGNvbnRpbnVlO1xuICAgICAgICAgICAgaWYgKHdpblNldC5oYXMocm93KSkge1xuICAgICAgICAgICAgICAgIHN5bS5wbGF5V2luSGlnaGxpZ2h0KCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHN5bS5zZXREaW1tZWQodHJ1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogS2jDtGkgcGjhu6VjIMSR4buZIHPDoW5nIDEwMCUgY2hvIG3hu41pIMO0IHRyw6puIGPhu5l0ICovXG4gICAgcHVibGljIGNsZWFyRGltbWluZygpOiB2b2lkIHtcbiAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fc3ltYm9sTm9kZXMubGVuZ3RoOyByb3crKykge1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcm93XTtcbiAgICAgICAgICAgIGlmIChzeW0pIHtcbiAgICAgICAgICAgICAgICBzeW0uc2V0RGltbWVkKGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBM4bqleSB04buNYSDEkeG7mSBXb3JsZCBTcGFjZSBj4bunYSBt4buZdCDDtCBgKGNvbCwgcm93KWAgxJHhu4MgYuG6r24gaOG6oXQgbuG7lSBWRlggxJHDum5nIHTDom0gw7QgKi9cbiAgICBwdWJsaWMgZ2V0Q2VsbFdvcmxkUG9zaXRpb24ocm93OiBudW1iZXIpOiBjYy5WZWMyIHtcbiAgICAgICAgY29uc3QgbG9jYWxZID0gU2xvdENvbmZpZy5nZXRDZWxsQ2VudGVyWSh0aGlzLl9jb2xJbmRleCwgcm93KTtcbiAgICAgICAgY29uc3Qgd29ybGRQb3MzID0gdGhpcy5ub2RlLmNvbnZlcnRUb1dvcmxkU3BhY2VBUihjYy52MygwLCBsb2NhbFksIDApKTtcbiAgICAgICAgcmV0dXJuIGNjLnYyKHdvcmxkUG9zMy54LCB3b3JsZFBvczMueSk7XG4gICAgfVxuXG4gICAgcHVibGljIGdldFN5bWJvbE5vZGVBdChyb3c6IG51bWJlcik6IFN5bWJvbE5vZGUgfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX3N5bWJvbE5vZGVzW3Jvd10gfHwgbnVsbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUaOG7sWMgdGhpIHBoYSBO4buUICYgQknhur5OIEjDjE5IIEtIVU5HIFbDgE5HIC0+IFdJTEQgdHLDqm4gY+G7mXQgaGnhu4duIHThuqFpOlxuICAgICAqIC0gQ8OhYyBow6BuZyB0cm9uZyBgZXhwbG9kZVJvd3NgIHBow6F0IGhv4bqhdCDhuqNuaCBu4buVIHLhu5NpIHRy4bqjIE5vZGUgduG7gSBgU3ltYm9sUG9vbGAsIMSR4bq3dCBzbG90IG3huqNuZyA9IGBudWxsYC5cbiAgICAgKiAtIEPDoWMgaMOgbmcgdHJvbmcgYGdvbGRUb1dpbGRSb3dzYCBwaMOhdCBob+G6oXQg4bqjbmggbOG6rXQgdGjhursgdsOgbmcgaMOzYSB0aMOgbmggYFdJTERgLCBHSeG7riBOR1VZw4pOIE5vZGUgdOG6oWkgY2jhu5chXG4gICAgICovXG4gICAgcHVibGljIHBsYXlFeHBsb2RlQW5kTW9ycGgoXG4gICAgICAgIGV4cGxvZGVSb3dzOiBSZWFkb25seUFycmF5PG51bWJlcj4sXG4gICAgICAgIGdvbGRUb1dpbGRSb3dzOiBSZWFkb25seUFycmF5PG51bWJlcj4sXG4gICAgICAgIGR1cmF0aW9uOiBudW1iZXJcbiAgICApOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgdGhpcy5jbGVhckRpbW1pbmcoKTtcbiAgICAgICAgY29uc3QgdGFza3M6IEFycmF5PFByb21pc2U8dm9pZD4+ID0gW107XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHBsb2RlUm93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgciA9IGV4cGxvZGVSb3dzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcl07XG4gICAgICAgICAgICBpZiAoc3ltKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcl0gPSBudWxsO1xuICAgICAgICAgICAgICAgIHRhc2tzLnB1c2goXG4gICAgICAgICAgICAgICAgICAgIHN5bS5wbGF5RXhwbG9kZShkdXJhdGlvbikudGhlbigoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICBTeW1ib2xQb29sLmluc3RhbmNlLnJlbGVhc2Uoc3ltKTtcbiAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBnb2xkVG9XaWxkUm93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgciA9IGdvbGRUb1dpbGRSb3dzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcl07XG4gICAgICAgICAgICBpZiAoc3ltKSB7XG4gICAgICAgICAgICAgICAgdGFza3MucHVzaChzeW0ucGxheU1vcnBoVG9XaWxkKGR1cmF0aW9uKSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGFza3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIFByb21pc2UuYWxsKHRhc2tzKS50aGVuKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUaOG7sWMgdGhpIHBoYSBSxqBJIETDglkgQ0hVWeG7gE4gKENhc2NhZGUgLyBHcmF2aXR5IFR3ZWVuKTpcbiAgICAgKiAxLiBE4buLY2ggY2h1eeG7g24gY8OhYyBOb2RlIHPhu5FuZyBzw7N0IChiYW8gZ+G7k20gY+G6oyBXSUxEIHbhu6thIGJp4bq/biBow6xuaCBu4bq/dSBkxrDhu5tpIG7DsyBjw7Mgw7QgdHLhu5FuZykgcsahaSB04burIGBmcm9tUm93YCB4deG7kW5nIGB0b1Jvd2AuXG4gICAgICogMi4gTOG6pXkgY8OhYyBOb2RlIG3hu5tpIHThu6sgYFN5bWJvbFBvb2xgIMSR4bq3dCB0csOqbiDEkeG7iW5oIGPhu5l0IHbDoCB0aOG6oyByxqFpIHh14buRbmcgYHRvUm93YCBs4bqlcCDEkeG6p3kgxJHhu6cgYHJvd0NvdW50YC5cbiAgICAgKi9cbiAgICBwdWJsaWMgcGxheUNhc2NhZGVGYWxsKFxuICAgICAgICBzdXJ2aXZvcnM6IFJlYWRvbmx5QXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IGZyb21Sb3c6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PixcbiAgICAgICAgc3Bhd25lZDogUmVhZG9ubHlBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgc3Bhd25PZmZzZXRJbmRleDogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+LFxuICAgICAgICBmYWxsRHVyYXRpb246IG51bWJlclxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICBpZiAoc3Bhd25lZC5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICAgIC8vIEtow7RuZyBjw7Mgw7QgbsOgbyBu4buVIHRyw6puIGPhu5l0IG7DoHkgLT4ga2jDtG5nIGPhuqduIGThu4tjaCBjaHV54buDblxuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBuZXh0Tm9kZXM6IFN5bWJvbE5vZGVbXSA9IG5ldyBBcnJheSh0aGlzLl9yb3dDb3VudCk7XG4gICAgICAgICAgICBsZXQgdHdlZW5Db3VudCA9IDA7XG4gICAgICAgICAgICBsZXQgY29tcGxldGVkQ291bnQgPSAwO1xuXG4gICAgICAgICAgICBjb25zdCBjaGVja0RvbmUgPSAoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29tcGxldGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICBpZiAoY29tcGxldGVkQ291bnQgPj0gdHdlZW5Db3VudCkge1xuICAgICAgICAgICAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcblxuICAgICAgICAgICAgLy8gMS4gROG7k24gY8OhYyBOb2RlIHPhu5FuZyBzw7N0IHThu6sgdHLDqm4gcsahaSB4deG7kW5nIMSRw6F5XG4gICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN1cnZpdm9ycy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IHN2ID0gc3Vydml2b3JzW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IGV4aXN0aW5nU3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbc3YuZnJvbVJvd107XG4gICAgICAgICAgICAgICAgbmV4dE5vZGVzW3N2LnRvUm93XSA9IGV4aXN0aW5nU3ltO1xuXG4gICAgICAgICAgICAgICAgaWYgKGV4aXN0aW5nU3ltICYmIHN2LmZyb21Sb3cgIT09IHN2LnRvUm93KSB7XG4gICAgICAgICAgICAgICAgICAgIHR3ZWVuQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHN2LnRvUm93KTtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZHJvcFJvd3MgPSBzdi5mcm9tUm93IC0gc3YudG9Sb3c7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IGR1ciA9IGZhbGxEdXJhdGlvbiAqICgwLjc1ICsgZHJvcFJvd3MgKiAwLjEyKTtcblxuICAgICAgICAgICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQoZXhpc3RpbmdTeW0ubm9kZSk7XG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKGV4aXN0aW5nU3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oZHVyLCB7IHk6IHRhcmdldFkgLSA4IH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuMDc1LCB7IHk6IHRhcmdldFkgfSwgeyBlYXNpbmc6ICdzaW5lT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLmNhbGwoY2hlY2tEb25lKVxuICAgICAgICAgICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyAyLiBTaW5oIHRow6ptIGPDoWMgTm9kZSBt4bubaSB04burIMSR4buJbmggY+G7mXQgcsahaSB4deG7kW5nIGzhuqVwIMSR4bqneVxuICAgICAgICAgICAgY29uc3QgdG9wUm93WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHRoaXMuX3Jvd0NvdW50IC0gMSk7XG4gICAgICAgICAgICBjb25zdCBzcGF3blN0YXJ0QmFzZVkgPSBNYXRoLm1heCh0b3BSb3dZICsgU2xvdENvbmZpZy5ST1dfSEVJR0hUICogMS4zNSwgMzE1KTtcblxuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGF3bmVkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3AgPSBzcGF3bmVkW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IG5ld1N5bSA9IFN5bWJvbFBvb2wuaW5zdGFuY2UuYWNxdWlyZShzcC5jZWxsKTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueCA9IDA7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueSA9IHNwYXduU3RhcnRCYXNlWSArIHNwLnNwYXduT2Zmc2V0SW5kZXggKiAoU2xvdENvbmZpZy5ST1dfSEVJR0hUICsgMTQpO1xuICAgICAgICAgICAgICAgIG5leHROb2Rlc1tzcC50b1Jvd10gPSBuZXdTeW07XG5cbiAgICAgICAgICAgICAgICB0d2VlbkNvdW50Kys7XG4gICAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHNwLnRvUm93KTtcbiAgICAgICAgICAgICAgICBjb25zdCBkZWxheSA9IHNwLnNwYXduT2Zmc2V0SW5kZXggKiAwLjAzODtcblxuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG5ld1N5bS5ub2RlKVxuICAgICAgICAgICAgICAgICAgICAuZGVsYXkoZGVsYXkpXG4gICAgICAgICAgICAgICAgICAgIC50byhmYWxsRHVyYXRpb24gKiAxLjA4LCB7IHk6IHRhcmdldFkgLSA5IH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgICAgICAudG8oMC4wOCwgeyB5OiB0YXJnZXRZIH0sIHsgZWFzaW5nOiAnc2luZU91dCcgfSlcbiAgICAgICAgICAgICAgICAgICAgLmNhbGwoY2hlY2tEb25lKVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBuZXh0Tm9kZXM7XG5cbiAgICAgICAgICAgIGlmICh0d2VlbkNvdW50ID09PSAwKSB7XG4gICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKiogVGh1IGjhu5NpIHRvw6BuIGLhu5kgTm9kZSDEkWFuZyBnaeG7ryB24buBIGzhuqFpIFN5bWJvbFBvb2wgKi9cbiAgICBwdWJsaWMgcmVjeWNsZUFsbE5vZGVzKCk6IHZvaWQge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuX3N5bWJvbE5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAodGhpcy5fc3ltYm9sTm9kZXNbaV0pIHtcbiAgICAgICAgICAgICAgICBTeW1ib2xQb29sLmluc3RhbmNlLnJlbGVhc2UodGhpcy5fc3ltYm9sTm9kZXNbaV0pO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzID0gW107XG4gICAgfVxuXG4gICAgcHJvdGVjdGVkIG9uRGVzdHJveSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5yZWN5Y2xlQWxsTm9kZXMoKTtcbiAgICB9XG59XG4iXX0=