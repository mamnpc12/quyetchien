
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/__qc_index__.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}
require('./assets/scripts/audio/WesternAudioSynth');
require('./assets/scripts/config/SlotConfig');
require('./assets/scripts/controller/SlotGameController');
require('./assets/scripts/core/WaysEvaluator');
require('./assets/scripts/pool/AssetRegistry');
require('./assets/scripts/pool/SymbolPool');
require('./assets/scripts/view/HexBoardView');
require('./assets/scripts/view/JackpotBar');
require('./assets/scripts/view/MultiplierWheel');
require('./assets/scripts/view/ReelColumn');
require('./assets/scripts/view/SymbolNode');
require('./assets/scripts/view/VfxManager');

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
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/core/WaysEvaluator.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '63a2eNN+QFFmrZgX9UUdRvJ', 'WaysEvaluator');
// scripts/core/WaysEvaluator.ts

"use strict";
/**
 * WaysEvaluator.ts
 * Thuật toán thuần TypeScript dò thắng 3600 Ways (Left-to-Right) trên lưới 6 cột [3, 4, 5, 5, 4, 3],
 * xử lý nổ dây chuyền (Cascade/Tumble), biến hình Khung Viền Vàng -> WILD và kích hoạt Free Spins.
 *
 * Đặc điểm kiến trúc:
 * - Zero Engine Dependency: Không phụ thuộc vào cc.Node hay View, có thể chạy độc lập trên cả Client & Server.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WaysEvaluator = void 0;
var SlotConfig_1 = require("../config/SlotConfig");
/** Bộ đếm tự tăng để cấp UID duy nhất cho mỗi ô dữ liệu sinh ra */
var _nextCellUid = 1;
var WaysEvaluator = /** @class */ (function () {
    function WaysEvaluator() {
    }
    /** Tạo một ô dữ liệu mới với UID duy nhất */
    WaysEvaluator.createCell = function (symbolId, isGoldFramed) {
        if (isGoldFramed === void 0) { isGoldFramed = false; }
        return {
            uid: _nextCellUid++,
            symbolId: symbolId,
            isGoldFramed: isGoldFramed,
        };
    };
    /**
     * Sinh ngẫu nhiên một biểu tượng cho cột `col` dựa trên bảng trọng số (Weight).
     * - Cột 0 không sinh WILD tự nhiên để đảm bảo chuẩn toán học Ways Slot.
     * - Cột 2 và Cột 3 (Cột 3 & 4 trên giao diện) có tỷ lệ `GOLD_FRAME_CHANCE` xuất hiện Khung Viền Vàng
     *   cho các biểu tượng thường (High/Low pay).
     * - Giới hạn tối đa 1 SCATTER trên cùng một cột để tránh trùng lặp vô nghĩa.
     */
    WaysEvaluator.rollRandomCell = function (col, existingColCells, forceNoScatter) {
        if (existingColCells === void 0) { existingColCells = []; }
        if (forceNoScatter === void 0) { forceNoScatter = false; }
        var hasScatterInCol = forceNoScatter || existingColCells.some(function (c) { return c.symbolId === SlotConfig_1.SymbolId.SCATTER; });
        var candidates = [];
        var weights = [];
        var totalWeight = 0;
        var allIds = Object.keys(SlotConfig_1.SlotConfig.SYMBOLS);
        for (var i = 0; i < allIds.length; i++) {
            var symId = allIds[i];
            // WILD tự nhiên chỉ xuất hiện từ cột 1..4 (biến hình Khung Vàng ở cột 2, 3)
            if (symId === SlotConfig_1.SymbolId.WILD && (col === 0 || col === 5)) {
                continue;
            }
            if (symId === SlotConfig_1.SymbolId.SCATTER && hasScatterInCol) {
                continue;
            }
            var w = SlotConfig_1.SlotConfig.SYMBOLS[symId].weight;
            if (w > 0) {
                candidates.push(symId);
                weights.push(w);
                totalWeight += w;
            }
        }
        var r = Math.random() * totalWeight;
        var chosen = SlotConfig_1.SymbolId.J;
        for (var i = 0; i < candidates.length; i++) {
            r -= weights[i];
            if (r <= 0) {
                chosen = candidates[i];
                break;
            }
        }
        // Kiểm tra điều kiện gắn Khung Viền Vàng ở Cột 3 & Cột 4 (index 2, 3)
        var canHaveGoldFrame = SlotConfig_1.SlotConfig.GOLD_FRAME_COLS.indexOf(col) !== -1 &&
            chosen !== SlotConfig_1.SymbolId.WILD &&
            chosen !== SlotConfig_1.SymbolId.SCATTER;
        var isGoldFramed = canHaveGoldFrame && Math.random() < SlotConfig_1.SlotConfig.GOLD_FRAME_CHANCE;
        return WaysEvaluator.createCell(chosen, isGoldFramed);
    };
    /**
     * Sinh toàn bộ ma trận bàn quay mới `grid[6][ROW_COUNTS[col]]`.
     * @param guaranteeFeatureBuy Nếu = true (Mua Free Spins), đảm bảo rơi tối thiểu 3 biểu tượng SCATTER!
     */
    WaysEvaluator.generateInitialGrid = function (guaranteeFeatureBuy) {
        if (guaranteeFeatureBuy === void 0) { guaranteeFeatureBuy = false; }
        var grid = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            var rowCount = SlotConfig_1.SlotConfig.ROW_COUNTS[col];
            var colArr = [];
            for (var row = 0; row < rowCount; row++) {
                colArr.push(WaysEvaluator.rollRandomCell(col, colArr, guaranteeFeatureBuy));
            }
            grid.push(colArr);
        }
        if (guaranteeFeatureBuy) {
            // Chọn ngẫu nhiên 3 hoặc 4 cột khác nhau để đặt SCATTER chắc chắn kích hoạt Free Spins
            var scatterCount = Math.random() < 0.22 ? 4 : 3;
            var colIndices = [0, 1, 2, 3, 4, 5];
            for (var i = colIndices.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var tmp = colIndices[i];
                colIndices[i] = colIndices[j];
                colIndices[j] = tmp;
            }
            for (var k = 0; k < scatterCount; k++) {
                var c = colIndices[k];
                var r = Math.floor(Math.random() * SlotConfig_1.SlotConfig.ROW_COUNTS[c]);
                grid[c][r] = WaysEvaluator.createCell(SlotConfig_1.SymbolId.SCATTER, false);
            }
        }
        return grid;
    };
    /**
     * =========================================================================
     * THUẬT TOÁN DÒ THẮNG 3600 WAYS (LEFT-TO-RIGHT WAYS EVALUATION)
     * =========================================================================
     * Quy tắc:
     * 1. Quét tất cả các loại biểu tượng trả thưởng xuất hiện ở Cột 1 (index 0).
     *    (Hỗ trợ cả trường hợp Cột 1 có WILD nối sang các cột kế tiếp).
     * 2. Với mỗi biểu tượng ứng viên `targetSym`, duyệt liên tiếp từ trái sang phải (col = 0 -> 5):
     *    - Thu thập mọi ô ở cột `col` khớp `cell.symbolId === targetSym || cell.symbolId === WILD`.
     *    - Nếu gặp cột không có ô nào khớp -> Ngắt chuỗi liên tiếp ngay lập tức.
     * 3. Nếu độ dài chuỗi cột liên tiếp >= 3 (MIN_MATCH_REELS):
     *    - Số cách thắng: `Ways = count(col 0) * count(col 1) * ... * count(col k-1)`
     *    - Điểm gốc: `BaseWin = Ways * Paytable[targetSym][k] * (totalBet / BASE_BET_DIVISOR)`
     *    - Điểm thực nhận: `FinalWin = BaseWin * currentMultiplier`
     * 4. Phân loại các ô tham gia tổ hợp thắng (khử trùng lặp bằng khóa `"col_row"`):
     *    - Nếu `cell.isGoldFramed === true` (ở cột 2, 3): Đưa vào `goldToWildCells` (sẽ hóa thành WILD).
     *    - Ngược lại: Đưa vào `explodeCells` (sẽ nổ tung để các ô phía trên rơi xuống).
     */
    WaysEvaluator.evaluate = function (grid, totalBet, currentMultiplier) {
        if (!grid || grid.length !== SlotConfig_1.SlotConfig.REEL_COUNT) {
            throw new Error("[WaysEvaluator] Ma tr\u1EADn grid kh\u00F4ng h\u1EE3p l\u1EC7! C\u1EA7n \u0111\u1EE7 " + SlotConfig_1.SlotConfig.REEL_COUNT + " c\u1ED9t.");
        }
        var winDetails = [];
        var uniqueWinCellMap = new Map();
        var unitBet = totalBet / SlotConfig_1.SlotConfig.BASE_BET_DIVISOR;
        // Tập biểu tượng ứng viên cần xét:
        // - Nếu cột 0 không có WILD: chỉ cần xét các biểu tượng thường thực sự có mặt ở cột 0 (tối đa 3 loại!).
        // - Nếu cột 0 có WILD: xét toàn bộ 9 biểu tượng thường để WILD cột 0 nối được với mọi biểu tượng cột 1+.
        var col0 = grid[0];
        var col0HasWild = col0.some(function (c) { return c.symbolId === SlotConfig_1.SymbolId.WILD; });
        var candidateSymbols = [];
        if (col0HasWild) {
            for (var i = 0; i < SlotConfig_1.SlotConfig.PAYABLE_SYMBOLS.length; i++) {
                candidateSymbols.push(SlotConfig_1.SlotConfig.PAYABLE_SYMBOLS[i]);
            }
        }
        else {
            for (var r = 0; r < col0.length; r++) {
                var sym = col0[r].symbolId;
                if (sym !== SlotConfig_1.SymbolId.SCATTER &&
                    sym !== SlotConfig_1.SymbolId.WILD &&
                    candidateSymbols.indexOf(sym) === -1) {
                    candidateSymbols.push(sym);
                }
            }
        }
        // Quét từ trái sang phải cho từng biểu tượng ứng viên
        for (var sIdx = 0; sIdx < candidateSymbols.length; sIdx++) {
            var targetSym = candidateSymbols[sIdx];
            var matchedPerCol = [];
            var hasActualTargetSymbol = false;
            for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
                var colCells = grid[col];
                var colMatches = [];
                for (var row = 0; row < colCells.length; row++) {
                    var cellSym = colCells[row].symbolId;
                    if (cellSym === targetSym) {
                        hasActualTargetSymbol = true;
                        colMatches.push({ col: col, row: row });
                    }
                    else if (cellSym === SlotConfig_1.SymbolId.WILD) {
                        colMatches.push({ col: col, row: row });
                    }
                }
                // Đứt chuỗi liên tiếp từ trái sang phải -> dừng quét biểu tượng này
                if (colMatches.length === 0) {
                    break;
                }
                matchedPerCol.push(colMatches);
            }
            var matchedReels = matchedPerCol.length;
            // Trường hợp cực hiếm cả 3+ cột đầu toàn WILD mà không có biểu tượng thường nào:
            // Chỉ tính thưởng 1 lần theo biểu tượng cao điểm nhất (BANDIT) để không cộng trùng 9 lần.
            if (!hasActualTargetSymbol && targetSym !== SlotConfig_1.SymbolId.BANDIT) {
                continue;
            }
            if (matchedReels >= SlotConfig_1.SlotConfig.MIN_MATCH_REELS) {
                // Tính tích số đường thắng: count[0] * count[1] * ... * count[matchedReels - 1]
                var waysCount = 1;
                var symbolWinningCells = [];
                for (var c = 0; c < matchedReels; c++) {
                    waysCount *= matchedPerCol[c].length;
                    for (var m = 0; m < matchedPerCol[c].length; m++) {
                        var coord = matchedPerCol[c][m];
                        symbolWinningCells.push(coord);
                        var key = coord.col + "_" + coord.row;
                        if (!uniqueWinCellMap.has(key)) {
                            uniqueWinCellMap.set(key, coord);
                        }
                    }
                }
                var symDef = SlotConfig_1.SlotConfig.SYMBOLS[targetSym];
                var paytableOdds = symDef.payouts[matchedReels] || 0;
                var baseWinAmount = waysCount * paytableOdds * unitBet;
                var multipliedWinAmount = baseWinAmount * currentMultiplier;
                winDetails.push({
                    symbolId: targetSym,
                    matchedReels: matchedReels,
                    waysCount: waysCount,
                    paytableOdds: paytableOdds,
                    baseWinAmount: WaysEvaluator.roundCurrency(baseWinAmount),
                    multipliedWinAmount: WaysEvaluator.roundCurrency(multipliedWinAmount),
                    winningCells: symbolWinningCells,
                });
            }
        }
        // Phân tách danh sách ô thắng thành:
        // 1) goldToWildCells: Ô thắng có Khung Viền Vàng (Cột 2, 3) -> Biến thành WILD tại chỗ
        // 2) explodeCells: Ô thắng bình thường (hoặc WILD đã dùng) -> Nổ tung và biến mất
        var allWinningCells = [];
        var explodeCells = [];
        var goldToWildCells = [];
        uniqueWinCellMap.forEach(function (coord) {
            allWinningCells.push(coord);
            var cell = grid[coord.col][coord.row];
            var isEligibleGold = cell.isGoldFramed &&
                SlotConfig_1.SlotConfig.GOLD_FRAME_COLS.indexOf(coord.col) !== -1 &&
                cell.symbolId !== SlotConfig_1.SymbolId.WILD &&
                cell.symbolId !== SlotConfig_1.SymbolId.SCATTER;
            if (isEligibleGold) {
                goldToWildCells.push(coord);
            }
            else {
                explodeCells.push(coord);
            }
        });
        // Quét biểu tượng SCATTER trên toàn bộ 6 cột (chỉ xét kích hoạt Free Spins khi chuỗi Cascade đã dừng hoặc tổng kết)
        var scatterCells = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            for (var row = 0; row < grid[col].length; row++) {
                if (grid[col][row].symbolId === SlotConfig_1.SymbolId.SCATTER) {
                    scatterCells.push({ col: col, row: row });
                }
            }
        }
        var triggeredFreeSpins = 0;
        if (scatterCells.length >= SlotConfig_1.SlotConfig.SCATTER_TRIGGER_COUNT) {
            var extraScatters = scatterCells.length - SlotConfig_1.SlotConfig.SCATTER_TRIGGER_COUNT;
            triggeredFreeSpins =
                SlotConfig_1.SlotConfig.BASE_FREE_SPINS + extraScatters * SlotConfig_1.SlotConfig.EXTRA_FREE_SPINS_PER_SCATTER;
        }
        var totalBaseWin = 0;
        var totalMultipliedWin = 0;
        for (var i = 0; i < winDetails.length; i++) {
            totalBaseWin += winDetails[i].baseWinAmount;
            totalMultipliedWin += winDetails[i].multipliedWinAmount;
        }
        return {
            hasWin: winDetails.length > 0,
            winDetails: winDetails,
            allWinningCells: allWinningCells,
            explodeCells: explodeCells,
            goldToWildCells: goldToWildCells,
            appliedMultiplier: currentMultiplier,
            totalBaseWin: WaysEvaluator.roundCurrency(totalBaseWin),
            totalMultipliedWin: WaysEvaluator.roundCurrency(totalMultipliedWin),
            scatterCells: scatterCells,
            triggeredFreeSpins: triggeredFreeSpins,
        };
    };
    /**
     * Cập nhật ma trận dữ liệu logic `grid` cho bước Nổ & Rơi Dây Chuyền (Cascade Step):
     * 1. Biến các ô trong `goldToWildCells` thành `SymbolId.WILD` (tắt cờ `isGoldFramed = false`), giữ nguyên vị trí trước khi dồn trọng lực!
     * 2. Xóa các ô trong `explodeCells`.
     * 3. Dồn các ô còn lại trong mỗi cột rơi xuống đáy (chỉ số `row` giảm xuống) — bao gồm cả `WILD` vừa biến hình nếu dưới chân nó có ô nổ!
     * 4. Sinh thêm các ô mới từ đỉnh cột rơi xuống cho đủ `ROW_COUNTS[col]` (`3-4-5-5-4-3`).
     *
     * Trả về thông tin dịch chuyển chi tiết của từng cột để tầng View (`ReelColumn`) chạy Gravity Tween chính xác 100%.
     */
    WaysEvaluator.applyCascadeToGrid = function (grid, evalResult) {
        var explodeSet = new Set();
        for (var i = 0; i < evalResult.explodeCells.length; i++) {
            var c = evalResult.explodeCells[i];
            explodeSet.add(c.col + "_" + c.row);
        }
        var goldToWildSet = new Set();
        for (var i = 0; i < evalResult.goldToWildCells.length; i++) {
            var c = evalResult.goldToWildCells[i];
            goldToWildSet.add(c.col + "_" + c.row);
        }
        var survivorsPerCol = [];
        var spawnedPerCol = [];
        for (var col = 0; col < SlotConfig_1.SlotConfig.REEL_COUNT; col++) {
            var targetRows = SlotConfig_1.SlotConfig.ROW_COUNTS[col];
            var oldCol = grid[col];
            var newCol = [];
            var colSurvivors = [];
            var colSpawned = [];
            // Bước 1 & 2 & 3: Giữ lại các ô không bị nổ (bao gồm ô Khung Vàng đã hóa thành WILD) và dồn xuống đáy
            for (var row = 0; row < oldCol.length; row++) {
                var key = col + "_" + row;
                if (explodeSet.has(key)) {
                    continue; // Ô này đã nổ tung!
                }
                var cell = oldCol[row];
                if (goldToWildSet.has(key)) {
                    // Biến hình thành WILD tại chỗ, gỡ bỏ khung vàng
                    cell.symbolId = SlotConfig_1.SymbolId.WILD;
                    cell.isGoldFramed = false;
                }
                var toRow = newCol.length;
                newCol.push(cell);
                colSurvivors.push({
                    cell: cell,
                    fromRow: row,
                    toRow: toRow,
                });
            }
            // Bước 4: Sinh thêm biểu tượng mới từ trên đỉnh cột rơi xuống cho đủ số hàng (3-4-5-5-4-3)
            var missingCount = targetRows - newCol.length;
            for (var s = 0; s < missingCount; s++) {
                var newCell = WaysEvaluator.rollRandomCell(col, newCol, false);
                var toRow = newCol.length;
                newCol.push(newCell);
                colSpawned.push({
                    cell: newCell,
                    spawnOffsetIndex: s,
                    toRow: toRow,
                });
            }
            grid[col] = newCol;
            survivorsPerCol.push(colSurvivors);
            spawnedPerCol.push(colSpawned);
        }
        return { survivorsPerCol: survivorsPerCol, spawnedPerCol: spawnedPerCol };
    };
    /** Làm tròn tiền tệ 2 chữ số thập phân chống sai số dấu phẩy động IEEE-754 */
    WaysEvaluator.roundCurrency = function (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
    };
    return WaysEvaluator;
}());
exports.WaysEvaluator = WaysEvaluator;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcY29yZVxcV2F5c0V2YWx1YXRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7Ozs7R0FPRzs7O0FBRUgsbURBTzhCO0FBRTlCLG1FQUFtRTtBQUNuRSxJQUFJLFlBQVksR0FBVyxDQUFDLENBQUM7QUFFN0I7SUFBQTtJQW9YQSxDQUFDO0lBblhHLDZDQUE2QztJQUMvQix3QkFBVSxHQUF4QixVQUF5QixRQUFrQixFQUFFLFlBQTZCO1FBQTdCLDZCQUFBLEVBQUEsb0JBQTZCO1FBQ3RFLE9BQU87WUFDSCxHQUFHLEVBQUUsWUFBWSxFQUFFO1lBQ25CLFFBQVEsVUFBQTtZQUNSLFlBQVksY0FBQTtTQUNmLENBQUM7SUFDTixDQUFDO0lBRUQ7Ozs7OztPQU1HO0lBQ1csNEJBQWMsR0FBNUIsVUFDSSxHQUFXLEVBQ1gsZ0JBQStDLEVBQy9DLGNBQStCO1FBRC9CLGlDQUFBLEVBQUEscUJBQStDO1FBQy9DLCtCQUFBLEVBQUEsc0JBQStCO1FBRS9CLElBQU0sZUFBZSxHQUFHLGNBQWMsSUFBSSxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsVUFBQSxDQUFDLElBQUksT0FBQSxDQUFDLENBQUMsUUFBUSxLQUFLLHFCQUFRLENBQUMsT0FBTyxFQUEvQixDQUErQixDQUFDLENBQUM7UUFFdEcsSUFBTSxVQUFVLEdBQWUsRUFBRSxDQUFDO1FBQ2xDLElBQU0sT0FBTyxHQUFhLEVBQUUsQ0FBQztRQUM3QixJQUFJLFdBQVcsR0FBRyxDQUFDLENBQUM7UUFFcEIsSUFBTSxNQUFNLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyx1QkFBVSxDQUFDLE9BQU8sQ0FBZSxDQUFDO1FBQzdELEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxNQUFNLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFO1lBQ3BDLElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN4Qiw0RUFBNEU7WUFDNUUsSUFBSSxLQUFLLEtBQUsscUJBQVEsQ0FBQyxJQUFJLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxJQUFJLEdBQUcsS0FBSyxDQUFDLENBQUMsRUFBRTtnQkFDckQsU0FBUzthQUNaO1lBQ0QsSUFBSSxLQUFLLEtBQUsscUJBQVEsQ0FBQyxPQUFPLElBQUksZUFBZSxFQUFFO2dCQUMvQyxTQUFTO2FBQ1o7WUFDRCxJQUFNLENBQUMsR0FBRyx1QkFBVSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDM0MsSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFO2dCQUNQLFVBQVUsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUM7Z0JBQ3ZCLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ2hCLFdBQVcsSUFBSSxDQUFDLENBQUM7YUFDcEI7U0FDSjtRQUVELElBQUksQ0FBQyxHQUFHLElBQUksQ0FBQyxNQUFNLEVBQUUsR0FBRyxXQUFXLENBQUM7UUFDcEMsSUFBSSxNQUFNLEdBQWEscUJBQVEsQ0FBQyxDQUFDLENBQUM7UUFDbEMsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFVBQVUsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDeEMsQ0FBQyxJQUFJLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNoQixJQUFJLENBQUMsSUFBSSxDQUFDLEVBQUU7Z0JBQ1IsTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDdkIsTUFBTTthQUNUO1NBQ0o7UUFFRCxzRUFBc0U7UUFDdEUsSUFBTSxnQkFBZ0IsR0FDbEIsdUJBQVUsQ0FBQyxlQUFlLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM5QyxNQUFNLEtBQUsscUJBQVEsQ0FBQyxJQUFJO1lBQ3hCLE1BQU0sS0FBSyxxQkFBUSxDQUFDLE9BQU8sQ0FBQztRQUVoQyxJQUFNLFlBQVksR0FBRyxnQkFBZ0IsSUFBSSxJQUFJLENBQUMsTUFBTSxFQUFFLEdBQUcsdUJBQVUsQ0FBQyxpQkFBaUIsQ0FBQztRQUN0RixPQUFPLGFBQWEsQ0FBQyxVQUFVLENBQUMsTUFBTSxFQUFFLFlBQVksQ0FBQyxDQUFDO0lBQzFELENBQUM7SUFFRDs7O09BR0c7SUFDVyxpQ0FBbUIsR0FBakMsVUFBa0MsbUJBQW9DO1FBQXBDLG9DQUFBLEVBQUEsMkJBQW9DO1FBQ2xFLElBQU0sSUFBSSxHQUFrQixFQUFFLENBQUM7UUFDL0IsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLHVCQUFVLENBQUMsVUFBVSxFQUFFLEdBQUcsRUFBRSxFQUFFO1lBQ2xELElBQU0sUUFBUSxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQzVDLElBQU0sTUFBTSxHQUFnQixFQUFFLENBQUM7WUFDL0IsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLFFBQVEsRUFBRSxHQUFHLEVBQUUsRUFBRTtnQkFDckMsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsY0FBYyxDQUFDLEdBQUcsRUFBRSxNQUFNLEVBQUUsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO2FBQy9FO1lBQ0QsSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztTQUNyQjtRQUVELElBQUksbUJBQW1CLEVBQUU7WUFDckIsdUZBQXVGO1lBQ3ZGLElBQU0sWUFBWSxHQUFHLElBQUksQ0FBQyxNQUFNLEVBQUUsR0FBRyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ2xELElBQU0sVUFBVSxHQUFHLENBQUMsQ0FBQyxFQUFFLENBQUMsRUFBRSxDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN0QyxLQUFLLElBQUksQ0FBQyxHQUFHLFVBQVUsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7Z0JBQzVDLElBQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQzlDLElBQU0sR0FBRyxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDMUIsVUFBVSxDQUFDLENBQUMsQ0FBQyxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDOUIsVUFBVSxDQUFDLENBQUMsQ0FBQyxHQUFHLEdBQUcsQ0FBQzthQUN2QjtZQUNELEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxZQUFZLEVBQUUsQ0FBQyxFQUFFLEVBQUU7Z0JBQ25DLElBQU0sQ0FBQyxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDeEIsSUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLEdBQUcsdUJBQVUsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDL0QsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLGFBQWEsQ0FBQyxVQUFVLENBQUMscUJBQVEsQ0FBQyxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7YUFDbEU7U0FDSjtRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7T0FpQkc7SUFDVyxzQkFBUSxHQUF0QixVQUNJLElBQTZDLEVBQzdDLFFBQWdCLEVBQ2hCLGlCQUF5QjtRQUV6QixJQUFJLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQyxNQUFNLEtBQUssdUJBQVUsQ0FBQyxVQUFVLEVBQUU7WUFDaEQsTUFBTSxJQUFJLEtBQUssQ0FBQywwRkFBcUQsdUJBQVUsQ0FBQyxVQUFVLGVBQU8sQ0FBQyxDQUFDO1NBQ3RHO1FBRUQsSUFBTSxVQUFVLEdBQW9CLEVBQUUsQ0FBQztRQUN2QyxJQUFNLGdCQUFnQixHQUE0QixJQUFJLEdBQUcsRUFBRSxDQUFDO1FBQzVELElBQU0sT0FBTyxHQUFHLFFBQVEsR0FBRyx1QkFBVSxDQUFDLGdCQUFnQixDQUFDO1FBRXZELG1DQUFtQztRQUNuQyx3R0FBd0c7UUFDeEcseUdBQXlHO1FBQ3pHLElBQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNyQixJQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLFVBQUEsQ0FBQyxJQUFJLE9BQUEsQ0FBQyxDQUFDLFFBQVEsS0FBSyxxQkFBUSxDQUFDLElBQUksRUFBNUIsQ0FBNEIsQ0FBQyxDQUFDO1FBQ2pFLElBQU0sZ0JBQWdCLEdBQWUsRUFBRSxDQUFDO1FBRXhDLElBQUksV0FBVyxFQUFFO1lBQ2IsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLHVCQUFVLENBQUMsZUFBZSxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtnQkFDeEQsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLHVCQUFVLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7YUFDeEQ7U0FDSjthQUFNO1lBQ0gsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7Z0JBQ2xDLElBQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUM7Z0JBQzdCLElBQ0ksR0FBRyxLQUFLLHFCQUFRLENBQUMsT0FBTztvQkFDeEIsR0FBRyxLQUFLLHFCQUFRLENBQUMsSUFBSTtvQkFDckIsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUN0QztvQkFDRSxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7aUJBQzlCO2FBQ0o7U0FDSjtRQUVELHNEQUFzRDtRQUN0RCxLQUFLLElBQUksSUFBSSxHQUFHLENBQUMsRUFBRSxJQUFJLEdBQUcsZ0JBQWdCLENBQUMsTUFBTSxFQUFFLElBQUksRUFBRSxFQUFFO1lBQ3ZELElBQU0sU0FBUyxHQUFHLGdCQUFnQixDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3pDLElBQU0sYUFBYSxHQUFtQixFQUFFLENBQUM7WUFDekMsSUFBSSxxQkFBcUIsR0FBRyxLQUFLLENBQUM7WUFFbEMsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLHVCQUFVLENBQUMsVUFBVSxFQUFFLEdBQUcsRUFBRSxFQUFFO2dCQUNsRCxJQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQzNCLElBQU0sVUFBVSxHQUFpQixFQUFFLENBQUM7Z0JBRXBDLEtBQUssSUFBSSxHQUFHLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxRQUFRLENBQUMsTUFBTSxFQUFFLEdBQUcsRUFBRSxFQUFFO29CQUM1QyxJQUFNLE9BQU8sR0FBRyxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsUUFBUSxDQUFDO29CQUN2QyxJQUFJLE9BQU8sS0FBSyxTQUFTLEVBQUU7d0JBQ3ZCLHFCQUFxQixHQUFHLElBQUksQ0FBQzt3QkFDN0IsVUFBVSxDQUFDLElBQUksQ0FBQyxFQUFFLEdBQUcsS0FBQSxFQUFFLEdBQUcsS0FBQSxFQUFFLENBQUMsQ0FBQztxQkFDakM7eUJBQU0sSUFBSSxPQUFPLEtBQUsscUJBQVEsQ0FBQyxJQUFJLEVBQUU7d0JBQ2xDLFVBQVUsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEtBQUEsRUFBRSxHQUFHLEtBQUEsRUFBRSxDQUFDLENBQUM7cUJBQ2pDO2lCQUNKO2dCQUVELG9FQUFvRTtnQkFDcEUsSUFBSSxVQUFVLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRTtvQkFDekIsTUFBTTtpQkFDVDtnQkFDRCxhQUFhLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFDO2FBQ2xDO1lBRUQsSUFBTSxZQUFZLEdBQUcsYUFBYSxDQUFDLE1BQU0sQ0FBQztZQUUxQyxpRkFBaUY7WUFDakYsMEZBQTBGO1lBQzFGLElBQUksQ0FBQyxxQkFBcUIsSUFBSSxTQUFTLEtBQUsscUJBQVEsQ0FBQyxNQUFNLEVBQUU7Z0JBQ3pELFNBQVM7YUFDWjtZQUVELElBQUksWUFBWSxJQUFJLHVCQUFVLENBQUMsZUFBZSxFQUFFO2dCQUM1QyxnRkFBZ0Y7Z0JBQ2hGLElBQUksU0FBUyxHQUFHLENBQUMsQ0FBQztnQkFDbEIsSUFBTSxrQkFBa0IsR0FBaUIsRUFBRSxDQUFDO2dCQUU1QyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsWUFBWSxFQUFFLENBQUMsRUFBRSxFQUFFO29CQUNuQyxTQUFTLElBQUksYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQztvQkFDckMsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7d0JBQzlDLElBQU0sS0FBSyxHQUFHLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQzt3QkFDbEMsa0JBQWtCLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDO3dCQUMvQixJQUFNLEdBQUcsR0FBTSxLQUFLLENBQUMsR0FBRyxTQUFJLEtBQUssQ0FBQyxHQUFLLENBQUM7d0JBQ3hDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEVBQUU7NEJBQzVCLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxHQUFHLEVBQUUsS0FBSyxDQUFDLENBQUM7eUJBQ3BDO3FCQUNKO2lCQUNKO2dCQUVELElBQU0sTUFBTSxHQUFHLHVCQUFVLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO2dCQUM3QyxJQUFNLFlBQVksR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLFlBQVksQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDdkQsSUFBTSxhQUFhLEdBQUcsU0FBUyxHQUFHLFlBQVksR0FBRyxPQUFPLENBQUM7Z0JBQ3pELElBQU0sbUJBQW1CLEdBQUcsYUFBYSxHQUFHLGlCQUFpQixDQUFDO2dCQUU5RCxVQUFVLENBQUMsSUFBSSxDQUFDO29CQUNaLFFBQVEsRUFBRSxTQUFTO29CQUNuQixZQUFZLGNBQUE7b0JBQ1osU0FBUyxXQUFBO29CQUNULFlBQVksY0FBQTtvQkFDWixhQUFhLEVBQUUsYUFBYSxDQUFDLGFBQWEsQ0FBQyxhQUFhLENBQUM7b0JBQ3pELG1CQUFtQixFQUFFLGFBQWEsQ0FBQyxhQUFhLENBQUMsbUJBQW1CLENBQUM7b0JBQ3JFLFlBQVksRUFBRSxrQkFBa0I7aUJBQ25DLENBQUMsQ0FBQzthQUNOO1NBQ0o7UUFFRCxxQ0FBcUM7UUFDckMsdUZBQXVGO1FBQ3ZGLGtGQUFrRjtRQUNsRixJQUFNLGVBQWUsR0FBaUIsRUFBRSxDQUFDO1FBQ3pDLElBQU0sWUFBWSxHQUFpQixFQUFFLENBQUM7UUFDdEMsSUFBTSxlQUFlLEdBQWlCLEVBQUUsQ0FBQztRQUV6QyxnQkFBZ0IsQ0FBQyxPQUFPLENBQUMsVUFBQyxLQUFLO1lBQzNCLGVBQWUsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDNUIsSUFBTSxJQUFJLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7WUFDeEMsSUFBTSxjQUFjLEdBQ2hCLElBQUksQ0FBQyxZQUFZO2dCQUNqQix1QkFBVSxDQUFDLGVBQWUsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztnQkFDcEQsSUFBSSxDQUFDLFFBQVEsS0FBSyxxQkFBUSxDQUFDLElBQUk7Z0JBQy9CLElBQUksQ0FBQyxRQUFRLEtBQUsscUJBQVEsQ0FBQyxPQUFPLENBQUM7WUFFdkMsSUFBSSxjQUFjLEVBQUU7Z0JBQ2hCLGVBQWUsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUM7YUFDL0I7aUJBQU07Z0JBQ0gsWUFBWSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQzthQUM1QjtRQUNMLENBQUMsQ0FBQyxDQUFDO1FBRUgsb0hBQW9IO1FBQ3BILElBQU0sWUFBWSxHQUFpQixFQUFFLENBQUM7UUFDdEMsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLHVCQUFVLENBQUMsVUFBVSxFQUFFLEdBQUcsRUFBRSxFQUFFO1lBQ2xELEtBQUssSUFBSSxHQUFHLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLEdBQUcsRUFBRSxFQUFFO2dCQUM3QyxJQUFJLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxRQUFRLEtBQUsscUJBQVEsQ0FBQyxPQUFPLEVBQUU7b0JBQzlDLFlBQVksQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEtBQUEsRUFBRSxHQUFHLEtBQUEsRUFBRSxDQUFDLENBQUM7aUJBQ25DO2FBQ0o7U0FDSjtRQUVELElBQUksa0JBQWtCLEdBQUcsQ0FBQyxDQUFDO1FBQzNCLElBQUksWUFBWSxDQUFDLE1BQU0sSUFBSSx1QkFBVSxDQUFDLHFCQUFxQixFQUFFO1lBQ3pELElBQU0sYUFBYSxHQUFHLFlBQVksQ0FBQyxNQUFNLEdBQUcsdUJBQVUsQ0FBQyxxQkFBcUIsQ0FBQztZQUM3RSxrQkFBa0I7Z0JBQ2QsdUJBQVUsQ0FBQyxlQUFlLEdBQUcsYUFBYSxHQUFHLHVCQUFVLENBQUMsNEJBQTRCLENBQUM7U0FDNUY7UUFFRCxJQUFJLFlBQVksR0FBRyxDQUFDLENBQUM7UUFDckIsSUFBSSxrQkFBa0IsR0FBRyxDQUFDLENBQUM7UUFDM0IsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFVBQVUsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDeEMsWUFBWSxJQUFJLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUM7WUFDNUMsa0JBQWtCLElBQUksVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDO1NBQzNEO1FBRUQsT0FBTztZQUNILE1BQU0sRUFBRSxVQUFVLENBQUMsTUFBTSxHQUFHLENBQUM7WUFDN0IsVUFBVSxZQUFBO1lBQ1YsZUFBZSxpQkFBQTtZQUNmLFlBQVksY0FBQTtZQUNaLGVBQWUsaUJBQUE7WUFDZixpQkFBaUIsRUFBRSxpQkFBaUI7WUFDcEMsWUFBWSxFQUFFLGFBQWEsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFDO1lBQ3ZELGtCQUFrQixFQUFFLGFBQWEsQ0FBQyxhQUFhLENBQUMsa0JBQWtCLENBQUM7WUFDbkUsWUFBWSxjQUFBO1lBQ1osa0JBQWtCLG9CQUFBO1NBQ3JCLENBQUM7SUFDTixDQUFDO0lBRUQ7Ozs7Ozs7O09BUUc7SUFDVyxnQ0FBa0IsR0FBaEMsVUFDSSxJQUFtQixFQUNuQixVQUE2QjtRQUs3QixJQUFNLFVBQVUsR0FBRyxJQUFJLEdBQUcsRUFBVSxDQUFDO1FBQ3JDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxVQUFVLENBQUMsWUFBWSxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUNyRCxJQUFNLENBQUMsR0FBRyxVQUFVLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3JDLFVBQVUsQ0FBQyxHQUFHLENBQUksQ0FBQyxDQUFDLEdBQUcsU0FBSSxDQUFDLENBQUMsR0FBSyxDQUFDLENBQUM7U0FDdkM7UUFFRCxJQUFNLGFBQWEsR0FBRyxJQUFJLEdBQUcsRUFBVSxDQUFDO1FBQ3hDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxVQUFVLENBQUMsZUFBZSxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUN4RCxJQUFNLENBQUMsR0FBRyxVQUFVLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3hDLGFBQWEsQ0FBQyxHQUFHLENBQUksQ0FBQyxDQUFDLEdBQUcsU0FBSSxDQUFDLENBQUMsR0FBSyxDQUFDLENBQUM7U0FDMUM7UUFFRCxJQUFNLGVBQWUsR0FBc0UsRUFBRSxDQUFDO1FBQzlGLElBQU0sYUFBYSxHQUErRSxFQUFFLENBQUM7UUFFckcsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLHVCQUFVLENBQUMsVUFBVSxFQUFFLEdBQUcsRUFBRSxFQUFFO1lBQ2xELElBQU0sVUFBVSxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQzlDLElBQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUN6QixJQUFNLE1BQU0sR0FBZ0IsRUFBRSxDQUFDO1lBQy9CLElBQU0sWUFBWSxHQUErRCxFQUFFLENBQUM7WUFDcEYsSUFBTSxVQUFVLEdBQXdFLEVBQUUsQ0FBQztZQUUzRixzR0FBc0c7WUFDdEcsS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLE1BQU0sQ0FBQyxNQUFNLEVBQUUsR0FBRyxFQUFFLEVBQUU7Z0JBQzFDLElBQU0sR0FBRyxHQUFNLEdBQUcsU0FBSSxHQUFLLENBQUM7Z0JBQzVCLElBQUksVUFBVSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFBRTtvQkFDckIsU0FBUyxDQUFDLG9CQUFvQjtpQkFDakM7Z0JBRUQsSUFBTSxJQUFJLEdBQUcsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUN6QixJQUFJLGFBQWEsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEVBQUU7b0JBQ3hCLGlEQUFpRDtvQkFDakQsSUFBSSxDQUFDLFFBQVEsR0FBRyxxQkFBUSxDQUFDLElBQUksQ0FBQztvQkFDOUIsSUFBSSxDQUFDLFlBQVksR0FBRyxLQUFLLENBQUM7aUJBQzdCO2dCQUVELElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUM7Z0JBQzVCLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7Z0JBQ2xCLFlBQVksQ0FBQyxJQUFJLENBQUM7b0JBQ2QsSUFBSSxNQUFBO29CQUNKLE9BQU8sRUFBRSxHQUFHO29CQUNaLEtBQUssT0FBQTtpQkFDUixDQUFDLENBQUM7YUFDTjtZQUVELDJGQUEyRjtZQUMzRixJQUFNLFlBQVksR0FBRyxVQUFVLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQztZQUNoRCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsWUFBWSxFQUFFLENBQUMsRUFBRSxFQUFFO2dCQUNuQyxJQUFNLE9BQU8sR0FBRyxhQUFhLENBQUMsY0FBYyxDQUFDLEdBQUcsRUFBRSxNQUFNLEVBQUUsS0FBSyxDQUFDLENBQUM7Z0JBQ2pFLElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUM7Z0JBQzVCLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7Z0JBQ3JCLFVBQVUsQ0FBQyxJQUFJLENBQUM7b0JBQ1osSUFBSSxFQUFFLE9BQU87b0JBQ2IsZ0JBQWdCLEVBQUUsQ0FBQztvQkFDbkIsS0FBSyxPQUFBO2lCQUNSLENBQUMsQ0FBQzthQUNOO1lBRUQsSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLE1BQU0sQ0FBQztZQUNuQixlQUFlLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ25DLGFBQWEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7U0FDbEM7UUFFRCxPQUFPLEVBQUUsZUFBZSxpQkFBQSxFQUFFLGFBQWEsZUFBQSxFQUFFLENBQUM7SUFDOUMsQ0FBQztJQUVELDhFQUE4RTtJQUNoRSwyQkFBYSxHQUEzQixVQUE0QixHQUFXO1FBQ25DLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDLEdBQUcsR0FBRyxDQUFDO0lBQzFELENBQUM7SUFDTCxvQkFBQztBQUFELENBcFhBLEFBb1hDLElBQUE7QUFwWFksc0NBQWEiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFdheXNFdmFsdWF0b3IudHNcbiAqIFRodeG6rXQgdG/DoW4gdGh14bqnbiBUeXBlU2NyaXB0IGTDsiB0aOG6r25nIDM2MDAgV2F5cyAoTGVmdC10by1SaWdodCkgdHLDqm4gbMaw4bubaSA2IGPhu5l0IFszLCA0LCA1LCA1LCA0LCAzXSxcbiAqIHjhu60gbMO9IG7hu5UgZMOieSBjaHV54buBbiAoQ2FzY2FkZS9UdW1ibGUpLCBiaeG6v24gaMOsbmggS2h1bmcgVmnhu4FuIFbDoG5nIC0+IFdJTEQgdsOgIGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zLlxuICpcbiAqIMSQ4bq3YyDEkWnhu4NtIGtp4bq/biB0csO6YzpcbiAqIC0gWmVybyBFbmdpbmUgRGVwZW5kZW5jeTogS2jDtG5nIHBo4bulIHRodeG7mWMgdsOgbyBjYy5Ob2RlIGhheSBWaWV3LCBjw7MgdGjhu4MgY2jhuqF5IMSR4buZYyBs4bqtcCB0csOqbiBj4bqjIENsaWVudCAmIFNlcnZlci5cbiAqL1xuXG5pbXBvcnQge1xuICAgIElDZWxsQ29vcmQsXG4gICAgSUV2YWx1YXRpb25SZXN1bHQsXG4gICAgSUdyaWRDZWxsLFxuICAgIElXYXlXaW5EZXRhaWwsXG4gICAgU2xvdENvbmZpZyxcbiAgICBTeW1ib2xJZCxcbn0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuXG4vKiogQuG7mSDEkeG6v20gdOG7sSB0xINuZyDEkeG7gyBj4bqlcCBVSUQgZHV5IG5o4bqldCBjaG8gbeG7l2kgw7QgZOG7ryBsaeG7h3Ugc2luaCByYSAqL1xubGV0IF9uZXh0Q2VsbFVpZDogbnVtYmVyID0gMTtcblxuZXhwb3J0IGNsYXNzIFdheXNFdmFsdWF0b3Ige1xuICAgIC8qKiBU4bqhbyBt4buZdCDDtCBk4buvIGxp4buHdSBt4bubaSB24bubaSBVSUQgZHV5IG5o4bqldCAqL1xuICAgIHB1YmxpYyBzdGF0aWMgY3JlYXRlQ2VsbChzeW1ib2xJZDogU3ltYm9sSWQsIGlzR29sZEZyYW1lZDogYm9vbGVhbiA9IGZhbHNlKTogSUdyaWRDZWxsIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIHVpZDogX25leHRDZWxsVWlkKyssXG4gICAgICAgICAgICBzeW1ib2xJZCxcbiAgICAgICAgICAgIGlzR29sZEZyYW1lZCxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBTaW5oIG5n4bqrdSBuaGnDqm4gbeG7mXQgYmnhu4N1IHTGsOG7o25nIGNobyBj4buZdCBgY29sYCBk4buxYSB0csOqbiBi4bqjbmcgdHLhu41uZyBz4buRIChXZWlnaHQpLlxuICAgICAqIC0gQ+G7mXQgMCBraMO0bmcgc2luaCBXSUxEIHThu7Egbmhpw6puIMSR4buDIMSR4bqjbSBi4bqjbyBjaHXhuqluIHRvw6FuIGjhu41jIFdheXMgU2xvdC5cbiAgICAgKiAtIEPhu5l0IDIgdsOgIEPhu5l0IDMgKEPhu5l0IDMgJiA0IHRyw6puIGdpYW8gZGnhu4duKSBjw7MgdOG7tyBs4buHIGBHT0xEX0ZSQU1FX0NIQU5DRWAgeHXhuqV0IGhp4buHbiBLaHVuZyBWaeG7gW4gVsOgbmdcbiAgICAgKiAgIGNobyBjw6FjIGJp4buDdSB0xrDhu6NuZyB0aMaw4budbmcgKEhpZ2gvTG93IHBheSkuXG4gICAgICogLSBHaeG7m2kgaOG6oW4gdOG7kWkgxJFhIDEgU0NBVFRFUiB0csOqbiBjw7luZyBt4buZdCBj4buZdCDEkeG7gyB0csOhbmggdHLDuW5nIGzhurdwIHbDtCBuZ2jEqWEuXG4gICAgICovXG4gICAgcHVibGljIHN0YXRpYyByb2xsUmFuZG9tQ2VsbChcbiAgICAgICAgY29sOiBudW1iZXIsXG4gICAgICAgIGV4aXN0aW5nQ29sQ2VsbHM6IFJlYWRvbmx5QXJyYXk8SUdyaWRDZWxsPiA9IFtdLFxuICAgICAgICBmb3JjZU5vU2NhdHRlcjogYm9vbGVhbiA9IGZhbHNlXG4gICAgKTogSUdyaWRDZWxsIHtcbiAgICAgICAgY29uc3QgaGFzU2NhdHRlckluQ29sID0gZm9yY2VOb1NjYXR0ZXIgfHwgZXhpc3RpbmdDb2xDZWxscy5zb21lKGMgPT4gYy5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuU0NBVFRFUik7XG5cbiAgICAgICAgY29uc3QgY2FuZGlkYXRlczogU3ltYm9sSWRbXSA9IFtdO1xuICAgICAgICBjb25zdCB3ZWlnaHRzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgICBsZXQgdG90YWxXZWlnaHQgPSAwO1xuXG4gICAgICAgIGNvbnN0IGFsbElkcyA9IE9iamVjdC5rZXlzKFNsb3RDb25maWcuU1lNQk9MUykgYXMgU3ltYm9sSWRbXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhbGxJZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHN5bUlkID0gYWxsSWRzW2ldO1xuICAgICAgICAgICAgLy8gV0lMRCB04buxIG5oacOqbiBjaOG7iSB4deG6pXQgaGnhu4duIHThu6sgY+G7mXQgMS4uNCAoYmnhur9uIGjDrG5oIEtodW5nIFbDoG5nIOG7nyBj4buZdCAyLCAzKVxuICAgICAgICAgICAgaWYgKHN5bUlkID09PSBTeW1ib2xJZC5XSUxEICYmIChjb2wgPT09IDAgfHwgY29sID09PSA1KSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKHN5bUlkID09PSBTeW1ib2xJZC5TQ0FUVEVSICYmIGhhc1NjYXR0ZXJJbkNvbCkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgdyA9IFNsb3RDb25maWcuU1lNQk9MU1tzeW1JZF0ud2VpZ2h0O1xuICAgICAgICAgICAgaWYgKHcgPiAwKSB7XG4gICAgICAgICAgICAgICAgY2FuZGlkYXRlcy5wdXNoKHN5bUlkKTtcbiAgICAgICAgICAgICAgICB3ZWlnaHRzLnB1c2godyk7XG4gICAgICAgICAgICAgICAgdG90YWxXZWlnaHQgKz0gdztcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGxldCByID0gTWF0aC5yYW5kb20oKSAqIHRvdGFsV2VpZ2h0O1xuICAgICAgICBsZXQgY2hvc2VuOiBTeW1ib2xJZCA9IFN5bWJvbElkLko7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2FuZGlkYXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgciAtPSB3ZWlnaHRzW2ldO1xuICAgICAgICAgICAgaWYgKHIgPD0gMCkge1xuICAgICAgICAgICAgICAgIGNob3NlbiA9IGNhbmRpZGF0ZXNbaV07XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBLaeG7g20gdHJhIMSRaeG7gXUga2nhu4duIGfhuq9uIEtodW5nIFZp4buBbiBWw6BuZyDhu58gQ+G7mXQgMyAmIEPhu5l0IDQgKGluZGV4IDIsIDMpXG4gICAgICAgIGNvbnN0IGNhbkhhdmVHb2xkRnJhbWUgPVxuICAgICAgICAgICAgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NPTFMuaW5kZXhPZihjb2wpICE9PSAtMSAmJlxuICAgICAgICAgICAgY2hvc2VuICE9PSBTeW1ib2xJZC5XSUxEICYmXG4gICAgICAgICAgICBjaG9zZW4gIT09IFN5bWJvbElkLlNDQVRURVI7XG5cbiAgICAgICAgY29uc3QgaXNHb2xkRnJhbWVkID0gY2FuSGF2ZUdvbGRGcmFtZSAmJiBNYXRoLnJhbmRvbSgpIDwgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NIQU5DRTtcbiAgICAgICAgcmV0dXJuIFdheXNFdmFsdWF0b3IuY3JlYXRlQ2VsbChjaG9zZW4sIGlzR29sZEZyYW1lZCk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogU2luaCB0b8OgbiBi4buZIG1hIHRy4bqtbiBiw6BuIHF1YXkgbeG7m2kgYGdyaWRbNl1bUk9XX0NPVU5UU1tjb2xdXWAuXG4gICAgICogQHBhcmFtIGd1YXJhbnRlZUZlYXR1cmVCdXkgTuG6v3UgPSB0cnVlIChNdWEgRnJlZSBTcGlucyksIMSR4bqjbSBi4bqjbyByxqFpIHThu5FpIHRoaeG7g3UgMyBiaeG7g3UgdMaw4bujbmcgU0NBVFRFUiFcbiAgICAgKi9cbiAgICBwdWJsaWMgc3RhdGljIGdlbmVyYXRlSW5pdGlhbEdyaWQoZ3VhcmFudGVlRmVhdHVyZUJ1eTogYm9vbGVhbiA9IGZhbHNlKTogSUdyaWRDZWxsW11bXSB7XG4gICAgICAgIGNvbnN0IGdyaWQ6IElHcmlkQ2VsbFtdW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgY29uc3Qgcm93Q291bnQgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IGNvbEFycjogSUdyaWRDZWxsW10gPSBbXTtcbiAgICAgICAgICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHJvd0NvdW50OyByb3crKykge1xuICAgICAgICAgICAgICAgIGNvbEFyci5wdXNoKFdheXNFdmFsdWF0b3Iucm9sbFJhbmRvbUNlbGwoY29sLCBjb2xBcnIsIGd1YXJhbnRlZUZlYXR1cmVCdXkpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGdyaWQucHVzaChjb2xBcnIpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGd1YXJhbnRlZUZlYXR1cmVCdXkpIHtcbiAgICAgICAgICAgIC8vIENo4buNbiBuZ+G6q3Ugbmhpw6puIDMgaG/hurdjIDQgY+G7mXQga2jDoWMgbmhhdSDEkeG7gyDEkeG6t3QgU0NBVFRFUiBjaOG6r2MgY2jhuq9uIGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zXG4gICAgICAgICAgICBjb25zdCBzY2F0dGVyQ291bnQgPSBNYXRoLnJhbmRvbSgpIDwgMC4yMiA/IDQgOiAzO1xuICAgICAgICAgICAgY29uc3QgY29sSW5kaWNlcyA9IFswLCAxLCAyLCAzLCA0LCA1XTtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSBjb2xJbmRpY2VzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgICAgICAgICAgY29uc3QgdG1wID0gY29sSW5kaWNlc1tpXTtcbiAgICAgICAgICAgICAgICBjb2xJbmRpY2VzW2ldID0gY29sSW5kaWNlc1tqXTtcbiAgICAgICAgICAgICAgICBjb2xJbmRpY2VzW2pdID0gdG1wO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBzY2F0dGVyQ291bnQ7IGsrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGMgPSBjb2xJbmRpY2VzW2tdO1xuICAgICAgICAgICAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBTbG90Q29uZmlnLlJPV19DT1VOVFNbY10pO1xuICAgICAgICAgICAgICAgIGdyaWRbY11bcl0gPSBXYXlzRXZhbHVhdG9yLmNyZWF0ZUNlbGwoU3ltYm9sSWQuU0NBVFRFUiwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGdyaWQ7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgICAqIFRIVeG6rFQgVE/DgU4gRMOSIFRI4bquTkcgMzYwMCBXQVlTIChMRUZULVRPLVJJR0hUIFdBWVMgRVZBTFVBVElPTilcbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICogUXV5IHThuq9jOlxuICAgICAqIDEuIFF1w6l0IHThuqV0IGPhuqMgY8OhYyBsb+G6oWkgYmnhu4N1IHTGsOG7o25nIHRy4bqjIHRoxrDhu59uZyB4deG6pXQgaGnhu4duIOG7nyBD4buZdCAxIChpbmRleCAwKS5cbiAgICAgKiAgICAoSOG7lyB0cuG7oyBj4bqjIHRyxrDhu51uZyBo4bujcCBD4buZdCAxIGPDsyBXSUxEIG7hu5FpIHNhbmcgY8OhYyBj4buZdCBr4bq/IHRp4bq/cCkuXG4gICAgICogMi4gVuG7m2kgbeG7l2kgYmnhu4N1IHTGsOG7o25nIOG7qW5nIHZpw6puIGB0YXJnZXRTeW1gLCBkdXnhu4d0IGxpw6puIHRp4bq/cCB04burIHRyw6FpIHNhbmcgcGjhuqNpIChjb2wgPSAwIC0+IDUpOlxuICAgICAqICAgIC0gVGh1IHRo4bqtcCBt4buNaSDDtCDhu58gY+G7mXQgYGNvbGAga2jhu5twIGBjZWxsLnN5bWJvbElkID09PSB0YXJnZXRTeW0gfHwgY2VsbC5zeW1ib2xJZCA9PT0gV0lMRGAuXG4gICAgICogICAgLSBO4bq/dSBn4bq3cCBj4buZdCBraMO0bmcgY8OzIMO0IG7DoG8ga2jhu5twIC0+IE5n4bqvdCBjaHXhu5dpIGxpw6puIHRp4bq/cCBuZ2F5IGzhuq1wIHThu6ljLlxuICAgICAqIDMuIE7hur91IMSR4buZIGTDoGkgY2h14buXaSBj4buZdCBsacOqbiB0aeG6v3AgPj0gMyAoTUlOX01BVENIX1JFRUxTKTpcbiAgICAgKiAgICAtIFPhu5EgY8OhY2ggdGjhuq9uZzogYFdheXMgPSBjb3VudChjb2wgMCkgKiBjb3VudChjb2wgMSkgKiAuLi4gKiBjb3VudChjb2wgay0xKWBcbiAgICAgKiAgICAtIMSQaeG7g20gZ+G7kWM6IGBCYXNlV2luID0gV2F5cyAqIFBheXRhYmxlW3RhcmdldFN5bV1ba10gKiAodG90YWxCZXQgLyBCQVNFX0JFVF9ESVZJU09SKWBcbiAgICAgKiAgICAtIMSQaeG7g20gdGjhu7FjIG5o4bqtbjogYEZpbmFsV2luID0gQmFzZVdpbiAqIGN1cnJlbnRNdWx0aXBsaWVyYFxuICAgICAqIDQuIFBow6JuIGxv4bqhaSBjw6FjIMO0IHRoYW0gZ2lhIHThu5UgaOG7o3AgdGjhuq9uZyAoa2jhu60gdHLDuW5nIGzhurdwIGLhurFuZyBraMOzYSBgXCJjb2xfcm93XCJgKTpcbiAgICAgKiAgICAtIE7hur91IGBjZWxsLmlzR29sZEZyYW1lZCA9PT0gdHJ1ZWAgKOG7nyBj4buZdCAyLCAzKTogxJDGsGEgdsOgbyBgZ29sZFRvV2lsZENlbGxzYCAoc+G6vSBow7NhIHRow6BuaCBXSUxEKS5cbiAgICAgKiAgICAtIE5nxrDhu6NjIGzhuqFpOiDEkMawYSB2w6BvIGBleHBsb2RlQ2VsbHNgIChz4bq9IG7hu5UgdHVuZyDEkeG7gyBjw6FjIMO0IHBow61hIHRyw6puIHLGoWkgeHXhu5FuZykuXG4gICAgICovXG4gICAgcHVibGljIHN0YXRpYyBldmFsdWF0ZShcbiAgICAgICAgZ3JpZDogUmVhZG9ubHlBcnJheTxSZWFkb25seUFycmF5PElHcmlkQ2VsbD4+LFxuICAgICAgICB0b3RhbEJldDogbnVtYmVyLFxuICAgICAgICBjdXJyZW50TXVsdGlwbGllcjogbnVtYmVyXG4gICAgKTogSUV2YWx1YXRpb25SZXN1bHQge1xuICAgICAgICBpZiAoIWdyaWQgfHwgZ3JpZC5sZW5ndGggIT09IFNsb3RDb25maWcuUkVFTF9DT1VOVCkge1xuICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBbV2F5c0V2YWx1YXRvcl0gTWEgdHLhuq1uIGdyaWQga2jDtG5nIGjhu6NwIGzhu4chIEPhuqduIMSR4bunICR7U2xvdENvbmZpZy5SRUVMX0NPVU5UfSBj4buZdC5gKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHdpbkRldGFpbHM6IElXYXlXaW5EZXRhaWxbXSA9IFtdO1xuICAgICAgICBjb25zdCB1bmlxdWVXaW5DZWxsTWFwOiBNYXA8c3RyaW5nLCBJQ2VsbENvb3JkPiA9IG5ldyBNYXAoKTtcbiAgICAgICAgY29uc3QgdW5pdEJldCA9IHRvdGFsQmV0IC8gU2xvdENvbmZpZy5CQVNFX0JFVF9ESVZJU09SO1xuXG4gICAgICAgIC8vIFThuq1wIGJp4buDdSB0xrDhu6NuZyDhu6luZyB2acOqbiBj4bqnbiB4w6l0OlxuICAgICAgICAvLyAtIE7hur91IGPhu5l0IDAga2jDtG5nIGPDsyBXSUxEOiBjaOG7iSBj4bqnbiB4w6l0IGPDoWMgYmnhu4N1IHTGsOG7o25nIHRoxrDhu51uZyB0aOG7sWMgc+G7sSBjw7MgbeG6t3Qg4bufIGPhu5l0IDAgKHThu5FpIMSRYSAzIGxv4bqhaSEpLlxuICAgICAgICAvLyAtIE7hur91IGPhu5l0IDAgY8OzIFdJTEQ6IHjDqXQgdG/DoG4gYuG7mSA5IGJp4buDdSB0xrDhu6NuZyB0aMaw4budbmcgxJHhu4MgV0lMRCBj4buZdCAwIG7hu5FpIMSRxrDhu6NjIHbhu5tpIG3hu41pIGJp4buDdSB0xrDhu6NuZyBj4buZdCAxKy5cbiAgICAgICAgY29uc3QgY29sMCA9IGdyaWRbMF07XG4gICAgICAgIGNvbnN0IGNvbDBIYXNXaWxkID0gY29sMC5zb21lKGMgPT4gYy5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuV0lMRCk7XG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZVN5bWJvbHM6IFN5bWJvbElkW10gPSBbXTtcblxuICAgICAgICBpZiAoY29sMEhhc1dpbGQpIHtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU2xvdENvbmZpZy5QQVlBQkxFX1NZTUJPTFMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgICAgICBjYW5kaWRhdGVTeW1ib2xzLnB1c2goU2xvdENvbmZpZy5QQVlBQkxFX1NZTUJPTFNbaV0pO1xuICAgICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBjb2wwLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltID0gY29sMFtyXS5zeW1ib2xJZDtcbiAgICAgICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgICAgICAgIHN5bSAhPT0gU3ltYm9sSWQuU0NBVFRFUiAmJlxuICAgICAgICAgICAgICAgICAgICBzeW0gIT09IFN5bWJvbElkLldJTEQgJiZcbiAgICAgICAgICAgICAgICAgICAgY2FuZGlkYXRlU3ltYm9scy5pbmRleE9mKHN5bSkgPT09IC0xXG4gICAgICAgICAgICAgICAgKSB7XG4gICAgICAgICAgICAgICAgICAgIGNhbmRpZGF0ZVN5bWJvbHMucHVzaChzeW0pO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFF1w6l0IHThu6sgdHLDoWkgc2FuZyBwaOG6o2kgY2hvIHThu6tuZyBiaeG7g3UgdMaw4bujbmcg4bupbmcgdmnDqm5cbiAgICAgICAgZm9yIChsZXQgc0lkeCA9IDA7IHNJZHggPCBjYW5kaWRhdGVTeW1ib2xzLmxlbmd0aDsgc0lkeCsrKSB7XG4gICAgICAgICAgICBjb25zdCB0YXJnZXRTeW0gPSBjYW5kaWRhdGVTeW1ib2xzW3NJZHhdO1xuICAgICAgICAgICAgY29uc3QgbWF0Y2hlZFBlckNvbDogSUNlbGxDb29yZFtdW10gPSBbXTtcbiAgICAgICAgICAgIGxldCBoYXNBY3R1YWxUYXJnZXRTeW1ib2wgPSBmYWxzZTtcblxuICAgICAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvbENlbGxzID0gZ3JpZFtjb2xdO1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvbE1hdGNoZXM6IElDZWxsQ29vcmRbXSA9IFtdO1xuXG4gICAgICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgY29sQ2VsbHMubGVuZ3RoOyByb3crKykge1xuICAgICAgICAgICAgICAgICAgICBjb25zdCBjZWxsU3ltID0gY29sQ2VsbHNbcm93XS5zeW1ib2xJZDtcbiAgICAgICAgICAgICAgICAgICAgaWYgKGNlbGxTeW0gPT09IHRhcmdldFN5bSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgaGFzQWN0dWFsVGFyZ2V0U3ltYm9sID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbE1hdGNoZXMucHVzaCh7IGNvbCwgcm93IH0pO1xuICAgICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKGNlbGxTeW0gPT09IFN5bWJvbElkLldJTEQpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbE1hdGNoZXMucHVzaCh7IGNvbCwgcm93IH0pO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gxJDhu6l0IGNodeG7l2kgbGnDqm4gdGnhur9wIHThu6sgdHLDoWkgc2FuZyBwaOG6o2kgLT4gZOG7q25nIHF1w6l0IGJp4buDdSB0xrDhu6NuZyBuw6B5XG4gICAgICAgICAgICAgICAgaWYgKGNvbE1hdGNoZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBtYXRjaGVkUGVyQ29sLnB1c2goY29sTWF0Y2hlcyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnN0IG1hdGNoZWRSZWVscyA9IG1hdGNoZWRQZXJDb2wubGVuZ3RoO1xuXG4gICAgICAgICAgICAvLyBUcsaw4budbmcgaOG7o3AgY+G7sWMgaGnhur9tIGPhuqMgMysgY+G7mXQgxJHhuqd1IHRvw6BuIFdJTEQgbcOgIGtow7RuZyBjw7MgYmnhu4N1IHTGsOG7o25nIHRoxrDhu51uZyBuw6BvOlxuICAgICAgICAgICAgLy8gQ2jhu4kgdMOtbmggdGjGsOG7n25nIDEgbOG6p24gdGhlbyBiaeG7g3UgdMaw4bujbmcgY2FvIMSRaeG7g20gbmjhuqV0IChCQU5ESVQpIMSR4buDIGtow7RuZyBj4buZbmcgdHLDuW5nIDkgbOG6p24uXG4gICAgICAgICAgICBpZiAoIWhhc0FjdHVhbFRhcmdldFN5bWJvbCAmJiB0YXJnZXRTeW0gIT09IFN5bWJvbElkLkJBTkRJVCkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAobWF0Y2hlZFJlZWxzID49IFNsb3RDb25maWcuTUlOX01BVENIX1JFRUxTKSB7XG4gICAgICAgICAgICAgICAgLy8gVMOtbmggdMOtY2ggc+G7kSDEkcaw4budbmcgdGjhuq9uZzogY291bnRbMF0gKiBjb3VudFsxXSAqIC4uLiAqIGNvdW50W21hdGNoZWRSZWVscyAtIDFdXG4gICAgICAgICAgICAgICAgbGV0IHdheXNDb3VudCA9IDE7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltYm9sV2lubmluZ0NlbGxzOiBJQ2VsbENvb3JkW10gPSBbXTtcblxuICAgICAgICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbWF0Y2hlZFJlZWxzOyBjKyspIHtcbiAgICAgICAgICAgICAgICAgICAgd2F5c0NvdW50ICo9IG1hdGNoZWRQZXJDb2xbY10ubGVuZ3RoO1xuICAgICAgICAgICAgICAgICAgICBmb3IgKGxldCBtID0gMDsgbSA8IG1hdGNoZWRQZXJDb2xbY10ubGVuZ3RoOyBtKyspIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGNvb3JkID0gbWF0Y2hlZFBlckNvbFtjXVttXTtcbiAgICAgICAgICAgICAgICAgICAgICAgIHN5bWJvbFdpbm5pbmdDZWxscy5wdXNoKGNvb3JkKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGtleSA9IGAke2Nvb3JkLmNvbH1fJHtjb29yZC5yb3d9YDtcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmICghdW5pcXVlV2luQ2VsbE1hcC5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHVuaXF1ZVdpbkNlbGxNYXAuc2V0KGtleSwgY29vcmQpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltRGVmID0gU2xvdENvbmZpZy5TWU1CT0xTW3RhcmdldFN5bV07XG4gICAgICAgICAgICAgICAgY29uc3QgcGF5dGFibGVPZGRzID0gc3ltRGVmLnBheW91dHNbbWF0Y2hlZFJlZWxzXSB8fCAwO1xuICAgICAgICAgICAgICAgIGNvbnN0IGJhc2VXaW5BbW91bnQgPSB3YXlzQ291bnQgKiBwYXl0YWJsZU9kZHMgKiB1bml0QmV0O1xuICAgICAgICAgICAgICAgIGNvbnN0IG11bHRpcGxpZWRXaW5BbW91bnQgPSBiYXNlV2luQW1vdW50ICogY3VycmVudE11bHRpcGxpZXI7XG5cbiAgICAgICAgICAgICAgICB3aW5EZXRhaWxzLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICBzeW1ib2xJZDogdGFyZ2V0U3ltLFxuICAgICAgICAgICAgICAgICAgICBtYXRjaGVkUmVlbHMsXG4gICAgICAgICAgICAgICAgICAgIHdheXNDb3VudCxcbiAgICAgICAgICAgICAgICAgICAgcGF5dGFibGVPZGRzLFxuICAgICAgICAgICAgICAgICAgICBiYXNlV2luQW1vdW50OiBXYXlzRXZhbHVhdG9yLnJvdW5kQ3VycmVuY3koYmFzZVdpbkFtb3VudCksXG4gICAgICAgICAgICAgICAgICAgIG11bHRpcGxpZWRXaW5BbW91bnQ6IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeShtdWx0aXBsaWVkV2luQW1vdW50KSxcbiAgICAgICAgICAgICAgICAgICAgd2lubmluZ0NlbGxzOiBzeW1ib2xXaW5uaW5nQ2VsbHMsXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQaMOibiB0w6FjaCBkYW5oIHPDoWNoIMO0IHRo4bqvbmcgdGjDoG5oOlxuICAgICAgICAvLyAxKSBnb2xkVG9XaWxkQ2VsbHM6IMOUIHRo4bqvbmcgY8OzIEtodW5nIFZp4buBbiBWw6BuZyAoQ+G7mXQgMiwgMykgLT4gQmnhur9uIHRow6BuaCBXSUxEIHThuqFpIGNo4buXXG4gICAgICAgIC8vIDIpIGV4cGxvZGVDZWxsczogw5QgdGjhuq9uZyBiw6xuaCB0aMaw4budbmcgKGhv4bq3YyBXSUxEIMSRw6MgZMO5bmcpIC0+IE7hu5UgdHVuZyB2w6AgYmnhur9uIG3huqV0XG4gICAgICAgIGNvbnN0IGFsbFdpbm5pbmdDZWxsczogSUNlbGxDb29yZFtdID0gW107XG4gICAgICAgIGNvbnN0IGV4cGxvZGVDZWxsczogSUNlbGxDb29yZFtdID0gW107XG4gICAgICAgIGNvbnN0IGdvbGRUb1dpbGRDZWxsczogSUNlbGxDb29yZFtdID0gW107XG5cbiAgICAgICAgdW5pcXVlV2luQ2VsbE1hcC5mb3JFYWNoKChjb29yZCkgPT4ge1xuICAgICAgICAgICAgYWxsV2lubmluZ0NlbGxzLnB1c2goY29vcmQpO1xuICAgICAgICAgICAgY29uc3QgY2VsbCA9IGdyaWRbY29vcmQuY29sXVtjb29yZC5yb3ddO1xuICAgICAgICAgICAgY29uc3QgaXNFbGlnaWJsZUdvbGQgPVxuICAgICAgICAgICAgICAgIGNlbGwuaXNHb2xkRnJhbWVkICYmXG4gICAgICAgICAgICAgICAgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NPTFMuaW5kZXhPZihjb29yZC5jb2wpICE9PSAtMSAmJlxuICAgICAgICAgICAgICAgIGNlbGwuc3ltYm9sSWQgIT09IFN5bWJvbElkLldJTEQgJiZcbiAgICAgICAgICAgICAgICBjZWxsLnN5bWJvbElkICE9PSBTeW1ib2xJZC5TQ0FUVEVSO1xuXG4gICAgICAgICAgICBpZiAoaXNFbGlnaWJsZUdvbGQpIHtcbiAgICAgICAgICAgICAgICBnb2xkVG9XaWxkQ2VsbHMucHVzaChjb29yZCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIGV4cGxvZGVDZWxscy5wdXNoKGNvb3JkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gUXXDqXQgYmnhu4N1IHTGsOG7o25nIFNDQVRURVIgdHLDqm4gdG/DoG4gYuG7mSA2IGPhu5l0IChjaOG7iSB4w6l0IGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zIGtoaSBjaHXhu5dpIENhc2NhZGUgxJHDoyBk4burbmcgaG/hurdjIHThu5VuZyBr4bq/dClcbiAgICAgICAgY29uc3Qgc2NhdHRlckNlbGxzOiBJQ2VsbENvb3JkW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgZ3JpZFtjb2xdLmxlbmd0aDsgcm93KyspIHtcbiAgICAgICAgICAgICAgICBpZiAoZ3JpZFtjb2xdW3Jvd10uc3ltYm9sSWQgPT09IFN5bWJvbElkLlNDQVRURVIpIHtcbiAgICAgICAgICAgICAgICAgICAgc2NhdHRlckNlbGxzLnB1c2goeyBjb2wsIHJvdyB9KTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBsZXQgdHJpZ2dlcmVkRnJlZVNwaW5zID0gMDtcbiAgICAgICAgaWYgKHNjYXR0ZXJDZWxscy5sZW5ndGggPj0gU2xvdENvbmZpZy5TQ0FUVEVSX1RSSUdHRVJfQ09VTlQpIHtcbiAgICAgICAgICAgIGNvbnN0IGV4dHJhU2NhdHRlcnMgPSBzY2F0dGVyQ2VsbHMubGVuZ3RoIC0gU2xvdENvbmZpZy5TQ0FUVEVSX1RSSUdHRVJfQ09VTlQ7XG4gICAgICAgICAgICB0cmlnZ2VyZWRGcmVlU3BpbnMgPVxuICAgICAgICAgICAgICAgIFNsb3RDb25maWcuQkFTRV9GUkVFX1NQSU5TICsgZXh0cmFTY2F0dGVycyAqIFNsb3RDb25maWcuRVhUUkFfRlJFRV9TUElOU19QRVJfU0NBVFRFUjtcbiAgICAgICAgfVxuXG4gICAgICAgIGxldCB0b3RhbEJhc2VXaW4gPSAwO1xuICAgICAgICBsZXQgdG90YWxNdWx0aXBsaWVkV2luID0gMDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3aW5EZXRhaWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB0b3RhbEJhc2VXaW4gKz0gd2luRGV0YWlsc1tpXS5iYXNlV2luQW1vdW50O1xuICAgICAgICAgICAgdG90YWxNdWx0aXBsaWVkV2luICs9IHdpbkRldGFpbHNbaV0ubXVsdGlwbGllZFdpbkFtb3VudDtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBoYXNXaW46IHdpbkRldGFpbHMubGVuZ3RoID4gMCxcbiAgICAgICAgICAgIHdpbkRldGFpbHMsXG4gICAgICAgICAgICBhbGxXaW5uaW5nQ2VsbHMsXG4gICAgICAgICAgICBleHBsb2RlQ2VsbHMsXG4gICAgICAgICAgICBnb2xkVG9XaWxkQ2VsbHMsXG4gICAgICAgICAgICBhcHBsaWVkTXVsdGlwbGllcjogY3VycmVudE11bHRpcGxpZXIsXG4gICAgICAgICAgICB0b3RhbEJhc2VXaW46IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeSh0b3RhbEJhc2VXaW4pLFxuICAgICAgICAgICAgdG90YWxNdWx0aXBsaWVkV2luOiBXYXlzRXZhbHVhdG9yLnJvdW5kQ3VycmVuY3kodG90YWxNdWx0aXBsaWVkV2luKSxcbiAgICAgICAgICAgIHNjYXR0ZXJDZWxscyxcbiAgICAgICAgICAgIHRyaWdnZXJlZEZyZWVTcGlucyxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBD4bqtcCBuaOG6rXQgbWEgdHLhuq1uIGThu68gbGnhu4d1IGxvZ2ljIGBncmlkYCBjaG8gYsaw4bubYyBO4buVICYgUsahaSBEw6J5IENodXnhu4FuIChDYXNjYWRlIFN0ZXApOlxuICAgICAqIDEuIEJp4bq/biBjw6FjIMO0IHRyb25nIGBnb2xkVG9XaWxkQ2VsbHNgIHRow6BuaCBgU3ltYm9sSWQuV0lMRGAgKHThuq90IGPhu50gYGlzR29sZEZyYW1lZCA9IGZhbHNlYCksIGdp4buvIG5ndXnDqm4gduG7iyB0csOtIHRyxrDhu5tjIGtoaSBk4buTbiB0cuG7jW5nIGzhu7FjIVxuICAgICAqIDIuIFjDs2EgY8OhYyDDtCB0cm9uZyBgZXhwbG9kZUNlbGxzYC5cbiAgICAgKiAzLiBE4buTbiBjw6FjIMO0IGPDsm4gbOG6oWkgdHJvbmcgbeG7l2kgY+G7mXQgcsahaSB4deG7kW5nIMSRw6F5IChjaOG7iSBz4buRIGByb3dgIGdp4bqjbSB4deG7kW5nKSDigJQgYmFvIGfhu5NtIGPhuqMgYFdJTERgIHbhu6thIGJp4bq/biBow6xuaCBu4bq/dSBkxrDhu5tpIGNow6JuIG7DsyBjw7Mgw7QgbuG7lSFcbiAgICAgKiA0LiBTaW5oIHRow6ptIGPDoWMgw7QgbeG7m2kgdOG7qyDEkeG7iW5oIGPhu5l0IHLGoWkgeHXhu5FuZyBjaG8gxJHhu6cgYFJPV19DT1VOVFNbY29sXWAgKGAzLTQtNS01LTQtM2ApLlxuICAgICAqXG4gICAgICogVHLhuqMgduG7gSB0aMO0bmcgdGluIGThu4tjaCBjaHV54buDbiBjaGkgdGnhur90IGPhu6dhIHThu6tuZyBj4buZdCDEkeG7gyB04bqnbmcgVmlldyAoYFJlZWxDb2x1bW5gKSBjaOG6oXkgR3Jhdml0eSBUd2VlbiBjaMOtbmggeMOhYyAxMDAlLlxuICAgICAqL1xuICAgIHB1YmxpYyBzdGF0aWMgYXBwbHlDYXNjYWRlVG9HcmlkKFxuICAgICAgICBncmlkOiBJR3JpZENlbGxbXVtdLFxuICAgICAgICBldmFsUmVzdWx0OiBJRXZhbHVhdGlvblJlc3VsdFxuICAgICk6IHtcbiAgICAgICAgc3Vydml2b3JzUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgZnJvbVJvdzogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PjtcbiAgICAgICAgc3Bhd25lZFBlckNvbDogQXJyYXk8QXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IHNwYXduT2Zmc2V0SW5kZXg6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9Pj47XG4gICAgfSB7XG4gICAgICAgIGNvbnN0IGV4cGxvZGVTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBldmFsUmVzdWx0LmV4cGxvZGVDZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYyA9IGV2YWxSZXN1bHQuZXhwbG9kZUNlbGxzW2ldO1xuICAgICAgICAgICAgZXhwbG9kZVNldC5hZGQoYCR7Yy5jb2x9XyR7Yy5yb3d9YCk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBnb2xkVG9XaWxkU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXZhbFJlc3VsdC5nb2xkVG9XaWxkQ2VsbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGMgPSBldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxsc1tpXTtcbiAgICAgICAgICAgIGdvbGRUb1dpbGRTZXQuYWRkKGAke2MuY29sfV8ke2Mucm93fWApO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc3Vydml2b3JzUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgZnJvbVJvdzogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PiA9IFtdO1xuICAgICAgICBjb25zdCBzcGF3bmVkUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgc3Bhd25PZmZzZXRJbmRleDogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PiA9IFtdO1xuXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldFJvd3MgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IG9sZENvbCA9IGdyaWRbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IG5ld0NvbDogSUdyaWRDZWxsW10gPSBbXTtcbiAgICAgICAgICAgIGNvbnN0IGNvbFN1cnZpdm9yczogQXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IGZyb21Sb3c6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PiA9IFtdO1xuICAgICAgICAgICAgY29uc3QgY29sU3Bhd25lZDogQXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IHNwYXduT2Zmc2V0SW5kZXg6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PiA9IFtdO1xuXG4gICAgICAgICAgICAvLyBCxrDhu5tjIDEgJiAyICYgMzogR2nhu68gbOG6oWkgY8OhYyDDtCBraMO0bmcgYuG7iyBu4buVIChiYW8gZ+G7k20gw7QgS2h1bmcgVsOgbmcgxJHDoyBow7NhIHRow6BuaCBXSUxEKSB2w6AgZOG7k24geHXhu5FuZyDEkcOheVxuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgb2xkQ29sLmxlbmd0aDsgcm93KyspIHtcbiAgICAgICAgICAgICAgICBjb25zdCBrZXkgPSBgJHtjb2x9XyR7cm93fWA7XG4gICAgICAgICAgICAgICAgaWYgKGV4cGxvZGVTZXQuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgICAgICAgY29udGludWU7IC8vIMOUIG7DoHkgxJHDoyBu4buVIHR1bmchXG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgY29uc3QgY2VsbCA9IG9sZENvbFtyb3ddO1xuICAgICAgICAgICAgICAgIGlmIChnb2xkVG9XaWxkU2V0LmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIEJp4bq/biBow6xuaCB0aMOgbmggV0lMRCB04bqhaSBjaOG7lywgZ+G7oSBi4buPIGtodW5nIHbDoG5nXG4gICAgICAgICAgICAgICAgICAgIGNlbGwuc3ltYm9sSWQgPSBTeW1ib2xJZC5XSUxEO1xuICAgICAgICAgICAgICAgICAgICBjZWxsLmlzR29sZEZyYW1lZCA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIGNvbnN0IHRvUm93ID0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgICAgICBuZXdDb2wucHVzaChjZWxsKTtcbiAgICAgICAgICAgICAgICBjb2xTdXJ2aXZvcnMucHVzaCh7XG4gICAgICAgICAgICAgICAgICAgIGNlbGwsXG4gICAgICAgICAgICAgICAgICAgIGZyb21Sb3c6IHJvdyxcbiAgICAgICAgICAgICAgICAgICAgdG9Sb3csXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgNDogU2luaCB0aMOqbSBiaeG7g3UgdMaw4bujbmcgbeG7m2kgdOG7qyB0csOqbiDEkeG7iW5oIGPhu5l0IHLGoWkgeHXhu5FuZyBjaG8gxJHhu6cgc+G7kSBow6BuZyAoMy00LTUtNS00LTMpXG4gICAgICAgICAgICBjb25zdCBtaXNzaW5nQ291bnQgPSB0YXJnZXRSb3dzIC0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgbWlzc2luZ0NvdW50OyBzKyspIHtcbiAgICAgICAgICAgICAgICBjb25zdCBuZXdDZWxsID0gV2F5c0V2YWx1YXRvci5yb2xsUmFuZG9tQ2VsbChjb2wsIG5ld0NvbCwgZmFsc2UpO1xuICAgICAgICAgICAgICAgIGNvbnN0IHRvUm93ID0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgICAgICBuZXdDb2wucHVzaChuZXdDZWxsKTtcbiAgICAgICAgICAgICAgICBjb2xTcGF3bmVkLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICBjZWxsOiBuZXdDZWxsLFxuICAgICAgICAgICAgICAgICAgICBzcGF3bk9mZnNldEluZGV4OiBzLCAvLyAwIGzDoCDDtCByxqFpIHRo4bqlcCBuaOG6pXQgdHJvbmcgbmjDs20gbeG7m2kgc2luaCwgcyB0xINuZyBk4bqnbiBsw6puIGNhb1xuICAgICAgICAgICAgICAgICAgICB0b1JvdyxcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgZ3JpZFtjb2xdID0gbmV3Q29sO1xuICAgICAgICAgICAgc3Vydml2b3JzUGVyQ29sLnB1c2goY29sU3Vydml2b3JzKTtcbiAgICAgICAgICAgIHNwYXduZWRQZXJDb2wucHVzaChjb2xTcGF3bmVkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7IHN1cnZpdm9yc1BlckNvbCwgc3Bhd25lZFBlckNvbCB9O1xuICAgIH1cblxuICAgIC8qKiBMw6BtIHRyw7JuIHRp4buBbiB04buHIDIgY2jhu68gc+G7kSB0aOG6rXAgcGjDom4gY2jhu5FuZyBzYWkgc+G7kSBk4bqldSBwaOG6qXkgxJHhu5luZyBJRUVFLTc1NCAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcm91bmRDdXJyZW5jeSh2YWw6IG51bWJlcik6IG51bWJlciB7XG4gICAgICAgIHJldHVybiBNYXRoLnJvdW5kKCh2YWwgKyBOdW1iZXIuRVBTSUxPTikgKiAxMDApIC8gMTAwO1xuICAgIH1cbn1cbiJdfQ==
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/MultiplierWheel.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '0748cgpZ7RCorjYRAMBU07c', 'MultiplierWheel');
// scripts/view/MultiplierWheel.ts

"use strict";
/**
 * MultiplierWheel.ts
 * Thanh Hệ Số Nhân Lũy Tiến dạng vòng cung gỗ treo xích trên đỉnh bàn quay:
 * Hiển thị băng chuyền xoay tròn gồm 11 mốc: [x1, x2, x4, x8, x16, x32, x64, x128, x256, x512, x1024].
 * Ví dụ khi đang ở x1, hai bên trái hiển thị x512, x1024 và hai bên phải hiển thị x2, x4 đúng chuẩn bảng gỗ cong!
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
var MultiplierWheel = /** @class */ (function (_super) {
    __extends(MultiplierWheel, _super);
    function MultiplierWheel() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this._currentIndex = 0;
        _this._slots = [];
        _this._wheelContainer = null;
        _this._centerGlow = null;
        return _this;
    }
    MultiplierWheel_1 = MultiplierWheel;
    Object.defineProperty(MultiplierWheel.prototype, "currentIndex", {
        get: function () {
            return this._currentIndex;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(MultiplierWheel.prototype, "currentMultiplier", {
        get: function () {
            return SlotConfig_1.SlotConfig.MULTIPLIERS[this._currentIndex];
        },
        enumerable: false,
        configurable: true
    });
    /** Dựng giao diện bảng gỗ cong treo xích và 5 ô nhãn xoay */
    MultiplierWheel.prototype.buildUI = function () {
        this.node.setContentSize(620, 148);
        // 1. Nền bảng gỗ cong treo xích
        var bgNode = new cc.Node('ArchWoodBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(620, 148);
        var bgSprite = bgNode.addComponent(cc.Sprite);
        bgSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/ui_multiplier_arch');
        // 2. Vầng hào quang tâm điểm phát sáng khi nhân cao (x8..x1024)
        var glowNode = new cc.Node('CenterGlow');
        glowNode.parent = this.node;
        glowNode.y = -10;
        this._centerGlow = glowNode.addComponent(cc.Graphics);
        this.drawCenterSpotlight(false);
        // 3. Khung chứa 5 mốc hiển thị trên vòng cung
        this._wheelContainer = new cc.Node('WheelLabels');
        this._wheelContainer.parent = this.node;
        this._slots = [];
        for (var i = 0; i < MultiplierWheel_1.ARC_SLOTS.length; i++) {
            var spec = MultiplierWheel_1.ARC_SLOTS[i];
            var itemNode = new cc.Node("MultSlot_" + spec.offset);
            itemNode.parent = this._wheelContainer;
            var lbl = itemNode.addComponent(cc.Label);
            lbl.fontFamily = 'Segoe UI';
            lbl.fontSize = 42;
            lbl.lineHeight = 46;
            lbl.enableBold = true;
            lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
            var outline = itemNode.addComponent(cc.LabelOutline);
            outline.width = 3;
            outline.color = cc.color(42, 18, 6, 255);
            var shadow = itemNode.addComponent(cc.LabelShadow);
            shadow.color = cc.color(15, 6, 2, 190);
            shadow.offset = cc.v2(2, -3);
            shadow.blur = 2;
            this._slots.push({
                node: itemNode,
                label: lbl,
                outline: outline,
                relativeOffset: spec.offset,
            });
        }
        this.resetToIndex(SlotConfig_1.SlotConfig.BASE_START_MULTIPLIER_IDX, false);
    };
    /** Đặt lại hệ số nhân về mốc khởi điểm (x1 ở Base Game, x8 ở Free Spins) */
    MultiplierWheel.prototype.resetToIndex = function (targetIdx, animate) {
        if (animate === void 0) { animate = true; }
        this._currentIndex = Math.max(0, Math.min(SlotConfig_1.SlotConfig.MULTIPLIERS.length - 1, targetIdx));
        this.refreshSlotLabels();
        this.drawCenterSpotlight(this._currentIndex >= 3);
        if (animate) {
            cc.Tween.stopAllByTarget(this.node);
            cc.tween(this.node)
                .to(0.10, { scale: 1.05 })
                .to(0.14, { scale: 1.0 })
                .start();
        }
    };
    /**
     * Xoay thanh hệ số nhân sang mốc nhân đôi tiếp theo (`x1 -> x2 -> x4 ... -> x1024`)
     * với hiệu ứng trượt vòng cung mượt mà và bùng sáng ở mốc trung tâm!
     */
    MultiplierWheel.prototype.advanceNext = function (isTurbo) {
        var _this = this;
        if (this._currentIndex >= SlotConfig_1.SlotConfig.MULTIPLIERS.length - 1) {
            // Đã đạt kịch trần x1024 -> nháy sáng cực mạnh giữ nguyên x1024
            this.pulseActiveSlot();
            return Promise.resolve(this.currentMultiplier);
        }
        var dur = isTurbo
            ? SlotConfig_1.SlotConfig.TIMING.TURBO.multiplierSlideDuration
            : SlotConfig_1.SlotConfig.TIMING.NORMAL.multiplierSlideDuration;
        return new Promise(function (resolve) {
            _this._currentIndex++;
            var total = SlotConfig_1.SlotConfig.MULTIPLIERS.length;
            // Đặt mỗi ô nhãn lùi về vị trí xuất phát bên phải (+1 nấc cung) rồi trượt sang trái về vị trí đích!
            for (var i = 0; i < _this._slots.length; i++) {
                var slot = _this._slots[i];
                var destSpec = MultiplierWheel_1.ARC_SLOTS[i];
                var fromSpec = MultiplierWheel_1.ARC_SLOTS[Math.min(i + 1, MultiplierWheel_1.ARC_SLOTS.length - 1)];
                var valIdx = (_this._currentIndex + slot.relativeOffset + total * 4) % total;
                var multVal = SlotConfig_1.SlotConfig.MULTIPLIERS[valIdx];
                _this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);
                cc.Tween.stopAllByTarget(slot.node);
                if (i < MultiplierWheel_1.ARC_SLOTS.length - 1) {
                    slot.node.setPosition(fromSpec.x, fromSpec.y);
                    slot.node.angle = fromSpec.angle;
                    slot.node.scale = fromSpec.scale;
                    slot.node.opacity = fromSpec.opacity;
                }
                else {
                    // Ô ngoài cùng bên phải mới trượt từ mép phải vào
                    slot.node.setPosition(285, 26);
                    slot.node.angle = -22;
                    slot.node.scale = 0.42;
                    slot.node.opacity = 0;
                }
                var targetScale = slot.relativeOffset === 0 ? destSpec.scale * 1.18 : destSpec.scale;
                cc.tween(slot.node)
                    .to(dur * 0.72, {
                    x: destSpec.x,
                    y: destSpec.y,
                    angle: destSpec.angle,
                    scale: targetScale,
                    opacity: destSpec.opacity,
                }, { easing: 'cubicOut' })
                    .to(dur * 0.28, { scale: destSpec.scale }, { easing: 'backOut' })
                    .start();
            }
            _this.drawCenterSpotlight(_this._currentIndex >= 2);
            _this.scheduleOnce(function () {
                resolve(_this.currentMultiplier);
            }, dur);
        });
    };
    /** Hiệu ứng nhịp đập tại ô nhân trung tâm khi cộng thưởng */
    MultiplierWheel.prototype.pulseActiveSlot = function () {
        var centerSlot = this._slots[2]; // offset = 0
        if (!centerSlot)
            return;
        var baseScale = MultiplierWheel_1.ARC_SLOTS[2].scale;
        cc.Tween.stopAllByTarget(centerSlot.node);
        cc.tween(centerSlot.node)
            .to(0.11, { scale: baseScale * 1.25 }, { easing: 'quadOut' })
            .to(0.15, { scale: baseScale }, { easing: 'backOut' })
            .start();
    };
    MultiplierWheel.prototype.refreshSlotLabels = function () {
        var total = SlotConfig_1.SlotConfig.MULTIPLIERS.length;
        for (var i = 0; i < this._slots.length; i++) {
            var slot = this._slots[i];
            var spec = MultiplierWheel_1.ARC_SLOTS[i];
            var valIdx = (this._currentIndex + slot.relativeOffset + total * 4) % total;
            var multVal = SlotConfig_1.SlotConfig.MULTIPLIERS[valIdx];
            this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);
            slot.node.setPosition(spec.x, spec.y);
            slot.node.angle = spec.angle;
            slot.node.scale = spec.scale;
            slot.node.opacity = spec.opacity;
        }
    };
    MultiplierWheel.prototype.applyLabelStyle = function (slot, multVal, isCenter) {
        slot.label.string = "x" + multVal;
        if (multVal >= 512) {
            // Mốc nhân cực đại x512, x1024 sơn đỏ rực viền vàng kim giống bản gốc!
            slot.label.node.color = isCenter ? cc.color(255, 92, 56) : cc.color(224, 96, 66);
            slot.outline.color = cc.color(255, 224, 118, 255);
            slot.outline.width = isCenter ? 3.5 : 2.2;
        }
        else if (isCenter) {
            slot.label.node.color = multVal >= 8 ? cc.color(255, 236, 118) : cc.color(246, 206, 128);
            slot.outline.color = cc.color(58, 26, 8, 255);
            slot.outline.width = 3.5;
        }
        else {
            slot.label.node.color = cc.color(198, 152, 94);
            slot.outline.color = cc.color(45, 22, 8, 230);
            slot.outline.width = 2.2;
        }
    };
    MultiplierWheel.prototype.drawCenterSpotlight = function (isHot) {
        if (!this._centerGlow)
            return;
        this._centerGlow.clear();
        if (isHot) {
            this._centerGlow.fillColor = cc.color(255, 195, 55, 58);
            this._centerGlow.circle(0, 0, 56);
            this._centerGlow.fill();
            this._centerGlow.fillColor = cc.color(255, 120, 25, 36);
            this._centerGlow.circle(0, 0, 82);
            this._centerGlow.fill();
        }
    };
    var MultiplierWheel_1;
    /** Tọa độ cong (x, y, góc xoay, tỉ lệ scale, độ mờ) cho 5 vị trí nhìn thấy trên bảng gỗ cong */
    MultiplierWheel.ARC_SLOTS = [
        { offset: -2, x: -214, y: 12, angle: 15, scale: 0.62, opacity: 155 },
        { offset: -1, x: -116, y: -4, angle: 8, scale: 0.78, opacity: 205 },
        { offset: 0, x: 0, y: -10, angle: 0, scale: 1.28, opacity: 255 },
        { offset: 1, x: 116, y: -4, angle: -8, scale: 0.78, opacity: 205 },
        { offset: 2, x: 214, y: 12, angle: -15, scale: 0.62, opacity: 155 },
    ];
    MultiplierWheel = MultiplierWheel_1 = __decorate([
        ccclass
    ], MultiplierWheel);
    return MultiplierWheel;
}(cc.Component));
exports.default = MultiplierWheel;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcTXVsdGlwbGllcldoZWVsLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7Ozs7R0FLRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUgsbURBQWtEO0FBQ2xELHVEQUFzRDtBQUU5QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQVVsQztJQUE2QyxtQ0FBWTtJQUF6RDtRQUFBLHFFQXNPQztRQXJPVyxtQkFBYSxHQUFXLENBQUMsQ0FBQztRQUMxQixZQUFNLEdBQXFCLEVBQUUsQ0FBQztRQUM5QixxQkFBZSxHQUFZLElBQUksQ0FBQztRQUNoQyxpQkFBVyxHQUFnQixJQUFJLENBQUM7O0lBa081QyxDQUFDO3dCQXRPb0IsZUFBZTtJQXNCaEMsc0JBQVcseUNBQVk7YUFBdkI7WUFDSSxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUM7UUFDOUIsQ0FBQzs7O09BQUE7SUFFRCxzQkFBVyw4Q0FBaUI7YUFBNUI7WUFDSSxPQUFPLHVCQUFVLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUN0RCxDQUFDOzs7T0FBQTtJQUVELDZEQUE2RDtJQUN0RCxpQ0FBTyxHQUFkO1FBQ0ksSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBRW5DLGdDQUFnQztRQUNoQyxJQUFNLE1BQU0sR0FBRyxJQUFJLEVBQUUsQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDekMsTUFBTSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDO1FBQzFCLE1BQU0sQ0FBQyxjQUFjLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQ2hDLElBQU0sUUFBUSxHQUFHLE1BQU0sQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ2hELFFBQVEsQ0FBQyxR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QUMsRUFBRSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLEVBQUcsS0FBSyxFQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUU7UUFDdEUsRUFBRSxNQUFNLEVBQUcsQ0FBQyxFQUFFLENBQUMsRUFBSyxDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFLEtBQUssRUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFO1FBQ3RFLEVBQUUsTUFBTSxFQUFHLENBQUMsRUFBRSxDQUFDLEVBQUcsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsRUFBRyxLQUFLLEVBQUcsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFO1FBQ3RFLEVBQUUsTUFBTSxFQUFHLENBQUMsRUFBRSxDQUFDLEVBQUcsR0FBRyxFQUFFLENBQUMsRUFBRSxFQUFFLEVBQUcsS0FBSyxFQUFFLENBQUMsRUFBRSxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRTtLQUN6RSxDQUFDO0lBcEJlLGVBQWU7UUFEbkMsT0FBTztPQUNhLGVBQWUsQ0FzT25DO0lBQUQsc0JBQUM7Q0F0T0QsQUFzT0MsQ0F0TzRDLEVBQUUsQ0FBQyxTQUFTLEdBc094RDtrQkF0T29CLGVBQWUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIE11bHRpcGxpZXJXaGVlbC50c1xuICogVGhhbmggSOG7hyBT4buRIE5ow6JuIEzFqXkgVGnhur9uIGThuqFuZyB2w7JuZyBjdW5nIGfhu5cgdHJlbyB4w61jaCB0csOqbiDEkeG7iW5oIGLDoG4gcXVheTpcbiAqIEhp4buDbiB0aOG7iyBixINuZyBjaHV54buBbiB4b2F5IHRyw7JuIGfhu5NtIDExIG3hu5FjOiBbeDEsIHgyLCB4NCwgeDgsIHgxNiwgeDMyLCB4NjQsIHgxMjgsIHgyNTYsIHg1MTIsIHgxMDI0XS5cbiAqIFbDrSBk4bulIGtoaSDEkWFuZyDhu58geDEsIGhhaSBiw6puIHRyw6FpIGhp4buDbiB0aOG7iyB4NTEyLCB4MTAyNCB2w6AgaGFpIGLDqm4gcGjhuqNpIGhp4buDbiB0aOG7iyB4MiwgeDQgxJHDum5nIGNodeG6qW4gYuG6o25nIGfhu5cgY29uZyFcbiAqL1xuXG5pbXBvcnQgeyBTbG90Q29uZmlnIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgQXNzZXRSZWdpc3RyeSB9IGZyb20gJy4uL3Bvb2wvQXNzZXRSZWdpc3RyeSc7XG5cbmNvbnN0IHsgY2NjbGFzcyB9ID0gY2MuX2RlY29yYXRvcjtcblxuaW50ZXJmYWNlIElXaGVlbFNsb3RJdGVtIHtcbiAgICBub2RlOiBjYy5Ob2RlO1xuICAgIGxhYmVsOiBjYy5MYWJlbDtcbiAgICBvdXRsaW5lOiBjYy5MYWJlbE91dGxpbmU7XG4gICAgcmVsYXRpdmVPZmZzZXQ6IG51bWJlcjsgLy8gLTIsIC0xLCAwLCArMSwgKzJcbn1cblxuQGNjY2xhc3NcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIE11bHRpcGxpZXJXaGVlbCBleHRlbmRzIGNjLkNvbXBvbmVudCB7XG4gICAgcHJpdmF0ZSBfY3VycmVudEluZGV4OiBudW1iZXIgPSAwO1xuICAgIHByaXZhdGUgX3Nsb3RzOiBJV2hlZWxTbG90SXRlbVtdID0gW107XG4gICAgcHJpdmF0ZSBfd2hlZWxDb250YWluZXI6IGNjLk5vZGUgPSBudWxsO1xuICAgIHByaXZhdGUgX2NlbnRlckdsb3c6IGNjLkdyYXBoaWNzID0gbnVsbDtcblxuICAgIC8qKiBU4buNYSDEkeG7mSBjb25nICh4LCB5LCBnw7NjIHhvYXksIHThu4kgbOG7hyBzY2FsZSwgxJHhu5kgbeG7nSkgY2hvIDUgduG7iyB0csOtIG5ow6xuIHRo4bqleSB0csOqbiBi4bqjbmcgZ+G7lyBjb25nICovXG4gICAgcHJpdmF0ZSBzdGF0aWMgcmVhZG9ubHkgQVJDX1NMT1RTOiBSZWFkb25seUFycmF5PHtcbiAgICAgICAgb2Zmc2V0OiBudW1iZXI7XG4gICAgICAgIHg6IG51bWJlcjtcbiAgICAgICAgeTogbnVtYmVyO1xuICAgICAgICBhbmdsZTogbnVtYmVyO1xuICAgICAgICBzY2FsZTogbnVtYmVyO1xuICAgICAgICBvcGFjaXR5OiBudW1iZXI7XG4gICAgfT4gPSBbXG4gICAgICAgIHsgb2Zmc2V0OiAtMiwgeDogLTIxNCwgeTogMTIsICBhbmdsZTogIDE1LCBzY2FsZTogMC42Miwgb3BhY2l0eTogMTU1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAtMSwgeDogLTExNiwgeTogLTQsICBhbmdsZTogICA4LCBzY2FsZTogMC43OCwgb3BhY2l0eTogMjA1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMCwgeDogICAgMCwgeTogLTEwLCBhbmdsZTogICAwLCBzY2FsZTogMS4yOCwgb3BhY2l0eTogMjU1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMSwgeDogIDExNiwgeTogLTQsICBhbmdsZTogIC04LCBzY2FsZTogMC43OCwgb3BhY2l0eTogMjA1IH0sXG4gICAgICAgIHsgb2Zmc2V0OiAgMiwgeDogIDIxNCwgeTogMTIsICBhbmdsZTogLTE1LCBzY2FsZTogMC42Miwgb3BhY2l0eTogMTU1IH0sXG4gICAgXTtcblxuICAgIHB1YmxpYyBnZXQgY3VycmVudEluZGV4KCk6IG51bWJlciB7XG4gICAgICAgIHJldHVybiB0aGlzLl9jdXJyZW50SW5kZXg7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCBjdXJyZW50TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gU2xvdENvbmZpZy5NVUxUSVBMSUVSU1t0aGlzLl9jdXJyZW50SW5kZXhdO1xuICAgIH1cblxuICAgIC8qKiBE4buxbmcgZ2lhbyBkaeG7h24gYuG6o25nIGfhu5cgY29uZyB0cmVvIHjDrWNoIHbDoCA1IMO0IG5ow6NuIHhvYXkgKi9cbiAgICBwdWJsaWMgYnVpbGRVSSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKDYyMCwgMTQ4KTtcblxuICAgICAgICAvLyAxLiBO4buBbiBi4bqjbmcgZ+G7lyBjb25nIHRyZW8geMOtY2hcbiAgICAgICAgY29uc3QgYmdOb2RlID0gbmV3IGNjLk5vZGUoJ0FyY2hXb29kQmcnKTtcbiAgICAgICAgYmdOb2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgYmdOb2RlLnNldENvbnRlbnRTaXplKDYyMCwgMTQ4KTtcbiAgICAgICAgY29uc3QgYmdTcHJpdGUgPSBiZ05vZGUuYWRkQ29tcG9uZW50KGNjLlNwcml0ZSk7XG4gICAgICAgIGJnU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgYmdTcHJpdGUuc3ByaXRlRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFVJRnJhbWUoJ3VpL3VpX211bHRpcGxpZXJfYXJjaCcpO1xuXG4gICAgICAgIC8vIDIuIFbhuqduZyBow6BvIHF1YW5nIHTDom0gxJFp4buDbSBwaMOhdCBzw6FuZyBraGkgbmjDom4gY2FvICh4OC4ueDEwMjQpXG4gICAgICAgIGNvbnN0IGdsb3dOb2RlID0gbmV3IGNjLk5vZGUoJ0NlbnRlckdsb3cnKTtcbiAgICAgICAgZ2xvd05vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBnbG93Tm9kZS55ID0gLTEwO1xuICAgICAgICB0aGlzLl9jZW50ZXJHbG93ID0gZ2xvd05vZGUuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgdGhpcy5kcmF3Q2VudGVyU3BvdGxpZ2h0KGZhbHNlKTtcblxuICAgICAgICAvLyAzLiBLaHVuZyBjaOG7qWEgNSBt4buRYyBoaeG7g24gdGjhu4sgdHLDqm4gdsOybmcgY3VuZ1xuICAgICAgICB0aGlzLl93aGVlbENvbnRhaW5lciA9IG5ldyBjYy5Ob2RlKCdXaGVlbExhYmVscycpO1xuICAgICAgICB0aGlzLl93aGVlbENvbnRhaW5lci5wYXJlbnQgPSB0aGlzLm5vZGU7XG5cbiAgICAgICAgdGhpcy5fc2xvdHMgPSBbXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNdWx0aXBsaWVyV2hlZWwuQVJDX1NMT1RTLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBzcGVjID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1tpXTtcbiAgICAgICAgICAgIGNvbnN0IGl0ZW1Ob2RlID0gbmV3IGNjLk5vZGUoYE11bHRTbG90XyR7c3BlYy5vZmZzZXR9YCk7XG4gICAgICAgICAgICBpdGVtTm9kZS5wYXJlbnQgPSB0aGlzLl93aGVlbENvbnRhaW5lcjtcblxuICAgICAgICAgICAgY29uc3QgbGJsID0gaXRlbU5vZGUuYWRkQ29tcG9uZW50KGNjLkxhYmVsKTtcbiAgICAgICAgICAgIGxibC5mb250RmFtaWx5ID0gJ1NlZ29lIFVJJztcbiAgICAgICAgICAgIGxibC5mb250U2l6ZSA9IDQyO1xuICAgICAgICAgICAgbGJsLmxpbmVIZWlnaHQgPSA0NjtcbiAgICAgICAgICAgIGxibC5lbmFibGVCb2xkID0gdHJ1ZTtcbiAgICAgICAgICAgIGxibC5ob3Jpem9udGFsQWxpZ24gPSBjYy5MYWJlbC5Ib3Jpem9udGFsQWxpZ24uQ0VOVEVSO1xuICAgICAgICAgICAgbGJsLnZlcnRpY2FsQWxpZ24gPSBjYy5MYWJlbC5WZXJ0aWNhbEFsaWduLkNFTlRFUjtcblxuICAgICAgICAgICAgY29uc3Qgb3V0bGluZSA9IGl0ZW1Ob2RlLmFkZENvbXBvbmVudChjYy5MYWJlbE91dGxpbmUpO1xuICAgICAgICAgICAgb3V0bGluZS53aWR0aCA9IDM7XG4gICAgICAgICAgICBvdXRsaW5lLmNvbG9yID0gY2MuY29sb3IoNDIsIDE4LCA2LCAyNTUpO1xuXG4gICAgICAgICAgICBjb25zdCBzaGFkb3cgPSBpdGVtTm9kZS5hZGRDb21wb25lbnQoY2MuTGFiZWxTaGFkb3cpO1xuICAgICAgICAgICAgc2hhZG93LmNvbG9yID0gY2MuY29sb3IoMTUsIDYsIDIsIDE5MCk7XG4gICAgICAgICAgICBzaGFkb3cub2Zmc2V0ID0gY2MudjIoMiwgLTMpO1xuICAgICAgICAgICAgc2hhZG93LmJsdXIgPSAyO1xuXG4gICAgICAgICAgICB0aGlzLl9zbG90cy5wdXNoKHtcbiAgICAgICAgICAgICAgICBub2RlOiBpdGVtTm9kZSxcbiAgICAgICAgICAgICAgICBsYWJlbDogbGJsLFxuICAgICAgICAgICAgICAgIG91dGxpbmUsXG4gICAgICAgICAgICAgICAgcmVsYXRpdmVPZmZzZXQ6IHNwZWMub2Zmc2V0LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnJlc2V0VG9JbmRleChTbG90Q29uZmlnLkJBU0VfU1RBUlRfTVVMVElQTElFUl9JRFgsIGZhbHNlKTtcbiAgICB9XG5cbiAgICAvKiogxJDhurd0IGzhuqFpIGjhu4cgc+G7kSBuaMOibiB24buBIG3hu5FjIGto4bufaSDEkWnhu4NtICh4MSDhu58gQmFzZSBHYW1lLCB4OCDhu58gRnJlZSBTcGlucykgKi9cbiAgICBwdWJsaWMgcmVzZXRUb0luZGV4KHRhcmdldElkeDogbnVtYmVyLCBhbmltYXRlOiBib29sZWFuID0gdHJ1ZSk6IHZvaWQge1xuICAgICAgICB0aGlzLl9jdXJyZW50SW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aCAtIDEsIHRhcmdldElkeCkpO1xuICAgICAgICB0aGlzLnJlZnJlc2hTbG90TGFiZWxzKCk7XG4gICAgICAgIHRoaXMuZHJhd0NlbnRlclNwb3RsaWdodCh0aGlzLl9jdXJyZW50SW5kZXggPj0gMyk7XG5cbiAgICAgICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLm5vZGUpO1xuICAgICAgICAgICAgY2MudHdlZW4odGhpcy5ub2RlKVxuICAgICAgICAgICAgICAgIC50bygwLjEwLCB7IHNjYWxlOiAxLjA1IH0pXG4gICAgICAgICAgICAgICAgLnRvKDAuMTQsIHsgc2NhbGU6IDEuMCB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogWG9heSB0aGFuaCBo4buHIHPhu5EgbmjDom4gc2FuZyBt4buRYyBuaMOibiDEkcO0aSB0aeG6v3AgdGhlbyAoYHgxIC0+IHgyIC0+IHg0IC4uLiAtPiB4MTAyNGApXG4gICAgICogduG7m2kgaGnhu4d1IOG7qW5nIHRyxrDhu6N0IHbDsm5nIGN1bmcgbcaw4bujdCBtw6AgdsOgIGLDuW5nIHPDoW5nIOG7nyBt4buRYyB0cnVuZyB0w6JtIVxuICAgICAqL1xuICAgIHB1YmxpYyBhZHZhbmNlTmV4dChpc1R1cmJvOiBib29sZWFuKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgICAgICAgaWYgKHRoaXMuX2N1cnJlbnRJbmRleCA+PSBTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICAgIC8vIMSQw6MgxJHhuqF0IGvhu4tjaCB0cuG6p24geDEwMjQgLT4gbmjDoXkgc8OhbmcgY+G7sWMgbeG6oW5oIGdp4buvIG5ndXnDqm4geDEwMjRcbiAgICAgICAgICAgIHRoaXMucHVsc2VBY3RpdmVTbG90KCk7XG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHRoaXMuY3VycmVudE11bHRpcGxpZXIpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZHVyID0gaXNUdXJib1xuICAgICAgICAgICAgPyBTbG90Q29uZmlnLlRJTUlORy5UVVJCTy5tdWx0aXBsaWVyU2xpZGVEdXJhdGlvblxuICAgICAgICAgICAgOiBTbG90Q29uZmlnLlRJTUlORy5OT1JNQUwubXVsdGlwbGllclNsaWRlRHVyYXRpb247XG5cbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICB0aGlzLl9jdXJyZW50SW5kZXgrKztcbiAgICAgICAgICAgIGNvbnN0IHRvdGFsID0gU2xvdENvbmZpZy5NVUxUSVBMSUVSUy5sZW5ndGg7XG5cbiAgICAgICAgICAgIC8vIMSQ4bq3dCBt4buXaSDDtCBuaMOjbiBsw7lpIHbhu4EgduG7iyB0csOtIHh14bqldCBwaMOhdCBiw6puIHBo4bqjaSAoKzEgbuG6pWMgY3VuZykgcuG7k2kgdHLGsOG7o3Qgc2FuZyB0csOhaSB24buBIHbhu4sgdHLDrSDEkcOtY2ghXG4gICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuX3Nsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuX3Nsb3RzW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IGRlc3RTcGVjID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1tpXTtcbiAgICAgICAgICAgICAgICBjb25zdCBmcm9tU3BlYyA9IE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFNbTWF0aC5taW4oaSArIDEsIE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFMubGVuZ3RoIC0gMSldO1xuXG4gICAgICAgICAgICAgICAgY29uc3QgdmFsSWR4ID0gKHRoaXMuX2N1cnJlbnRJbmRleCArIHNsb3QucmVsYXRpdmVPZmZzZXQgKyB0b3RhbCAqIDQpICUgdG90YWw7XG4gICAgICAgICAgICAgICAgY29uc3QgbXVsdFZhbCA9IFNsb3RDb25maWcuTVVMVElQTElFUlNbdmFsSWR4XTtcbiAgICAgICAgICAgICAgICB0aGlzLmFwcGx5TGFiZWxTdHlsZShzbG90LCBtdWx0VmFsLCBzbG90LnJlbGF0aXZlT2Zmc2V0ID09PSAwKTtcblxuICAgICAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldChzbG90Lm5vZGUpO1xuICAgICAgICAgICAgICAgIGlmIChpIDwgTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UUy5sZW5ndGggLSAxKSB7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5zZXRQb3NpdGlvbihmcm9tU3BlYy54LCBmcm9tU3BlYy55KTtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLmFuZ2xlID0gZnJvbVNwZWMuYW5nbGU7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5zY2FsZSA9IGZyb21TcGVjLnNjYWxlO1xuICAgICAgICAgICAgICAgICAgICBzbG90Lm5vZGUub3BhY2l0eSA9IGZyb21TcGVjLm9wYWNpdHk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gw5Qgbmdvw6BpIGPDuW5nIGLDqm4gcGjhuqNpIG3hu5tpIHRyxrDhu6N0IHThu6sgbcOpcCBwaOG6o2kgdsOgb1xuICAgICAgICAgICAgICAgICAgICBzbG90Lm5vZGUuc2V0UG9zaXRpb24oMjg1LCAyNik7XG4gICAgICAgICAgICAgICAgICAgIHNsb3Qubm9kZS5hbmdsZSA9IC0yMjtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLnNjYWxlID0gMC40MjtcbiAgICAgICAgICAgICAgICAgICAgc2xvdC5ub2RlLm9wYWNpdHkgPSAwO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gc2xvdC5yZWxhdGl2ZU9mZnNldCA9PT0gMCA/IGRlc3RTcGVjLnNjYWxlICogMS4xOCA6IGRlc3RTcGVjLnNjYWxlO1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKHNsb3Qubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKFxuICAgICAgICAgICAgICAgICAgICAgICAgZHVyICogMC43MixcbiAgICAgICAgICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB4OiBkZXN0U3BlYy54LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHk6IGRlc3RTcGVjLnksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgYW5nbGU6IGRlc3RTcGVjLmFuZ2xlLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvcGFjaXR5OiBkZXN0U3BlYy5vcGFjaXR5LFxuICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgIHsgZWFzaW5nOiAnY3ViaWNPdXQnIH1cbiAgICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICAgICAudG8oZHVyICogMC4yOCwgeyBzY2FsZTogZGVzdFNwZWMuc2NhbGUgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgdGhpcy5kcmF3Q2VudGVyU3BvdGxpZ2h0KHRoaXMuX2N1cnJlbnRJbmRleCA+PSAyKTtcblxuICAgICAgICAgICAgdGhpcy5zY2hlZHVsZU9uY2UoKCkgPT4ge1xuICAgICAgICAgICAgICAgIHJlc29sdmUodGhpcy5jdXJyZW50TXVsdGlwbGllcik7XG4gICAgICAgICAgICB9LCBkdXIpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKiogSGnhu4d1IOG7qW5nIG5o4buLcCDEkeG6rXAgdOG6oWkgw7QgbmjDom4gdHJ1bmcgdMOibSBraGkgY+G7mW5nIHRoxrDhu59uZyAqL1xuICAgIHB1YmxpYyBwdWxzZUFjdGl2ZVNsb3QoKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGNlbnRlclNsb3QgPSB0aGlzLl9zbG90c1syXTsgLy8gb2Zmc2V0ID0gMFxuICAgICAgICBpZiAoIWNlbnRlclNsb3QpIHJldHVybjtcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gTXVsdGlwbGllcldoZWVsLkFSQ19TTE9UU1syXS5zY2FsZTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KGNlbnRlclNsb3Qubm9kZSk7XG4gICAgICAgIGNjLnR3ZWVuKGNlbnRlclNsb3Qubm9kZSlcbiAgICAgICAgICAgIC50bygwLjExLCB7IHNjYWxlOiBiYXNlU2NhbGUgKiAxLjI1IH0sIHsgZWFzaW5nOiAncXVhZE91dCcgfSlcbiAgICAgICAgICAgIC50bygwLjE1LCB7IHNjYWxlOiBiYXNlU2NhbGUgfSwgeyBlYXNpbmc6ICdiYWNrT3V0JyB9KVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSByZWZyZXNoU2xvdExhYmVscygpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgdG90YWwgPSBTbG90Q29uZmlnLk1VTFRJUExJRVJTLmxlbmd0aDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLl9zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuX3Nsb3RzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3BlYyA9IE11bHRpcGxpZXJXaGVlbC5BUkNfU0xPVFNbaV07XG4gICAgICAgICAgICBjb25zdCB2YWxJZHggPSAodGhpcy5fY3VycmVudEluZGV4ICsgc2xvdC5yZWxhdGl2ZU9mZnNldCArIHRvdGFsICogNCkgJSB0b3RhbDtcbiAgICAgICAgICAgIGNvbnN0IG11bHRWYWwgPSBTbG90Q29uZmlnLk1VTFRJUExJRVJTW3ZhbElkeF07XG5cbiAgICAgICAgICAgIHRoaXMuYXBwbHlMYWJlbFN0eWxlKHNsb3QsIG11bHRWYWwsIHNsb3QucmVsYXRpdmVPZmZzZXQgPT09IDApO1xuXG4gICAgICAgICAgICBzbG90Lm5vZGUuc2V0UG9zaXRpb24oc3BlYy54LCBzcGVjLnkpO1xuICAgICAgICAgICAgc2xvdC5ub2RlLmFuZ2xlID0gc3BlYy5hbmdsZTtcbiAgICAgICAgICAgIHNsb3Qubm9kZS5zY2FsZSA9IHNwZWMuc2NhbGU7XG4gICAgICAgICAgICBzbG90Lm5vZGUub3BhY2l0eSA9IHNwZWMub3BhY2l0eTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHByaXZhdGUgYXBwbHlMYWJlbFN0eWxlKHNsb3Q6IElXaGVlbFNsb3RJdGVtLCBtdWx0VmFsOiBudW1iZXIsIGlzQ2VudGVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgICAgIHNsb3QubGFiZWwuc3RyaW5nID0gYHgke211bHRWYWx9YDtcbiAgICAgICAgaWYgKG11bHRWYWwgPj0gNTEyKSB7XG4gICAgICAgICAgICAvLyBN4buRYyBuaMOibiBj4buxYyDEkeG6oWkgeDUxMiwgeDEwMjQgc8ahbiDEkeG7jyBy4buxYyB2aeG7gW4gdsOgbmcga2ltIGdp4buRbmcgYuG6o24gZ+G7kWMhXG4gICAgICAgICAgICBzbG90LmxhYmVsLm5vZGUuY29sb3IgPSBpc0NlbnRlciA/IGNjLmNvbG9yKDI1NSwgOTIsIDU2KSA6IGNjLmNvbG9yKDIyNCwgOTYsIDY2KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS5jb2xvciA9IGNjLmNvbG9yKDI1NSwgMjI0LCAxMTgsIDI1NSk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUud2lkdGggPSBpc0NlbnRlciA/IDMuNSA6IDIuMjtcbiAgICAgICAgfSBlbHNlIGlmIChpc0NlbnRlcikge1xuICAgICAgICAgICAgc2xvdC5sYWJlbC5ub2RlLmNvbG9yID0gbXVsdFZhbCA+PSA4ID8gY2MuY29sb3IoMjU1LCAyMzYsIDExOCkgOiBjYy5jb2xvcigyNDYsIDIwNiwgMTI4KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS5jb2xvciA9IGNjLmNvbG9yKDU4LCAyNiwgOCwgMjU1KTtcbiAgICAgICAgICAgIHNsb3Qub3V0bGluZS53aWR0aCA9IDMuNTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNsb3QubGFiZWwubm9kZS5jb2xvciA9IGNjLmNvbG9yKDE5OCwgMTUyLCA5NCk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUuY29sb3IgPSBjYy5jb2xvcig0NSwgMjIsIDgsIDIzMCk7XG4gICAgICAgICAgICBzbG90Lm91dGxpbmUud2lkdGggPSAyLjI7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwcml2YXRlIGRyYXdDZW50ZXJTcG90bGlnaHQoaXNIb3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgaWYgKCF0aGlzLl9jZW50ZXJHbG93KSByZXR1cm47XG4gICAgICAgIHRoaXMuX2NlbnRlckdsb3cuY2xlYXIoKTtcbiAgICAgICAgaWYgKGlzSG90KSB7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmZpbGxDb2xvciA9IGNjLmNvbG9yKDI1NSwgMTk1LCA1NSwgNTgpO1xuICAgICAgICAgICAgdGhpcy5fY2VudGVyR2xvdy5jaXJjbGUoMCwgMCwgNTYpO1xuICAgICAgICAgICAgdGhpcy5fY2VudGVyR2xvdy5maWxsKCk7XG5cbiAgICAgICAgICAgIHRoaXMuX2NlbnRlckdsb3cuZmlsbENvbG9yID0gY2MuY29sb3IoMjU1LCAxMjAsIDI1LCAzNik7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmNpcmNsZSgwLCAwLCA4Mik7XG4gICAgICAgICAgICB0aGlzLl9jZW50ZXJHbG93LmZpbGwoKTtcbiAgICAgICAgfVxuICAgIH1cbn1cbiJdfQ==
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/pool/SymbolPool.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '69389bhwdRL0aF1vSozaQTE', 'SymbolPool');
// scripts/pool/SymbolPool.ts

"use strict";
/**
 * SymbolPool.ts
 * Quản lý Object Pooling (`cc.NodePool`) cho các `SymbolNode`.
 * Giúp tái sử dụng 100% các Node biểu tượng trong suốt hàng trăm vòng nổ dây chuyền (Cascade)
 * mà không cần `instantiate` / `destroy` gây khựng khung hình (GC Spike).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SymbolPool = void 0;
var SymbolNode_1 = require("../view/SymbolNode");
var SymbolPool = /** @class */ (function () {
    function SymbolPool() {
        this._prefab = null;
        // Truyền tên handler 'SymbolNode' để cc.NodePool tự gọi unuse() và reuse()
        this._pool = new cc.NodePool('SymbolNode');
    }
    Object.defineProperty(SymbolPool, "instance", {
        get: function () {
            if (!SymbolPool._instance) {
                SymbolPool._instance = new SymbolPool();
            }
            return SymbolPool._instance;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Khởi tạo sẵn một số lượng Node vào bể chứa (Pre-warm).
     * Bàn quay có tổng 3+4+5+5+4+3 = 24 ô, khởi tạo trước 48 Node dư sức cho cả 6 cột rơi cùng lúc.
     */
    SymbolPool.prototype.init = function (symbolPrefab, prewarmCount) {
        if (symbolPrefab === void 0) { symbolPrefab = null; }
        if (prewarmCount === void 0) { prewarmCount = 48; }
        this._prefab = symbolPrefab;
        var currentSize = this._pool.size();
        for (var i = currentSize; i < prewarmCount; i++) {
            var node = this.createFreshNode();
            this._pool.put(node);
        }
    };
    /** Lấy một SymbolNode từ Pool và gán ngay dữ liệu ô `cell` */
    SymbolPool.prototype.acquire = function (cell) {
        var node = null;
        if (this._pool.size() > 0) {
            node = this._pool.get();
        }
        else {
            node = this.createFreshNode();
        }
        node.active = true;
        var comp = node.getComponent(SymbolNode_1.default) || node.addComponent(SymbolNode_1.default);
        comp.setup(cell);
        return comp;
    };
    /** Thu hồi SymbolNode về lại Pool sau khi nổ hoặc rơi khỏi đáy màn hình */
    SymbolPool.prototype.release = function (symComp) {
        if (!symComp) {
            return;
        }
        var node = symComp instanceof cc.Node ? symComp : symComp.node;
        if (!cc.isValid(node)) {
            return;
        }
        this._pool.put(node);
    };
    /** Dọn sạch Pool khi hủy Scene (`onDestroy`) */
    SymbolPool.prototype.clear = function () {
        this._pool.clear();
    };
    Object.defineProperty(SymbolPool.prototype, "poolSize", {
        get: function () {
            return this._pool.size();
        },
        enumerable: false,
        configurable: true
    });
    SymbolPool.prototype.createFreshNode = function () {
        if (this._prefab) {
            var pNode = cc.instantiate(this._prefab);
            var comp_1 = pNode.getComponent(SymbolNode_1.default) || pNode.addComponent(SymbolNode_1.default);
            comp_1.ensureStructure();
            return pNode;
        }
        var node = new cc.Node('SymbolNode');
        var comp = node.addComponent(SymbolNode_1.default);
        comp.ensureStructure();
        return node;
    };
    SymbolPool._instance = null;
    return SymbolPool;
}());
exports.SymbolPool = SymbolPool;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xccG9vbFxcU3ltYm9sUG9vbC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7O0dBS0c7OztBQUdILGlEQUE0QztBQUU1QztJQUtJO1FBRlEsWUFBTyxHQUFjLElBQUksQ0FBQztRQUc5QiwyRUFBMkU7UUFDM0UsSUFBSSxDQUFDLEtBQUssR0FBRyxJQUFJLEVBQUUsQ0FBQyxRQUFRLENBQUMsWUFBWSxDQUFDLENBQUM7SUFDL0MsQ0FBQztJQUVELHNCQUFrQixzQkFBUTthQUExQjtZQUNJLElBQUksQ0FBQyxVQUFVLENBQUMsU0FBUyxFQUFFO2dCQUN2QixVQUFVLENBQUMsU0FBUyxHQUFHLElBQUksVUFBVSxFQUFFLENBQUM7YUFDM0M7WUFDRCxPQUFPLFVBQVUsQ0FBQyxTQUFTLENBQUM7UUFDaEMsQ0FBQzs7O09BQUE7SUFFRDs7O09BR0c7SUFDSSx5QkFBSSxHQUFYLFVBQVksWUFBOEIsRUFBRSxZQUF5QjtRQUF6RCw2QkFBQSxFQUFBLG1CQUE4QjtRQUFFLDZCQUFBLEVBQUEsaUJBQXlCO1FBQ2pFLElBQUksQ0FBQyxPQUFPLEdBQUcsWUFBWSxDQUFDO1FBQzVCLElBQU0sV0FBVyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLENBQUM7UUFDdEMsS0FBSyxJQUFJLENBQUMsR0FBRyxXQUFXLEVBQUUsQ0FBQyxHQUFHLFlBQVksRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUM3QyxJQUFNLElBQUksR0FBRyxJQUFJLENBQUMsZUFBZSxFQUFFLENBQUM7WUFDcEMsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7U0FDeEI7SUFDTCxDQUFDO0lBRUQsOERBQThEO0lBQ3ZELDRCQUFPLEdBQWQsVUFBZSxJQUFlO1FBQzFCLElBQUksSUFBSSxHQUFZLElBQUksQ0FBQztRQUN6QixJQUFJLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxFQUFFO1lBQ3ZCLElBQUksR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO1NBQzNCO2FBQU07WUFDSCxJQUFJLEdBQUcsSUFBSSxDQUFDLGVBQWUsRUFBRSxDQUFDO1NBQ2pDO1FBRUQsSUFBSSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUM7UUFDbkIsSUFBTSxJQUFJLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxvQkFBVSxDQUFDLElBQUksSUFBSSxDQUFDLFlBQVksQ0FBQyxvQkFBVSxDQUFDLENBQUM7UUFDNUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUNqQixPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQsMkVBQTJFO0lBQ3BFLDRCQUFPLEdBQWQsVUFBZSxPQUE2QjtRQUN4QyxJQUFJLENBQUMsT0FBTyxFQUFFO1lBQ1YsT0FBTztTQUNWO1FBQ0QsSUFBTSxJQUFJLEdBQUcsT0FBTyxZQUFZLEVBQUUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLElBQUksQ0FBQztRQUNqRSxJQUFJLENBQUMsRUFBRSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsRUFBRTtZQUNuQixPQUFPO1NBQ1Y7UUFDRCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUN6QixDQUFDO0lBRUQsZ0RBQWdEO0lBQ3pDLDBCQUFLLEdBQVo7UUFDSSxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQ3ZCLENBQUM7SUFFRCxzQkFBVyxnQ0FBUTthQUFuQjtZQUNJLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQztRQUM3QixDQUFDOzs7T0FBQTtJQUVPLG9DQUFlLEdBQXZCO1FBQ0ksSUFBSSxJQUFJLENBQUMsT0FBTyxFQUFFO1lBQ2QsSUFBTSxLQUFLLEdBQUcsRUFBRSxDQUFDLFdBQVcsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDM0MsSUFBTSxNQUFJLEdBQUcsS0FBSyxDQUFDLFlBQVksQ0FBQyxvQkFBVSxDQUFDLElBQUksS0FBSyxDQUFDLFlBQVksQ0FBQyxvQkFBVSxDQUFDLENBQUM7WUFDOUUsTUFBSSxDQUFDLGVBQWUsRUFBRSxDQUFDO1lBQ3ZCLE9BQU8sS0FBSyxDQUFDO1NBQ2hCO1FBRUQsSUFBTSxJQUFJLEdBQUcsSUFBSSxFQUFFLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO1FBQ3ZDLElBQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsb0JBQVUsQ0FBQyxDQUFDO1FBQzNDLElBQUksQ0FBQyxlQUFlLEVBQUUsQ0FBQztRQUN2QixPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBN0VjLG9CQUFTLEdBQWUsSUFBSSxDQUFDO0lBOEVoRCxpQkFBQztDQS9FRCxBQStFQyxJQUFBO0FBL0VZLGdDQUFVIiwiZmlsZSI6IiIsInNvdXJjZVJvb3QiOiIvIiwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBTeW1ib2xQb29sLnRzXG4gKiBRdeG6o24gbMO9IE9iamVjdCBQb29saW5nIChgY2MuTm9kZVBvb2xgKSBjaG8gY8OhYyBgU3ltYm9sTm9kZWAuXG4gKiBHacO6cCB0w6FpIHPhu60gZOG7pW5nIDEwMCUgY8OhYyBOb2RlIGJp4buDdSB0xrDhu6NuZyB0cm9uZyBzdeG7kXQgaMOgbmcgdHLEg20gdsOybmcgbuG7lSBkw6J5IGNodXnhu4FuIChDYXNjYWRlKVxuICogbcOgIGtow7RuZyBj4bqnbiBgaW5zdGFudGlhdGVgIC8gYGRlc3Ryb3lgIGfDonkga2jhu7FuZyBraHVuZyBow6xuaCAoR0MgU3Bpa2UpLlxuICovXG5cbmltcG9ydCB7IElHcmlkQ2VsbCB9IGZyb20gJy4uL2NvbmZpZy9TbG90Q29uZmlnJztcbmltcG9ydCBTeW1ib2xOb2RlIGZyb20gJy4uL3ZpZXcvU3ltYm9sTm9kZSc7XG5cbmV4cG9ydCBjbGFzcyBTeW1ib2xQb29sIHtcbiAgICBwcml2YXRlIHN0YXRpYyBfaW5zdGFuY2U6IFN5bWJvbFBvb2wgPSBudWxsO1xuICAgIHByaXZhdGUgX3Bvb2w6IGNjLk5vZGVQb29sO1xuICAgIHByaXZhdGUgX3ByZWZhYjogY2MuUHJlZmFiID0gbnVsbDtcblxuICAgIHByaXZhdGUgY29uc3RydWN0b3IoKSB7XG4gICAgICAgIC8vIFRydXnhu4FuIHTDqm4gaGFuZGxlciAnU3ltYm9sTm9kZScgxJHhu4MgY2MuTm9kZVBvb2wgdOG7sSBn4buNaSB1bnVzZSgpIHbDoCByZXVzZSgpXG4gICAgICAgIHRoaXMuX3Bvb2wgPSBuZXcgY2MuTm9kZVBvb2woJ1N5bWJvbE5vZGUnKTtcbiAgICB9XG5cbiAgICBwdWJsaWMgc3RhdGljIGdldCBpbnN0YW5jZSgpOiBTeW1ib2xQb29sIHtcbiAgICAgICAgaWYgKCFTeW1ib2xQb29sLl9pbnN0YW5jZSkge1xuICAgICAgICAgICAgU3ltYm9sUG9vbC5faW5zdGFuY2UgPSBuZXcgU3ltYm9sUG9vbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBTeW1ib2xQb29sLl9pbnN0YW5jZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBLaOG7n2kgdOG6oW8gc+G6tW4gbeG7mXQgc+G7kSBsxrDhu6NuZyBOb2RlIHbDoG8gYuG7gyBjaOG7qWEgKFByZS13YXJtKS5cbiAgICAgKiBCw6BuIHF1YXkgY8OzIHThu5VuZyAzKzQrNSs1KzQrMyA9IDI0IMO0LCBraOG7n2kgdOG6oW8gdHLGsOG7m2MgNDggTm9kZSBkxrAgc+G7qWMgY2hvIGPhuqMgNiBj4buZdCByxqFpIGPDuW5nIGzDumMuXG4gICAgICovXG4gICAgcHVibGljIGluaXQoc3ltYm9sUHJlZmFiOiBjYy5QcmVmYWIgPSBudWxsLCBwcmV3YXJtQ291bnQ6IG51bWJlciA9IDQ4KTogdm9pZCB7XG4gICAgICAgIHRoaXMuX3ByZWZhYiA9IHN5bWJvbFByZWZhYjtcbiAgICAgICAgY29uc3QgY3VycmVudFNpemUgPSB0aGlzLl9wb29sLnNpemUoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IGN1cnJlbnRTaXplOyBpIDwgcHJld2FybUNvdW50OyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLmNyZWF0ZUZyZXNoTm9kZSgpO1xuICAgICAgICAgICAgdGhpcy5fcG9vbC5wdXQobm9kZSk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogTOG6pXkgbeG7mXQgU3ltYm9sTm9kZSB04burIFBvb2wgdsOgIGfDoW4gbmdheSBk4buvIGxp4buHdSDDtCBgY2VsbGAgKi9cbiAgICBwdWJsaWMgYWNxdWlyZShjZWxsOiBJR3JpZENlbGwpOiBTeW1ib2xOb2RlIHtcbiAgICAgICAgbGV0IG5vZGU6IGNjLk5vZGUgPSBudWxsO1xuICAgICAgICBpZiAodGhpcy5fcG9vbC5zaXplKCkgPiAwKSB7XG4gICAgICAgICAgICBub2RlID0gdGhpcy5fcG9vbC5nZXQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIG5vZGUgPSB0aGlzLmNyZWF0ZUZyZXNoTm9kZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgbm9kZS5hY3RpdmUgPSB0cnVlO1xuICAgICAgICBjb25zdCBjb21wID0gbm9kZS5nZXRDb21wb25lbnQoU3ltYm9sTm9kZSkgfHwgbm9kZS5hZGRDb21wb25lbnQoU3ltYm9sTm9kZSk7XG4gICAgICAgIGNvbXAuc2V0dXAoY2VsbCk7XG4gICAgICAgIHJldHVybiBjb21wO1xuICAgIH1cblxuICAgIC8qKiBUaHUgaOG7k2kgU3ltYm9sTm9kZSB24buBIGzhuqFpIFBvb2wgc2F1IGtoaSBu4buVIGhv4bq3YyByxqFpIGto4buPaSDEkcOheSBtw6BuIGjDrG5oICovXG4gICAgcHVibGljIHJlbGVhc2Uoc3ltQ29tcDogU3ltYm9sTm9kZSB8IGNjLk5vZGUpOiB2b2lkIHtcbiAgICAgICAgaWYgKCFzeW1Db21wKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgbm9kZSA9IHN5bUNvbXAgaW5zdGFuY2VvZiBjYy5Ob2RlID8gc3ltQ29tcCA6IHN5bUNvbXAubm9kZTtcbiAgICAgICAgaWYgKCFjYy5pc1ZhbGlkKG5vZGUpKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5fcG9vbC5wdXQobm9kZSk7XG4gICAgfVxuXG4gICAgLyoqIEThu41uIHPhuqFjaCBQb29sIGtoaSBo4buneSBTY2VuZSAoYG9uRGVzdHJveWApICovXG4gICAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgICAgICB0aGlzLl9wb29sLmNsZWFyKCk7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCBwb29sU2l6ZSgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5fcG9vbC5zaXplKCk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVGcmVzaE5vZGUoKTogY2MuTm9kZSB7XG4gICAgICAgIGlmICh0aGlzLl9wcmVmYWIpIHtcbiAgICAgICAgICAgIGNvbnN0IHBOb2RlID0gY2MuaW5zdGFudGlhdGUodGhpcy5fcHJlZmFiKTtcbiAgICAgICAgICAgIGNvbnN0IGNvbXAgPSBwTm9kZS5nZXRDb21wb25lbnQoU3ltYm9sTm9kZSkgfHwgcE5vZGUuYWRkQ29tcG9uZW50KFN5bWJvbE5vZGUpO1xuICAgICAgICAgICAgY29tcC5lbnN1cmVTdHJ1Y3R1cmUoKTtcbiAgICAgICAgICAgIHJldHVybiBwTm9kZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IG5vZGUgPSBuZXcgY2MuTm9kZSgnU3ltYm9sTm9kZScpO1xuICAgICAgICBjb25zdCBjb21wID0gbm9kZS5hZGRDb21wb25lbnQoU3ltYm9sTm9kZSk7XG4gICAgICAgIGNvbXAuZW5zdXJlU3RydWN0dXJlKCk7XG4gICAgICAgIHJldHVybiBub2RlO1xuICAgIH1cbn1cbiJdfQ==
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/audio/WesternAudioSynth.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, 'cca4d1Mi3xKvKUNPHAZ+wyf', 'WesternAudioSynth');
// scripts/audio/WesternAudioSynth.ts

"use strict";
/**
 * WesternAudioSynth.ts
 * Bộ tổng hợp âm thanh WebAudio API thời gian thực phong cách Miền Tây Hoang Dã (Wild West).
 * Tạo tiếng cò súng Rulo, tiếng gỗ rơi đầm chắc, tiếng nổ Cascade tăng dần cao độ theo Combo,
 * tiếng chuông vàng Scatter và kèn chiến thắng Big Win mà không cần file âm thanh rời!
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.WesternAudioSynth = void 0;
var WesternAudioSynth = /** @class */ (function () {
    function WesternAudioSynth() {
    }
    Object.defineProperty(WesternAudioSynth, "isMuted", {
        get: function () {
            return WesternAudioSynth._muted;
        },
        enumerable: false,
        configurable: true
    });
    WesternAudioSynth.toggleMute = function () {
        WesternAudioSynth._muted = !WesternAudioSynth._muted;
        return WesternAudioSynth._muted;
    };
    WesternAudioSynth.getCtx = function () {
        if (WesternAudioSynth._muted)
            return null;
        if (!WesternAudioSynth._ctx) {
            var AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                WesternAudioSynth._ctx = new AudioCtx();
            }
        }
        if (WesternAudioSynth._ctx && WesternAudioSynth._ctx.state === 'suspended') {
            WesternAudioSynth._ctx.resume().catch(function () { });
        }
        return WesternAudioSynth._ctx;
    };
    /** Tiếng lên đạn ổ xoay súng lục Rulo khi nhấn nút SPIN */
    WesternAudioSynth.playSpinStart = function () {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        for (var i = 0; i < 4; i++) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520 + i * 110, now + i * 0.032);
            gain.gain.setValueAtTime(0.11, now + i * 0.032);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.032 + 0.028);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.032);
            osc.stop(now + i * 0.032 + 0.03);
        }
    };
    /** Tiếng gỗ sồi chạm đáy đầm chắc khi từng cột quay dừng lại */
    WesternAudioSynth.playReelLand = function (colIndex) {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        var baseFreq = 128 + colIndex * 12;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.075);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.085);
    };
    /** Tiếng nổ súng cao bồi + tiếng chuông hợp âm tăng dần theo bậc Combo Cascade */
    WesternAudioSynth.playCascadeExplode = function (cascadeStep) {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        // 1. Tiếng nổ White Noise ngắn gọn như phát súng Rulo
        var bufferSize = Math.floor(ctx.sampleRate * 0.14);
        var noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        var output = noiseBuffer.getChannelData(0);
        for (var i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
        }
        var whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        var filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        var nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        whiteNoise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        whiteNoise.start(now);
        // 2. Hợp âm thắng tăng nửa cung mỗi chuỗi nổ liên hoàn!
        var semitone = Math.min(cascadeStep, 12);
        var rootFreq = 440 * Math.pow(2, semitone / 12);
        var ratios = [1, 1.25, 1.5];
        for (var i = 0; i < ratios.length; i++) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(rootFreq * ratios[i], now + i * 0.03);
            g.gain.setValueAtTime(0.11, now + i * 0.03);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + i * 0.03);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.03);
            osc.stop(now + 0.32 + i * 0.03);
        }
    };
    /** Tiếng huy hiệu sao vàng ngân vang khi ô Khung Viền Vàng hóa thành WILD */
    WesternAudioSynth.playWildMorph = function () {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var notes = [659.25, 880, 1318.5];
        for (var i = 0; i < notes.length; i++) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(notes[i], now + i * 0.045);
            g.gain.setValueAtTime(0.13, now + i * 0.045);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.045);
            osc.stop(now + 0.35);
        }
    };
    /** Tiếng quay bánh xe nhân x2, x4, x8... */
    WesternAudioSynth.playMultiplierUp = function (multIndex) {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sawtooth';
        var freq = 320 + multIndex * 75;
        osc.frequency.setValueAtTime(freq * 0.8, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.16);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
    };
    /** Tiếng nhạc hiệu chiến thắng rộn ràng khi nổ Hũ Lớn hoặc kích hoạt Free Spins */
    WesternAudioSynth.playBigWinFanfare = function () {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var melody = [523.25, 659.25, 783.99, 1046.5];
        for (var i = 0; i < melody.length; i++) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'triangle';
            var t = now + i * 0.11;
            osc.frequency.setValueAtTime(melody[i], t);
            g.gain.setValueAtTime(0.16, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.4);
        }
    };
    /** Tiếng chuông vàng vang lên theo cao độ tăng dần khi rơi ra từng biểu tượng SCATTER */
    WesternAudioSynth.playScatterLand = function (scatterOrder) {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var baseFreq = 587.33 * Math.pow(1.18, Math.min(scatterOrder - 1, 5)); // D5 -> F5 -> G#5 -> B5...
        var freqs = [baseFreq, baseFreq * 1.5];
        for (var i = 0; i < freqs.length; i++) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freqs[i], now + i * 0.04);
            g.gain.setValueAtTime(0.16, now + i * 0.04);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.42 + i * 0.04);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.04);
            osc.stop(now + 0.45 + i * 0.04);
        }
    };
    /** Âm thanh nhịp tim hồi hộp + tia điện dâng cao khi đã ra >= 2 SCATTER và các cột sau rơi chậm */
    WesternAudioSynth.playScatterTeasePulse = function (teaseStep) {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        // 1. Nhịp trống trầm hồi hộp (thump-thump)
        for (var b = 0; b < 2; b++) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'sine';
            var t = now + b * 0.16;
            osc.frequency.setValueAtTime(115 + teaseStep * 14, t);
            osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);
            g.gain.setValueAtTime(0.19, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.15);
        }
        // 2. Dải âm cao ngân rung tăng kịch tính
        var shimmer = ctx.createOscillator();
        var sg = ctx.createGain();
        shimmer.type = 'triangle';
        var fStart = 420 + teaseStep * 95;
        shimmer.frequency.setValueAtTime(fStart, now);
        shimmer.frequency.linearRampToValueAtTime(fStart * 1.28, now + 0.42);
        sg.gain.setValueAtTime(0.075, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        shimmer.connect(sg);
        sg.connect(ctx.destination);
        shimmer.start(now);
        shimmer.stop(now + 0.46);
    };
    /** Tiếng click nút UI gọn sắc */
    WesternAudioSynth.playUiClick = function () {
        var ctx = WesternAudioSynth.getCtx();
        if (!ctx)
            return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, now);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
    };
    WesternAudioSynth._ctx = null;
    WesternAudioSynth._muted = false;
    return WesternAudioSynth;
}());
exports.WesternAudioSynth = WesternAudioSynth;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcYXVkaW9cXFdlc3Rlcm5BdWRpb1N5bnRoLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7Ozs7R0FLRzs7O0FBRUg7SUFBQTtJQW9QQSxDQUFDO0lBaFBHLHNCQUFrQiw0QkFBTzthQUF6QjtZQUNJLE9BQU8saUJBQWlCLENBQUMsTUFBTSxDQUFDO1FBQ3BDLENBQUM7OztPQUFBO0lBRWEsNEJBQVUsR0FBeEI7UUFDSSxpQkFBaUIsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxpQkFBaUIsQ0FBQyxNQUFNLENBQUM7UUFDckQsT0FBTyxpQkFBaUIsQ0FBQyxNQUFNLENBQUM7SUFDcEMsQ0FBQztJQUVjLHdCQUFNLEdBQXJCO1FBQ0ksSUFBSSxpQkFBaUIsQ0FBQyxNQUFNO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFDMUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLElBQUksRUFBRTtZQUN6QixJQUFNLFFBQVEsR0FBSSxNQUFjLENBQUMsWUFBWSxJQUFLLE1BQWMsQ0FBQyxrQkFBa0IsQ0FBQztZQUNwRixJQUFJLFFBQVEsRUFBRTtnQkFDVixpQkFBaUIsQ0FBQyxJQUFJLEdBQUcsSUFBSSxRQUFRLEVBQUUsQ0FBQzthQUMzQztTQUNKO1FBQ0QsSUFBSSxpQkFBaUIsQ0FBQyxJQUFJLElBQUksaUJBQWlCLENBQUMsSUFBSSxDQUFDLEtBQUssS0FBSyxXQUFXLEVBQUU7WUFDeEUsaUJBQWlCLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDLEtBQUssQ0FBQyxjQUFPLENBQUMsQ0FBQyxDQUFDO1NBQ25EO1FBQ0QsT0FBTyxpQkFBaUIsQ0FBQyxJQUFJLENBQUM7SUFDbEMsQ0FBQztJQUVELDJEQUEyRDtJQUM3QywrQkFBYSxHQUEzQjtRQUNJLElBQU0sR0FBRyxHQUFHLGlCQUFpQixDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQ3ZDLElBQUksQ0FBQyxHQUFHO1lBQUUsT0FBTztRQUNqQixJQUFNLEdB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LElBQU0sR0FBRyxHQUFHLGlCQUFpQixDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQ3ZDLElBQUksQ0FBQyxHQUFHO1lBQUUsT0FBTztRQUNqQixJQUFNLEdBQUcsR0FBRyxHQUFHLENBQUMsV0FBVyxDQUFDO1FBQzVCLElBQU0sR0FBRyxHQUFHLEdBQUcsQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1FBQ25DLElBQU0sQ0FBQyxHQUFHLEdBQUcsQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUMzQixHQUFHLENBQUMsSUFBSSxHQUFHLE1BQU0sQ0FBQztRQUNsQixHQUFHLENBQUMsU0FBUyxDQUFDLGNBQWMsQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUM7UUFDdkMsQ0FBQyxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQ2pDLENBQUMsQ0FBQyxJQUFJLENBQUMsNEJBQTRCLENBQUMsS0FBSyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUMsQ0FBQztRQUN2RCxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2YsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxDQUFDLENBQUM7UUFDM0IsR0FBRyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUNmLEdBQUcsQ0FBQyxJQUFJLENBQUMsR0FBRyxHQUFHLEtBQUssQ0FBQyxDQUFDO0lBQzFCLENBQUM7SUFsUGMsc0JBQUksR0FBaUIsSUFBSSxDQUFDO0lBQzFCLHdCQUFNLEdBQVksS0FBSyxDQUFDO0lBa1AzQyx3QkFBQztDQXBQRCxBQW9QQyxJQUFBO0FBcFBZLDhDQUFpQiIsImZpbGUiOiIiLCJzb3VyY2VSb290IjoiLyIsInNvdXJjZXNDb250ZW50IjpbIi8qKlxuICogV2VzdGVybkF1ZGlvU3ludGgudHNcbiAqIELhu5kgdOG7lW5nIGjhu6NwIMOibSB0aGFuaCBXZWJBdWRpbyBBUEkgdGjhu51pIGdpYW4gdGjhu7FjIHBob25nIGPDoWNoIE1p4buBbiBUw6J5IEhvYW5nIETDoyAoV2lsZCBXZXN0KS5cbiAqIFThuqFvIHRp4bq/bmcgY8OyIHPDum5nIFJ1bG8sIHRp4bq/bmcgZ+G7lyByxqFpIMSR4bqnbSBjaOG6r2MsIHRp4bq/bmcgbuG7lSBDYXNjYWRlIHTEg25nIGThuqduIGNhbyDEkeG7mSB0aGVvIENvbWJvLFxuICogdGnhur9uZyBjaHXDtG5nIHbDoG5nIFNjYXR0ZXIgdsOgIGvDqG4gY2hp4bq/biB0aOG6r25nIEJpZyBXaW4gbcOgIGtow7RuZyBj4bqnbiBmaWxlIMOibSB0aGFuaCBy4budaSFcbiAqL1xuXG5leHBvcnQgY2xhc3MgV2VzdGVybkF1ZGlvU3ludGgge1xuICAgIHByaXZhdGUgc3RhdGljIF9jdHg6IEF1ZGlvQ29udGV4dCA9IG51bGw7XG4gICAgcHJpdmF0ZSBzdGF0aWMgX211dGVkOiBib29sZWFuID0gZmFsc2U7XG5cbiAgICBwdWJsaWMgc3RhdGljIGdldCBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gV2VzdGVybkF1ZGlvU3ludGguX211dGVkO1xuICAgIH1cblxuICAgIHB1YmxpYyBzdGF0aWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICAgICAgV2VzdGVybkF1ZGlvU3ludGguX211dGVkID0gIVdlc3Rlcm5BdWRpb1N5bnRoLl9tdXRlZDtcbiAgICAgICAgcmV0dXJuIFdlc3Rlcm5BdWRpb1N5bnRoLl9tdXRlZDtcbiAgICB9XG5cbiAgICBwcml2YXRlIHN0YXRpYyBnZXRDdHgoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgICAgIGlmIChXZXN0ZXJuQXVkaW9TeW50aC5fbXV0ZWQpIHJldHVybiBudWxsO1xuICAgICAgICBpZiAoIVdlc3Rlcm5BdWRpb1N5bnRoLl9jdHgpIHtcbiAgICAgICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gKHdpbmRvdyBhcyBhbnkpLkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIGFueSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgICAgICAgICAgV2VzdGVybkF1ZGlvU3ludGguX2N0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChXZXN0ZXJuQXVkaW9TeW50aC5fY3R4ICYmIFdlc3Rlcm5BdWRpb1N5bnRoLl9jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgICBXZXN0ZXJuQXVkaW9TeW50aC5fY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gV2VzdGVybkF1ZGlvU3ludGguX2N0eDtcbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBsw6puIMSR4bqhbiDhu5UgeG9heSBzw7puZyBs4bulYyBSdWxvIGtoaSBuaOG6pW4gbsO6dCBTUElOICovXG4gICAgcHVibGljIHN0YXRpYyBwbGF5U3BpblN0YXJ0KCk6IHZvaWQge1xuICAgICAgICBjb25zdCBjdHggPSBXZXN0ZXJuQXVkaW9TeW50aC5nZXRDdHgoKTtcbiAgICAgICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAgKyBpICogMTEwLCBub3cgKyBpICogMC4wMzIpO1xuICAgICAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIGkgKiAwLjAzMik7XG4gICAgICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaSAqIDAuMDMyICsgMC4wMjgpO1xuICAgICAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wMzIpO1xuICAgICAgICAgICAgb3NjLnN0b3Aobm93ICsgaSAqIDAuMDMyICsgMC4wMyk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBn4buXIHPhu5NpIGNo4bqhbSDEkcOheSDEkeG6p20gY2jhuq9jIGtoaSB04burbmcgY+G7mXQgcXVheSBk4burbmcgbOG6oWkgKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlSZWVsTGFuZChjb2xJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGN0eCA9IFdlc3Rlcm5BdWRpb1N5bnRoLmdldEN0eCgpO1xuICAgICAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgY29uc3QgYmFzZUZyZXEgPSAxMjggKyBjb2xJbmRleCAqIDEyO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDgsIG5vdyArIDAuMDc1KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgICAgb3NjLnN0b3Aobm93ICsgMC4wODUpO1xuICAgIH1cblxuICAgIC8qKiBUaeG6v25nIG7hu5Ugc8O6bmcgY2FvIGLhu5NpICsgdGnhur9uZyBjaHXDtG5nIGjhu6NwIMOibSB0xINuZyBk4bqnbiB0aGVvIGLhuq1jIENvbWJvIENhc2NhZGUgKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlDYXNjYWRlRXhwbG9kZShjYXNjYWRlU3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IGN0eCA9IFdlc3Rlcm5BdWRpb1N5bnRoLmdldEN0eCgpO1xuICAgICAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgLy8gMS4gVGnhur9uZyBu4buVIFdoaXRlIE5vaXNlIG5n4bqvbiBn4buNbiBuaMawIHBow6F0IHPDum5nIFJ1bG9cbiAgICAgICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE0KTtcbiAgICAgICAgY29uc3Qgbm9pc2VCdWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICAgICAgY29uc3Qgb3V0cHV0ID0gbm9pc2VCdWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICAgICAgICBvdXRwdXRbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZmZlclNpemUgKiAwLjI4KSk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgd2hpdGVOb2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgd2hpdGVOb2lzZS5idWZmZXIgPSBub2lzZUJ1ZmZlcjtcblxuICAgICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MDAsIG5vdyk7XG5cbiAgICAgICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBuR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG5cbiAgICAgICAgd2hpdGVOb2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICAgICAgbkdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICB3aGl0ZU5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAgICAgLy8gMi4gSOG7o3Agw6JtIHRo4bqvbmcgdMSDbmcgbuG7rWEgY3VuZyBt4buXaSBjaHXhu5dpIG7hu5UgbGnDqm4gaG/DoG4hXG4gICAgICAgIGNvbnN0IHNlbWl0b25lID0gTWF0aC5taW4oY2FzY2FkZVN0ZXAsIDEyKTtcbiAgICAgICAgY29uc3Qgcm9vdEZyZXEgPSA0NDAgKiBNYXRoLnBvdygyLCBzZW1pdG9uZSAvIDEyKTtcbiAgICAgICAgY29uc3QgcmF0aW9zID0gWzEsIDEuMjUsIDEuNV07XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmF0aW9zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHJvb3RGcmVxICogcmF0aW9zW2ldLCBub3cgKyBpICogMC4wMyk7XG4gICAgICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgaSAqIDAuMDMpO1xuICAgICAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjggKyBpICogMC4wMyk7XG4gICAgICAgICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgICAgICAgIGcuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjAzKTtcbiAgICAgICAgICAgIG9zYy5zdG9wKG5vdyArIDAuMzIgKyBpICogMC4wMyk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBodXkgaGnhu4d1IHNhbyB2w6BuZyBuZ8OibiB2YW5nIGtoaSDDtCBLaHVuZyBWaeG7gW4gVsOgbmcgaMOzYSB0aMOgbmggV0lMRCAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcGxheVdpbGRNb3JwaCgpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgY3R4ID0gV2VzdGVybkF1ZGlvU3ludGguZ2V0Q3R4KCk7XG4gICAgICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgY29uc3Qgbm90ZXMgPSBbNjU5LjI1LCA4ODAsIDEzMTguNV07XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbm90ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShub3Rlc1tpXSwgbm93ICsgaSAqIDAuMDQ1KTtcbiAgICAgICAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEzLCBub3cgKyBpICogMC4wNDUpO1xuICAgICAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzQpO1xuICAgICAgICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICAgICAgICBnLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNDUpO1xuICAgICAgICAgICAgb3NjLnN0b3Aobm93ICsgMC4zNSk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBxdWF5IGLDoW5oIHhlIG5ow6JuIHgyLCB4NCwgeDguLi4gKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlNdWx0aXBsaWVyVXAobXVsdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgY3R4ID0gV2VzdGVybkF1ZGlvU3ludGguZ2V0Q3R4KCk7XG4gICAgICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgY29uc3QgZnJlcSA9IDMyMCArIG11bHRJbmRleCAqIDc1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgKiAwLjgsIG5vdyk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4zNSwgbm93ICsgMC4xNik7XG4gICAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cpO1xuICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgICBnLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIDAuMTkpO1xuICAgIH1cblxuICAgIC8qKiBUaeG6v25nIG5o4bqhYyBoaeG7h3UgY2hp4bq/biB0aOG6r25nIHLhu5luIHLDoG5nIGtoaSBu4buVIEjFqSBM4bubbiBob+G6t2Mga8OtY2ggaG/huqF0IEZyZWUgU3BpbnMgKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlCaWdXaW5GYW5mYXJlKCk6IHZvaWQge1xuICAgICAgICBjb25zdCBjdHggPSBXZXN0ZXJuQXVkaW9TeW50aC5nZXRDdHgoKTtcbiAgICAgICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBjb25zdCBtZWxvZHkgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtZWxvZHkubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4xMTtcbiAgICAgICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUobWVsb2R5W2ldLCB0KTtcbiAgICAgICAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zOCk7XG4gICAgICAgICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgICAgICAgIGcuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICAgICAgb3NjLnN0b3AodCArIDAuNCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBjaHXDtG5nIHbDoG5nIHZhbmcgbMOqbiB0aGVvIGNhbyDEkeG7mSB0xINuZyBk4bqnbiBraGkgcsahaSByYSB04burbmcgYmnhu4N1IHTGsOG7o25nIFNDQVRURVIgKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlTY2F0dGVyTGFuZChzY2F0dGVyT3JkZXI6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBjdHggPSBXZXN0ZXJuQXVkaW9TeW50aC5nZXRDdHgoKTtcbiAgICAgICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBjb25zdCBiYXNlRnJlcSA9IDU4Ny4zMyAqIE1hdGgucG93KDEuMTgsIE1hdGgubWluKHNjYXR0ZXJPcmRlciAtIDEsIDUpKTsgLy8gRDUgLT4gRjUgLT4gRyM1IC0+IEI1Li4uXG4gICAgICAgIGNvbnN0IGZyZXFzID0gW2Jhc2VGcmVxLCBiYXNlRnJlcSAqIDEuNV07XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZnJlcXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxc1tpXSwgbm93ICsgaSAqIDAuMDQpO1xuICAgICAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIGkgKiAwLjA0KTtcbiAgICAgICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQyICsgaSAqIDAuMDQpO1xuICAgICAgICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICAgICAgICBnLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgICAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNCk7XG4gICAgICAgICAgICBvc2Muc3RvcChub3cgKyAwLjQ1ICsgaSAqIDAuMDQpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqIMOCbSB0aGFuaCBuaOG7i3AgdGltIGjhu5NpIGjhu5lwICsgdGlhIMSRaeG7h24gZMOibmcgY2FvIGtoaSDEkcOjIHJhID49IDIgU0NBVFRFUiB2w6AgY8OhYyBj4buZdCBzYXUgcsahaSBjaOG6rW0gKi9cbiAgICBwdWJsaWMgc3RhdGljIHBsYXlTY2F0dGVyVGVhc2VQdWxzZSh0ZWFzZVN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBjdHggPSBXZXN0ZXJuQXVkaW9TeW50aC5nZXRDdHgoKTtcbiAgICAgICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICAgICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAvLyAxLiBOaOG7i3AgdHLhu5FuZyB0cuG6p20gaOG7k2kgaOG7mXAgKHRodW1wLXRodW1wKVxuICAgICAgICBmb3IgKGxldCBiID0gMDsgYiA8IDI7IGIrKykge1xuICAgICAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgICAgICBjb25zdCB0ID0gbm93ICsgYiAqIDAuMTY7XG4gICAgICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExNSArIHRlYXNlU3RlcCAqIDE0LCB0KTtcbiAgICAgICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0NiwgdCArIDAuMTIpO1xuICAgICAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTksIHQpO1xuICAgICAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE0KTtcbiAgICAgICAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgICAgICAgZy5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgICAgICBvc2Muc3RvcCh0ICsgMC4xNSk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gMi4gROG6o2kgw6JtIGNhbyBuZ8OibiBydW5nIHTEg25nIGvhu4tjaCB0w61uaFxuICAgICAgICBjb25zdCBzaGltbWVyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3Qgc2cgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzaGltbWVyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBjb25zdCBmU3RhcnQgPSA0MjAgKyB0ZWFzZVN0ZXAgKiA5NTtcbiAgICAgICAgc2hpbW1lci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZlN0YXJ0LCBub3cpO1xuICAgICAgICBzaGltbWVyLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShmU3RhcnQgKiAxLjI4LCBub3cgKyAwLjQyKTtcbiAgICAgICAgc2cuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA3NSwgbm93KTtcbiAgICAgICAgc2cuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ1KTtcbiAgICAgICAgc2hpbW1lci5jb25uZWN0KHNnKTtcbiAgICAgICAgc2cuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICBzaGltbWVyLnN0YXJ0KG5vdyk7XG4gICAgICAgIHNoaW1tZXIuc3RvcChub3cgKyAwLjQ2KTtcbiAgICB9XG5cbiAgICAvKiogVGnhur9uZyBjbGljayBuw7p0IFVJIGfhu41uIHPhuq9jICovXG4gICAgcHVibGljIHN0YXRpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgY3R4ID0gV2VzdGVybkF1ZGlvU3ludGguZ2V0Q3R4KCk7XG4gICAgICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgbm93KTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICAgIGcuY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgICAgb3NjLnN0b3Aobm93ICsgMC4wNDUpO1xuICAgIH1cbn1cbiJdfQ==
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/config/SlotConfig.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, 'c18e0n6bqNP8YM6RU5om4c/', 'SlotConfig');
// scripts/config/SlotConfig.ts

"use strict";
/**
 * SlotConfig.ts
 * Cấu hình trung tâm cho tựa game "Quyết Chiến Cao Bồi" (6 Reels: 3-4-5-5-4-3 = 3600 Ways).
 * Tách biệt hoàn toàn dữ liệu cấu hình Toán học (Paytable, Tỷ lệ rơi, Hệ số nhân) và thông số View.
 */
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlotConfig = exports.JackpotTier = exports.SlotState = exports.SymbolCategory = exports.SymbolId = void 0;
/** Định danh các loại biểu tượng trong game */
var SymbolId;
(function (SymbolId) {
    // --- High Pay (Biểu tượng thưởng cao) ---
    SymbolId["BANDIT"] = "BANDIT";
    SymbolId["GUN"] = "GUN";
    SymbolId["HAT"] = "HAT";
    SymbolId["WHISKY"] = "WHISKY";
    SymbolId["BOOTS"] = "BOOTS";
    // --- Low Pay (Biểu tượng chữ cái gỗ viền đồng) ---
    SymbolId["A"] = "A";
    SymbolId["K"] = "K";
    SymbolId["Q"] = "Q";
    SymbolId["J"] = "J";
    // --- Special Symbols (Biểu tượng đặc biệt) ---
    SymbolId["WILD"] = "WILD";
    SymbolId["SCATTER"] = "SCATTER";
})(SymbolId = exports.SymbolId || (exports.SymbolId = {}));
/** Phân nhóm biểu tượng */
var SymbolCategory;
(function (SymbolCategory) {
    SymbolCategory["HIGH"] = "HIGH";
    SymbolCategory["LOW"] = "LOW";
    SymbolCategory["SPECIAL"] = "SPECIAL";
})(SymbolCategory = exports.SymbolCategory || (exports.SymbolCategory = {}));
/** Trạng thái của State Machine điều khiển luồng quay */
var SlotState;
(function (SlotState) {
    SlotState["IDLE"] = "IDLE";
    SlotState["SPINNING"] = "SPINNING";
    SlotState["EVALUATING"] = "EVALUATING";
    SlotState["EXPLODING"] = "EXPLODING";
    SlotState["CASCADING"] = "CASCADING";
    SlotState["FREE_SPIN_INTRO"] = "FREE_SPIN_INTRO";
    SlotState["BIG_WIN_PRESENT"] = "BIG_WIN_PRESENT";
})(SlotState = exports.SlotState || (exports.SlotState = {}));
/** Các bậc Jackpot trên đỉnh màn hình */
var JackpotTier;
(function (JackpotTier) {
    JackpotTier["GRAND"] = "GRAND";
    JackpotTier["MAJOR"] = "MAJOR";
    JackpotTier["MINOR"] = "MINOR";
    JackpotTier["MINI"] = "MINI";
})(JackpotTier = exports.JackpotTier || (exports.JackpotTier = {}));
var SlotConfig = /** @class */ (function () {
    function SlotConfig() {
    }
    /** Tính tọa độ X của cột col (0..5) so với tâm bàn quay */
    SlotConfig.getColumnCenterX = function (col) {
        var halfCols = (SlotConfig.REEL_COUNT - 1) / 2; // 2.5
        return (col - halfCols) * SlotConfig.COL_WIDTH; // -265, -159, -53, +53, +159, +265
    };
    /**
     * Tính tọa độ Y của hàng row (0..rowCount-1, tính từ dưới lên) trong cột col.
     * Nhờ căn tâm đối xứng theo từng cột (3, 4, 5, 5, 4, 3), các cột tự động xếp so le hình lục giác!
     */
    SlotConfig.getCellCenterY = function (col, row) {
        var rowCount = SlotConfig.ROW_COUNTS[col];
        var halfRows = (rowCount - 1) / 2;
        return (row - halfRows) * SlotConfig.ROW_HEIGHT;
    };
    // =========================================================================
    // 1. CẤU TRÚC BÀN QUAY 6 CỘT LỤC GIÁC (3 - 4 - 5 - 5 - 4 - 3 = 3600 WAYS)
    // =========================================================================
    SlotConfig.REEL_COUNT = 6;
    SlotConfig.ROW_COUNTS = [3, 4, 5, 5, 4, 3];
    SlotConfig.MAX_WAYS = 3 * 4 * 5 * 5 * 4 * 3; // 3600 Ways
    SlotConfig.MIN_MATCH_REELS = 3;
    /** Chỉ Cột 3 và Cột 4 (index 2, 3) mới xuất hiện biểu tượng Khung Viền Vàng */
    SlotConfig.GOLD_FRAME_COLS = [2, 3];
    /** Xác suất một biểu tượng thường ở cột 2, 3 mang Khung Viền Vàng (28%) */
    SlotConfig.GOLD_FRAME_CHANCE = 0.28;
    // =========================================================================
    // 2. THANH HỆ SỐ NHÂN LŨY TIẾN (PROGRESSIVE MULTIPLIER BAR)
    // =========================================================================
    SlotConfig.MULTIPLIERS = [
        1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024
    ];
    /** Index khởi điểm ở chế độ Quay Thường (x1) */
    SlotConfig.BASE_START_MULTIPLIER_IDX = 0;
    /** Index khởi điểm ở chế độ Free Spins (x8 - chuẩn cao bồi săn thưởng kịch tính!) */
    SlotConfig.FREESPIN_START_MULTIPLIER_IDX = 3;
    // =========================================================================
    // 3. CẤU HÌNH SCATTER & FREE SPINS & FEATURE BUY
    // =========================================================================
    SlotConfig.SCATTER_TRIGGER_COUNT = 3;
    SlotConfig.BASE_FREE_SPINS = 10;
    SlotConfig.EXTRA_FREE_SPINS_PER_SCATTER = 2;
    /** Giá mua nhanh Feature Buy = 75x mức cược hiện tại */
    SlotConfig.FEATURE_BUY_COST_MULT = 75;
    // =========================================================================
    // 4. MỨC CƯỢC, QUY ĐỔI ĐƠN VỊ & JACKPOT
    // =========================================================================
    /** Hệ số chia cược cơ sở (Base Bet = 20 đường chuẩn Ways Slot) */
    SlotConfig.BASE_BET_DIVISOR = 20;
    SlotConfig.INITIAL_BALANCE = 10000.00;
    SlotConfig.BET_LEVELS = [
        0.40, 1.00, 2.00, 5.00, 10.00, 20.00, 50.00, 100.00
    ];
    SlotConfig.DEFAULT_BET_INDEX = 2; // 2.00
    /** Giá trị khởi tạo ( nhân theo mức cược ) của 4 hũ Jackpot */
    SlotConfig.JACKPOT_MULTIPLIERS = (_a = {},
        _a[JackpotTier.GRAND] = 5000,
        _a[JackpotTier.MAJOR] = 1000,
        _a[JackpotTier.MINOR] = 250,
        _a[JackpotTier.MINI] = 50,
        _a);
    // =========================================================================
    // 5. DANH SÁCH BIỂU TƯỢNG & BẢNG TRẢ THƯỞNG (PAYTABLE)
    // =========================================================================
    SlotConfig.PAYABLE_SYMBOLS = [
        SymbolId.BANDIT,
        SymbolId.GUN,
        SymbolId.HAT,
        SymbolId.WHISKY,
        SymbolId.BOOTS,
        SymbolId.A,
        SymbolId.K,
        SymbolId.Q,
        SymbolId.J,
    ];
    SlotConfig.SYMBOLS = (_b = {},
        _b[SymbolId.BANDIT] = {
            id: SymbolId.BANDIT,
            nameVi: 'Cao Bồi Bịt Mặt',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_bandit',
            weight: 20,
            payouts: { 3: 10, 4: 25, 5: 40, 6: 50 },
            glowColorHex: '#FF4D2E',
        },
        _b[SymbolId.GUN] = {
            id: SymbolId.GUN,
            nameVi: 'Súng Lục Rulo',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_gun',
            weight: 26,
            payouts: { 3: 8, 4: 20, 5: 30, 6: 40 },
            glowColorHex: '#FFB84D',
        },
        _b[SymbolId.HAT] = {
            id: SymbolId.HAT,
            nameVi: 'Mũ Cao Bồi',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_hat',
            weight: 32,
            payouts: { 3: 6, 4: 15, 5: 25, 6: 30 },
            glowColorHex: '#D16BFF',
        },
        _b[SymbolId.WHISKY] = {
            id: SymbolId.WHISKY,
            nameVi: 'Rượu Whisky',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_whisky',
            weight: 36,
            payouts: { 3: 5, 4: 10, 5: 15, 6: 20 },
            glowColorHex: '#FF9A2E',
        },
        _b[SymbolId.BOOTS] = {
            id: SymbolId.BOOTS,
            nameVi: 'Ủng Cựa Vàng',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_boots',
            weight: 38,
            payouts: { 3: 5, 4: 10, 5: 15, 6: 20 },
            glowColorHex: '#FFD257',
        },
        _b[SymbolId.A] = {
            id: SymbolId.A,
            nameVi: 'Chữ A',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_a',
            weight: 54,
            payouts: { 3: 2, 4: 4, 5: 6, 6: 10 },
            glowColorHex: '#FFE066',
        },
        _b[SymbolId.K] = {
            id: SymbolId.K,
            nameVi: 'Chữ K',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_k',
            weight: 56,
            payouts: { 3: 2, 4: 4, 5: 6, 6: 10 },
            glowColorHex: '#FF5C5C',
        },
        _b[SymbolId.Q] = {
            id: SymbolId.Q,
            nameVi: 'Chữ Q',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_q',
            weight: 62,
            payouts: { 3: 1, 4: 2, 5: 4, 6: 6 },
            glowColorHex: '#9CD67D',
        },
        _b[SymbolId.J] = {
            id: SymbolId.J,
            nameVi: 'Chữ J',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_j',
            weight: 64,
            payouts: { 3: 1, 4: 2, 5: 4, 6: 6 },
            glowColorHex: '#7CC6FE',
        },
        _b[SymbolId.WILD] = {
            id: SymbolId.WILD,
            nameVi: 'Nữ Cảnh Sát WILD',
            category: SymbolCategory.SPECIAL,
            resourcePath: 'symbols/sym_wild',
            weight: 10,
            payouts: {},
            glowColorHex: '#FFF078',
        },
        _b[SymbolId.SCATTER] = {
            id: SymbolId.SCATTER,
            nameVi: 'Kho Vàng SCATTER',
            category: SymbolCategory.SPECIAL,
            resourcePath: 'symbols/sym_scatter',
            weight: 7,
            payouts: {},
            glowColorHex: '#FFD700',
        },
        _b);
    // =========================================================================
    // 6. THÔNG SỐ TỌA ĐỘ HIỂN THỊ (VIEW GEOMETRY - MÀN HÌNH DỌC 720x1280)
    // =========================================================================
    SlotConfig.DESIGN_WIDTH = 720;
    SlotConfig.DESIGN_HEIGHT = 1280;
    /** Kích thước mỗi ô biểu tượng trên bàn quay lục giác */
    SlotConfig.COL_WIDTH = 106;
    SlotConfig.ROW_HEIGHT = 106;
    SlotConfig.SYMBOL_VISUAL_SIZE = 98;
    /** Tọa độ Y tâm bàn quay lục giác trên Canvas (720x1280) */
    SlotConfig.BOARD_CENTER_Y = 46;
    /**
     * Đỉnh đa giác lục giác cắt Mask (khớp khít 6 cột 3-4-5-5-4-3, mỗi cột rộng 106px, cao 106px/ô):
     * Cột 0,5 cao 318px (+-159); Cột 1,4 cao 424px (+-212); Cột 2,3 cao 530px (+-265)
     */
    SlotConfig.HEX_STENCIL_POINTS = [
        { x: -106, y: 267 },
        { x: 106, y: 267 },
        { x: 318, y: 161 },
        { x: 318, y: -161 },
        { x: 106, y: -267 },
        { x: -106, y: -267 },
        { x: -318, y: -161 },
        { x: -318, y: 161 },
    ];
    // =========================================================================
    // 7. THỜI GIAN CHUYỂN ĐỘNG TWEEN (NORMAL vs TURBO)
    // =========================================================================
    SlotConfig.TIMING = {
        NORMAL: {
            dropOutDuration: 0.22,
            spinDropDuration: 0.34,
            reelStaggerDelay: 0.065,
            winHighlightHold: 0.42,
            explodeDuration: 0.34,
            cascadeFallDuration: 0.28,
            multiplierSlideDuration: 0.28,
        },
        TURBO: {
            dropOutDuration: 0.10,
            spinDropDuration: 0.16,
            reelStaggerDelay: 0.022,
            winHighlightHold: 0.18,
            explodeDuration: 0.18,
            cascadeFallDuration: 0.14,
            multiplierSlideDuration: 0.14,
        },
    };
    return SlotConfig;
}());
exports.SlotConfig = SlotConfig;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcY29uZmlnXFxTbG90Q29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7OztHQUlHOzs7O0FBRUgsK0NBQStDO0FBQy9DLElBQVksUUFpQlg7QUFqQkQsV0FBWSxRQUFRO0lBQ2hCLDJDQUEyQztJQUMzQyw2QkFBa0IsQ0FBQTtJQUNsQix1QkFBZSxDQUFBO0lBQ2YsdUJBQWUsQ0FBQTtJQUNmLDZCQUFrQixDQUFBO0lBQ2xCLDJCQUFpQixDQUFBO0lBRWpCLG9EQUFvRDtJQUNwRCxtQkFBYSxDQUFBO0lBQ2IsbUJBQWEsQ0FBQTtJQUNiLG1CQUFhLENBQUE7SUFDYixtQkFBYSxDQUFBO0lBRWIsZ0RBQWdEO0lBQ2hELHlCQUFnQixDQUFBO0lBQ2hCLCtCQUFtQixDQUFBO0FBQ3ZCLENBQUMsRUFqQlcsUUFBUSxHQUFSLGdCQUFRLEtBQVIsZ0JBQVEsUUFpQm5CO0FBRUQsMkJBQTJCO0FBQzNCLElBQVksY0FJWDtBQUpELFdBQVksY0FBYztJQUN0QiwrQkFBZ0IsQ0FBQTtJQUNoQiw2QkFBZSxDQUFBO0lBQ2YscUNBQW1CLENBQUE7QUFDdkIsQ0FBQyxFQUpXLGNBQWMsR0FBZCxzQkFBYyxLQUFkLHNCQUFjLFFBSXpCO0FBRUQseURBQXlEO0FBQ3pELElBQVksU0FRWDtBQVJELFdBQVksU0FBUztJQUNqQiwwQkFBeUIsQ0FBQTtJQUN6QixrQ0FBNkIsQ0FBQTtJQUM3QixzQ0FBK0IsQ0FBQTtJQUMvQixvQ0FBOEIsQ0FBQTtJQUM5QixvQ0FBOEIsQ0FBQTtJQUM5QixnREFBb0MsQ0FBQTtJQUNwQyxnREFBb0MsQ0FBQTtBQUN4QyxDQUFDLEVBUlcsU0FBUyxHQUFULGlCQUFTLEtBQVQsaUJBQVMsUUFRcEI7QUFFRCx5Q0FBeUM7QUFDekMsSUFBWSxXQUtYO0FBTEQsV0FBWSxXQUFXO0lBQ25CLDhCQUFlLENBQUE7SUFDZiw4QkFBZSxDQUFBO0lBQ2YsOEJBQWUsQ0FBQTtJQUNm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QUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxHQUFHLEVBQUU7UUFDcEIsRUFBRSxDQUFDLEVBQUcsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDLEdBQUcsRUFBRTtRQUNwQixFQUFFLENBQUMsRUFBRSxDQUFDLEdBQUcsRUFBRSxDQUFDLEVBQUUsQ0FBQyxHQUFHLEVBQUU7UUFDcEIsRUFBRSxDQUFDLEVBQUUsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxFQUFFLENBQUMsR0FBRyxFQUFFO1FBQ3BCLEVBQUUsQ0FBQyxFQUFFLENBQUMsR0FBRyxFQUFFLENBQUMsRUFBRyxHQUFHLEVBQUU7S0FDdkIsQ0FBQztJQUVGLDRFQUE0RTtJQUM1RSxtREFBbUQ7SUFDbkQsNEVBQTRFO0lBQ3JELGlCQUFNLEdBQUc7UUFDNUIsTUFBTSxFQUFFO1lBQ0osZUFBZSxFQUFFLElBQUk7WUFDckIsZ0JBQWdCLEVBQUUsSUFBSTtZQUN0QixnQkFBZ0IsRUFBRSxLQUFLO1lBQ3ZCLGdCQUFnQixFQUFFLElBQUk7WUFDdEIsZUFBZSxFQUFFLElBQUk7WUFDckIsbUJBQW1CLEVBQUUsSUFBSTtZQUN6Qix1QkFBdUIsRUFBRSxJQUFJO1NBQ2hDO1FBQ0QsS0FBSyxFQUFFO1lBQ0gsZUFBZSxFQUFFLElBQUk7WUFDckIsZ0JBQWdCLEVBQUUsSUFBSTtZQUN0QixnQkFBZ0IsRUFBRSxLQUFLO1lBQ3ZCLGdCQUFnQixFQUFFLElBQUk7WUFDdEIsZUFBZSxFQUFFLElBQUk7WUFDckIsbUJBQW1CLEVBQUUsSUFBSTtZQUN6Qix1QkFBdUIsRUFBRSxJQUFJO1NBQ2hDO0tBQ0osQ0FBQztJQWlCTixpQkFBQztDQTlPRCxBQThPQyxJQUFBO0FBOU9ZLGdDQUFVIiwiZmlsZSI6IiIsInNvdXJjZVJvb3QiOiIvIiwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBTbG90Q29uZmlnLnRzXG4gKiBD4bqldSBow6xuaCB0cnVuZyB0w6JtIGNobyB04buxYSBnYW1lIFwiUXV54bq/dCBDaGnhur9uIENhbyBC4buTaVwiICg2IFJlZWxzOiAzLTQtNS01LTQtMyA9IDM2MDAgV2F5cykuXG4gKiBUw6FjaCBiaeG7h3QgaG/DoG4gdG/DoG4gZOG7ryBsaeG7h3UgY+G6pXUgaMOsbmggVG/DoW4gaOG7jWMgKFBheXRhYmxlLCBU4bu3IGzhu4cgcsahaSwgSOG7hyBz4buRIG5ow6JuKSB2w6AgdGjDtG5nIHPhu5EgVmlldy5cbiAqL1xuXG4vKiogxJDhu4tuaCBkYW5oIGPDoWMgbG/huqFpIGJp4buDdSB0xrDhu6NuZyB0cm9uZyBnYW1lICovXG5leHBvcnQgZW51bSBTeW1ib2xJZCB7XG4gICAgLy8gLS0tIEhpZ2ggUGF5IChCaeG7g3UgdMaw4bujbmcgdGjGsOG7n25nIGNhbykgLS0tXG4gICAgQkFORElUICA9ICdCQU5ESVQnLCAgIC8vIENhbyBi4buTaSBi4buLdCBt4bq3dFxuICAgIEdVTiAgICAgPSAnR1VOJywgICAgICAvLyBTw7puZyBs4bulYyBjYW8gYuG7k2lcbiAgICBIQVQgICAgID0gJ0hBVCcsICAgICAgLy8gTcWpIGNhbyBi4buTaVxuICAgIFdISVNLWSAgPSAnV0hJU0tZJywgICAvLyBDaGFpIHLGsOG7o3UgV2hpc2t5XG4gICAgQk9PVFMgICA9ICdCT09UUycsICAgIC8vIMSQw7RpIOG7p25nIGNhbyBi4buTaSBj4buxYSB2w6BuZ1xuXG4gICAgLy8gLS0tIExvdyBQYXkgKEJp4buDdSB0xrDhu6NuZyBjaOG7ryBjw6FpIGfhu5cgdmnhu4FuIMSR4buTbmcpIC0tLVxuICAgIEEgICAgICAgPSAnQScsXG4gICAgSyAgICAgICA9ICdLJyxcbiAgICBRICAgICAgID0gJ1EnLFxuICAgIEogICAgICAgPSAnSicsXG5cbiAgICAvLyAtLS0gU3BlY2lhbCBTeW1ib2xzIChCaeG7g3UgdMaw4bujbmcgxJHhurdjIGJp4buHdCkgLS0tXG4gICAgV0lMRCAgICA9ICdXSUxEJywgICAgIC8vIE7hu68gY+G6o25oIHPDoXQgdHLGsOG7n25nIFdpbGQgKHRoYXkgdGjhur8gbeG7jWkgYmnhu4N1IHTGsOG7o25nIHRy4burIFNjYXR0ZXIpXG4gICAgU0NBVFRFUiA9ICdTQ0FUVEVSJywgIC8vIFRo4buPaSB2w6BuZyAvIFLGsMahbmcgdsOgbmcgU2NhdHRlciAoMysga8OtY2ggaG/huqF0IEZyZWUgU3BpbnMpXG59XG5cbi8qKiBQaMOibiBuaMOzbSBiaeG7g3UgdMaw4bujbmcgKi9cbmV4cG9ydCBlbnVtIFN5bWJvbENhdGVnb3J5IHtcbiAgICBISUdIICAgID0gJ0hJR0gnLFxuICAgIExPVyAgICAgPSAnTE9XJyxcbiAgICBTUEVDSUFMID0gJ1NQRUNJQUwnLFxufVxuXG4vKiogVHLhuqFuZyB0aMOhaSBj4bunYSBTdGF0ZSBNYWNoaW5lIMSRaeG7gXUga2hp4buDbiBsdeG7k25nIHF1YXkgKi9cbmV4cG9ydCBlbnVtIFNsb3RTdGF0ZSB7XG4gICAgSURMRSAgICAgICAgICAgICA9ICdJRExFJywgICAgICAgICAgICAgLy8gxJBhbmcgY2jhu50gbmfGsOG7nWkgY2jGoWkgbmjhuqVuIFNQSU5cbiAgICBTUElOTklORyAgICAgICAgID0gJ1NQSU5OSU5HJywgICAgICAgICAvLyA2IGPhu5l0IMSRYW5nIHF1YXkgLyByxqFpIGJp4buDdSB0xrDhu6NuZyBt4bubaVxuICAgIEVWQUxVQVRJTkcgICAgICAgPSAnRVZBTFVBVElORycsICAgICAgIC8vIMSQYW5nIHF1w6l0IHRodeG6rXQgdG/DoW4gMzYwMCBXYXlzXG4gICAgRVhQTE9ESU5HICAgICAgICA9ICdFWFBMT0RJTkcnLCAgICAgICAgLy8gxJBhbmcgcGjDoXQgaGnhu4d1IOG7qW5nIG7hu5UgJiBiaeG6v24gaMOsbmggS2h1bmcgVsOgbmcgLT4gV0lMRFxuICAgIENBU0NBRElORyAgICAgICAgPSAnQ0FTQ0FESU5HJywgICAgICAgIC8vIEPDoWMgYmnhu4N1IHTGsOG7o25nIHBow61hIHRyw6puIHLGoWkgeHXhu5FuZyBs4bqlcCBjaOG7lyB0cuG7kW5nIChHcmF2aXR5IFR3ZWVuKVxuICAgIEZSRUVfU1BJTl9JTlRSTyAgPSAnRlJFRV9TUElOX0lOVFJPJywgIC8vIEhp4buHdSDhu6luZyBrw61jaCBob+G6oXQgdsOybmcgcXVheSBtaeG7hW4gcGjDrVxuICAgIEJJR19XSU5fUFJFU0VOVCAgPSAnQklHX1dJTl9QUkVTRU5UJywgIC8vIEhp4buDbiB0aOG7iyBi4bqjbmcgdGjhuq9uZyBs4bubbiAoQmlnIC8gTWVnYSAvIFN1cGVyIE1lZ2EgV2luKVxufVxuXG4vKiogQ8OhYyBi4bqtYyBKYWNrcG90IHRyw6puIMSR4buJbmggbcOgbiBow6xuaCAqL1xuZXhwb3J0IGVudW0gSmFja3BvdFRpZXIge1xuICAgIEdSQU5EID0gJ0dSQU5EJyxcbiAgICBNQUpPUiA9ICdNQUpPUicsXG4gICAgTUlOT1IgPSAnTUlOT1InLFxuICAgIE1JTkkgID0gJ01JTkknLFxufVxuXG4vKiogQ+G6pXUgaMOsbmggY2hpIHRp4bq/dCBjaG8gdOG7q25nIGxv4bqhaSBiaeG7g3UgdMaw4bujbmcgKi9cbmV4cG9ydCBpbnRlcmZhY2UgSVN5bWJvbERlZiB7XG4gICAgcmVhZG9ubHkgaWQ6IFN5bWJvbElkO1xuICAgIHJlYWRvbmx5IG5hbWVWaTogc3RyaW5nO1xuICAgIHJlYWRvbmx5IGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeTtcbiAgICAvKiogxJDGsOG7nW5nIGThuqtuIHTGsMahbmcgxJHhu5FpIHRyb25nIHRoxrAgbeG7pWMgYXNzZXRzL3Jlc291cmNlcy8gKGTDuW5nIGNobyBjYy5yZXNvdXJjZXMubG9hZCkgKi9cbiAgICByZWFkb25seSByZXNvdXJjZVBhdGg6IHN0cmluZztcbiAgICAvKiogVHLhu41uZyBz4buRIHh14bqldCBoaeG7h24gbmfhuqt1IG5oacOqbiB0csOqbiBjdeG7mW4gcXVheSAoY8OgbmcgbOG7m24gY8OgbmcgZOG7hSByYSkgKi9cbiAgICByZWFkb25seSB3ZWlnaHQ6IG51bWJlcjtcbiAgICAvKiogQuG6o25nIHRy4bqjIHRoxrDhu59uZyB0aGVvIHPhu5EgY+G7mXQgbGnDqm4gdGnhur9wIGto4bubcCAoMywgNCwgNSwgNiBj4buZdCkgKi9cbiAgICByZWFkb25seSBwYXlvdXRzOiB7IHJlYWRvbmx5IFtyZWVsQ291bnQ6IG51bWJlcl06IG51bWJlciB9O1xuICAgIC8qKiBNw6B1IMOhbmggc8OhbmcgY2jhu6cgxJHhuqFvIGtoaSBu4buVIGjhuqF0IChQYXJ0aWNsZSBWRlgpICovXG4gICAgcmVhZG9ubHkgZ2xvd0NvbG9ySGV4OiBzdHJpbmc7XG59XG5cbi8qKiBE4buvIGxp4buHdSBsb2dpYyBj4bunYSAxIMO0IHRyw6puIGzGsOG7m2kgYsOgbiBxdWF5IDJEICovXG5leHBvcnQgaW50ZXJmYWNlIElHcmlkQ2VsbCB7XG4gICAgLyoqIElEIGR1eSBuaOG6pXQgY+G7p2EgdOG7q25nIGzGsOG7o3Qgc2luaCDDtCBnacO6cCDEkeG7k25nIGLhu5kgTG9naWMgPC0+IE5vZGUgVmlldyAqL1xuICAgIHVpZDogbnVtYmVyO1xuICAgIHN5bWJvbElkOiBTeW1ib2xJZDtcbiAgICAvKiogQ+G7nSDEkcOhbmggZOG6pXUgw7QgY8OzIEtodW5nIFZp4buBbiBWw6BuZyAoY2jhu4kgeHXhuqV0IGhp4buHbiDhu58gQ+G7mXQgMyAmIEPhu5l0IDQgLT4gaW5kZXggMiwgMykgKi9cbiAgICBpc0dvbGRGcmFtZWQ6IGJvb2xlYW47XG59XG5cbi8qKiBU4buNYSDEkeG7mSBj4buZdCB2w6AgaMOgbmcgdHLDqm4gbeG6o25nIDJEICovXG5leHBvcnQgaW50ZXJmYWNlIElDZWxsQ29vcmQge1xuICAgIHJlYWRvbmx5IGNvbDogbnVtYmVyOyAvLyAwLi41XG4gICAgcmVhZG9ubHkgcm93OiBudW1iZXI7IC8vIDAuLihST1dfQ09VTlRTW2NvbF0tMSksIHTDrW5oIHThu6sgZMaw4bubaSBsw6puICgwIGzDoCBow6BuZyDEkcOheSwgcm93IGzhu5tuIOG7nyB0csOqbilcbn1cblxuLyoqIENoaSB0aeG6v3QgMSDEkcaw4budbmcgYmnhu4N1IHTGsOG7o25nIHRo4bqvbmcgKi9cbmV4cG9ydCBpbnRlcmZhY2UgSVdheVdpbkRldGFpbCB7XG4gICAgcmVhZG9ubHkgc3ltYm9sSWQ6IFN5bWJvbElkO1xuICAgIC8qKiBT4buRIGPhu5l0IGxpw6puIHRp4bq/cCB0w61uaCB04burIGPhu5l0IDAgKHThu5FpIHRoaeG7g3UgMywgdOG7kWkgxJFhIDYpICovXG4gICAgcmVhZG9ubHkgbWF0Y2hlZFJlZWxzOiBudW1iZXI7XG4gICAgLyoqIFPhu5EgxJHGsOG7nW5nIHRo4bqvbmcgKFdheXMpID0gdMOtY2ggc+G7kSBsxrDhu6NuZyBiaeG7g3UgdMaw4bujbmcga2jhu5twIHRyw6puIHThu6tuZyBj4buZdCAqL1xuICAgIHJlYWRvbmx5IHdheXNDb3VudDogbnVtYmVyO1xuICAgIC8qKiBI4buHIHPhu5EgdHLhuqMgdGjGsOG7n25nIGfhu5FjIHRyYSB04burIFBBWVRBQkxFICovXG4gICAgcmVhZG9ubHkgcGF5dGFibGVPZGRzOiBudW1iZXI7XG4gICAgLyoqIFRp4buBbiB0aOG6r25nIGfhu5FjIHRyxrDhu5tjIGtoaSBuaMOibiB0aGFuaCBNdWx0aXBsaWVyICovXG4gICAgcmVhZG9ubHkgYmFzZVdpbkFtb3VudDogbnVtYmVyO1xuICAgIC8qKiBUaeG7gW4gdGjhuq9uZyB0aOG7sWMgbmjhuq1uIHNhdSBraGkgbmjDom4gQ3VycmVudE11bHRpcGxpZXIgKi9cbiAgICByZWFkb25seSBtdWx0aXBsaWVkV2luQW1vdW50OiBudW1iZXI7XG4gICAgLyoqIERhbmggc8OhY2ggdOG7jWEgxJHhu5kgY8OhYyDDtCB0aGFtIGdpYSB2w6BvIHThu5UgaOG7o3AgdGjhuq9uZyBj4bunYSBiaeG7g3UgdMaw4bujbmcgbsOgeSAqL1xuICAgIHJlYWRvbmx5IHdpbm5pbmdDZWxsczogSUNlbGxDb29yZFtdO1xufVxuXG4vKiogS+G6v3QgcXXhuqMgdHLhuqMgduG7gSBj4bunYSBt4buZdCBs4bqnbiBxdcOpdCBiw6BuIGPhu50gV2F5c0V2YWx1YXRvciAqL1xuZXhwb3J0IGludGVyZmFjZSBJRXZhbHVhdGlvblJlc3VsdCB7XG4gICAgcmVhZG9ubHkgaGFzV2luOiBib29sZWFuO1xuICAgIC8qKiBEYW5oIHPDoWNoIGNoaSB0aeG6v3QgdOG7q25nIGJp4buDdSB0xrDhu6NuZyB0aOG6r25nICovXG4gICAgcmVhZG9ubHkgd2luRGV0YWlsczogSVdheVdpbkRldGFpbFtdO1xuICAgIC8qKiBU4bqldCBj4bqjIGPDoWMgw7QgdGjhuq9uZyBraMO0bmfguIvguYnguLMgbmhhdSAoZMO5bmcgxJHhu4MgYuG6rXQga2h1bmcgc8OhbmcgSGlnaGxpZ2h0KSAqL1xuICAgIHJlYWRvbmx5IGFsbFdpbm5pbmdDZWxsczogSUNlbGxDb29yZFtdO1xuICAgIC8qKiBDw6FjIMO0IHRo4bqvbmcgdGjGsOG7nW5nIHPhur0gTuG7lCBUVU5HIHbDoCBiaeG6v24gbeG6pXQga2jhu49pIGzGsOG7m2kgKi9cbiAgICByZWFkb25seSBleHBsb2RlQ2VsbHM6IElDZWxsQ29vcmRbXTtcbiAgICAvKiogQ8OhYyDDtCB0aOG6r25nIGPDsyBLaHVuZyBWaeG7gW4gVsOgbmcgKOG7nyBj4buZdCAyLCAzKSBLSMOUTkcgYmnhur9uIG3huqV0IG3DoCBiaeG6v24gaMOsbmggdGjDoG5oIFdJTEQgKi9cbiAgICByZWFkb25seSBnb2xkVG9XaWxkQ2VsbHM6IElDZWxsQ29vcmRbXTtcbiAgICAvKiogSOG7hyBz4buRIG5ow6JuIMOhcCBk4bulbmcgdOG6oWkgYsaw4bubYyBu4buVIGhp4buHbiB04bqhaSAqL1xuICAgIHJlYWRvbmx5IGFwcGxpZWRNdWx0aXBsaWVyOiBudW1iZXI7XG4gICAgLyoqIFThu5VuZyDEkWnhu4NtIHRo4bqvbmcgZ+G7kWMgKGNoxrBhIG5ow6JuIE11bHRpcGxpZXIpICovXG4gICAgcmVhZG9ubHkgdG90YWxCYXNlV2luOiBudW1iZXI7XG4gICAgLyoqIFThu5VuZyDEkWnhu4NtIHRo4bqvbmcgc2F1IGtoaSBuaMOibiBNdWx0aXBsaWVyIGPhu6dhIGzGsOG7o3QgbuG7lSBuw6B5ICovXG4gICAgcmVhZG9ubHkgdG90YWxNdWx0aXBsaWVkV2luOiBudW1iZXI7XG4gICAgLyoqIERhbmggc8OhY2ggY8OhYyDDtCBjaOG7qWEgU0NBVFRFUiB0csOqbiB0b8OgbiBiw6BuIGPhu50gKi9cbiAgICByZWFkb25seSBzY2F0dGVyQ2VsbHM6IElDZWxsQ29vcmRbXTtcbiAgICAvKiogU+G7kSB2w7JuZyBxdWF5IG1p4buFbiBwaMOtIGvDrWNoIGhv4bqhdCDEkcaw4bujYyAoMCBu4bq/dSA8IDMgU2NhdHRlcikgKi9cbiAgICByZWFkb25seSB0cmlnZ2VyZWRGcmVlU3BpbnM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFNsb3RDb25maWcge1xuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyAxLiBD4bqkVSBUUsOaQyBCw4BOIFFVQVkgNiBD4buYVCBM4bukQyBHScOBQyAoMyAtIDQgLSA1IC0gNSAtIDQgLSAzID0gMzYwMCBXQVlTKVxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IFJFRUxfQ09VTlQ6IG51bWJlciA9IDY7XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBST1dfQ09VTlRTOiByZWFkb25seSBudW1iZXJbXSA9IFszLCA0LCA1LCA1LCA0LCAzXTtcbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IE1BWF9XQVlTOiBudW1iZXIgPSAzICogNCAqIDUgKiA1ICogNCAqIDM7IC8vIDM2MDAgV2F5c1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgTUlOX01BVENIX1JFRUxTOiBudW1iZXIgPSAzO1xuXG4gICAgLyoqIENo4buJIEPhu5l0IDMgdsOgIEPhu5l0IDQgKGluZGV4IDIsIDMpIG3hu5tpIHh14bqldCBoaeG7h24gYmnhu4N1IHTGsOG7o25nIEtodW5nIFZp4buBbiBWw6BuZyAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgR09MRF9GUkFNRV9DT0xTOiByZWFkb25seSBudW1iZXJbXSA9IFsyLCAzXTtcbiAgICAvKiogWMOhYyBzdeG6pXQgbeG7mXQgYmnhu4N1IHTGsOG7o25nIHRoxrDhu51uZyDhu58gY+G7mXQgMiwgMyBtYW5nIEtodW5nIFZp4buBbiBWw6BuZyAoMjglKSAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgR09MRF9GUkFNRV9DSEFOQ0U6IG51bWJlciA9IDAuMjg7XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gMi4gVEhBTkggSOG7hiBT4buQIE5Iw4JOIEzFqFkgVEnhur5OIChQUk9HUkVTU0lWRSBNVUxUSVBMSUVSIEJBUilcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBNVUxUSVBMSUVSUzogcmVhZG9ubHkgbnVtYmVyW10gPSBbXG4gICAgICAgIDEsIDIsIDQsIDgsIDE2LCAzMiwgNjQsIDEyOCwgMjU2LCA1MTIsIDEwMjRcbiAgICBdO1xuICAgIC8qKiBJbmRleCBraOG7n2kgxJFp4buDbSDhu58gY2jhur8gxJHhu5kgUXVheSBUaMaw4budbmcgKHgxKSAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgQkFTRV9TVEFSVF9NVUxUSVBMSUVSX0lEWDogbnVtYmVyID0gMDtcbiAgICAvKiogSW5kZXgga2jhu59pIMSRaeG7g20g4bufIGNo4bq/IMSR4buZIEZyZWUgU3BpbnMgKHg4IC0gY2h14bqpbiBjYW8gYuG7k2kgc8SDbiB0aMaw4bufbmcga+G7i2NoIHTDrW5oISkgKi9cbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IEZSRUVTUElOX1NUQVJUX01VTFRJUExJRVJfSURYOiBudW1iZXIgPSAzO1xuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIDMuIEPhuqRVIEjDjE5IIFNDQVRURVIgJiBGUkVFIFNQSU5TICYgRkVBVFVSRSBCVVlcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBTQ0FUVEVSX1RSSUdHRVJfQ09VTlQ6IG51bWJlciA9IDM7XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBCQVNFX0ZSRUVfU1BJTlM6IG51bWJlciA9IDEwO1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgRVhUUkFfRlJFRV9TUElOU19QRVJfU0NBVFRFUjogbnVtYmVyID0gMjtcbiAgICAvKiogR2nDoSBtdWEgbmhhbmggRmVhdHVyZSBCdXkgPSA3NXggbeG7qWMgY8aw4bujYyBoaeG7h24gdOG6oWkgKi9cbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IEZFQVRVUkVfQlVZX0NPU1RfTVVMVDogbnVtYmVyID0gNzU7XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gNC4gTeG7qEMgQ8av4buiQywgUVVZIMSQ4buUSSDEkMagTiBW4buKICYgSkFDS1BPVFxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvKiogSOG7hyBz4buRIGNoaWEgY8aw4bujYyBjxqEgc+G7nyAoQmFzZSBCZXQgPSAyMCDEkcaw4budbmcgY2h14bqpbiBXYXlzIFNsb3QpICovXG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBCQVNFX0JFVF9ESVZJU09SOiBudW1iZXIgPSAyMDtcbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IElOSVRJQUxfQkFMQU5DRTogbnVtYmVyID0gMTAwMDAuMDA7XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBCRVRfTEVWRUxTOiByZWFkb25seSBudW1iZXJbXSA9IFtcbiAgICAgICAgMC40MCwgMS4wMCwgMi4wMCwgNS4wMCwgMTAuMDAsIDIwLjAwLCA1MC4wMCwgMTAwLjAwXG4gICAgXTtcbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IERFRkFVTFRfQkVUX0lOREVYOiBudW1iZXIgPSAyOyAvLyAyLjAwXG5cbiAgICAvKiogR2nDoSB0cuG7iyBraOG7n2kgdOG6oW8gKCBuaMOibiB0aGVvIG3hu6ljIGPGsOG7o2MgKSBj4bunYSA0IGjFqSBKYWNrcG90ICovXG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBKQUNLUE9UX01VTFRJUExJRVJTOiBSZWFkb25seTxSZWNvcmQ8SmFja3BvdFRpZXIsIG51bWJlcj4+ID0ge1xuICAgICAgICBbSmFja3BvdFRpZXIuR1JBTkRdOiA1MDAwLFxuICAgICAgICBbSmFja3BvdFRpZXIuTUFKT1JdOiAxMDAwLFxuICAgICAgICBbSmFja3BvdFRpZXIuTUlOT1JdOiAyNTAsXG4gICAgICAgIFtKYWNrcG90VGllci5NSU5JXTogIDUwLFxuICAgIH07XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gNS4gREFOSCBTw4FDSCBCSeG7glUgVMav4buiTkcgJiBC4bqiTkcgVFLhuqIgVEjGr+G7nk5HIChQQVlUQUJMRSlcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBQQVlBQkxFX1NZTUJPTFM6IHJlYWRvbmx5IFN5bWJvbElkW10gPSBbXG4gICAgICAgIFN5bWJvbElkLkJBTkRJVCxcbiAgICAgICAgU3ltYm9sSWQuR1VOLFxuICAgICAgICBTeW1ib2xJZC5IQVQsXG4gICAgICAgIFN5bWJvbElkLldISVNLWSxcbiAgICAgICAgU3ltYm9sSWQuQk9PVFMsXG4gICAgICAgIFN5bWJvbElkLkEsXG4gICAgICAgIFN5bWJvbElkLkssXG4gICAgICAgIFN5bWJvbElkLlEsXG4gICAgICAgIFN5bWJvbElkLkosXG4gICAgXTtcblxuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgU1lNQk9MUzogUmVhZG9ubHk8UmVjb3JkPFN5bWJvbElkLCBJU3ltYm9sRGVmPj4gPSB7XG4gICAgICAgIFtTeW1ib2xJZC5CQU5ESVRdOiB7XG4gICAgICAgICAgICBpZDogU3ltYm9sSWQuQkFORElULFxuICAgICAgICAgICAgbmFtZVZpOiAnQ2FvIELhu5NpIELhu4t0IE3hurd0JyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeS5ISUdILFxuICAgICAgICAgICAgcmVzb3VyY2VQYXRoOiAnc3ltYm9scy9zeW1fYmFuZGl0JyxcbiAgICAgICAgICAgIHdlaWdodDogMjAsXG4gICAgICAgICAgICBwYXlvdXRzOiB7IDM6IDEwLCA0OiAyNSwgNTogNDAsIDY6IDUwIH0sXG4gICAgICAgICAgICBnbG93Q29sb3JIZXg6ICcjRkY0RDJFJyxcbiAgICAgICAgfSxcbiAgICAgICAgW1N5bWJvbElkLkdVTl06IHtcbiAgICAgICAgICAgIGlkOiBTeW1ib2xJZC5HVU4sXG4gICAgICAgICAgICBuYW1lVmk6ICdTw7puZyBM4bulYyBSdWxvJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeS5ISUdILFxuICAgICAgICAgICAgcmVzb3VyY2VQYXRoOiAnc3ltYm9scy9zeW1fZ3VuJyxcbiAgICAgICAgICAgIHdlaWdodDogMjYsXG4gICAgICAgICAgICBwYXlvdXRzOiB7IDM6IDgsIDQ6IDIwLCA1OiAzMCwgNjogNDAgfSxcbiAgICAgICAgICAgIGdsb3dDb2xvckhleDogJyNGRkI4NEQnLFxuICAgICAgICB9LFxuICAgICAgICBbU3ltYm9sSWQuSEFUXToge1xuICAgICAgICAgICAgaWQ6IFN5bWJvbElkLkhBVCxcbiAgICAgICAgICAgIG5hbWVWaTogJ03FqSBDYW8gQuG7k2knLFxuICAgICAgICAgICAgY2F0ZWdvcnk6IFN5bWJvbENhdGVnb3J5LkhJR0gsXG4gICAgICAgICAgICByZXNvdXJjZVBhdGg6ICdzeW1ib2xzL3N5bV9oYXQnLFxuICAgICAgICAgICAgd2VpZ2h0OiAzMixcbiAgICAgICAgICAgIHBheW91dHM6IHsgMzogNiwgNDogMTUsIDU6IDI1LCA2OiAzMCB9LFxuICAgICAgICAgICAgZ2xvd0NvbG9ySGV4OiAnI0QxNkJGRicsXG4gICAgICAgIH0sXG4gICAgICAgIFtTeW1ib2xJZC5XSElTS1ldOiB7XG4gICAgICAgICAgICBpZDogU3ltYm9sSWQuV0hJU0tZLFxuICAgICAgICAgICAgbmFtZVZpOiAnUsaw4bujdSBXaGlza3knLFxuICAgICAgICAgICAgY2F0ZWdvcnk6IFN5bWJvbENhdGVnb3J5LkhJR0gsXG4gICAgICAgICAgICByZXNvdXJjZVBhdGg6ICdzeW1ib2xzL3N5bV93aGlza3knLFxuICAgICAgICAgICAgd2VpZ2h0OiAzNixcbiAgICAgICAgICAgIHBheW91dHM6IHsgMzogNSwgNDogMTAsIDU6IDE1LCA2OiAyMCB9LFxuICAgICAgICAgICAgZ2xvd0NvbG9ySGV4OiAnI0ZGOUEyRScsXG4gICAgICAgIH0sXG4gICAgICAgIFtTeW1ib2xJZC5CT09UU106IHtcbiAgICAgICAgICAgIGlkOiBTeW1ib2xJZC5CT09UUyxcbiAgICAgICAgICAgIG5hbWVWaTogJ+G7pm5nIEPhu7FhIFbDoG5nJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeS5ISUdILFxuICAgICAgICAgICAgcmVzb3VyY2VQYXRoOiAnc3ltYm9scy9zeW1fYm9vdHMnLFxuICAgICAgICAgICAgd2VpZ2h0OiAzOCxcbiAgICAgICAgICAgIHBheW91dHM6IHsgMzogNSwgNDogMTAsIDU6IDE1LCA2OiAyMCB9LFxuICAgICAgICAgICAgZ2xvd0NvbG9ySGV4OiAnI0ZGRDI1NycsXG4gICAgICAgIH0sXG4gICAgICAgIFtTeW1ib2xJZC5BXToge1xuICAgICAgICAgICAgaWQ6IFN5bWJvbElkLkEsXG4gICAgICAgICAgICBuYW1lVmk6ICdDaOG7ryBBJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeS5MT1csXG4gICAgICAgICAgICByZXNvdXJjZVBhdGg6ICdzeW1ib2xzL3N5bV9hJyxcbiAgICAgICAgICAgIHdlaWdodDogNTQsXG4gICAgICAgICAgICBwYXlvdXRzOiB7IDM6IDIsIDQ6IDQsIDU6IDYsIDY6IDEwIH0sXG4gICAgICAgICAgICBnbG93Q29sb3JIZXg6ICcjRkZFMDY2JyxcbiAgICAgICAgfSxcbiAgICAgICAgW1N5bWJvbElkLktdOiB7XG4gICAgICAgICAgICBpZDogU3ltYm9sSWQuSyxcbiAgICAgICAgICAgIG5hbWVWaTogJ0No4buvIEsnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6IFN5bWJvbENhdGVnb3J5LkxPVyxcbiAgICAgICAgICAgIHJlc291cmNlUGF0aDogJ3N5bWJvbHMvc3ltX2snLFxuICAgICAgICAgICAgd2VpZ2h0OiA1NixcbiAgICAgICAgICAgIHBheW91dHM6IHsgMzogMiwgNDogNCwgNTogNiwgNjogMTAgfSxcbiAgICAgICAgICAgIGdsb3dDb2xvckhleDogJyNGRjVDNUMnLFxuICAgICAgICB9LFxuICAgICAgICBbU3ltYm9sSWQuUV06IHtcbiAgICAgICAgICAgIGlkOiBTeW1ib2xJZC5RLFxuICAgICAgICAgICAgbmFtZVZpOiAnQ2jhu68gUScsXG4gICAgICAgICAgICBjYXRlZ29yeTogU3ltYm9sQ2F0ZWdvcnkuTE9XLFxuICAgICAgICAgICAgcmVzb3VyY2VQYXRoOiAnc3ltYm9scy9zeW1fcScsXG4gICAgICAgICAgICB3ZWlnaHQ6IDYyLFxuICAgICAgICAgICAgcGF5b3V0czogeyAzOiAxLCA0OiAyLCA1OiA0LCA2OiA2IH0sXG4gICAgICAgICAgICBnbG93Q29sb3JIZXg6ICcjOUNENjdEJyxcbiAgICAgICAgfSxcbiAgICAgICAgW1N5bWJvbElkLkpdOiB7XG4gICAgICAgICAgICBpZDogU3ltYm9sSWQuSixcbiAgICAgICAgICAgIG5hbWVWaTogJ0No4buvIEonLFxuICAgICAgICAgICAgY2F0ZWdvcnk6IFN5bWJvbENhdGVnb3J5LkxPVyxcbiAgICAgICAgICAgIHJlc291cmNlUGF0aDogJ3N5bWJvbHMvc3ltX2onLFxuICAgICAgICAgICAgd2VpZ2h0OiA2NCxcbiAgICAgICAgICAgIHBheW91dHM6IHsgMzogMSwgNDogMiwgNTogNCwgNjogNiB9LFxuICAgICAgICAgICAgZ2xvd0NvbG9ySGV4OiAnIzdDQzZGRScsXG4gICAgICAgIH0sXG4gICAgICAgIFtTeW1ib2xJZC5XSUxEXToge1xuICAgICAgICAgICAgaWQ6IFN5bWJvbElkLldJTEQsXG4gICAgICAgICAgICBuYW1lVmk6ICdO4buvIEPhuqNuaCBTw6F0IFdJTEQnLFxuICAgICAgICAgICAgY2F0ZWdvcnk6IFN5bWJvbENhdGVnb3J5LlNQRUNJQUwsXG4gICAgICAgICAgICByZXNvdXJjZVBhdGg6ICdzeW1ib2xzL3N5bV93aWxkJyxcbiAgICAgICAgICAgIHdlaWdodDogMTAsIC8vIENo4buJIHF1YXkgcmEgdOG7sSBuaGnDqm4g4bufIGPDoWMgY+G7mXQgMS4uNCAoa2jDtG5nIHJhIOG7nyBj4buZdCAwKVxuICAgICAgICAgICAgcGF5b3V0czoge30sXG4gICAgICAgICAgICBnbG93Q29sb3JIZXg6ICcjRkZGMDc4JyxcbiAgICAgICAgfSxcbiAgICAgICAgW1N5bWJvbElkLlNDQVRURVJdOiB7XG4gICAgICAgICAgICBpZDogU3ltYm9sSWQuU0NBVFRFUixcbiAgICAgICAgICAgIG5hbWVWaTogJ0tobyBWw6BuZyBTQ0FUVEVSJyxcbiAgICAgICAgICAgIGNhdGVnb3J5OiBTeW1ib2xDYXRlZ29yeS5TUEVDSUFMLFxuICAgICAgICAgICAgcmVzb3VyY2VQYXRoOiAnc3ltYm9scy9zeW1fc2NhdHRlcicsXG4gICAgICAgICAgICB3ZWlnaHQ6IDcsXG4gICAgICAgICAgICBwYXlvdXRzOiB7fSxcbiAgICAgICAgICAgIGdsb3dDb2xvckhleDogJyNGRkQ3MDAnLFxuICAgICAgICB9LFxuICAgIH07XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gNi4gVEjDlE5HIFPhu5AgVOG7jEEgxJDhu5ggSEnhu4JOIFRI4buKIChWSUVXIEdFT01FVFJZIC0gTcOATiBIw4xOSCBE4buMQyA3MjB4MTI4MClcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBERVNJR05fV0lEVEg6IG51bWJlciA9IDcyMDtcbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IERFU0lHTl9IRUlHSFQ6IG51bWJlciA9IDEyODA7XG5cbiAgICAvKiogS8OtY2ggdGjGsOG7m2MgbeG7l2kgw7QgYmnhu4N1IHTGsOG7o25nIHRyw6puIGLDoG4gcXVheSBs4bulYyBnacOhYyAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgQ09MX1dJRFRIOiBudW1iZXIgPSAxMDY7XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBST1dfSEVJR0hUOiBudW1iZXIgPSAxMDY7XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBTWU1CT0xfVklTVUFMX1NJWkU6IG51bWJlciA9IDk4O1xuXG4gICAgLyoqIFThu41hIMSR4buZIFkgdMOibSBiw6BuIHF1YXkgbOG7pWMgZ2nDoWMgdHLDqm4gQ2FudmFzICg3MjB4MTI4MCkgKi9cbiAgICBwdWJsaWMgc3RhdGljIHJlYWRvbmx5IEJPQVJEX0NFTlRFUl9ZOiBudW1iZXIgPSA0NjtcblxuICAgIC8qKlxuICAgICAqIMSQ4buJbmggxJFhIGdpw6FjIGzhu6VjIGdpw6FjIGPhuq90IE1hc2sgKGto4bubcCBraMOtdCA2IGPhu5l0IDMtNC01LTUtNC0zLCBt4buXaSBj4buZdCBy4buZbmcgMTA2cHgsIGNhbyAxMDZweC/DtCk6XG4gICAgICogQ+G7mXQgMCw1IGNhbyAzMThweCAoKy0xNTkpOyBD4buZdCAxLDQgY2FvIDQyNHB4ICgrLTIxMik7IEPhu5l0IDIsMyBjYW8gNTMwcHggKCstMjY1KVxuICAgICAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgSEVYX1NURU5DSUxfUE9JTlRTOiBSZWFkb25seUFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gICAgICAgIHsgeDogLTEwNiwgeTogIDI2NyB9LFxuICAgICAgICB7IHg6ICAxMDYsIHk6ICAyNjcgfSxcbiAgICAgICAgeyB4OiAgMzE4LCB5OiAgMTYxIH0sXG4gICAgICAgIHsgeDogIDMxOCwgeTogLTE2MSB9LFxuICAgICAgICB7IHg6ICAxMDYsIHk6IC0yNjcgfSxcbiAgICAgICAgeyB4OiAtMTA2LCB5OiAtMjY3IH0sXG4gICAgICAgIHsgeDogLTMxOCwgeTogLTE2MSB9LFxuICAgICAgICB7IHg6IC0zMTgsIHk6ICAxNjEgfSxcbiAgICBdO1xuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIDcuIFRI4bucSSBHSUFOIENIVVnhu4JOIMSQ4buYTkcgVFdFRU4gKE5PUk1BTCB2cyBUVVJCTylcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHN0YXRpYyByZWFkb25seSBUSU1JTkcgPSB7XG4gICAgICAgIE5PUk1BTDoge1xuICAgICAgICAgICAgZHJvcE91dER1cmF0aW9uOiAwLjIyLFxuICAgICAgICAgICAgc3BpbkRyb3BEdXJhdGlvbjogMC4zNCxcbiAgICAgICAgICAgIHJlZWxTdGFnZ2VyRGVsYXk6IDAuMDY1LFxuICAgICAgICAgICAgd2luSGlnaGxpZ2h0SG9sZDogMC40MixcbiAgICAgICAgICAgIGV4cGxvZGVEdXJhdGlvbjogMC4zNCxcbiAgICAgICAgICAgIGNhc2NhZGVGYWxsRHVyYXRpb246IDAuMjgsXG4gICAgICAgICAgICBtdWx0aXBsaWVyU2xpZGVEdXJhdGlvbjogMC4yOCxcbiAgICAgICAgfSxcbiAgICAgICAgVFVSQk86IHtcbiAgICAgICAgICAgIGRyb3BPdXREdXJhdGlvbjogMC4xMCxcbiAgICAgICAgICAgIHNwaW5Ecm9wRHVyYXRpb246IDAuMTYsXG4gICAgICAgICAgICByZWVsU3RhZ2dlckRlbGF5OiAwLjAyMixcbiAgICAgICAgICAgIHdpbkhpZ2hsaWdodEhvbGQ6IDAuMTgsXG4gICAgICAgICAgICBleHBsb2RlRHVyYXRpb246IDAuMTgsXG4gICAgICAgICAgICBjYXNjYWRlRmFsbER1cmF0aW9uOiAwLjE0LFxuICAgICAgICAgICAgbXVsdGlwbGllclNsaWRlRHVyYXRpb246IDAuMTQsXG4gICAgICAgIH0sXG4gICAgfTtcblxuICAgIC8qKiBUw61uaCB04buNYSDEkeG7mSBYIGPhu6dhIGPhu5l0IGNvbCAoMC4uNSkgc28gduG7m2kgdMOibSBiw6BuIHF1YXkgKi9cbiAgICBwdWJsaWMgc3RhdGljIGdldENvbHVtbkNlbnRlclgoY29sOiBudW1iZXIpOiBudW1iZXIge1xuICAgICAgICBjb25zdCBoYWxmQ29scyA9IChTbG90Q29uZmlnLlJFRUxfQ09VTlQgLSAxKSAvIDI7IC8vIDIuNVxuICAgICAgICByZXR1cm4gKGNvbCAtIGhhbGZDb2xzKSAqIFNsb3RDb25maWcuQ09MX1dJRFRIOyAgIC8vIC0yNjUsIC0xNTksIC01MywgKzUzLCArMTU5LCArMjY1XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVMOtbmggdOG7jWEgxJHhu5kgWSBj4bunYSBow6BuZyByb3cgKDAuLnJvd0NvdW50LTEsIHTDrW5oIHThu6sgZMaw4bubaSBsw6puKSB0cm9uZyBj4buZdCBjb2wuXG4gICAgICogTmjhu50gY8SDbiB0w6JtIMSR4buRaSB44bupbmcgdGhlbyB04burbmcgY+G7mXQgKDMsIDQsIDUsIDUsIDQsIDMpLCBjw6FjIGPhu5l0IHThu7EgxJHhu5luZyB44bq/cCBzbyBsZSBow6xuaCBs4bulYyBnacOhYyFcbiAgICAgKi9cbiAgICBwdWJsaWMgc3RhdGljIGdldENlbGxDZW50ZXJZKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IG51bWJlciB7XG4gICAgICAgIGNvbnN0IHJvd0NvdW50ID0gU2xvdENvbmZpZy5ST1dfQ09VTlRTW2NvbF07XG4gICAgICAgIGNvbnN0IGhhbGZSb3dzID0gKHJvd0NvdW50IC0gMSkgLyAyO1xuICAgICAgICByZXR1cm4gKHJvdyAtIGhhbGZSb3dzKSAqIFNsb3RDb25maWcuUk9XX0hFSUdIVDtcbiAgICB9XG59XG4iXX0=
//------QC-SOURCE-SPLIT------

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
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/pool/AssetRegistry.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, '6eef61x0FRIxoqCSWnjr6vs', 'AssetRegistry');
// scripts/pool/AssetRegistry.ts

"use strict";
/**
 * AssetRegistry.ts
 * Quản lý tải và lưu bộ nhớ đệm (Cache) toàn bộ SpriteFrame của biểu tượng và giao diện UI
 * từ thư mục `assets/resources/`. Cho phép game chạy mượt không giật khung hình khi quay/nổ.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssetRegistry = void 0;
var SlotConfig_1 = require("../config/SlotConfig");
var AssetRegistry = /** @class */ (function () {
    function AssetRegistry() {
    }
    /** Tải đồng loạt toàn bộ tài nguyên SpriteFrame trước khi khởi tạo bàn quay */
    AssetRegistry.preloadAll = function () {
        if (AssetRegistry._loaded) {
            return Promise.resolve();
        }
        var tasks = [];
        // 1. Tải toàn bộ 11 biểu tượng từ SlotConfig
        var symIds = Object.keys(SlotConfig_1.SlotConfig.SYMBOLS);
        var _loop_1 = function (i) {
            var symId = symIds[i];
            var path = SlotConfig_1.SlotConfig.SYMBOLS[symId].resourcePath;
            tasks.push(new Promise(function (resolve) {
                cc.resources.load(path, cc.SpriteFrame, function (err, frame) {
                    if (!err && frame) {
                        var tex = frame.getTexture();
                        if (tex) {
                            tex.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
                        }
                        AssetRegistry._symbolFrames.set(symId, frame);
                    }
                    else {
                        cc.warn("[AssetRegistry] Kh\u00F4ng t\u1EA3i \u0111\u01B0\u1EE3c bi\u1EC3u t\u01B0\u1EE3ng: " + path, err);
                    }
                    resolve();
                });
            }));
        };
        for (var i = 0; i < symIds.length; i++) {
            _loop_1(i);
        }
        var _loop_2 = function (i) {
            var uiKey = AssetRegistry.UI_KEYS[i];
            tasks.push(new Promise(function (resolve) {
                cc.resources.load(uiKey, cc.SpriteFrame, function (err, frame) {
                    if (!err && frame) {
                        var tex = frame.getTexture();
                        if (tex) {
                            tex.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
                        }
                        AssetRegistry._uiFrames.set(uiKey, frame);
                    }
                    else {
                        cc.warn("[AssetRegistry] Kh\u00F4ng t\u1EA3i \u0111\u01B0\u1EE3c UI texture: " + uiKey, err);
                    }
                    resolve();
                });
            }));
        };
        // 2. Tải toàn bộ khung gỗ, nút bấm, stencil lục giác, viền vàng
        for (var i = 0; i < AssetRegistry.UI_KEYS.length; i++) {
            _loop_2(i);
        }
        return Promise.all(tasks).then(function () {
            AssetRegistry._loaded = true;
        });
    };
    /** Cho phép ghi đè SpriteFrame từ Inspector (@property) nếu Designer kéo thả thủ công */
    AssetRegistry.registerSymbolOverride = function (symId, frame) {
        if (frame) {
            AssetRegistry._symbolFrames.set(symId, frame);
        }
    };
    AssetRegistry.getSymbolFrame = function (symId) {
        return AssetRegistry._symbolFrames.get(symId) || null;
    };
    AssetRegistry.getUIFrame = function (uiKey) {
        return AssetRegistry._uiFrames.get(uiKey) || null;
    };
    AssetRegistry._symbolFrames = new Map();
    AssetRegistry._uiFrames = new Map();
    AssetRegistry._loaded = false;
    AssetRegistry.UI_KEYS = [
        'ui/bg_western',
        'ui/bigwin_board',
        'ui/freespin_board',
        'ui/freespin_counter_panel',
        'ui/feature_buy_modal',
        'ui/jackpot_bar_bg',
        'ui/pg_coin',
        'ui/hex_board_bg',
        'ui/hex_board_frame',
        'ui/hex_board_stencil',
        'ui/gold_frame',
        'ui/ui_multiplier_arch',
        'ui/win_banner',
        'ui/feature_buy_btn',
        'ui/ui_khung_so_du',
        'ui/ui_muc_cuoc',
        'ui/ui_nut_quay',
        'ui/ui_nut_cong',
        'ui/ui_nut_tru',
        'ui/ui_nut_tang_toc',
        'ui/ui_nut_tang_toc_on',
    ];
    return AssetRegistry;
}());
exports.AssetRegistry = AssetRegistry;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xccG9vbFxcQXNzZXRSZWdpc3RyeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7R0FJRzs7O0FBRUgsbURBQTREO0FBRTVEO0lBQUE7SUFvR0EsQ0FBQztJQXZFRywrRUFBK0U7SUFDakUsd0JBQVUsR0FBeEI7UUFDSSxJQUFJLGFBQWEsQ0FBQyxPQUFPLEVBQUU7WUFDdkIsT0FBTyxPQUFPLENBQUMsT0FBTyxFQUFFLENBQUM7U0FDNUI7UUFFRCxJQUFNLEtBQUssR0FBeUIsRUFBRSxDQUFDO1FBRXZDLDZDQUE2QztRQUM3QyxJQUFNLE1BQU0sR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLHVCQUFVLENBQUMsT0FBTyxDQUFlLENBQUM7Z0NBQ3BELENBQUM7WUFDTixJQUFNLEtBQUssR0FBRyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDeEIsSUFBTSxJQUFJLEdBQUcsdUJBQVUsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUMsWUFBWSxDQUFDO1lBQ3BELEtBQUssQ0FBQyxJQUFJLENBQ04sSUFBSSxPQUFPLENBQU8sVUFBQyxPQUFPO2dCQUN0QixFQUFFLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLEVBQUUsRUFBRSxDQUFDLFdBQVcsRUFBRSxVQUFDLEdBQUcsRUFBRSxLQUFxQjtvQkFDL0QsSUFBSSxDQUFDLEdBQUcsSUFBSSxLQUFLLEVBQUU7d0JBQ2YsSUFBTSxHQUFHLEdBQUcsS0FBSyxDQUFDLFVBQVUsRUFBRSxDQUFDO3dCQUMvQixJQUFJLEdBQUcsRUFBRTs0QkFDTCxHQUFHLENBQUMsVUFBVSxDQUFDLEVBQUUsQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQzt5QkFDMUU7d0JBQ0QsYUFBYSxDQUFDLGFBQWEsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFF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Z0JBQWdCO1FBQ2hCLGdCQUFnQjtRQUNoQixnQkFBZ0I7UUFDaEIsZUFBZTtRQUNmLG9CQUFvQjtRQUNwQix1QkFBdUI7S0FDMUIsQ0FBQztJQXlFTixvQkFBQztDQXBHRCxBQW9HQyxJQUFBO0FBcEdZLHNDQUFhIiwiZmlsZSI6IiIsInNvdXJjZVJvb3QiOiIvIiwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBBc3NldFJlZ2lzdHJ5LnRzXG4gKiBRdeG6o24gbMO9IHThuqNpIHbDoCBsxrB1IGLhu5kgbmjhu5sgxJHhu4dtIChDYWNoZSkgdG/DoG4gYuG7mSBTcHJpdGVGcmFtZSBj4bunYSBiaeG7g3UgdMaw4bujbmcgdsOgIGdpYW8gZGnhu4duIFVJXG4gKiB04burIHRoxrAgbeG7pWMgYGFzc2V0cy9yZXNvdXJjZXMvYC4gQ2hvIHBow6lwIGdhbWUgY2jhuqF5IG3GsOG7o3Qga2jDtG5nIGdp4bqtdCBraHVuZyBow6xuaCBraGkgcXVheS9u4buVLlxuICovXG5cbmltcG9ydCB7IFNsb3RDb25maWcsIFN5bWJvbElkIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuXG5leHBvcnQgY2xhc3MgQXNzZXRSZWdpc3RyeSB7XG4gICAgcHJpdmF0ZSBzdGF0aWMgX3N5bWJvbEZyYW1lczogTWFwPFN5bWJvbElkLCBjYy5TcHJpdGVGcmFtZT4gPSBuZXcgTWFwKCk7XG4gICAgcHJpdmF0ZSBzdGF0aWMgX3VpRnJhbWVzOiBNYXA8c3RyaW5nLCBjYy5TcHJpdGVGcmFtZT4gPSBuZXcgTWFwKCk7XG4gICAgcHJpdmF0ZSBzdGF0aWMgX2xvYWRlZDogYm9vbGVhbiA9IGZhbHNlO1xuXG4gICAgcHJpdmF0ZSBzdGF0aWMgcmVhZG9ubHkgVUlfS0VZUzogcmVhZG9ubHkgc3RyaW5nW10gPSBbXG4gICAgICAgICd1aS9iZ193ZXN0ZXJuJyxcbiAgICAgICAgJ3VpL2JpZ3dpbl9ib2FyZCcsXG4gICAgICAgICd1aS9mcmVlc3Bpbl9ib2FyZCcsXG4gICAgICAgICd1aS9mcmVlc3Bpbl9jb3VudGVyX3BhbmVsJyxcbiAgICAgICAgJ3VpL2ZlYXR1cmVfYnV5X21vZGFsJyxcbiAgICAgICAgJ3VpL2phY2twb3RfYmFyX2JnJyxcbiAgICAgICAgJ3VpL3BnX2NvaW4nLFxuICAgICAgICAndWkvaGV4X2JvYXJkX2JnJyxcbiAgICAgICAgJ3VpL2hleF9ib2FyZF9mcmFtZScsXG4gICAgICAgICd1aS9oZXhfYm9hcmRfc3RlbmNpbCcsXG4gICAgICAgICd1aS9nb2xkX2ZyYW1lJyxcbiAgICAgICAgJ3VpL3VpX211bHRpcGxpZXJfYXJjaCcsXG4gICAgICAgICd1aS93aW5fYmFubmVyJyxcbiAgICAgICAgJ3VpL2ZlYXR1cmVfYnV5X2J0bicsXG4gICAgICAgICd1aS91aV9raHVuZ19zb19kdScsXG4gICAgICAgICd1aS91aV9tdWNfY3VvYycsXG4gICAgICAgICd1aS91aV9udXRfcXVheScsXG4gICAgICAgICd1aS91aV9udXRfY29uZycsXG4gICAgICAgICd1aS91aV9udXRfdHJ1JyxcbiAgICAgICAgJ3VpL3VpX251dF90YW5nX3RvYycsXG4gICAgICAgICd1aS91aV9udXRfdGFuZ190b2Nfb24nLFxuICAgIF07XG5cbiAgICAvKiogVOG6o2kgxJHhu5NuZyBsb+G6oXQgdG/DoG4gYuG7mSB0w6BpIG5ndXnDqm4gU3ByaXRlRnJhbWUgdHLGsOG7m2Mga2hpIGto4bufaSB04bqhbyBiw6BuIHF1YXkgKi9cbiAgICBwdWJsaWMgc3RhdGljIHByZWxvYWRBbGwoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIGlmIChBc3NldFJlZ2lzdHJ5Ll9sb2FkZWQpIHtcbiAgICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHRhc2tzOiBBcnJheTxQcm9taXNlPHZvaWQ+PiA9IFtdO1xuXG4gICAgICAgIC8vIDEuIFThuqNpIHRvw6BuIGLhu5kgMTEgYmnhu4N1IHTGsOG7o25nIHThu6sgU2xvdENvbmZpZ1xuICAgICAgICBjb25zdCBzeW1JZHMgPSBPYmplY3Qua2V5cyhTbG90Q29uZmlnLlNZTUJPTFMpIGFzIFN5bWJvbElkW107XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3ltSWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW1JZCA9IHN5bUlkc1tpXTtcbiAgICAgICAgICAgIGNvbnN0IHBhdGggPSBTbG90Q29uZmlnLlNZTUJPTFNbc3ltSWRdLnJlc291cmNlUGF0aDtcbiAgICAgICAgICAgIHRhc2tzLnB1c2goXG4gICAgICAgICAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY2MucmVzb3VyY2VzLmxvYWQocGF0aCwgY2MuU3ByaXRlRnJhbWUsIChlcnIsIGZyYW1lOiBjYy5TcHJpdGVGcmFtZSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgaWYgKCFlcnIgJiYgZnJhbWUpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCB0ZXggPSBmcmFtZS5nZXRUZXh0dXJlKCk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgaWYgKHRleCkge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0ZXguc2V0RmlsdGVycyhjYy5UZXh0dXJlMkQuRmlsdGVyLkxJTkVBUiwgY2MuVGV4dHVyZTJELkZpbHRlci5MSU5FQVIpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBBc3NldFJlZ2lzdHJ5Ll9zeW1ib2xGcmFtZXMuc2V0KHN5bUlkLCBmcmFtZSk7XG4gICAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNjLndhcm4oYFtBc3NldFJlZ2lzdHJ5XSBLaMO0bmcgdOG6o2kgxJHGsOG7o2MgYmnhu4N1IHTGsOG7o25nOiAke3BhdGh9YCwgZXJyKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyAyLiBU4bqjaSB0b8OgbiBi4buZIGtodW5nIGfhu5csIG7DunQgYuG6pW0sIHN0ZW5jaWwgbOG7pWMgZ2nDoWMsIHZp4buBbiB2w6BuZ1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IEFzc2V0UmVnaXN0cnkuVUlfS0VZUy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgdWlLZXkgPSBBc3NldFJlZ2lzdHJ5LlVJX0tFWVNbaV07XG4gICAgICAgICAgICB0YXNrcy5wdXNoKFxuICAgICAgICAgICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIGNjLnJlc291cmNlcy5sb2FkKHVpS2V5LCBjYy5TcHJpdGVGcmFtZSwgKGVyciwgZnJhbWU6IGNjLlNwcml0ZUZyYW1lKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICBpZiAoIWVyciAmJiBmcmFtZSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IHRleCA9IGZyYW1lLmdldFRleHR1cmUoKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBpZiAodGV4KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRleC5zZXRGaWx0ZXJzKGNjLlRleHR1cmUyRC5GaWx0ZXIuTElORUFSLCBjYy5UZXh0dXJlMkQuRmlsdGVyLkxJTkVBUik7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIEFzc2V0UmVnaXN0cnkuX3VpRnJhbWVzLnNldCh1aUtleSwgZnJhbWUpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjYy53YXJuKGBbQXNzZXRSZWdpc3RyeV0gS2jDtG5nIHThuqNpIMSRxrDhu6NjIFVJIHRleHR1cmU6ICR7dWlLZXl9YCwgZXJyKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gUHJvbWlzZS5hbGwodGFza3MpLnRoZW4oKCkgPT4ge1xuICAgICAgICAgICAgQXNzZXRSZWdpc3RyeS5fbG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIENobyBwaMOpcCBnaGkgxJHDqCBTcHJpdGVGcmFtZSB04burIEluc3BlY3RvciAoQHByb3BlcnR5KSBu4bq/dSBEZXNpZ25lciBrw6lvIHRo4bqjIHRo4bunIGPDtG5nICovXG4gICAgcHVibGljIHN0YXRpYyByZWdpc3RlclN5bWJvbE92ZXJyaWRlKHN5bUlkOiBTeW1ib2xJZCwgZnJhbWU6IGNjLlNwcml0ZUZyYW1lKTogdm9pZCB7XG4gICAgICAgIGlmIChmcmFtZSkge1xuICAgICAgICAgICAgQXNzZXRSZWdpc3RyeS5fc3ltYm9sRnJhbWVzLnNldChzeW1JZCwgZnJhbWUpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgcHVibGljIHN0YXRpYyBnZXRTeW1ib2xGcmFtZShzeW1JZDogU3ltYm9sSWQpOiBjYy5TcHJpdGVGcmFtZSB8IG51bGwge1xuICAgICAgICByZXR1cm4gQXNzZXRSZWdpc3RyeS5fc3ltYm9sRnJhbWVzLmdldChzeW1JZCkgfHwgbnVsbDtcbiAgICB9XG5cbiAgICBwdWJsaWMgc3RhdGljIGdldFVJRnJhbWUodWlLZXk6IHN0cmluZyk6IGNjLlNwcml0ZUZyYW1lIHwgbnVsbCB7XG4gICAgICAgIHJldHVybiBBc3NldFJlZ2lzdHJ5Ll91aUZyYW1lcy5nZXQodWlLZXkpIHx8IG51bGw7XG4gICAgfVxufVxuIl19
//------QC-SOURCE-SPLIT------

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcUmVlbENvbHVtbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7Ozs7R0FPRzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUgsbURBQXVFO0FBQ3ZFLGlEQUFnRDtBQUd4QyxJQUFBLE9BQU8sR0FBSyxFQUFFLENBQUMsVUFBVSxRQUFsQixDQUFtQjtBQUdsQztJQUF3Qyw4QkFBWTtJQUFwRDtRQUFBLHFFQXFZQztRQXBZVyxlQUFTLEdBQVcsQ0FBQyxDQUFDO1FBQ3RCLGVBQVMsR0FBVyxDQUFDLENBQUM7UUFDOUIsc0VBQXNFO1FBQzlELGtCQUFZLEdBQWlCLEVBQUUsQ0FBQztRQUN4Qyx3RUFBd0U7UUFDaEUsb0JBQWMsR0FBWSxJQUFJLENBQUM7O0lBK1gzQyxDQUFDO0lBN1hHLHNCQUFXLGdDQUFRO2FBQW5CO1lBQ0ksT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDO1FBQzFCLENBQUM7OztPQUFBO0lBRUQsc0JBQVcsZ0NBQVE7YUFBbkI7WUFDSSxPQUFPLElBQUksQ0FBQyxTQUFTLENBQUM7UUFDMUIsQ0FBQzs7O09BQUE7SUFFRCxpREFBaUQ7SUFDMUMsK0JBQVUsR0FBakIsVUFBa0IsUUFBZ0I7UUFDOUIsSUFBSSxDQUFDLFNBQVMsR0FBRyxRQUFRLENBQUM7UUFDMUIsSUFBSSxDQUFDLFNBQVMsR0FBRyx1QkFBVSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUNqRCxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyx1QkFBVSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ3BELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUNoQixJQUFJLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyx1QkFBVSxDQUFDLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUyxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDLENBQUM7UUFDdkYsSUFBSSxDQUFDLG1CQUFtQixFQUFFLENBQUM7SUFDL0IsQ0FBQztJQUVPLHdDQUFtQixHQUEzQjtRQUNJLElBQUksSUFBSSxDQUFDLGNBQWM7WUFBRSxPQUFPO1FBQ2hDLElBQU0sSUFBSSxHQUFHLElBQUksRUFBRSxDQUFDLElBQUksQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO1FBQzdDLElBQUksQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLElBQUksQ0FBQztRQUN4QixJQUFJLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pCLElBQU0sQ0FBQyxHQUFHLHVCQUFVLENBQUMsU0FBUyxHQUFHLENBQUMsQ0FBQztRQUNuQyxJQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsU0FBUyxHQUFHLHVCQUFVLENBQUMsVUFBVSxHQUFHLEVBQUUsQ0FBQztRQUN0RCxJQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN6QyxDQUFDLENBQUMsU0FBUyxHQUFHLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDekMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDdEMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQ1QsQ0FBQyxDQUFDLFNBQVMsR0FBRyxHQUFHLENBQUM7UUFDbEIsQ0FBQyxDQUFDLFdBQVcsR0FBRyxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQzdDLENBQUMsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQ3RDLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUNYLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDO1FBQ3BCLElBQUksQ0FBQyxjQUFjLEdBQUcsSUFBSSxDQUFDO0lBQy9CLENBQUM7SUFFRCwwRUFBMEU7SUFDbkUsMENBQXFCLEdBQTVCLFVBQTZCLE1BQWU7UUFDeEMsSUFBSSxDQUFDLG1CQUFtQixFQUFFLENBQUM7UUFDM0IsRUFBRSxDQUFDLEtBQUssQ0FBQyxlQUFlLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQzlDLElBQUksTUFBTSxFQUFFO1lBQ1IsSUFBSSxDQUFDLGNBQWMsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDO1lBQ2xDLElBQUksQ0FBQyxjQUFjLENBQUMsT0FBTyxHQUFHLEdBQUcsQ0FBQztZQUNsQyxFQUFFLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUM7aUJBQ3hCLGFBQWEsQ0FDVixFQUFFLENBQUMsS0FBSyxFQUFFO2lCQUNMLEVBQUUsQ0FBQyxJQUFJLEVBQUUsRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7aUJBQ3pCLEVBQUUsQ0FBQyxJQUFJLEVBQUUsRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FDbEM7aUJBQ0EsS0FBSyxFQUFFLENBQUM7U0FDaEI7YUFBTTtZQUNILElBQUksQ0FBQyxjQUFjLENBQUMsTUFBTSxHQUFHLEtBQUssQ0FBQztTQUN0QztJQUNMLENBQUM7SUFFRCx1RUFBdUU7SUFDaEUsMENBQXFCLEdBQTVCO1FBQ0ksS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFO1lBQy9DLElBQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDakMsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLFFBQVEsS0FBSyxxQkFBUSxDQUFDLE9BQU8sRUFBRTtnQkFDMUMsR0FBRyxDQUFDLGdCQUFnQixFQUFFLENBQUM7Z0JBQ3ZCLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQztxQkFDYixFQUFFLENBQUMsSUFBSSxFQUFFLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO3FCQUNoRCxFQUFFLENBQUMsSUFBSSxFQUFFLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO3FCQUMvQyxLQUFLLEVBQUUsQ0FBQzthQUNoQjtTQUNKO0lBQ0wsQ0FBQztJQUVELGtHQUFrRztJQUMzRiwyQ0FBc0IsR0FBN0IsVUFBOEIsWUFBb0IsRUFBRSxVQUFrQjtRQUNsRSxJQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsWUFBWSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQzNDLElBQUksQ0FBQyxZQUFZLEdBQUcsRUFBRSxDQUFDO1FBQ3ZCLElBQU0sWUFBWSxHQUFHLEdBQUcsQ0FBQztnQ0FDaEIsQ0FBQztZQUNOLElBQU0sTUFBTSxHQUFHLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUMzQixJQUFJLENBQUMsTUFBTTtrQ0FBVztZQUN0QixJQUFNLFVBQVUsR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxZQUFZLENBQUM7WUFDaEQsRUFBRSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDO2lCQUNoQixLQUFLLENBQUMsWUFBWSxHQUFHLElBQUksQ0FBQztpQkFDMUIsRUFBRSxDQUFDLFVBQVUsRUFBRSxFQUFFLENBQUMsRUFBRSxVQUFVLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsQ0FBQztpQkFDdkQsSUFBSSxDQUFDO2dCQUNGLHVCQUFVLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN4QyxDQUFDLENBQUM7aUJBQ0QsS0FBSyxFQUFFLENBQUM7O1FBVmpCLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxRQUFRLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRTtvQkFBL0IsQ0FBQztTQVdUO0lBQ0wsQ0FBQztJQUVEOzs7O09BSUc7SUFDSSw2Q0FBd0IsR0FBL0IsVUFDSSxRQUFrQyxFQUNsQyxjQUFzQixFQUN0QixXQUFtQixFQUNuQixnQkFBNkM7UUFKakQsaUJBMENDO1FBcENHLE9BQU8sSUFBSSxPQUFPLENBQUMsVUFBQyxPQUFPO1lBQ3ZCLEtBQUksQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNqQyxLQUFJLENBQUMsWUFBWSxHQUFHLEVBQUUsQ0FBQztZQUV2QixJQUFNLFVBQVUsR0FBRyxHQUFHLENBQUM7WUFDdkIsSUFBSSxhQUFhLEdBQUcsQ0FBQyxDQUFDO1lBRXRCLEtBQUssSUFBSSxHQUFHLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxLQUFJLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRSxFQUFFO2dCQUMzQyxJQUFNLE1BQU0sR0FBRyx1QkFBVSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7Z0JBQzFELE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxHQUFHLEtBQUksQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDbEIsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLEdBQUcsVUFBVSxHQUFHLEdBQUcsR0FBRyxDQUFDLHVCQUFVLENBQUMsVUFBVSxHQUFHLEVBQUUsQ0FBQyxDQUFDO2dCQUNoRSxLQUFJLENBQUMsWUFBWSxDQUFDLEdBQUcsQ0FBQyxHQUFHLE1BQU0sQ0FBQztnQkFFaEMsSUFBTSxNQUFNLEdBQUcsdUJBQVUsQ0FBQyxjQUFjLENBQUMsS0FBSSxDQUFDLFNBQVMsRUFBRSxHQUFHLENBQUMsQ0FBQztnQkFDOUQsK0RBQStEO2dCQUMvRCxJQUFNLFNBQVMsR0FBRyxjQUFjLEdBQUcsR0FBRyxHQUFHLEtBQUssQ0FBQztnQkFFL0MsRUFBRSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDO3FCQUNoQixLQUFLLENBQUMsU0FBUyxDQUFDO3FCQUNoQixFQUFFLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQyxFQUFFLE1BQU0sR0FBRyxDQUFDLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUUsQ0FBQztxQkFDMUQsRUFBRSxDQUFDLElBQUksRUFBRSxFQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxTQUFTLEVBQUUsQ0FBQztxQkFDOUMsSUFBSSxDQUFDO29CQUNGLGFBQWEsRUFBRSxDQUFDO29CQUNoQixJQUFJLGFBQWEsS0FBSyxDQUFDLElBQUksZ0JBQWdCLEVBQUU7d0JBQ3pDLGdCQUFnQixDQUFDLEtBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztxQkFDcEM7b0JBQ0QsSUFBSSxhQUFhLElBQUksS0FBSSxDQUFDLFNBQVMsRUFBRTt3QkFDakMsS0FBSSxDQUFDLHFCQUFxQixDQUFDLEtBQUssQ0FBQyxDQUFDO3dCQUNsQyxLQUFJLENBQUMscUJBQXFCLEVBQUUsQ0FBQzt3QkFDN0IsT0FBTyxFQUFFLENBQUM7cUJBQ2I7Z0JBQ0wsQ0FBQyxDQUFDO3FCQUNELEtBQUssRUFBRSxDQUFDO2FBQ2hCO1FBQ0wsQ0FBQyxDQUFDLENBQUM7SUFDUCxDQUFDO0lBRUQsNkRBQTZEO0lBQ3RELG9DQUFlLEdBQXRCLFVBQXVCLEtBQStCO1FBQ2xELElBQUksQ0FBQyxlQUFlLEVBQUUsQ0FBQztRQUN2QixLQUFLLElBQUksR0FBRyxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsSUFBSSxDQUFDLFNBQVMsRUFBRSxHQUFHLEVBQUUsRUFBRTtZQUMzQyxJQUFNLEdBQUcsR0FBRyx1QkFBVSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDcEQsR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLElBQUksQ0FBQztZQUM1QixHQUFHLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUM7WUFDZixHQUFHLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyx1QkFBVSxDQUFDLGNBQWMsQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLEdBQUcsQ0FBQyxDQUFDO1lBQzVELElBQUksQ0FBQyxZQUFZLENBQUMsR0FBRyxDQUFDLEdBQUcsR0FBRyxDQUFDO1NBQ2hDO0lBQ0wsQ0FBQztJQUVEOzs7O09BSUc7SUFDSSxpQ0FBWSxHQUFuQixVQUNJLFFBQWtDLEVBQ2xDLFlBQW9CLEVBQ3BCLFVBQWtCLEVBQ2xCLFNBQWlCLEVBQ2pCLGdCQUE2QztRQUxqRCxpQkF3REM7UUFqREcsT0FBTyxJQUFJLE9BQU8sQ0FBQyxVQUFDLE9BQU87WUFDdkIsSUFBTSxRQUFRLEdBQUcsS0FBSSxDQUFDLFlBQVksQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUMzQyxLQUFJLENBQUMsWUFBWSxHQUFHLEVBQUUsQ0FBQztZQUV2QixtRUFBbUU7WUFDbkUsSUFBTSxZQUFZLEdBQUcsR0FBRyxDQUFDO29DQUNoQixDQUFDO2dCQUNOLElBQU0sTUFBTSxHQUFHLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDM0IsSUFBSSxDQUFDLE1BQU07c0NBQVc7Z0JBQ3RCLElBQU0sVUFBVSxHQUFHLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLFlBQVksQ0FBQztnQkFDaEQsRUFBRSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDO3FCQUNoQixLQUFLLENBQUMsWUFBWSxHQUFHLElBQUksQ0FBQztxQkFDMUIsRUFBRSxDQUFDLFVBQVUsRUFBRSxFQUFFLENBQUMsRUFBRSxVQUFVLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsQ0FBQztxQkFDdkQsSUFBSSxDQUFDO29CQUNGLHVCQUFVLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztnQkFDeEMsQ0FBQyxDQUFDO3FCQUNELEtBQUssRUFBRSxDQUFDOztZQVZqQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsUUFBUSxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUU7d0JBQS9CLENBQUM7YUFXVDtZQUVELGlGQUFpRjtZQUNqRixJQUFNLFVBQVUsR0FBRyxHQUFHLENBQUM7WUFDdkIsSUFBSSxhQUFhLEdBQUcsQ0FBQyxDQUFDO1lBRXRCLEtBQUssSUFBSSxHQUFHLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxLQUFJLENBQUMsU0FBUyxFQUFFLEdBQUcsRUFBRSxFQUFFO2dCQUMzQyxJQUFNLE1BQU0sR0FBRyx1QkFBVSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7Z0JBQzFELE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxHQUFHLEtBQUksQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDbEIsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLEdBQUcsVUFBVSxHQUFHLEdBQUcsR0FBRyxDQUFDLHVCQUFVLENBQUMsVUFBVSxHQUFHLEVBQUUsQ0FBQyxDQUFDO2dCQUNoRSxLQUFJLENBQUMsWUFBWSxDQUFDLEdBQUcsQ0FBQyxHQUFHLE1BQU0sQ0FBQztnQkFFaEMsSUFBTSxNQUFNLEdBQUcsdUJBQVUsQ0FBQyxjQUFjLENBQUMsS0FBSSxDQUFDLFNBQVMsRUFBRSxHQUFHLENBQUMsQ0FBQztnQkFDOUQsSUFBTSxTQUFTLEdBQUcsWUFBWSxHQUFHLFVBQVUsR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLEtBQUssQ0FBQztnQkFFakUsRUFBRSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDO3FCQUNoQixLQUFLLENBQUMsU0FBUyxDQUFDO3FCQUNoQixFQUFFLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxFQUFFLE1BQU0sR0FBRyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsQ0FBQztxQkFDdkQsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxTQUFTLEVBQUUsQ0FBQztxQkFDL0MsSUFBSSxDQUFDO29CQUNGLGFBQWEsRUFBRSxDQUFDO29CQUNoQixJQUFJLGFBQWEsS0FBSyxDQUFDLElBQUksZ0JBQWdCLEVBQUU7d0JBQ3pDLGdCQUFnQixDQUFDLEtBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztxQkFDcEM7b0JBQ0QsSUFBSSxhQUFhLElBQUksS0FBSSxDQUFDLFNBQVMsRUFBRTt3QkFDakMsT0FBTyxFQUFFLENBQUM7cUJBQ2I7Z0JBQ0wsQ0FBQyxDQUFDO3FCQUNELEtBQUssRUFBRSxDQUFDO2FBQ2hCO1FBQ0wsQ0FBQyxDQUFDLENBQUM7SUFDUCxDQUFDO0lBRUQscUVBQXFFO0lBQzlELHlDQUFvQixHQUEzQixVQUE0QixXQUFrQztRQUMxRCxJQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsQ0FBUyxXQUFXLENBQUMsQ0FBQztRQUM1QyxLQUFLLElBQUksR0FBRyxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxNQUFNLEVBQUUsR0FBRyxFQUFFLEVBQUU7WUFDckQsSUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUNuQyxJQUFJLENBQUMsR0FBRztnQkFBRSxTQUFTO1lBQ25CLElBQUksTUFBTSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFBRTtnQkFDakIsR0FBRyxDQUFDLGdCQUFnQixFQUFFLENBQUM7YUFDMUI7aUJBQU07Z0JBQ0gsR0FBRyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQzthQUN2QjtTQUNKO0lBQ0wsQ0FBQztJQUVELGdEQUFnRDtJQUN6QyxpQ0FBWSxHQUFuQjtRQUNJLEtBQUssSUFBSSxHQUFHLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sRUFBRSxHQUFHLEVBQUUsRUFBRTtZQUNyRCxJQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQ25DLElBQUksR0FBRyxFQUFFO2dCQUNMLEdBQUcsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7YUFDeEI7U0FDSjtJQUNMLENBQUM7SUFFRCxpRkFBaUY7SUFDMUUseUNBQW9CLEdBQTNCLFVBQTRCLEdBQVc7UUFDbkMsSUFBTSxNQUFNLEdBQUcsdUJBQVUsQ0FBQyxjQUFjLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUM5RCxJQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLHFCQUFxQixDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3ZFLE9BQU8sRUFBRSxDQUFDLEVBQUUsQ0FBQyxTQUFTLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUMzQyxDQUFDO0lBRU0sb0NBQWUsR0FBdEIsVUFBdUIsR0FBVztRQUM5QixPQUFPLElBQUksQ0FBQyxZQUFZLENBQUMsR0FBRyxDQUFDLElBQUksSUFBSSxDQUFDO0lBQzFDLENBQUM7SUFFRDs7OztPQUlHO0lBQ0ksd0NBQW1CLEdBQTFCLFVBQ0ksV0FBa0MsRUFDbEMsY0FBcUMsRUFDckMsUUFBZ0I7UUFFaEIsSUFBSSxDQUFDLFlBQVksRUFBRSxDQUFDO1FBQ3BCLElBQU0sS0FBSyxHQUF5QixFQUFFLENBQUM7Z0NBRTlCLENBQUM7WUFDTixJQUFNLENBQUMsR0FBRyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDekIsSUFBTSxHQUFHLEdBQUcsT0FBSyxZQUFZLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDakMsSUFBSSxHQUFHLEVBQUU7Z0JBQ0wsT0FBSyxZQUFZLENBQUMsQ0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDO2dCQUM1QixLQUFLLENBQUMsSUFBSSxDQUNOLEdBQUcsQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDLENBQUMsSUFBSSxDQUFDO29CQUMzQix1QkFBVSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQ3JDLENBQUMsQ0FBQyxDQUNMLENBQUM7YUFDTDs7O1FBVkwsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFdBQVcsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFO29CQUFsQyxDQUFDO1NBV1Q7UUFFRCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsY0FBYyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUM1QyxJQUFNLENBQUMsR0FBRyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDNUIsSUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNqQyxJQUFJLEdBQUcsRUFBRTtnQkFDTCxLQUFLLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxlQUFlLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQzthQUM3QztTQUNKO1FBRUQsSUFBSSxLQUFLLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRTtZQUNwQixPQUFPLE9BQU8sQ0FBQyxPQUFPLEVBQUUsQ0FBQztTQUM1QjtRQUNELE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsY0FBTyxDQUFDLENBQUMsQ0FBQztJQUM3QyxDQUFDO0lBRUQ7Ozs7T0FJRztJQUNJLG9DQUFlLEdBQXRCLFVBQ0ksU0FBNkUsRUFDN0UsT0FBb0YsRUFDcEYsWUFBb0I7UUFIeEIsaUJBeUVDO1FBcEVHLElBQUksT0FBTyxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUU7WUFDdEIsMERBQTBEO1lBQzFELE9BQU8sT0FBTyxDQUFDLE9BQU8sRUFBRSxDQUFDO1NBQzVCO1FBRUQsT0FBTyxJQUFJLE9BQU8sQ0FBQyxVQUFDLE9BQU87WUFDdkIsSUFBTSxTQUFTLEdBQWlCLElBQUksS0FBSyxDQUFDLEtBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUMxRCxJQUFJLFVBQVUsR0FBRyxDQUFDLENBQUM7WUFDbkIsSUFBSSxjQUFjLEdBQUcsQ0FBQyxDQUFDO1lBRXZCLElBQU0sU0FBUyxHQUFHO2dCQUNkLGNBQWMsRUFBRSxDQUFDO2dCQUNqQixJQUFJLGNBQWMsSUFBSSxVQUFVLEVBQUU7b0JBQzlCLE9BQU8sRUFBRSxDQUFDO2lCQUNiO1lBQ0wsQ0FBQyxDQUFDO1lBRUYsaURBQWlEO1lBQ2pELEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxTQUFTLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFO2dCQUN2QyxJQUFNLEVBQUUsR0FBRyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3hCLElBQU0sV0FBVyxHQUFHLEtBQUksQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLE9BQU8sQ0FBQyxDQUFDO2dCQUNsRCxTQUFTLENBQUMsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLFdBQVcsQ0FBQztnQkFFbEMsSUFBSSxXQUFXLElBQUksRUFBRSxDQUFDLE9BQU8sS0FBSyxFQUFFLENBQUMsS0FBSyxFQUFFO29CQUN4QyxVQUFVLEVBQUUsQ0FBQztvQkFDYixJQUFNLE9BQU8sR0FBRyx1QkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFJLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDcEUsSUFBTSxRQUFRLEdBQUcsRUFBRSxDQUFDLE9BQU8sR0FBRyxFQUFFLENBQUMsS0FBSyxDQUFDO29CQUN2QyxJQUFNLEdBQUcsR0FBRyxZQUFZLEdBQUcsQ0FBQyxJQUFJLEdBQUcsUUFBUSxHQUFHLElBQUksQ0FBQyxDQUFDO29CQUVwRCxFQUFFLENBQUMsS0FBSyxDQUFDLGVBQWUsQ0FBQyxXQUFXLENBQUMsSUFBSSxDQUFDLENBQUM7b0JBQzNDLEVBQUUsQ0FBQyxLQUFLLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQzt5QkFDckIsRUFBRSxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsRUFBRSxPQUFPLEdBQUcsQ0FBQyxFQUFFLEVBQUUsRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUFFLENBQUM7eUJBQ2pELEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxNQUFNLEVBQUUsU0FBUyxFQUFFLENBQUM7eUJBQ2hELElBQUksQ0FBQyxTQUFTLENBQUM7eUJBQ2YsS0FBSyxFQUFFLENBQUM7aUJBQ2hCO2FBQ0o7WUFFRCwwREFBMEQ7WUFDMUQsSUFBTSxPQUFPLEdBQUcsdUJBQVUsQ0FBQyxjQUFjLENBQUMsS0FBSSxDQUFDLFNBQVMsRUFBRSxLQUFJLENBQUMsU0FBUyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQzlFLElBQU0sZUFBZSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsT0FBTyxHQUFHLHVCQUFVLENBQUMsVUFBVSxHQUFHLElBQUksRUFBRSxHQUFHLENBQUMsQ0FBQztZQUU5RSxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtnQkFDckMsSUFBTSxFQUFFLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUN0QixJQUFNLE1BQU0sR0FBRyx1QkFBVSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxDQUFDO2dCQUNwRCxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxLQUFJLENBQUMsSUFBSSxDQUFDO2dCQUMvQixNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQ2xCLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLGVBQWUsR0FBRyxFQUFFLENBQUMsZ0JBQWdCLEdBQUcsQ0FBQyx1QkFBVSxDQUFDLFVBQVUsR0FBRyxFQUFFLENBQUMsQ0FBQztnQkFDckYsU0FBUyxDQUFDLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxNQUFNLENBQUM7Z0JBRTdCLFVBQVUsRUFBRSxDQUFDO2dCQUNiLElBQU0sT0FBTyxHQUFHLHVCQUFVLENBQUMsY0FBYyxDQUFDLEtBQUksQ0FBQyxTQUFTLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUNwRSxJQUFNLEtBQUssR0FBRyxFQUFFLENBQUMsZ0JBQWdCLEdBQUcsS0FBSyxDQUFDO2dCQUUxQyxFQUFFLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUM7cUJBQ2hCLEtBQUssQ0FBQyxLQUFLLENBQUM7cUJBQ1osRUFBRSxDQUFDLFlBQVksR0FBRyxJQUFJLEVBQUUsRUFBRSxDQUFDLEVBQUUsT0FBTyxHQUFHLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxDQUFDO3FCQUNqRSxFQUFFLENBQUMsSUFBSSxFQUFFLEVBQUUsQ0FBQyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO3FCQUMvQyxJQUFJLENBQUMsU0FBUyxDQUFDO3FCQUNmLEtBQUssRUFBRSxDQUFDO2FBQ2hCO1lBRUQsS0FBSSxDQUFDLFlBQVksR0FBRyxTQUFTLENBQUM7WUFFOUIsSUFBSSxVQUFVLEtBQUssQ0FBQyxFQUFFO2dCQUNsQixPQUFPLEVBQUUsQ0FBQzthQUNiO1FBQ0wsQ0FBQyxDQUFDLENBQUM7SUFDUCxDQUFDO0lBRUQsc0RBQXNEO0lBQy9DLG9DQUFlLEdBQXRCO1FBQ0ksS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFO1lBQy9DLElBQUksSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsRUFBRTtnQkFDdEIsdUJBQVUsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQzthQUNyRDtTQUNKO1FBQ0QsSUFBSSxDQUFDLFlBQVksR0FBRyxFQUFFLENBQUM7SUFDM0IsQ0FBQztJQUVTLDhCQUFTLEdBQW5CO1FBQ0ksSUFBSSxDQUFDLGVBQWUsRUFBRSxDQUFDO0lBQzNCLENBQUM7SUFwWWdCLFVBQVU7UUFEOUIsT0FBTztPQUNhLFVBQVUsQ0FxWTlCO0lBQUQsaUJBQUM7Q0FyWUQsQUFxWUMsQ0FyWXVDLEVBQUUsQ0FBQyxTQUFTLEdBcVluRDtrQkFyWW9CLFVBQVUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFJlZWxDb2x1bW4udHNcbiAqIFF14bqjbiBsw70gaGnhu4NuIHRo4buLIHbDoCBjaHV54buDbiDEkeG7mW5nIHbhuq10IGzDvSAoR3Jhdml0eSBUd2VlbikgY2hvIDEgY+G7mXQgcXVheSB0csOqbiBiw6BuIDYgY+G7mXQuXG4gKiBT4buRIGjDoG5nIGPhu6dhIGPhu5l0IMSRxrDhu6NjIHF1eeG6v3QgxJHhu4tuaCBi4bufaSBgU2xvdENvbmZpZy5ST1dfQ09VTlRTW2NvbEluZGV4XWAgKDMgLSA0IC0gNSAtIDUgLSA0IC0gMykuXG4gKlxuICogTeG6o25nIGBfc3ltYm9sTm9kZXNbcm93XWAgbHXDtG4gxJHhu5NuZyBi4buZIDEtMSB24bubaSBt4bqjbmcgbG9naWMgYGdyaWRbY29sSW5kZXhdW3Jvd11gXG4gKiAocm93ID0gMCBsw6AgaMOgbmcgZMaw4bubaSDEkcOheSBj4buZdCwgcm93ID0gcm93Q291bnQgLSAxIGzDoCBow6BuZyDEkeG7iW5oIGPhu5l0KS5cbiAqL1xuXG5pbXBvcnQgeyBJR3JpZENlbGwsIFNsb3RDb25maWcsIFN5bWJvbElkIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgU3ltYm9sUG9vbCB9IGZyb20gJy4uL3Bvb2wvU3ltYm9sUG9vbCc7XG5pbXBvcnQgU3ltYm9sTm9kZSBmcm9tICcuL1N5bWJvbE5vZGUnO1xuXG5jb25zdCB7IGNjY2xhc3MgfSA9IGNjLl9kZWNvcmF0b3I7XG5cbkBjY2NsYXNzXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBSZWVsQ29sdW1uIGV4dGVuZHMgY2MuQ29tcG9uZW50IHtcbiAgICBwcml2YXRlIF9jb2xJbmRleDogbnVtYmVyID0gMDtcbiAgICBwcml2YXRlIF9yb3dDb3VudDogbnVtYmVyID0gMztcbiAgICAvKiogRGFuaCBzw6FjaCBTeW1ib2xOb2RlIMSRYW5nIGhp4buDbiB0aOG7iyB04bqhaSBjw6FjIGjDoG5nIDAuLihyb3dDb3VudC0xKSAqL1xuICAgIHByaXZhdGUgX3N5bWJvbE5vZGVzOiBTeW1ib2xOb2RlW10gPSBbXTtcbiAgICAvKiogS2h1bmcgw6FuaCBzw6FuZyB2w6BuZyBjaOG7m3AgbmjDoXkga2hpIGPhu5l0IHLGoWkgY2jhuq1tIHPEg24gU0NBVFRFUiB0aOG7qSAzKyAqL1xuICAgIHByaXZhdGUgX3RlYXNlR2xvd05vZGU6IGNjLk5vZGUgPSBudWxsO1xuXG4gICAgcHVibGljIGdldCBjb2xJbmRleCgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5fY29sSW5kZXg7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCByb3dDb3VudCgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5fcm93Q291bnQ7XG4gICAgfVxuXG4gICAgLyoqIEto4bufaSB04bqhbyB04buNYSDEkeG7mSBYIHbDoCB0aMO0bmcgc+G7kSBow6BuZyBj4bunYSBj4buZdCAqL1xuICAgIHB1YmxpYyBpbml0Q29sdW1uKGNvbEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5fY29sSW5kZXggPSBjb2xJbmRleDtcbiAgICAgICAgdGhpcy5fcm93Q291bnQgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sSW5kZXhdO1xuICAgICAgICB0aGlzLm5vZGUueCA9IFNsb3RDb25maWcuZ2V0Q29sdW1uQ2VudGVyWChjb2xJbmRleCk7XG4gICAgICAgIHRoaXMubm9kZS55ID0gMDtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKFNsb3RDb25maWcuQ09MX1dJRFRILCB0aGlzLl9yb3dDb3VudCAqIFNsb3RDb25maWcuUk9XX0hFSUdIVCk7XG4gICAgICAgIHRoaXMuZW5zdXJlVGVhc2VHbG93Tm9kZSgpO1xuICAgIH1cblxuICAgIHByaXZhdGUgZW5zdXJlVGVhc2VHbG93Tm9kZSgpOiB2b2lkIHtcbiAgICAgICAgaWYgKHRoaXMuX3RlYXNlR2xvd05vZGUpIHJldHVybjtcbiAgICAgICAgY29uc3QgZ2xvdyA9IG5ldyBjYy5Ob2RlKCdTY2F0dGVyVGVhc2VHbG93Jyk7XG4gICAgICAgIGdsb3cucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICBnbG93LnpJbmRleCA9IC0xO1xuICAgICAgICBjb25zdCB3ID0gU2xvdENvbmZpZy5DT0xfV0lEVEggLSA0O1xuICAgICAgICBjb25zdCBoID0gdGhpcy5fcm93Q291bnQgKiBTbG90Q29uZmlnLlJPV19IRUlHSFQgKyAxNjtcbiAgICAgICAgY29uc3QgZyA9IGdsb3cuYWRkQ29tcG9uZW50KGNjLkdyYXBoaWNzKTtcbiAgICAgICAgZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIwNiwgNjQsIDYyKTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICAgICAgZy5maWxsKCk7XG4gICAgICAgIGcubGluZVdpZHRoID0gNC41O1xuICAgICAgICBnLnN0cm9rZUNvbG9yID0gY2MuY29sb3IoMjU1LCAyMzgsIDEyMiwgMjQ1KTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICAgICAgZy5zdHJva2UoKTtcbiAgICAgICAgZ2xvdy5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5fdGVhc2VHbG93Tm9kZSA9IGdsb3c7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IC8gdOG6r3QgaGnhu4d1IOG7qW5nIGNo4bubcCBzw6FuZyB2w6BuZyBo4buTaSBo4buZcCB0csOqbiBj4buZdCDEkWFuZyBzxINuIFNjYXR0ZXIgKi9cbiAgICBwdWJsaWMgc2V0U2NhdHRlclRlYXNlQWN0aXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgICAgICB0aGlzLmVuc3VyZVRlYXNlR2xvd05vZGUoKTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuX3RlYXNlR2xvd05vZGUpO1xuICAgICAgICBpZiAoYWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLl90ZWFzZUdsb3dOb2RlLmFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLl90ZWFzZUdsb3dOb2RlLm9wYWNpdHkgPSAyNTU7XG4gICAgICAgICAgICBjYy50d2Vlbih0aGlzLl90ZWFzZUdsb3dOb2RlKVxuICAgICAgICAgICAgICAgIC5yZXBlYXRGb3JldmVyKFxuICAgICAgICAgICAgICAgICAgICBjYy50d2VlbigpXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC4xMSwgeyBvcGFjaXR5OiA5MCB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuMTEsIHsgb3BhY2l0eTogMjU1IH0pXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5fdGVhc2VHbG93Tm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBQaMOhdCBzw6FuZyB2w6AgbuG6o3kgbeG6oW5oIGPDoWMgYmnhu4N1IHTGsOG7o25nIFNDQVRURVIgxJHDoyByxqFpIHRyw6puIGPhu5l0IG7DoHkgKi9cbiAgICBwdWJsaWMgcHVsc2VTY2F0dGVyc0luQ29sdW1uKCk6IHZvaWQge1xuICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMuX3N5bWJvbE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSB0aGlzLl9zeW1ib2xOb2Rlc1tyXTtcbiAgICAgICAgICAgIGlmIChzeW0gJiYgc3ltLnN5bWJvbElkID09PSBTeW1ib2xJZC5TQ0FUVEVSKSB7XG4gICAgICAgICAgICAgICAgc3ltLnBsYXlXaW5IaWdobGlnaHQoKTtcbiAgICAgICAgICAgICAgICBjYy50d2VlbihzeW0ubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKDAuMTQsIHsgc2NhbGU6IDEuMTggfSwgeyBlYXNpbmc6ICdxdWFkT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAudG8oMC4xNiwgeyBzY2FsZTogMS4wIH0sIHsgZWFzaW5nOiAnYmFja091dCcgfSlcbiAgICAgICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogQ2jhu4kgdGjhuqMgcsahaSB0b8OgbiBi4buZIGJp4buDdSB0xrDhu6NuZyBjxakgcmEga2jhu49pIMSRw6F5IGPhu5l0IChkw7luZyB0csaw4bubYyBraGkgdGjhuqMgY2jhuq1tIGPhu5l0IHPEg24gU2NhdHRlcikgKi9cbiAgICBwdWJsaWMgZHJvcE91dEV4aXN0aW5nU3ltYm9scyhzdGFnZ2VyRGVsYXk6IG51bWJlciwgZHJvcE91dER1cjogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IG9sZE5vZGVzID0gdGhpcy5fc3ltYm9sTm9kZXMuc2xpY2UoKTtcbiAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBbXTtcbiAgICAgICAgY29uc3QgZHJvcERpc3RhbmNlID0gNTgwO1xuICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IG9sZE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICBjb25zdCBvbGRTeW0gPSBvbGROb2Rlc1tyXTtcbiAgICAgICAgICAgIGlmICghb2xkU3ltKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldE91dFkgPSBvbGRTeW0ubm9kZS55IC0gZHJvcERpc3RhbmNlO1xuICAgICAgICAgICAgY2MudHdlZW4ob2xkU3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgLmRlbGF5KHN0YWdnZXJEZWxheSAqIDAuNDUpXG4gICAgICAgICAgICAgICAgLnRvKGRyb3BPdXREdXIsIHsgeTogdGFyZ2V0T3V0WSB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAuY2FsbCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIFN5bWJvbFBvb2wuaW5zdGFuY2UucmVsZWFzZShvbGRTeW0pO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBIaeG7h3Ug4bupbmcgUsagSSBDSOG6rE0gSOG7kkkgSOG7mFAgKFNjYXR0ZXIgQW50aWNpcGF0aW9uIFNsb3ctTW90aW9uIERyb3ApOlxuICAgICAqIEtoaSBjw6FjIGPhu5l0IHRyxrDhu5tjIMSRw6MgY8OzID49IDIgU0NBVFRFUiwgY+G7mXQgbsOgeSBjaOG7m3Agc8OhbmcgdsOgbmcgcuG7sWMgcuG7k2kgY8OhYyBiaeG7g3UgdMaw4bujbmdcbiAgICAgKiBt4bubaSB04burIHThu6sgcsahaSBjaOG6rW0gZOG6p24gdOG7q25nIMO0IHh14buRbmcgxJHDoXkgdOG6oW8ga+G7i2NoIHTDrW5oIHThu5l0IMSR4buZIVxuICAgICAqL1xuICAgIHB1YmxpYyBwbGF5U2xvd0FudGljaXBhdGlvbkRyb3AoXG4gICAgICAgIG5ld0NlbGxzOiBSZWFkb25seUFycmF5PElHcmlkQ2VsbD4sXG4gICAgICAgIHRlYXNlRmxhc2hIb2xkOiBudW1iZXIsXG4gICAgICAgIHNsb3dEcm9wRHVyOiBudW1iZXIsXG4gICAgICAgIG9uTGFuZGVkQ2FsbGJhY2s/OiAoY29sSW5kZXg6IG51bWJlcikgPT4gdm9pZFxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIHRoaXMuc2V0U2NhdHRlclRlYXNlQWN0aXZlKHRydWUpO1xuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBbXTtcblxuICAgICAgICAgICAgY29uc3Qgc3Bhd25CYXNlWSA9IDM1NTtcbiAgICAgICAgICAgIGxldCBmaW5pc2hlZENvdW50ID0gMDtcblxuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fcm93Q291bnQ7IHJvdysrKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgbmV3U3ltID0gU3ltYm9sUG9vbC5pbnN0YW5jZS5hY3F1aXJlKG5ld0NlbGxzW3Jvd10pO1xuICAgICAgICAgICAgICAgIG5ld1N5bS5ub2RlLnBhcmVudCA9IHRoaXMubm9kZTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS54ID0gMDtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS55ID0gc3Bhd25CYXNlWSArIHJvdyAqIChTbG90Q29uZmlnLlJPV19IRUlHSFQgKyAyNCk7XG4gICAgICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcm93XSA9IG5ld1N5bTtcblxuICAgICAgICAgICAgICAgIGNvbnN0IGZpbmFsWSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHJvdyk7XG4gICAgICAgICAgICAgICAgLy8gUsahaSBjaOG6rW0gZOG6p24gdOG7q25nIGjDoG5nIG3hu5l0IHbhu5tpIMSRxrDhu51uZyBjb25nIGdp4bqjbSB04buRYyBjdWJpY091dCFcbiAgICAgICAgICAgICAgICBjb25zdCBjZWxsRGVsYXkgPSB0ZWFzZUZsYXNoSG9sZCArIHJvdyAqIDAuMDg1O1xuXG4gICAgICAgICAgICAgICAgY2MudHdlZW4obmV3U3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgICAgIC5kZWxheShjZWxsRGVsYXkpXG4gICAgICAgICAgICAgICAgICAgIC50byhzbG93RHJvcER1ciwgeyB5OiBmaW5hbFkgLSA2IH0sIHsgZWFzaW5nOiAnY3ViaWNPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC50bygwLjA5LCB7IHk6IGZpbmFsWSB9LCB7IGVhc2luZzogJ3NpbmVPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGZpbmlzaGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID09PSAxICYmIG9uTGFuZGVkQ2FsbGJhY2spIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkxhbmRlZENhbGxiYWNrKHRoaXMuX2NvbEluZGV4KTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID49IHRoaXMuX3Jvd0NvdW50KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5zZXRTY2F0dGVyVGVhc2VBY3RpdmUoZmFsc2UpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMucHVsc2VTY2F0dGVyc0luQ29sdW1uKCk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIMSQ4bq3dCBiw6BuIGPhu50gYmFuIMSR4bqndSBuZ2F5IGzhuq1wIHThu6ljIGtow7RuZyBxdWEgaGnhu4d1IOG7qW5nIHLGoWkgKi9cbiAgICBwdWJsaWMgcG9wdWxhdGVJbml0aWFsKGNlbGxzOiBSZWFkb25seUFycmF5PElHcmlkQ2VsbD4pOiB2b2lkIHtcbiAgICAgICAgdGhpcy5yZWN5Y2xlQWxsTm9kZXMoKTtcbiAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fcm93Q291bnQ7IHJvdysrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSBTeW1ib2xQb29sLmluc3RhbmNlLmFjcXVpcmUoY2VsbHNbcm93XSk7XG4gICAgICAgICAgICBzeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICBzeW0ubm9kZS54ID0gMDtcbiAgICAgICAgICAgIHN5bS5ub2RlLnkgPSBTbG90Q29uZmlnLmdldENlbGxDZW50ZXJZKHRoaXMuX2NvbEluZGV4LCByb3cpO1xuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcm93XSA9IHN5bTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIEhp4buHdSDhu6luZyBRdWF5IE3hu5tpIChTcGluIERyb3ApOlxuICAgICAqIDEuIFRvw6BuIGLhu5kgYmnhu4N1IHTGsOG7o25nIGPFqSB0csOqbiBj4buZdCB0csaw4bujdCBuaGFuaCB4deG7kW5nIMSRw6F5IGto4buPaSB2w7luZyBNYXNrIGzhu6VjIGdpw6FjIC0+IFRodSBo4buTaSB24buBIFBvb2wuXG4gICAgICogMi4gQ8OhYyBiaeG7g3UgdMaw4bujbmcgbeG7m2kgY+G7p2EgbMaw4bujdCBxdWF5IGzhuqV5IHThu6sgUG9vbCB44bq/cCBwaMOtYSB0csOqbiDEkeG7iW5oIGPhu5l0IC0+IFLGoWkgeHXhu5FuZyBjw7MgxJHhu5kgbuG6o3kgxJHDoG4gaOG7k2khXG4gICAgICovXG4gICAgcHVibGljIHBsYXlTcGluRHJvcChcbiAgICAgICAgbmV3Q2VsbHM6IFJlYWRvbmx5QXJyYXk8SUdyaWRDZWxsPixcbiAgICAgICAgc3RhZ2dlckRlbGF5OiBudW1iZXIsXG4gICAgICAgIGRyb3BPdXREdXI6IG51bWJlcixcbiAgICAgICAgZHJvcEluRHVyOiBudW1iZXIsXG4gICAgICAgIG9uTGFuZGVkQ2FsbGJhY2s/OiAoY29sSW5kZXg6IG51bWJlcikgPT4gdm9pZFxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG9sZE5vZGVzID0gdGhpcy5fc3ltYm9sTm9kZXMuc2xpY2UoKTtcbiAgICAgICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzID0gW107XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgMTogVGjhuqMgcsahaSBjw6FjIGJp4buDdSB0xrDhu6NuZyBjxakgdGhvw6F0IGto4buPaSBraHVuZyBNYXNrIGzhu6VjIGdpw6FjXG4gICAgICAgICAgICBjb25zdCBkcm9wRGlzdGFuY2UgPSA1ODA7XG4gICAgICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IG9sZE5vZGVzLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgb2xkU3ltID0gb2xkTm9kZXNbcl07XG4gICAgICAgICAgICAgICAgaWYgKCFvbGRTeW0pIGNvbnRpbnVlO1xuICAgICAgICAgICAgICAgIGNvbnN0IHRhcmdldE91dFkgPSBvbGRTeW0ubm9kZS55IC0gZHJvcERpc3RhbmNlO1xuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG9sZFN5bS5ub2RlKVxuICAgICAgICAgICAgICAgICAgICAuZGVsYXkoc3RhZ2dlckRlbGF5ICogMC40NSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKGRyb3BPdXREdXIsIHsgeTogdGFyZ2V0T3V0WSB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgU3ltYm9sUG9vbC5pbnN0YW5jZS5yZWxlYXNlKG9sZFN5bSk7XG4gICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBCxrDhu5tjIDI6IFNpbmggY8OhYyBiaeG7g3UgdMaw4bujbmcgbeG7m2kgcGjDrWEgdHLDqm4gxJHhu4luaCBraHVuZyBNYXNrIHbDoCB0aOG6oyByxqFpIHRy4buNbmcgbOG7sWNcbiAgICAgICAgICAgIGNvbnN0IHNwYXduQmFzZVkgPSAzNDA7XG4gICAgICAgICAgICBsZXQgZmluaXNoZWRDb3VudCA9IDA7XG5cbiAgICAgICAgICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHRoaXMuX3Jvd0NvdW50OyByb3crKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IG5ld1N5bSA9IFN5bWJvbFBvb2wuaW5zdGFuY2UuYWNxdWlyZShuZXdDZWxsc1tyb3ddKTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueCA9IDA7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueSA9IHNwYXduQmFzZVkgKyByb3cgKiAoU2xvdENvbmZpZy5ST1dfSEVJR0hUICsgMTgpO1xuICAgICAgICAgICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzW3Jvd10gPSBuZXdTeW07XG5cbiAgICAgICAgICAgICAgICBjb25zdCBmaW5hbFkgPSBTbG90Q29uZmlnLmdldENlbGxDZW50ZXJZKHRoaXMuX2NvbEluZGV4LCByb3cpO1xuICAgICAgICAgICAgICAgIGNvbnN0IGNlbGxEZWxheSA9IHN0YWdnZXJEZWxheSArIGRyb3BPdXREdXIgKiAwLjU1ICsgcm93ICogMC4wMzI7XG5cbiAgICAgICAgICAgICAgICBjYy50d2VlbihuZXdTeW0ubm9kZSlcbiAgICAgICAgICAgICAgICAgICAgLmRlbGF5KGNlbGxEZWxheSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKGRyb3BJbkR1ciwgeyB5OiBmaW5hbFkgLSAxMCB9LCB7IGVhc2luZzogJ3F1YWRJbicgfSlcbiAgICAgICAgICAgICAgICAgICAgLnRvKDAuMDg1LCB7IHk6IGZpbmFsWSB9LCB7IGVhc2luZzogJ3NpbmVPdXQnIH0pXG4gICAgICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGZpbmlzaGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID09PSAxICYmIG9uTGFuZGVkQ2FsbGJhY2spIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkxhbmRlZENhbGxiYWNrKHRoaXMuX2NvbEluZGV4KTtcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID49IHRoaXMuX3Jvd0NvdW50KSB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IHPDoW5nIGPDoWMgw7QgdGjhuq9uZyB0cm9uZyBj4buZdCB2w6AgbMOgbSBt4budIG5o4bq5IGPDoWMgw7Qga2jDtG5nIHRo4bqvbmcgKi9cbiAgICBwdWJsaWMgaGlnaGxpZ2h0V2lubmluZ1Jvd3Mod2lubmluZ1Jvd3M6IFJlYWRvbmx5QXJyYXk8bnVtYmVyPik6IHZvaWQge1xuICAgICAgICBjb25zdCB3aW5TZXQgPSBuZXcgU2V0PG51bWJlcj4od2lubmluZ1Jvd3MpO1xuICAgICAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCB0aGlzLl9zeW1ib2xOb2Rlcy5sZW5ndGg7IHJvdysrKSB7XG4gICAgICAgICAgICBjb25zdCBzeW0gPSB0aGlzLl9zeW1ib2xOb2Rlc1tyb3ddO1xuICAgICAgICAgICAgaWYgKCFzeW0pIGNvbnRpbnVlO1xuICAgICAgICAgICAgaWYgKHdpblNldC5oYXMocm93KSkge1xuICAgICAgICAgICAgICAgIHN5bS5wbGF5V2luSGlnaGxpZ2h0KCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHN5bS5zZXREaW1tZWQodHJ1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKiogS2jDtGkgcGjhu6VjIMSR4buZIHPDoW5nIDEwMCUgY2hvIG3hu41pIMO0IHRyw6puIGPhu5l0ICovXG4gICAgcHVibGljIGNsZWFyRGltbWluZygpOiB2b2lkIHtcbiAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgdGhpcy5fc3ltYm9sTm9kZXMubGVuZ3RoOyByb3crKykge1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcm93XTtcbiAgICAgICAgICAgIGlmIChzeW0pIHtcbiAgICAgICAgICAgICAgICBzeW0uc2V0RGltbWVkKGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBM4bqleSB04buNYSDEkeG7mSBXb3JsZCBTcGFjZSBj4bunYSBt4buZdCDDtCBgKGNvbCwgcm93KWAgxJHhu4MgYuG6r24gaOG6oXQgbuG7lSBWRlggxJHDum5nIHTDom0gw7QgKi9cbiAgICBwdWJsaWMgZ2V0Q2VsbFdvcmxkUG9zaXRpb24ocm93OiBudW1iZXIpOiBjYy5WZWMyIHtcbiAgICAgICAgY29uc3QgbG9jYWxZID0gU2xvdENvbmZpZy5nZXRDZWxsQ2VudGVyWSh0aGlzLl9jb2xJbmRleCwgcm93KTtcbiAgICAgICAgY29uc3Qgd29ybGRQb3MzID0gdGhpcy5ub2RlLmNvbnZlcnRUb1dvcmxkU3BhY2VBUihjYy52MygwLCBsb2NhbFksIDApKTtcbiAgICAgICAgcmV0dXJuIGNjLnYyKHdvcmxkUG9zMy54LCB3b3JsZFBvczMueSk7XG4gICAgfVxuXG4gICAgcHVibGljIGdldFN5bWJvbE5vZGVBdChyb3c6IG51bWJlcik6IFN5bWJvbE5vZGUgfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX3N5bWJvbE5vZGVzW3Jvd10gfHwgbnVsbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUaOG7sWMgdGhpIHBoYSBO4buUICYgQknhur5OIEjDjE5IIEtIVU5HIFbDgE5HIC0+IFdJTEQgdHLDqm4gY+G7mXQgaGnhu4duIHThuqFpOlxuICAgICAqIC0gQ8OhYyBow6BuZyB0cm9uZyBgZXhwbG9kZVJvd3NgIHBow6F0IGhv4bqhdCDhuqNuaCBu4buVIHLhu5NpIHRy4bqjIE5vZGUgduG7gSBgU3ltYm9sUG9vbGAsIMSR4bq3dCBzbG90IG3huqNuZyA9IGBudWxsYC5cbiAgICAgKiAtIEPDoWMgaMOgbmcgdHJvbmcgYGdvbGRUb1dpbGRSb3dzYCBwaMOhdCBob+G6oXQg4bqjbmggbOG6rXQgdGjhursgdsOgbmcgaMOzYSB0aMOgbmggYFdJTERgLCBHSeG7riBOR1VZw4pOIE5vZGUgdOG6oWkgY2jhu5chXG4gICAgICovXG4gICAgcHVibGljIHBsYXlFeHBsb2RlQW5kTW9ycGgoXG4gICAgICAgIGV4cGxvZGVSb3dzOiBSZWFkb25seUFycmF5PG51bWJlcj4sXG4gICAgICAgIGdvbGRUb1dpbGRSb3dzOiBSZWFkb25seUFycmF5PG51bWJlcj4sXG4gICAgICAgIGR1cmF0aW9uOiBudW1iZXJcbiAgICApOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgdGhpcy5jbGVhckRpbW1pbmcoKTtcbiAgICAgICAgY29uc3QgdGFza3M6IEFycmF5PFByb21pc2U8dm9pZD4+ID0gW107XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHBsb2RlUm93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgciA9IGV4cGxvZGVSb3dzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcl07XG4gICAgICAgICAgICBpZiAoc3ltKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXNbcl0gPSBudWxsO1xuICAgICAgICAgICAgICAgIHRhc2tzLnB1c2goXG4gICAgICAgICAgICAgICAgICAgIHN5bS5wbGF5RXhwbG9kZShkdXJhdGlvbikudGhlbigoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICBTeW1ib2xQb29sLmluc3RhbmNlLnJlbGVhc2Uoc3ltKTtcbiAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBnb2xkVG9XaWxkUm93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgciA9IGdvbGRUb1dpbGRSb3dzW2ldO1xuICAgICAgICAgICAgY29uc3Qgc3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbcl07XG4gICAgICAgICAgICBpZiAoc3ltKSB7XG4gICAgICAgICAgICAgICAgdGFza3MucHVzaChzeW0ucGxheU1vcnBoVG9XaWxkKGR1cmF0aW9uKSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGFza3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIFByb21pc2UuYWxsKHRhc2tzKS50aGVuKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUaOG7sWMgdGhpIHBoYSBSxqBJIETDglkgQ0hVWeG7gE4gKENhc2NhZGUgLyBHcmF2aXR5IFR3ZWVuKTpcbiAgICAgKiAxLiBE4buLY2ggY2h1eeG7g24gY8OhYyBOb2RlIHPhu5FuZyBzw7N0IChiYW8gZ+G7k20gY+G6oyBXSUxEIHbhu6thIGJp4bq/biBow6xuaCBu4bq/dSBkxrDhu5tpIG7DsyBjw7Mgw7QgdHLhu5FuZykgcsahaSB04burIGBmcm9tUm93YCB4deG7kW5nIGB0b1Jvd2AuXG4gICAgICogMi4gTOG6pXkgY8OhYyBOb2RlIG3hu5tpIHThu6sgYFN5bWJvbFBvb2xgIMSR4bq3dCB0csOqbiDEkeG7iW5oIGPhu5l0IHbDoCB0aOG6oyByxqFpIHh14buRbmcgYHRvUm93YCBs4bqlcCDEkeG6p3kgxJHhu6cgYHJvd0NvdW50YC5cbiAgICAgKi9cbiAgICBwdWJsaWMgcGxheUNhc2NhZGVGYWxsKFxuICAgICAgICBzdXJ2aXZvcnM6IFJlYWRvbmx5QXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IGZyb21Sb3c6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PixcbiAgICAgICAgc3Bhd25lZDogUmVhZG9ubHlBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgc3Bhd25PZmZzZXRJbmRleDogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+LFxuICAgICAgICBmYWxsRHVyYXRpb246IG51bWJlclxuICAgICk6IFByb21pc2U8dm9pZD4ge1xuICAgICAgICBpZiAoc3Bhd25lZC5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICAgIC8vIEtow7RuZyBjw7Mgw7QgbsOgbyBu4buVIHRyw6puIGPhu5l0IG7DoHkgLT4ga2jDtG5nIGPhuqduIGThu4tjaCBjaHV54buDblxuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBuZXh0Tm9kZXM6IFN5bWJvbE5vZGVbXSA9IG5ldyBBcnJheSh0aGlzLl9yb3dDb3VudCk7XG4gICAgICAgICAgICBsZXQgdHdlZW5Db3VudCA9IDA7XG4gICAgICAgICAgICBsZXQgY29tcGxldGVkQ291bnQgPSAwO1xuXG4gICAgICAgICAgICBjb25zdCBjaGVja0RvbmUgPSAoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29tcGxldGVkQ291bnQrKztcbiAgICAgICAgICAgICAgICBpZiAoY29tcGxldGVkQ291bnQgPj0gdHdlZW5Db3VudCkge1xuICAgICAgICAgICAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcblxuICAgICAgICAgICAgLy8gMS4gROG7k24gY8OhYyBOb2RlIHPhu5FuZyBzw7N0IHThu6sgdHLDqm4gcsahaSB4deG7kW5nIMSRw6F5XG4gICAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN1cnZpdm9ycy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IHN2ID0gc3Vydml2b3JzW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IGV4aXN0aW5nU3ltID0gdGhpcy5fc3ltYm9sTm9kZXNbc3YuZnJvbVJvd107XG4gICAgICAgICAgICAgICAgbmV4dE5vZGVzW3N2LnRvUm93XSA9IGV4aXN0aW5nU3ltO1xuXG4gICAgICAgICAgICAgICAgaWYgKGV4aXN0aW5nU3ltICYmIHN2LmZyb21Sb3cgIT09IHN2LnRvUm93KSB7XG4gICAgICAgICAgICAgICAgICAgIHR3ZWVuQ291bnQrKztcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHN2LnRvUm93KTtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZHJvcFJvd3MgPSBzdi5mcm9tUm93IC0gc3YudG9Sb3c7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IGR1ciA9IGZhbGxEdXJhdGlvbiAqICgwLjc1ICsgZHJvcFJvd3MgKiAwLjEyKTtcblxuICAgICAgICAgICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQoZXhpc3RpbmdTeW0ubm9kZSk7XG4gICAgICAgICAgICAgICAgICAgIGNjLnR3ZWVuKGV4aXN0aW5nU3ltLm5vZGUpXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oZHVyLCB7IHk6IHRhcmdldFkgLSA4IH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuMDc1LCB7IHk6IHRhcmdldFkgfSwgeyBlYXNpbmc6ICdzaW5lT3V0JyB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgLmNhbGwoY2hlY2tEb25lKVxuICAgICAgICAgICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyAyLiBTaW5oIHRow6ptIGPDoWMgTm9kZSBt4bubaSB04burIMSR4buJbmggY+G7mXQgcsahaSB4deG7kW5nIGzhuqVwIMSR4bqneVxuICAgICAgICAgICAgY29uc3QgdG9wUm93WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHRoaXMuX3Jvd0NvdW50IC0gMSk7XG4gICAgICAgICAgICBjb25zdCBzcGF3blN0YXJ0QmFzZVkgPSBNYXRoLm1heCh0b3BSb3dZICsgU2xvdENvbmZpZy5ST1dfSEVJR0hUICogMS4zNSwgMzE1KTtcblxuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGF3bmVkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3AgPSBzcGF3bmVkW2ldO1xuICAgICAgICAgICAgICAgIGNvbnN0IG5ld1N5bSA9IFN5bWJvbFBvb2wuaW5zdGFuY2UuYWNxdWlyZShzcC5jZWxsKTtcbiAgICAgICAgICAgICAgICBuZXdTeW0ubm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueCA9IDA7XG4gICAgICAgICAgICAgICAgbmV3U3ltLm5vZGUueSA9IHNwYXduU3RhcnRCYXNlWSArIHNwLnNwYXduT2Zmc2V0SW5kZXggKiAoU2xvdENvbmZpZy5ST1dfSEVJR0hUICsgMTQpO1xuICAgICAgICAgICAgICAgIG5leHROb2Rlc1tzcC50b1Jvd10gPSBuZXdTeW07XG5cbiAgICAgICAgICAgICAgICB0d2VlbkNvdW50Kys7XG4gICAgICAgICAgICAgICAgY29uc3QgdGFyZ2V0WSA9IFNsb3RDb25maWcuZ2V0Q2VsbENlbnRlclkodGhpcy5fY29sSW5kZXgsIHNwLnRvUm93KTtcbiAgICAgICAgICAgICAgICBjb25zdCBkZWxheSA9IHNwLnNwYXduT2Zmc2V0SW5kZXggKiAwLjAzODtcblxuICAgICAgICAgICAgICAgIGNjLnR3ZWVuKG5ld1N5bS5ub2RlKVxuICAgICAgICAgICAgICAgICAgICAuZGVsYXkoZGVsYXkpXG4gICAgICAgICAgICAgICAgICAgIC50byhmYWxsRHVyYXRpb24gKiAxLjA4LCB7IHk6IHRhcmdldFkgLSA5IH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgICAgICAudG8oMC4wOCwgeyB5OiB0YXJnZXRZIH0sIHsgZWFzaW5nOiAnc2luZU91dCcgfSlcbiAgICAgICAgICAgICAgICAgICAgLmNhbGwoY2hlY2tEb25lKVxuICAgICAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgdGhpcy5fc3ltYm9sTm9kZXMgPSBuZXh0Tm9kZXM7XG5cbiAgICAgICAgICAgIGlmICh0d2VlbkNvdW50ID09PSAwKSB7XG4gICAgICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKiogVGh1IGjhu5NpIHRvw6BuIGLhu5kgTm9kZSDEkWFuZyBnaeG7ryB24buBIGzhuqFpIFN5bWJvbFBvb2wgKi9cbiAgICBwdWJsaWMgcmVjeWNsZUFsbE5vZGVzKCk6IHZvaWQge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuX3N5bWJvbE5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAodGhpcy5fc3ltYm9sTm9kZXNbaV0pIHtcbiAgICAgICAgICAgICAgICBTeW1ib2xQb29sLmluc3RhbmNlLnJlbGVhc2UodGhpcy5fc3ltYm9sTm9kZXNbaV0pO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuX3N5bWJvbE5vZGVzID0gW107XG4gICAgfVxuXG4gICAgcHJvdGVjdGVkIG9uRGVzdHJveSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5yZWN5Y2xlQWxsTm9kZXMoKTtcbiAgICB9XG59XG4iXX0=
//------QC-SOURCE-SPLIT------

                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/assets/scripts/view/SymbolNode.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}"use strict";
cc._RF.push(module, 'f459bYiUtdOCbbghRUlvwoj', 'SymbolNode');
// scripts/view/SymbolNode.ts

"use strict";
/**
 * SymbolNode.ts
 * Component đại diện cho 1 ô Biểu tượng trên màn hình (Tầng View).
 * Hỗ trợ đầy đủ cơ chế tái sử dụng của cc.NodePool (`unuse` / `reuse`),
 * hiệu ứng Khung Viền Vàng (Gold Frame) lấp lánh ở cột 3-4, hiệu ứng Nổ và Biến hình thành WILD.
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
var _a = cc._decorator, ccclass = _a.ccclass, property = _a.property;
var SymbolNode = /** @class */ (function (_super) {
    __extends(SymbolNode, _super);
    function SymbolNode() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.goldFrameSprite = null;
        _this.iconSprite = null;
        _this.winGlowGraphics = null;
        /** Dữ liệu logic gắn với Node hiện tại */
        _this._cellData = null;
        return _this;
    }
    Object.defineProperty(SymbolNode.prototype, "cellData", {
        get: function () {
            return this._cellData;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SymbolNode.prototype, "symbolId", {
        get: function () {
            return this._cellData ? this._cellData.symbolId : SlotConfig_1.SymbolId.J;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SymbolNode.prototype, "isGoldFramed", {
        get: function () {
            return this._cellData ? this._cellData.isGoldFramed : false;
        },
        enumerable: false,
        configurable: true
    });
    /** Khởi tạo cấu trúc Node con tự động nếu không dùng Prefab kéo thả sẵn */
    SymbolNode.prototype.ensureStructure = function () {
        var size = SlotConfig_1.SlotConfig.ROW_HEIGHT;
        this.node.setContentSize(size, size);
        // 1. Lớp nền Khung Viền Vàng 3D kiểu cổng Sheriff (chỉ bật khi isGoldFramed = true)
        if (!this.goldFrameSprite) {
            var gfNode = new cc.Node('GoldFrame');
            gfNode.parent = this.node;
            gfNode.setContentSize(size + 2, size + 2);
            this.goldFrameSprite = gfNode.addComponent(cc.Sprite);
            this.goldFrameSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }
        // 2. Lớp vẽ hào quang thắng (Win Glow Ring)
        if (!this.winGlowGraphics) {
            var glowNode = new cc.Node('WinGlow');
            glowNode.parent = this.node;
            this.winGlowGraphics = glowNode.addComponent(cc.Graphics);
            glowNode.active = false;
        }
        // 3. Lớp Icon biểu tượng chính
        if (!this.iconSprite) {
            var iconNode = new cc.Node('IconSprite');
            iconNode.parent = this.node;
            iconNode.setContentSize(SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE, SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE);
            this.iconSprite = iconNode.addComponent(cc.Sprite);
            this.iconSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }
    };
    /** Gán dữ liệu ô logic và cập nhật hình ảnh hiển thị */
    SymbolNode.prototype.setup = function (cell) {
        this.ensureStructure();
        this._cellData = cell;
        cc.Tween.stopAllByTarget(this.node);
        cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        cc.Tween.stopAllByTarget(this.iconSprite.node);
        this.node.scale = 1;
        this.node.angle = 0;
        this.node.opacity = 255;
        this.iconSprite.node.scale = 1;
        this.iconSprite.node.opacity = 255;
        this.winGlowGraphics.node.active = false;
        // Cập nhật ảnh biểu tượng
        var symFrame = AssetRegistry_1.AssetRegistry.getSymbolFrame(cell.symbolId);
        if (symFrame) {
            this.iconSprite.spriteFrame = symFrame;
        }
        // Kích thước hiển thị:
        // - WILD & SCATTER to nổi bật
        // - Ô có Khung Viền Vàng thu nhẹ icon vào giữa (78px) để lộ rõ toàn bộ thanh ngang & chóp vàng 3D bọc xung quanh như mẫu!
        var isSpecial = cell.symbolId === SlotConfig_1.SymbolId.WILD || cell.symbolId === SlotConfig_1.SymbolId.SCATTER;
        var targetSize = isSpecial
            ? SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE + 4
            : cell.isGoldFramed
                ? 78
                : SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE - 4;
        this.iconSprite.node.setContentSize(targetSize, targetSize);
        // Bật / tắt Khung Viền Vàng (Cột 3 & Cột 4)
        if (cell.isGoldFramed) {
            var gfFrame = AssetRegistry_1.AssetRegistry.getUIFrame('ui/gold_frame');
            if (gfFrame) {
                this.goldFrameSprite.spriteFrame = gfFrame;
            }
            this.goldFrameSprite.node.active = true;
            this.goldFrameSprite.node.opacity = 255;
            // Hiệu ứng nhịp thở ánh kim nhẹ nhàng cho ô Khung Vàng
            cc.tween(this.goldFrameSprite.node)
                .repeatForever(cc.tween()
                .to(0.85, { opacity: 200 })
                .to(0.85, { opacity: 255 }))
                .start();
        }
        else {
            this.goldFrameSprite.node.active = false;
        }
    };
    /** Làm tối nhẹ các ô không tham gia tổ hợp thắng để tôn bật đường thắng 3600 Ways */
    SymbolNode.prototype.setDimmed = function (dimmed) {
        cc.Tween.stopAllByTarget(this.node);
        cc.tween(this.node)
            .to(0.12, { opacity: dimmed ? 120 : 255 })
            .start();
    };
    /** Bật khung sáng hào quang và nảy nhẹ biểu tượng khi trúng thưởng */
    SymbolNode.prototype.playWinHighlight = function () {
        this.node.opacity = 255;
        this.drawWinAura();
        this.winGlowGraphics.node.active = true;
        cc.Tween.stopAllByTarget(this.iconSprite.node);
        cc.tween(this.iconSprite.node)
            .to(0.14, { scale: 1.16 }, { easing: 'quadOut' })
            .to(0.14, { scale: 1.05 }, { easing: 'sineInOut' })
            .start();
    };
    /**
     * Hiệu ứng Nổ Tung biểu tượng thắng thường (trước khi thu hồi về NodePool)
     */
    SymbolNode.prototype.playExplode = function (duration) {
        var _this = this;
        return new Promise(function (resolve) {
            cc.Tween.stopAllByTarget(_this.node);
            cc.Tween.stopAllByTarget(_this.iconSprite.node);
            cc.tween(_this.node)
                .to(duration * 0.32, { scale: 1.24, angle: (Math.random() - 0.5) * 16 }, { easing: 'quadOut' })
                .to(duration * 0.68, { scale: 0.08, opacity: 0, angle: (Math.random() - 0.5) * 45 }, { easing: 'backIn' })
                .call(function () {
                resolve();
            })
                .start();
        });
    };
    /**
     * Hiệu ứng Đặc Biệt: Biểu tượng Khung Viền Vàng ở Cột 3, 4 KHÔNG biến mất
     * mà lật thẻ ánh hoàng kim biến hình thành biểu tượng WILD ngay tại vị trí đó!
     */
    SymbolNode.prototype.playMorphToWild = function (duration) {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._cellData) {
                _this._cellData.symbolId = SlotConfig_1.SymbolId.WILD;
                _this._cellData.isGoldFramed = false;
            }
            cc.Tween.stopAllByTarget(_this.node);
            cc.Tween.stopAllByTarget(_this.iconSprite.node);
            cc.Tween.stopAllByTarget(_this.goldFrameSprite.node);
            // Bước 1: Phóng sáng & thu hẹp trục X như lật thẻ vàng 3D
            cc.tween(_this.node)
                .to(duration * 0.42, { scaleX: 0.04, scaleY: 1.22 }, { easing: 'quadIn' })
                .call(function () {
                // Đổi hình sang WILD và ẩn khung vàng cũ
                _this.goldFrameSprite.node.active = false;
                var wildFrame = AssetRegistry_1.AssetRegistry.getSymbolFrame(SlotConfig_1.SymbolId.WILD);
                if (wildFrame) {
                    _this.iconSprite.spriteFrame = wildFrame;
                }
                var sz = SlotConfig_1.SlotConfig.SYMBOL_VISUAL_SIZE + 4;
                _this.iconSprite.node.setContentSize(sz, sz);
                _this.winGlowGraphics.node.active = false;
            })
                // Bước 2: Bung thẻ WILD ra mạnh mẽ với độ nảy đàn hồi
                .to(duration * 0.58, { scaleX: 1.0, scaleY: 1.0 }, { easing: 'backOut' })
                .call(function () {
                resolve();
            })
                .start();
        });
    };
    /** Vẽ viền sáng vàng rực quanh ô trúng thưởng */
    SymbolNode.prototype.drawWinAura = function () {
        var g = this.winGlowGraphics;
        g.clear();
        var half = (SlotConfig_1.SlotConfig.ROW_HEIGHT - 8) / 2;
        g.fillColor = cc.color(255, 210, 65, 52);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.fill();
        g.lineWidth = 3.5;
        g.strokeColor = cc.color(255, 236, 120, 245);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.stroke();
    };
    // =========================================================================
    // HOOKS TỰ ĐỘNG CỦA cc.NodePool
    // =========================================================================
    SymbolNode.prototype.unuse = function () {
        cc.Tween.stopAllByTarget(this.node);
        if (this.goldFrameSprite) {
            cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        }
        if (this.iconSprite) {
            cc.Tween.stopAllByTarget(this.iconSprite.node);
        }
        if (this.winGlowGraphics) {
            this.winGlowGraphics.node.active = false;
        }
        this._cellData = null;
    };
    SymbolNode.prototype.reuse = function () {
        this.node.opacity = 255;
        this.node.scale = 1;
        this.node.angle = 0;
    };
    __decorate([
        property(cc.Sprite)
    ], SymbolNode.prototype, "goldFrameSprite", void 0);
    __decorate([
        property(cc.Sprite)
    ], SymbolNode.prototype, "iconSprite", void 0);
    __decorate([
        property(cc.Graphics)
    ], SymbolNode.prototype, "winGlowGraphics", void 0);
    SymbolNode = __decorate([
        ccclass
    ], SymbolNode);
    return SymbolNode;
}(cc.Component));
exports.default = SymbolNode;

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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcdmlld1xcU3ltYm9sTm9kZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7O0dBS0c7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUVILG1EQUF1RTtBQUN2RSx1REFBc0Q7QUFFaEQsSUFBQSxLQUF3QixFQUFFLENBQUMsVUFBVSxFQUFuQyxPQUFPLGFBQUEsRUFBRSxRQUFRLGNBQWtCLENBQUM7QUFHNUM7SUFBd0MsOEJBQVk7SUFBcEQ7UUFBQSxxRUFrT0M7UUFoT1UscUJBQWUsR0FBYyxJQUFJLENBQUM7UUFHbEMsZ0JBQVUsR0FBYyxJQUFJLENBQUM7UUFHN0IscUJBQWUsR0FBZ0IsSUFBSSxDQUFDO1FBRTNDLDBDQUEwQztRQUNsQyxlQUFTLEdBQWMsSUFBSSxDQUFDOztJQXVOeEMsQ0FBQztJQXJORyxzQkFBVyxnQ0FBUTthQUFuQjtZQUNJLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQztRQUMxQixDQUFDOzs7T0FBQTtJQUVELHNCQUFXLGdDQUFRO2FBQW5CO1lBQ0ksT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMscUJBQVEsQ0FBQyxDQUFDLENBQUM7UUFDakUsQ0FBQzs7O09BQUE7SUFFRCxzQkFBVyxvQ0FBWTthQUF2QjtZQUNJLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUNoRSxDQUFDOzs7T0FBQTtJQUVELDJFQUEyRTtJQUNwRSxvQ0FBZSxHQUF0QjtRQUNJLElBQU0sSUFBSSxHQUFHLHVCQUFVLENBQUMsVUFBVSxDQUFDO1FBQ25DLElBQUksQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztRQUVyQyxvRkFBb0Y7UUFDcEYsSUFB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QUFDLGVBQWUsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDcEMsSUFBSSxJQUFJLENBQUMsZUFBZSxFQUFFO1lBQ3RCLEVBQUUsQ0FBQyxLQUFLLENBQUMsZUFBZSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsSUFBSSxDQUFDLENBQUM7U0FDdkQ7UUFDRCxJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUU7WUFDakIsRUFBRSxDQUFDLEtBQUssQ0FBQyxlQUFlLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQztTQUNsRDtRQUNELElBQUksSUFBSSxDQUFDLGVBQWUsRUFBRTtZQUN0QixJQUFJLENBQUMsZUFBZSxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsS0FBSyxDQUFDO1NBQzVDO1FBQ0QsSUFBSSxDQUFDLFNBQVMsR0FBRyxJQUFJLENBQUM7SUFDMUIsQ0FBQztJQUVNLDBCQUFLLEdBQVo7UUFDSSxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sR0FBRyxHQUFHLENBQUM7UUFDeEIsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQ3BCLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxHQUFHLENBQUMsQ0FBQztJQUN4QixDQUFDO0lBL05EO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUM7dURBQ3FCO0lBR3pDO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxNQUFNLENBQUM7a0RBQ2dCO0lBR3BDO1FBREMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxRQUFRLENBQUM7dURBQ3FCO0lBUjFCLFVBQVU7UUFEOUIsT0FBTztPQUNhLFVBQVUsQ0FrTzlCO0lBQUQsaUJBQUM7Q0FsT0QsQUFrT0MsQ0FsT3VDLEVBQUUsQ0FBQyxTQUFTLEdBa09uRDtrQkFsT29CLFVBQVUiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFN5bWJvbE5vZGUudHNcbiAqIENvbXBvbmVudCDEkeG6oWkgZGnhu4duIGNobyAxIMO0IEJp4buDdSB0xrDhu6NuZyB0csOqbiBtw6BuIGjDrG5oIChU4bqnbmcgVmlldykuXG4gKiBI4buXIHRy4bujIMSR4bqneSDEkeG7pyBjxqEgY2jhur8gdMOhaSBz4butIGThu6VuZyBj4bunYSBjYy5Ob2RlUG9vbCAoYHVudXNlYCAvIGByZXVzZWApLFxuICogaGnhu4d1IOG7qW5nIEtodW5nIFZp4buBbiBWw6BuZyAoR29sZCBGcmFtZSkgbOG6pXAgbMOhbmgg4bufIGPhu5l0IDMtNCwgaGnhu4d1IOG7qW5nIE7hu5UgdsOgIEJp4bq/biBow6xuaCB0aMOgbmggV0lMRC5cbiAqL1xuXG5pbXBvcnQgeyBJR3JpZENlbGwsIFNsb3RDb25maWcsIFN5bWJvbElkIH0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuaW1wb3J0IHsgQXNzZXRSZWdpc3RyeSB9IGZyb20gJy4uL3Bvb2wvQXNzZXRSZWdpc3RyeSc7XG5cbmNvbnN0IHsgY2NjbGFzcywgcHJvcGVydHkgfSA9IGNjLl9kZWNvcmF0b3I7XG5cbkBjY2NsYXNzXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBTeW1ib2xOb2RlIGV4dGVuZHMgY2MuQ29tcG9uZW50IHtcbiAgICBAcHJvcGVydHkoY2MuU3ByaXRlKVxuICAgIHB1YmxpYyBnb2xkRnJhbWVTcHJpdGU6IGNjLlNwcml0ZSA9IG51bGw7XG5cbiAgICBAcHJvcGVydHkoY2MuU3ByaXRlKVxuICAgIHB1YmxpYyBpY29uU3ByaXRlOiBjYy5TcHJpdGUgPSBudWxsO1xuXG4gICAgQHByb3BlcnR5KGNjLkdyYXBoaWNzKVxuICAgIHB1YmxpYyB3aW5HbG93R3JhcGhpY3M6IGNjLkdyYXBoaWNzID0gbnVsbDtcblxuICAgIC8qKiBE4buvIGxp4buHdSBsb2dpYyBn4bqvbiB24bubaSBOb2RlIGhp4buHbiB04bqhaSAqL1xuICAgIHByaXZhdGUgX2NlbGxEYXRhOiBJR3JpZENlbGwgPSBudWxsO1xuXG4gICAgcHVibGljIGdldCBjZWxsRGF0YSgpOiBJR3JpZENlbGwge1xuICAgICAgICByZXR1cm4gdGhpcy5fY2VsbERhdGE7XG4gICAgfVxuXG4gICAgcHVibGljIGdldCBzeW1ib2xJZCgpOiBTeW1ib2xJZCB7XG4gICAgICAgIHJldHVybiB0aGlzLl9jZWxsRGF0YSA/IHRoaXMuX2NlbGxEYXRhLnN5bWJvbElkIDogU3ltYm9sSWQuSjtcbiAgICB9XG5cbiAgICBwdWJsaWMgZ2V0IGlzR29sZEZyYW1lZCgpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX2NlbGxEYXRhID8gdGhpcy5fY2VsbERhdGEuaXNHb2xkRnJhbWVkIDogZmFsc2U7XG4gICAgfVxuXG4gICAgLyoqIEto4bufaSB04bqhbyBj4bqldSB0csO6YyBOb2RlIGNvbiB04buxIMSR4buZbmcgbuG6v3Uga2jDtG5nIGTDuW5nIFByZWZhYiBrw6lvIHRo4bqjIHPhurVuICovXG4gICAgcHVibGljIGVuc3VyZVN0cnVjdHVyZSgpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc2l6ZSA9IFNsb3RDb25maWcuUk9XX0hFSUdIVDtcbiAgICAgICAgdGhpcy5ub2RlLnNldENvbnRlbnRTaXplKHNpemUsIHNpemUpO1xuXG4gICAgICAgIC8vIDEuIEzhu5twIG7hu4FuIEtodW5nIFZp4buBbiBWw6BuZyAzRCBraeG7g3UgY+G7lW5nIFNoZXJpZmYgKGNo4buJIGLhuq10IGtoaSBpc0dvbGRGcmFtZWQgPSB0cnVlKVxuICAgICAgICBpZiAoIXRoaXMuZ29sZEZyYW1lU3ByaXRlKSB7XG4gICAgICAgICAgICBjb25zdCBnZk5vZGUgPSBuZXcgY2MuTm9kZSgnR29sZEZyYW1lJyk7XG4gICAgICAgICAgICBnZk5vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICAgICAgZ2ZOb2RlLnNldENvbnRlbnRTaXplKHNpemUgKyAyLCBzaXplICsgMik7XG4gICAgICAgICAgICB0aGlzLmdvbGRGcmFtZVNwcml0ZSA9IGdmTm9kZS5hZGRDb21wb25lbnQoY2MuU3ByaXRlKTtcbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIEzhu5twIHbhur0gaMOgbyBxdWFuZyB0aOG6r25nIChXaW4gR2xvdyBSaW5nKVxuICAgICAgICBpZiAoIXRoaXMud2luR2xvd0dyYXBoaWNzKSB7XG4gICAgICAgICAgICBjb25zdCBnbG93Tm9kZSA9IG5ldyBjYy5Ob2RlKCdXaW5HbG93Jyk7XG4gICAgICAgICAgICBnbG93Tm9kZS5wYXJlbnQgPSB0aGlzLm5vZGU7XG4gICAgICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcyA9IGdsb3dOb2RlLmFkZENvbXBvbmVudChjYy5HcmFwaGljcyk7XG4gICAgICAgICAgICBnbG93Tm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDMuIEzhu5twIEljb24gYmnhu4N1IHTGsOG7o25nIGNow61uaFxuICAgICAgICBpZiAoIXRoaXMuaWNvblNwcml0ZSkge1xuICAgICAgICAgICAgY29uc3QgaWNvbk5vZGUgPSBuZXcgY2MuTm9kZSgnSWNvblNwcml0ZScpO1xuICAgICAgICAgICAgaWNvbk5vZGUucGFyZW50ID0gdGhpcy5ub2RlO1xuICAgICAgICAgICAgaWNvbk5vZGUuc2V0Q29udGVudFNpemUoU2xvdENvbmZpZy5TWU1CT0xfVklTVUFMX1NJWkUsIFNsb3RDb25maWcuU1lNQk9MX1ZJU1VBTF9TSVpFKTtcbiAgICAgICAgICAgIHRoaXMuaWNvblNwcml0ZSA9IGljb25Ob2RlLmFkZENvbXBvbmVudChjYy5TcHJpdGUpO1xuICAgICAgICAgICAgdGhpcy5pY29uU3ByaXRlLnNpemVNb2RlID0gY2MuU3ByaXRlLlNpemVNb2RlLkNVU1RPTTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKiBHw6FuIGThu68gbGnhu4d1IMO0IGxvZ2ljIHbDoCBj4bqtcCBuaOG6rXQgaMOsbmgg4bqjbmggaGnhu4NuIHRo4buLICovXG4gICAgcHVibGljIHNldHVwKGNlbGw6IElHcmlkQ2VsbCk6IHZvaWQge1xuICAgICAgICB0aGlzLmVuc3VyZVN0cnVjdHVyZSgpO1xuICAgICAgICB0aGlzLl9jZWxsRGF0YSA9IGNlbGw7XG5cbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMubm9kZSk7XG4gICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmdvbGRGcmFtZVNwcml0ZS5ub2RlKTtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcblxuICAgICAgICB0aGlzLm5vZGUuc2NhbGUgPSAxO1xuICAgICAgICB0aGlzLm5vZGUuYW5nbGUgPSAwO1xuICAgICAgICB0aGlzLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgdGhpcy5pY29uU3ByaXRlLm5vZGUuc2NhbGUgPSAxO1xuICAgICAgICB0aGlzLmljb25TcHJpdGUubm9kZS5vcGFjaXR5ID0gMjU1O1xuICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEPhuq1wIG5o4bqtdCDhuqNuaCBiaeG7g3UgdMaw4bujbmdcbiAgICAgICAgY29uc3Qgc3ltRnJhbWUgPSBBc3NldFJlZ2lzdHJ5LmdldFN5bWJvbEZyYW1lKGNlbGwuc3ltYm9sSWQpO1xuICAgICAgICBpZiAoc3ltRnJhbWUpIHtcbiAgICAgICAgICAgIHRoaXMuaWNvblNwcml0ZS5zcHJpdGVGcmFtZSA9IHN5bUZyYW1lO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gS8OtY2ggdGjGsOG7m2MgaGnhu4NuIHRo4buLOlxuICAgICAgICAvLyAtIFdJTEQgJiBTQ0FUVEVSIHRvIG7hu5VpIGLhuq10XG4gICAgICAgIC8vIC0gw5QgY8OzIEtodW5nIFZp4buBbiBWw6BuZyB0aHUgbmjhurkgaWNvbiB2w6BvIGdp4buvYSAoNzhweCkgxJHhu4MgbOG7mSByw7UgdG/DoG4gYuG7mSB0aGFuaCBuZ2FuZyAmIGNow7NwIHbDoG5nIDNEIGLhu41jIHh1bmcgcXVhbmggbmjGsCBt4bqrdSFcbiAgICAgICAgY29uc3QgaXNTcGVjaWFsID0gY2VsbC5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuV0lMRCB8fCBjZWxsLnN5bWJvbElkID09PSBTeW1ib2xJZC5TQ0FUVEVSO1xuICAgICAgICBjb25zdCB0YXJnZXRTaXplID0gaXNTcGVjaWFsXG4gICAgICAgICAgICA/IFNsb3RDb25maWcuU1lNQk9MX1ZJU1VBTF9TSVpFICsgNFxuICAgICAgICAgICAgOiBjZWxsLmlzR29sZEZyYW1lZFxuICAgICAgICAgICAgPyA3OFxuICAgICAgICAgICAgOiBTbG90Q29uZmlnLlNZTUJPTF9WSVNVQUxfU0laRSAtIDQ7XG4gICAgICAgIHRoaXMuaWNvblNwcml0ZS5ub2RlLnNldENvbnRlbnRTaXplKHRhcmdldFNpemUsIHRhcmdldFNpemUpO1xuXG4gICAgICAgIC8vIELhuq10IC8gdOG6r3QgS2h1bmcgVmnhu4FuIFbDoG5nIChD4buZdCAzICYgQ+G7mXQgNClcbiAgICAgICAgaWYgKGNlbGwuaXNHb2xkRnJhbWVkKSB7XG4gICAgICAgICAgICBjb25zdCBnZkZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRVSUZyYW1lKCd1aS9nb2xkX2ZyYW1lJyk7XG4gICAgICAgICAgICBpZiAoZ2ZGcmFtZSkge1xuICAgICAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLnNwcml0ZUZyYW1lID0gZ2ZGcmFtZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLm5vZGUuYWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuZ29sZEZyYW1lU3ByaXRlLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgICAgIC8vIEhp4buHdSDhu6luZyBuaOG7i3AgdGjhu58gw6FuaCBraW0gbmjhurkgbmjDoG5nIGNobyDDtCBLaHVuZyBWw6BuZ1xuICAgICAgICAgICAgY2MudHdlZW4odGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSlcbiAgICAgICAgICAgICAgICAucmVwZWF0Rm9yZXZlcihcbiAgICAgICAgICAgICAgICAgICAgY2MudHdlZW4oKVxuICAgICAgICAgICAgICAgICAgICAgICAgLnRvKDAuODUsIHsgb3BhY2l0eTogMjAwIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAudG8oMC44NSwgeyBvcGFjaXR5OiAyNTUgfSlcbiAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmdvbGRGcmFtZVNwcml0ZS5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqIEzDoG0gdOG7kWkgbmjhurkgY8OhYyDDtCBraMO0bmcgdGhhbSBnaWEgdOG7lSBo4bujcCB0aOG6r25nIMSR4buDIHTDtG4gYuG6rXQgxJHGsOG7nW5nIHRo4bqvbmcgMzYwMCBXYXlzICovXG4gICAgcHVibGljIHNldERpbW1lZChkaW1tZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMubm9kZSk7XG4gICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgIC50bygwLjEyLCB7IG9wYWNpdHk6IGRpbW1lZCA/IDEyMCA6IDI1NSB9KVxuICAgICAgICAgICAgLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLyoqIELhuq10IGtodW5nIHPDoW5nIGjDoG8gcXVhbmcgdsOgIG7huqN5IG5o4bq5IGJp4buDdSB0xrDhu6NuZyBraGkgdHLDum5nIHRoxrDhu59uZyAqL1xuICAgIHB1YmxpYyBwbGF5V2luSGlnaGxpZ2h0KCk6IHZvaWQge1xuICAgICAgICB0aGlzLm5vZGUub3BhY2l0eSA9IDI1NTtcbiAgICAgICAgdGhpcy5kcmF3V2luQXVyYSgpO1xuICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IHRydWU7XG5cbiAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcbiAgICAgICAgY2MudHdlZW4odGhpcy5pY29uU3ByaXRlLm5vZGUpXG4gICAgICAgICAgICAudG8oMC4xNCwgeyBzY2FsZTogMS4xNiB9LCB7IGVhc2luZzogJ3F1YWRPdXQnIH0pXG4gICAgICAgICAgICAudG8oMC4xNCwgeyBzY2FsZTogMS4wNSB9LCB7IGVhc2luZzogJ3NpbmVJbk91dCcgfSlcbiAgICAgICAgICAgIC5zdGFydCgpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIEhp4buHdSDhu6luZyBO4buVIFR1bmcgYmnhu4N1IHTGsOG7o25nIHRo4bqvbmcgdGjGsOG7nW5nICh0csaw4bubYyBraGkgdGh1IGjhu5NpIHbhu4EgTm9kZVBvb2wpXG4gICAgICovXG4gICAgcHVibGljIHBsYXlFeHBsb2RlKGR1cmF0aW9uOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmljb25TcHJpdGUubm9kZSk7XG5cbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjMyLCB7IHNjYWxlOiAxLjI0LCBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYgfSwgeyBlYXNpbmc6ICdxdWFkT3V0JyB9KVxuICAgICAgICAgICAgICAgIC50byhkdXJhdGlvbiAqIDAuNjgsIHsgc2NhbGU6IDAuMDgsIG9wYWNpdHk6IDAsIGFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NSB9LCB7IGVhc2luZzogJ2JhY2tJbicgfSlcbiAgICAgICAgICAgICAgICAuY2FsbCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5zdGFydCgpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBIaeG7h3Ug4bupbmcgxJDhurdjIEJp4buHdDogQmnhu4N1IHTGsOG7o25nIEtodW5nIFZp4buBbiBWw6BuZyDhu58gQ+G7mXQgMywgNCBLSMOUTkcgYmnhur9uIG3huqV0XG4gICAgICogbcOgIGzhuq10IHRo4bq7IMOhbmggaG/DoG5nIGtpbSBiaeG6v24gaMOsbmggdGjDoG5oIGJp4buDdSB0xrDhu6NuZyBXSUxEIG5nYXkgdOG6oWkgduG7iyB0csOtIMSRw7MhXG4gICAgICovXG4gICAgcHVibGljIHBsYXlNb3JwaFRvV2lsZChkdXJhdGlvbjogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgICAgICAgaWYgKHRoaXMuX2NlbGxEYXRhKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5fY2VsbERhdGEuc3ltYm9sSWQgPSBTeW1ib2xJZC5XSUxEO1xuICAgICAgICAgICAgICAgIHRoaXMuX2NlbGxEYXRhLmlzR29sZEZyYW1lZCA9IGZhbHNlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgICAgIGNjLlR3ZWVuLnN0b3BBbGxCeVRhcmdldCh0aGlzLmljb25TcHJpdGUubm9kZSk7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSk7XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgMTogUGjDs25nIHPDoW5nICYgdGh1IGjhurlwIHRy4bulYyBYIG5oxrAgbOG6rXQgdGjhursgdsOgbmcgM0RcbiAgICAgICAgICAgIGNjLnR3ZWVuKHRoaXMubm9kZSlcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjQyLCB7IHNjYWxlWDogMC4wNCwgc2NhbGVZOiAxLjIyIH0sIHsgZWFzaW5nOiAncXVhZEluJyB9KVxuICAgICAgICAgICAgICAgIC5jYWxsKCgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgLy8gxJDhu5VpIGjDrG5oIHNhbmcgV0lMRCB2w6Ag4bqpbiBraHVuZyB2w6BuZyBjxalcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgICAgY29uc3Qgd2lsZEZyYW1lID0gQXNzZXRSZWdpc3RyeS5nZXRTeW1ib2xGcmFtZShTeW1ib2xJZC5XSUxEKTtcbiAgICAgICAgICAgICAgICAgICAgaWYgKHdpbGRGcmFtZSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5pY29uU3ByaXRlLnNwcml0ZUZyYW1lID0gd2lsZEZyYW1lO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHN6ID0gU2xvdENvbmZpZy5TWU1CT0xfVklTVUFMX1NJWkUgKyA0O1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmljb25TcHJpdGUubm9kZS5zZXRDb250ZW50U2l6ZShzeiwgc3opO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLndpbkdsb3dHcmFwaGljcy5ub2RlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLy8gQsaw4bubYyAyOiBCdW5nIHRo4bq7IFdJTEQgcmEgbeG6oW5oIG3hur0gduG7m2kgxJHhu5kgbuG6o3kgxJHDoG4gaOG7k2lcbiAgICAgICAgICAgICAgICAudG8oZHVyYXRpb24gKiAwLjU4LCB7IHNjYWxlWDogMS4wLCBzY2FsZVk6IDEuMCB9LCB7IGVhc2luZzogJ2JhY2tPdXQnIH0pXG4gICAgICAgICAgICAgICAgLmNhbGwoKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuc3RhcnQoKTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqIFbhur0gdmnhu4FuIHPDoW5nIHbDoG5nIHLhu7FjIHF1YW5oIMO0IHRyw7puZyB0aMaw4bufbmcgKi9cbiAgICBwcml2YXRlIGRyYXdXaW5BdXJhKCk6IHZvaWQge1xuICAgICAgICBjb25zdCBnID0gdGhpcy53aW5HbG93R3JhcGhpY3M7XG4gICAgICAgIGcuY2xlYXIoKTtcbiAgICAgICAgY29uc3QgaGFsZiA9IChTbG90Q29uZmlnLlJPV19IRUlHSFQgLSA4KSAvIDI7XG5cbiAgICAgICAgZy5maWxsQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIxMCwgNjUsIDUyKTtcbiAgICAgICAgZy5yb3VuZFJlY3QoLWhhbGYsIC1oYWxmLCBoYWxmICogMiwgaGFsZiAqIDIsIDE0KTtcbiAgICAgICAgZy5maWxsKCk7XG5cbiAgICAgICAgZy5saW5lV2lkdGggPSAzLjU7XG4gICAgICAgIGcuc3Ryb2tlQ29sb3IgPSBjYy5jb2xvcigyNTUsIDIzNiwgMTIwLCAyNDUpO1xuICAgICAgICBnLnJvdW5kUmVjdCgtaGFsZiwgLWhhbGYsIGhhbGYgKiAyLCBoYWxmICogMiwgMTQpO1xuICAgICAgICBnLnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBIT09LUyBU4buwIMSQ4buYTkcgQ+G7pkEgY2MuTm9kZVBvb2xcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgcHVibGljIHVudXNlKCk6IHZvaWQge1xuICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5ub2RlKTtcbiAgICAgICAgaWYgKHRoaXMuZ29sZEZyYW1lU3ByaXRlKSB7XG4gICAgICAgICAgICBjYy5Ud2Vlbi5zdG9wQWxsQnlUYXJnZXQodGhpcy5nb2xkRnJhbWVTcHJpdGUubm9kZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuaWNvblNwcml0ZSkge1xuICAgICAgICAgICAgY2MuVHdlZW4uc3RvcEFsbEJ5VGFyZ2V0KHRoaXMuaWNvblNwcml0ZS5ub2RlKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy53aW5HbG93R3JhcGhpY3MpIHtcbiAgICAgICAgICAgIHRoaXMud2luR2xvd0dyYXBoaWNzLm5vZGUuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5fY2VsbERhdGEgPSBudWxsO1xuICAgIH1cblxuICAgIHB1YmxpYyByZXVzZSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5ub2RlLm9wYWNpdHkgPSAyNTU7XG4gICAgICAgIHRoaXMubm9kZS5zY2FsZSA9IDE7XG4gICAgICAgIHRoaXMubm9kZS5hbmdsZSA9IDA7XG4gICAgfVxufVxuIl19
//------QC-SOURCE-SPLIT------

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
//------QC-SOURCE-SPLIT------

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
//------QC-SOURCE-SPLIT------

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
//------QC-SOURCE-SPLIT------
