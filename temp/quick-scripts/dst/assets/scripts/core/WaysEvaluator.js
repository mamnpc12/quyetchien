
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbImFzc2V0c1xcc2NyaXB0c1xcY29yZVxcV2F5c0V2YWx1YXRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7Ozs7Ozs7R0FPRzs7O0FBRUgsbURBTzhCO0FBRTlCLG1FQUFtRTtBQUNuRSxJQUFJLFlBQVksR0FBVyxDQUFDLENBQUM7QUFFN0I7SUFBQTtJQW9YQSxDQUFDO0lBblhHLDZDQUE2QztJQUMvQix3QkFBVSxHQUF4QixVQUF5QixRQUFrQixFQUFFLFlBQTZCO1FBQTdCLDZCQUFBLEVBQUEsb0JBQTZCO1FBQ3RFLE9BQU87WUFDSCxHQUFHLEVBQUUsWUFBWSxFQUFFO1lBQ25CLFFBQVEsVUFBQTtZQUNSLFlBQVksY0FBQTtTQUNmLENBQUM7SUFDTixDQUFDO0lBRUQ7Ozs7OztPQU1HO0lBQ1csNEJBQWMsR0FBNUIsVUFDSSxHQUFXLEVBQ1gsZ0JBQStDLEVBQy9DLGNBQStCO1FBRC9CLGlDQUFBLEVBQUEscUJBQStDO1FBQy9DLCtCQUFBLEVBQUEsc0JBQStCO1FBRS9CLElBQU0sZUFBZSxHQUFHLGNBQWMsSUFBSSxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsVUFBQSxDQUFDLElBQUksT0FBQSxDQUFDLENBQUMsUUFBUSxLQUFLLHFCQUFRLENBQUMsT0FBTyxFQUEvQixDQUErQixDQUFDLENBQUM7UUFFdEcsSUFBTSxVQUFVLEdBQWUsRUFBRSxDQUFDO1FBQ2xDLElBQU0sT0FBTyxHQUFhLEVBQUUsQ0FBQztRQUM3QixJQUFJLFdBQVcsR0FBRyxDQUFDLENBQUM7UUFFcEIsSUFBTSxNQUFNLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyx1QkFBVSxDQUFDLE9BQU8sQ0FBZSxDQUFDO1FBQzdELEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxNQUFNLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFO1lBQ3BDLElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQztZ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LEtBQUssT0FBQTtpQkFDUixDQUFDLENBQUM7YUFDTjtZQUVELDJGQUEyRjtZQUMzRixJQUFNLFlBQVksR0FBRyxVQUFVLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQztZQUNoRCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsWUFBWSxFQUFFLENBQUMsRUFBRSxFQUFFO2dCQUNuQyxJQUFNLE9BQU8sR0FBRyxhQUFhLENBQUMsY0FBYyxDQUFDLEdBQUcsRUFBRSxNQUFNLEVBQUUsS0FBSyxDQUFDLENBQUM7Z0JBQ2pFLElBQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUM7Z0JBQzVCLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7Z0JBQ3JCLFVBQVUsQ0FBQyxJQUFJLENBQUM7b0JBQ1osSUFBSSxFQUFFLE9BQU87b0JBQ2IsZ0JBQWdCLEVBQUUsQ0FBQztvQkFDbkIsS0FBSyxPQUFBO2lCQUNSLENBQUMsQ0FBQzthQUNOO1lBRUQsSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLE1BQU0sQ0FBQztZQUNuQixlQUFlLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ25DLGFBQWEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7U0FDbEM7UUFFRCxPQUFPLEVBQUUsZUFBZSxpQkFBQSxFQUFFLGFBQWEsZUFBQSxFQUFFLENBQUM7SUFDOUMsQ0FBQztJQUVELDhFQUE4RTtJQUNoRSwyQkFBYSxHQUEzQixVQUE0QixHQUFXO1FBQ25DLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDLEdBQUcsR0FBRyxDQUFDO0lBQzFELENBQUM7SUFDTCxvQkFBQztBQUFELENBcFhBLEFBb1hDLElBQUE7QUFwWFksc0NBQWEiLCJmaWxlIjoiIiwic291cmNlUm9vdCI6Ii8iLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFdheXNFdmFsdWF0b3IudHNcbiAqIFRodeG6rXQgdG/DoW4gdGh14bqnbiBUeXBlU2NyaXB0IGTDsiB0aOG6r25nIDM2MDAgV2F5cyAoTGVmdC10by1SaWdodCkgdHLDqm4gbMaw4bubaSA2IGPhu5l0IFszLCA0LCA1LCA1LCA0LCAzXSxcbiAqIHjhu60gbMO9IG7hu5UgZMOieSBjaHV54buBbiAoQ2FzY2FkZS9UdW1ibGUpLCBiaeG6v24gaMOsbmggS2h1bmcgVmnhu4FuIFbDoG5nIC0+IFdJTEQgdsOgIGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zLlxuICpcbiAqIMSQ4bq3YyDEkWnhu4NtIGtp4bq/biB0csO6YzpcbiAqIC0gWmVybyBFbmdpbmUgRGVwZW5kZW5jeTogS2jDtG5nIHBo4bulIHRodeG7mWMgdsOgbyBjYy5Ob2RlIGhheSBWaWV3LCBjw7MgdGjhu4MgY2jhuqF5IMSR4buZYyBs4bqtcCB0csOqbiBj4bqjIENsaWVudCAmIFNlcnZlci5cbiAqL1xuXG5pbXBvcnQge1xuICAgIElDZWxsQ29vcmQsXG4gICAgSUV2YWx1YXRpb25SZXN1bHQsXG4gICAgSUdyaWRDZWxsLFxuICAgIElXYXlXaW5EZXRhaWwsXG4gICAgU2xvdENvbmZpZyxcbiAgICBTeW1ib2xJZCxcbn0gZnJvbSAnLi4vY29uZmlnL1Nsb3RDb25maWcnO1xuXG4vKiogQuG7mSDEkeG6v20gdOG7sSB0xINuZyDEkeG7gyBj4bqlcCBVSUQgZHV5IG5o4bqldCBjaG8gbeG7l2kgw7QgZOG7ryBsaeG7h3Ugc2luaCByYSAqL1xubGV0IF9uZXh0Q2VsbFVpZDogbnVtYmVyID0gMTtcblxuZXhwb3J0IGNsYXNzIFdheXNFdmFsdWF0b3Ige1xuICAgIC8qKiBU4bqhbyBt4buZdCDDtCBk4buvIGxp4buHdSBt4bubaSB24bubaSBVSUQgZHV5IG5o4bqldCAqL1xuICAgIHB1YmxpYyBzdGF0aWMgY3JlYXRlQ2VsbChzeW1ib2xJZDogU3ltYm9sSWQsIGlzR29sZEZyYW1lZDogYm9vbGVhbiA9IGZhbHNlKTogSUdyaWRDZWxsIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIHVpZDogX25leHRDZWxsVWlkKyssXG4gICAgICAgICAgICBzeW1ib2xJZCxcbiAgICAgICAgICAgIGlzR29sZEZyYW1lZCxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBTaW5oIG5n4bqrdSBuaGnDqm4gbeG7mXQgYmnhu4N1IHTGsOG7o25nIGNobyBj4buZdCBgY29sYCBk4buxYSB0csOqbiBi4bqjbmcgdHLhu41uZyBz4buRIChXZWlnaHQpLlxuICAgICAqIC0gQ+G7mXQgMCBraMO0bmcgc2luaCBXSUxEIHThu7Egbmhpw6puIMSR4buDIMSR4bqjbSBi4bqjbyBjaHXhuqluIHRvw6FuIGjhu41jIFdheXMgU2xvdC5cbiAgICAgKiAtIEPhu5l0IDIgdsOgIEPhu5l0IDMgKEPhu5l0IDMgJiA0IHRyw6puIGdpYW8gZGnhu4duKSBjw7MgdOG7tyBs4buHIGBHT0xEX0ZSQU1FX0NIQU5DRWAgeHXhuqV0IGhp4buHbiBLaHVuZyBWaeG7gW4gVsOgbmdcbiAgICAgKiAgIGNobyBjw6FjIGJp4buDdSB0xrDhu6NuZyB0aMaw4budbmcgKEhpZ2gvTG93IHBheSkuXG4gICAgICogLSBHaeG7m2kgaOG6oW4gdOG7kWkgxJFhIDEgU0NBVFRFUiB0csOqbiBjw7luZyBt4buZdCBj4buZdCDEkeG7gyB0csOhbmggdHLDuW5nIGzhurdwIHbDtCBuZ2jEqWEuXG4gICAgICovXG4gICAgcHVibGljIHN0YXRpYyByb2xsUmFuZG9tQ2VsbChcbiAgICAgICAgY29sOiBudW1iZXIsXG4gICAgICAgIGV4aXN0aW5nQ29sQ2VsbHM6IFJlYWRvbmx5QXJyYXk8SUdyaWRDZWxsPiA9IFtdLFxuICAgICAgICBmb3JjZU5vU2NhdHRlcjogYm9vbGVhbiA9IGZhbHNlXG4gICAgKTogSUdyaWRDZWxsIHtcbiAgICAgICAgY29uc3QgaGFzU2NhdHRlckluQ29sID0gZm9yY2VOb1NjYXR0ZXIgfHwgZXhpc3RpbmdDb2xDZWxscy5zb21lKGMgPT4gYy5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuU0NBVFRFUik7XG5cbiAgICAgICAgY29uc3QgY2FuZGlkYXRlczogU3ltYm9sSWRbXSA9IFtdO1xuICAgICAgICBjb25zdCB3ZWlnaHRzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgICBsZXQgdG90YWxXZWlnaHQgPSAwO1xuXG4gICAgICAgIGNvbnN0IGFsbElkcyA9IE9iamVjdC5rZXlzKFNsb3RDb25maWcuU1lNQk9MUykgYXMgU3ltYm9sSWRbXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhbGxJZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHN5bUlkID0gYWxsSWRzW2ldO1xuICAgICAgICAgICAgLy8gV0lMRCB04buxIG5oacOqbiBjaOG7iSB4deG6pXQgaGnhu4duIHThu6sgY+G7mXQgMS4uNCAoYmnhur9uIGjDrG5oIEtodW5nIFbDoG5nIOG7nyBj4buZdCAyLCAzKVxuICAgICAgICAgICAgaWYgKHN5bUlkID09PSBTeW1ib2xJZC5XSUxEICYmIChjb2wgPT09IDAgfHwgY29sID09PSA1KSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKHN5bUlkID09PSBTeW1ib2xJZC5TQ0FUVEVSICYmIGhhc1NjYXR0ZXJJbkNvbCkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgdyA9IFNsb3RDb25maWcuU1lNQk9MU1tzeW1JZF0ud2VpZ2h0O1xuICAgICAgICAgICAgaWYgKHcgPiAwKSB7XG4gICAgICAgICAgICAgICAgY2FuZGlkYXRlcy5wdXNoKHN5bUlkKTtcbiAgICAgICAgICAgICAgICB3ZWlnaHRzLnB1c2godyk7XG4gICAgICAgICAgICAgICAgdG90YWxXZWlnaHQgKz0gdztcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGxldCByID0gTWF0aC5yYW5kb20oKSAqIHRvdGFsV2VpZ2h0O1xuICAgICAgICBsZXQgY2hvc2VuOiBTeW1ib2xJZCA9IFN5bWJvbElkLko7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2FuZGlkYXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgciAtPSB3ZWlnaHRzW2ldO1xuICAgICAgICAgICAgaWYgKHIgPD0gMCkge1xuICAgICAgICAgICAgICAgIGNob3NlbiA9IGNhbmRpZGF0ZXNbaV07XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBLaeG7g20gdHJhIMSRaeG7gXUga2nhu4duIGfhuq9uIEtodW5nIFZp4buBbiBWw6BuZyDhu58gQ+G7mXQgMyAmIEPhu5l0IDQgKGluZGV4IDIsIDMpXG4gICAgICAgIGNvbnN0IGNhbkhhdmVHb2xkRnJhbWUgPVxuICAgICAgICAgICAgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NPTFMuaW5kZXhPZihjb2wpICE9PSAtMSAmJlxuICAgICAgICAgICAgY2hvc2VuICE9PSBTeW1ib2xJZC5XSUxEICYmXG4gICAgICAgICAgICBjaG9zZW4gIT09IFN5bWJvbElkLlNDQVRURVI7XG5cbiAgICAgICAgY29uc3QgaXNHb2xkRnJhbWVkID0gY2FuSGF2ZUdvbGRGcmFtZSAmJiBNYXRoLnJhbmRvbSgpIDwgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NIQU5DRTtcbiAgICAgICAgcmV0dXJuIFdheXNFdmFsdWF0b3IuY3JlYXRlQ2VsbChjaG9zZW4sIGlzR29sZEZyYW1lZCk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogU2luaCB0b8OgbiBi4buZIG1hIHRy4bqtbiBiw6BuIHF1YXkgbeG7m2kgYGdyaWRbNl1bUk9XX0NPVU5UU1tjb2xdXWAuXG4gICAgICogQHBhcmFtIGd1YXJhbnRlZUZlYXR1cmVCdXkgTuG6v3UgPSB0cnVlIChNdWEgRnJlZSBTcGlucyksIMSR4bqjbSBi4bqjbyByxqFpIHThu5FpIHRoaeG7g3UgMyBiaeG7g3UgdMaw4bujbmcgU0NBVFRFUiFcbiAgICAgKi9cbiAgICBwdWJsaWMgc3RhdGljIGdlbmVyYXRlSW5pdGlhbEdyaWQoZ3VhcmFudGVlRmVhdHVyZUJ1eTogYm9vbGVhbiA9IGZhbHNlKTogSUdyaWRDZWxsW11bXSB7XG4gICAgICAgIGNvbnN0IGdyaWQ6IElHcmlkQ2VsbFtdW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgY29uc3Qgcm93Q291bnQgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IGNvbEFycjogSUdyaWRDZWxsW10gPSBbXTtcbiAgICAgICAgICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IHJvd0NvdW50OyByb3crKykge1xuICAgICAgICAgICAgICAgIGNvbEFyci5wdXNoKFdheXNFdmFsdWF0b3Iucm9sbFJhbmRvbUNlbGwoY29sLCBjb2xBcnIsIGd1YXJhbnRlZUZlYXR1cmVCdXkpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGdyaWQucHVzaChjb2xBcnIpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGd1YXJhbnRlZUZlYXR1cmVCdXkpIHtcbiAgICAgICAgICAgIC8vIENo4buNbiBuZ+G6q3Ugbmhpw6puIDMgaG/hurdjIDQgY+G7mXQga2jDoWMgbmhhdSDEkeG7gyDEkeG6t3QgU0NBVFRFUiBjaOG6r2MgY2jhuq9uIGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zXG4gICAgICAgICAgICBjb25zdCBzY2F0dGVyQ291bnQgPSBNYXRoLnJhbmRvbSgpIDwgMC4yMiA/IDQgOiAzO1xuICAgICAgICAgICAgY29uc3QgY29sSW5kaWNlcyA9IFswLCAxLCAyLCAzLCA0LCA1XTtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSBjb2xJbmRpY2VzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgICAgICAgICAgY29uc3QgdG1wID0gY29sSW5kaWNlc1tpXTtcbiAgICAgICAgICAgICAgICBjb2xJbmRpY2VzW2ldID0gY29sSW5kaWNlc1tqXTtcbiAgICAgICAgICAgICAgICBjb2xJbmRpY2VzW2pdID0gdG1wO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCBzY2F0dGVyQ291bnQ7IGsrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGMgPSBjb2xJbmRpY2VzW2tdO1xuICAgICAgICAgICAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBTbG90Q29uZmlnLlJPV19DT1VOVFNbY10pO1xuICAgICAgICAgICAgICAgIGdyaWRbY11bcl0gPSBXYXlzRXZhbHVhdG9yLmNyZWF0ZUNlbGwoU3ltYm9sSWQuU0NBVFRFUiwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGdyaWQ7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgICAqIFRIVeG6rFQgVE/DgU4gRMOSIFRI4bquTkcgMzYwMCBXQVlTIChMRUZULVRPLVJJR0hUIFdBWVMgRVZBTFVBVElPTilcbiAgICAgKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgICogUXV5IHThuq9jOlxuICAgICAqIDEuIFF1w6l0IHThuqV0IGPhuqMgY8OhYyBsb+G6oWkgYmnhu4N1IHTGsOG7o25nIHRy4bqjIHRoxrDhu59uZyB4deG6pXQgaGnhu4duIOG7nyBD4buZdCAxIChpbmRleCAwKS5cbiAgICAgKiAgICAoSOG7lyB0cuG7oyBj4bqjIHRyxrDhu51uZyBo4bujcCBD4buZdCAxIGPDsyBXSUxEIG7hu5FpIHNhbmcgY8OhYyBj4buZdCBr4bq/IHRp4bq/cCkuXG4gICAgICogMi4gVuG7m2kgbeG7l2kgYmnhu4N1IHTGsOG7o25nIOG7qW5nIHZpw6puIGB0YXJnZXRTeW1gLCBkdXnhu4d0IGxpw6puIHRp4bq/cCB04burIHRyw6FpIHNhbmcgcGjhuqNpIChjb2wgPSAwIC0+IDUpOlxuICAgICAqICAgIC0gVGh1IHRo4bqtcCBt4buNaSDDtCDhu58gY+G7mXQgYGNvbGAga2jhu5twIGBjZWxsLnN5bWJvbElkID09PSB0YXJnZXRTeW0gfHwgY2VsbC5zeW1ib2xJZCA9PT0gV0lMRGAuXG4gICAgICogICAgLSBO4bq/dSBn4bq3cCBj4buZdCBraMO0bmcgY8OzIMO0IG7DoG8ga2jhu5twIC0+IE5n4bqvdCBjaHXhu5dpIGxpw6puIHRp4bq/cCBuZ2F5IGzhuq1wIHThu6ljLlxuICAgICAqIDMuIE7hur91IMSR4buZIGTDoGkgY2h14buXaSBj4buZdCBsacOqbiB0aeG6v3AgPj0gMyAoTUlOX01BVENIX1JFRUxTKTpcbiAgICAgKiAgICAtIFPhu5EgY8OhY2ggdGjhuq9uZzogYFdheXMgPSBjb3VudChjb2wgMCkgKiBjb3VudChjb2wgMSkgKiAuLi4gKiBjb3VudChjb2wgay0xKWBcbiAgICAgKiAgICAtIMSQaeG7g20gZ+G7kWM6IGBCYXNlV2luID0gV2F5cyAqIFBheXRhYmxlW3RhcmdldFN5bV1ba10gKiAodG90YWxCZXQgLyBCQVNFX0JFVF9ESVZJU09SKWBcbiAgICAgKiAgICAtIMSQaeG7g20gdGjhu7FjIG5o4bqtbjogYEZpbmFsV2luID0gQmFzZVdpbiAqIGN1cnJlbnRNdWx0aXBsaWVyYFxuICAgICAqIDQuIFBow6JuIGxv4bqhaSBjw6FjIMO0IHRoYW0gZ2lhIHThu5UgaOG7o3AgdGjhuq9uZyAoa2jhu60gdHLDuW5nIGzhurdwIGLhurFuZyBraMOzYSBgXCJjb2xfcm93XCJgKTpcbiAgICAgKiAgICAtIE7hur91IGBjZWxsLmlzR29sZEZyYW1lZCA9PT0gdHJ1ZWAgKOG7nyBj4buZdCAyLCAzKTogxJDGsGEgdsOgbyBgZ29sZFRvV2lsZENlbGxzYCAoc+G6vSBow7NhIHRow6BuaCBXSUxEKS5cbiAgICAgKiAgICAtIE5nxrDhu6NjIGzhuqFpOiDEkMawYSB2w6BvIGBleHBsb2RlQ2VsbHNgIChz4bq9IG7hu5UgdHVuZyDEkeG7gyBjw6FjIMO0IHBow61hIHRyw6puIHLGoWkgeHXhu5FuZykuXG4gICAgICovXG4gICAgcHVibGljIHN0YXRpYyBldmFsdWF0ZShcbiAgICAgICAgZ3JpZDogUmVhZG9ubHlBcnJheTxSZWFkb25seUFycmF5PElHcmlkQ2VsbD4+LFxuICAgICAgICB0b3RhbEJldDogbnVtYmVyLFxuICAgICAgICBjdXJyZW50TXVsdGlwbGllcjogbnVtYmVyXG4gICAgKTogSUV2YWx1YXRpb25SZXN1bHQge1xuICAgICAgICBpZiAoIWdyaWQgfHwgZ3JpZC5sZW5ndGggIT09IFNsb3RDb25maWcuUkVFTF9DT1VOVCkge1xuICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBbV2F5c0V2YWx1YXRvcl0gTWEgdHLhuq1uIGdyaWQga2jDtG5nIGjhu6NwIGzhu4chIEPhuqduIMSR4bunICR7U2xvdENvbmZpZy5SRUVMX0NPVU5UfSBj4buZdC5gKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHdpbkRldGFpbHM6IElXYXlXaW5EZXRhaWxbXSA9IFtdO1xuICAgICAgICBjb25zdCB1bmlxdWVXaW5DZWxsTWFwOiBNYXA8c3RyaW5nLCBJQ2VsbENvb3JkPiA9IG5ldyBNYXAoKTtcbiAgICAgICAgY29uc3QgdW5pdEJldCA9IHRvdGFsQmV0IC8gU2xvdENvbmZpZy5CQVNFX0JFVF9ESVZJU09SO1xuXG4gICAgICAgIC8vIFThuq1wIGJp4buDdSB0xrDhu6NuZyDhu6luZyB2acOqbiBj4bqnbiB4w6l0OlxuICAgICAgICAvLyAtIE7hur91IGPhu5l0IDAga2jDtG5nIGPDsyBXSUxEOiBjaOG7iSBj4bqnbiB4w6l0IGPDoWMgYmnhu4N1IHTGsOG7o25nIHRoxrDhu51uZyB0aOG7sWMgc+G7sSBjw7MgbeG6t3Qg4bufIGPhu5l0IDAgKHThu5FpIMSRYSAzIGxv4bqhaSEpLlxuICAgICAgICAvLyAtIE7hur91IGPhu5l0IDAgY8OzIFdJTEQ6IHjDqXQgdG/DoG4gYuG7mSA5IGJp4buDdSB0xrDhu6NuZyB0aMaw4budbmcgxJHhu4MgV0lMRCBj4buZdCAwIG7hu5FpIMSRxrDhu6NjIHbhu5tpIG3hu41pIGJp4buDdSB0xrDhu6NuZyBj4buZdCAxKy5cbiAgICAgICAgY29uc3QgY29sMCA9IGdyaWRbMF07XG4gICAgICAgIGNvbnN0IGNvbDBIYXNXaWxkID0gY29sMC5zb21lKGMgPT4gYy5zeW1ib2xJZCA9PT0gU3ltYm9sSWQuV0lMRCk7XG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZVN5bWJvbHM6IFN5bWJvbElkW10gPSBbXTtcblxuICAgICAgICBpZiAoY29sMEhhc1dpbGQpIHtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgU2xvdENvbmZpZy5QQVlBQkxFX1NZTUJPTFMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgICAgICBjYW5kaWRhdGVTeW1ib2xzLnB1c2goU2xvdENvbmZpZy5QQVlBQkxFX1NZTUJPTFNbaV0pO1xuICAgICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBjb2wwLmxlbmd0aDsgcisrKSB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltID0gY29sMFtyXS5zeW1ib2xJZDtcbiAgICAgICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgICAgICAgIHN5bSAhPT0gU3ltYm9sSWQuU0NBVFRFUiAmJlxuICAgICAgICAgICAgICAgICAgICBzeW0gIT09IFN5bWJvbElkLldJTEQgJiZcbiAgICAgICAgICAgICAgICAgICAgY2FuZGlkYXRlU3ltYm9scy5pbmRleE9mKHN5bSkgPT09IC0xXG4gICAgICAgICAgICAgICAgKSB7XG4gICAgICAgICAgICAgICAgICAgIGNhbmRpZGF0ZVN5bWJvbHMucHVzaChzeW0pO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFF1w6l0IHThu6sgdHLDoWkgc2FuZyBwaOG6o2kgY2hvIHThu6tuZyBiaeG7g3UgdMaw4bujbmcg4bupbmcgdmnDqm5cbiAgICAgICAgZm9yIChsZXQgc0lkeCA9IDA7IHNJZHggPCBjYW5kaWRhdGVTeW1ib2xzLmxlbmd0aDsgc0lkeCsrKSB7XG4gICAgICAgICAgICBjb25zdCB0YXJnZXRTeW0gPSBjYW5kaWRhdGVTeW1ib2xzW3NJZHhdO1xuICAgICAgICAgICAgY29uc3QgbWF0Y2hlZFBlckNvbDogSUNlbGxDb29yZFtdW10gPSBbXTtcbiAgICAgICAgICAgIGxldCBoYXNBY3R1YWxUYXJnZXRTeW1ib2wgPSBmYWxzZTtcblxuICAgICAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvbENlbGxzID0gZ3JpZFtjb2xdO1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvbE1hdGNoZXM6IElDZWxsQ29vcmRbXSA9IFtdO1xuXG4gICAgICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgY29sQ2VsbHMubGVuZ3RoOyByb3crKykge1xuICAgICAgICAgICAgICAgICAgICBjb25zdCBjZWxsU3ltID0gY29sQ2VsbHNbcm93XS5zeW1ib2xJZDtcbiAgICAgICAgICAgICAgICAgICAgaWYgKGNlbGxTeW0gPT09IHRhcmdldFN5bSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgaGFzQWN0dWFsVGFyZ2V0U3ltYm9sID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbE1hdGNoZXMucHVzaCh7IGNvbCwgcm93IH0pO1xuICAgICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKGNlbGxTeW0gPT09IFN5bWJvbElkLldJTEQpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbE1hdGNoZXMucHVzaCh7IGNvbCwgcm93IH0pO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gxJDhu6l0IGNodeG7l2kgbGnDqm4gdGnhur9wIHThu6sgdHLDoWkgc2FuZyBwaOG6o2kgLT4gZOG7q25nIHF1w6l0IGJp4buDdSB0xrDhu6NuZyBuw6B5XG4gICAgICAgICAgICAgICAgaWYgKGNvbE1hdGNoZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBtYXRjaGVkUGVyQ29sLnB1c2goY29sTWF0Y2hlcyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnN0IG1hdGNoZWRSZWVscyA9IG1hdGNoZWRQZXJDb2wubGVuZ3RoO1xuXG4gICAgICAgICAgICAvLyBUcsaw4budbmcgaOG7o3AgY+G7sWMgaGnhur9tIGPhuqMgMysgY+G7mXQgxJHhuqd1IHRvw6BuIFdJTEQgbcOgIGtow7RuZyBjw7MgYmnhu4N1IHTGsOG7o25nIHRoxrDhu51uZyBuw6BvOlxuICAgICAgICAgICAgLy8gQ2jhu4kgdMOtbmggdGjGsOG7n25nIDEgbOG6p24gdGhlbyBiaeG7g3UgdMaw4bujbmcgY2FvIMSRaeG7g20gbmjhuqV0IChCQU5ESVQpIMSR4buDIGtow7RuZyBj4buZbmcgdHLDuW5nIDkgbOG6p24uXG4gICAgICAgICAgICBpZiAoIWhhc0FjdHVhbFRhcmdldFN5bWJvbCAmJiB0YXJnZXRTeW0gIT09IFN5bWJvbElkLkJBTkRJVCkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAobWF0Y2hlZFJlZWxzID49IFNsb3RDb25maWcuTUlOX01BVENIX1JFRUxTKSB7XG4gICAgICAgICAgICAgICAgLy8gVMOtbmggdMOtY2ggc+G7kSDEkcaw4budbmcgdGjhuq9uZzogY291bnRbMF0gKiBjb3VudFsxXSAqIC4uLiAqIGNvdW50W21hdGNoZWRSZWVscyAtIDFdXG4gICAgICAgICAgICAgICAgbGV0IHdheXNDb3VudCA9IDE7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltYm9sV2lubmluZ0NlbGxzOiBJQ2VsbENvb3JkW10gPSBbXTtcblxuICAgICAgICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbWF0Y2hlZFJlZWxzOyBjKyspIHtcbiAgICAgICAgICAgICAgICAgICAgd2F5c0NvdW50ICo9IG1hdGNoZWRQZXJDb2xbY10ubGVuZ3RoO1xuICAgICAgICAgICAgICAgICAgICBmb3IgKGxldCBtID0gMDsgbSA8IG1hdGNoZWRQZXJDb2xbY10ubGVuZ3RoOyBtKyspIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGNvb3JkID0gbWF0Y2hlZFBlckNvbFtjXVttXTtcbiAgICAgICAgICAgICAgICAgICAgICAgIHN5bWJvbFdpbm5pbmdDZWxscy5wdXNoKGNvb3JkKTtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGtleSA9IGAke2Nvb3JkLmNvbH1fJHtjb29yZC5yb3d9YDtcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmICghdW5pcXVlV2luQ2VsbE1hcC5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHVuaXF1ZVdpbkNlbGxNYXAuc2V0KGtleSwgY29vcmQpO1xuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgY29uc3Qgc3ltRGVmID0gU2xvdENvbmZpZy5TWU1CT0xTW3RhcmdldFN5bV07XG4gICAgICAgICAgICAgICAgY29uc3QgcGF5dGFibGVPZGRzID0gc3ltRGVmLnBheW91dHNbbWF0Y2hlZFJlZWxzXSB8fCAwO1xuICAgICAgICAgICAgICAgIGNvbnN0IGJhc2VXaW5BbW91bnQgPSB3YXlzQ291bnQgKiBwYXl0YWJsZU9kZHMgKiB1bml0QmV0O1xuICAgICAgICAgICAgICAgIGNvbnN0IG11bHRpcGxpZWRXaW5BbW91bnQgPSBiYXNlV2luQW1vdW50ICogY3VycmVudE11bHRpcGxpZXI7XG5cbiAgICAgICAgICAgICAgICB3aW5EZXRhaWxzLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICBzeW1ib2xJZDogdGFyZ2V0U3ltLFxuICAgICAgICAgICAgICAgICAgICBtYXRjaGVkUmVlbHMsXG4gICAgICAgICAgICAgICAgICAgIHdheXNDb3VudCxcbiAgICAgICAgICAgICAgICAgICAgcGF5dGFibGVPZGRzLFxuICAgICAgICAgICAgICAgICAgICBiYXNlV2luQW1vdW50OiBXYXlzRXZhbHVhdG9yLnJvdW5kQ3VycmVuY3koYmFzZVdpbkFtb3VudCksXG4gICAgICAgICAgICAgICAgICAgIG11bHRpcGxpZWRXaW5BbW91bnQ6IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeShtdWx0aXBsaWVkV2luQW1vdW50KSxcbiAgICAgICAgICAgICAgICAgICAgd2lubmluZ0NlbGxzOiBzeW1ib2xXaW5uaW5nQ2VsbHMsXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQaMOibiB0w6FjaCBkYW5oIHPDoWNoIMO0IHRo4bqvbmcgdGjDoG5oOlxuICAgICAgICAvLyAxKSBnb2xkVG9XaWxkQ2VsbHM6IMOUIHRo4bqvbmcgY8OzIEtodW5nIFZp4buBbiBWw6BuZyAoQ+G7mXQgMiwgMykgLT4gQmnhur9uIHRow6BuaCBXSUxEIHThuqFpIGNo4buXXG4gICAgICAgIC8vIDIpIGV4cGxvZGVDZWxsczogw5QgdGjhuq9uZyBiw6xuaCB0aMaw4budbmcgKGhv4bq3YyBXSUxEIMSRw6MgZMO5bmcpIC0+IE7hu5UgdHVuZyB2w6AgYmnhur9uIG3huqV0XG4gICAgICAgIGNvbnN0IGFsbFdpbm5pbmdDZWxsczogSUNlbGxDb29yZFtdID0gW107XG4gICAgICAgIGNvbnN0IGV4cGxvZGVDZWxsczogSUNlbGxDb29yZFtdID0gW107XG4gICAgICAgIGNvbnN0IGdvbGRUb1dpbGRDZWxsczogSUNlbGxDb29yZFtdID0gW107XG5cbiAgICAgICAgdW5pcXVlV2luQ2VsbE1hcC5mb3JFYWNoKChjb29yZCkgPT4ge1xuICAgICAgICAgICAgYWxsV2lubmluZ0NlbGxzLnB1c2goY29vcmQpO1xuICAgICAgICAgICAgY29uc3QgY2VsbCA9IGdyaWRbY29vcmQuY29sXVtjb29yZC5yb3ddO1xuICAgICAgICAgICAgY29uc3QgaXNFbGlnaWJsZUdvbGQgPVxuICAgICAgICAgICAgICAgIGNlbGwuaXNHb2xkRnJhbWVkICYmXG4gICAgICAgICAgICAgICAgU2xvdENvbmZpZy5HT0xEX0ZSQU1FX0NPTFMuaW5kZXhPZihjb29yZC5jb2wpICE9PSAtMSAmJlxuICAgICAgICAgICAgICAgIGNlbGwuc3ltYm9sSWQgIT09IFN5bWJvbElkLldJTEQgJiZcbiAgICAgICAgICAgICAgICBjZWxsLnN5bWJvbElkICE9PSBTeW1ib2xJZC5TQ0FUVEVSO1xuXG4gICAgICAgICAgICBpZiAoaXNFbGlnaWJsZUdvbGQpIHtcbiAgICAgICAgICAgICAgICBnb2xkVG9XaWxkQ2VsbHMucHVzaChjb29yZCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIGV4cGxvZGVDZWxscy5wdXNoKGNvb3JkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gUXXDqXQgYmnhu4N1IHTGsOG7o25nIFNDQVRURVIgdHLDqm4gdG/DoG4gYuG7mSA2IGPhu5l0IChjaOG7iSB4w6l0IGvDrWNoIGhv4bqhdCBGcmVlIFNwaW5zIGtoaSBjaHXhu5dpIENhc2NhZGUgxJHDoyBk4burbmcgaG/hurdjIHThu5VuZyBr4bq/dClcbiAgICAgICAgY29uc3Qgc2NhdHRlckNlbGxzOiBJQ2VsbENvb3JkW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgU2xvdENvbmZpZy5SRUVMX0NPVU5UOyBjb2wrKykge1xuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgZ3JpZFtjb2xdLmxlbmd0aDsgcm93KyspIHtcbiAgICAgICAgICAgICAgICBpZiAoZ3JpZFtjb2xdW3Jvd10uc3ltYm9sSWQgPT09IFN5bWJvbElkLlNDQVRURVIpIHtcbiAgICAgICAgICAgICAgICAgICAgc2NhdHRlckNlbGxzLnB1c2goeyBjb2wsIHJvdyB9KTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBsZXQgdHJpZ2dlcmVkRnJlZVNwaW5zID0gMDtcbiAgICAgICAgaWYgKHNjYXR0ZXJDZWxscy5sZW5ndGggPj0gU2xvdENvbmZpZy5TQ0FUVEVSX1RSSUdHRVJfQ09VTlQpIHtcbiAgICAgICAgICAgIGNvbnN0IGV4dHJhU2NhdHRlcnMgPSBzY2F0dGVyQ2VsbHMubGVuZ3RoIC0gU2xvdENvbmZpZy5TQ0FUVEVSX1RSSUdHRVJfQ09VTlQ7XG4gICAgICAgICAgICB0cmlnZ2VyZWRGcmVlU3BpbnMgPVxuICAgICAgICAgICAgICAgIFNsb3RDb25maWcuQkFTRV9GUkVFX1NQSU5TICsgZXh0cmFTY2F0dGVycyAqIFNsb3RDb25maWcuRVhUUkFfRlJFRV9TUElOU19QRVJfU0NBVFRFUjtcbiAgICAgICAgfVxuXG4gICAgICAgIGxldCB0b3RhbEJhc2VXaW4gPSAwO1xuICAgICAgICBsZXQgdG90YWxNdWx0aXBsaWVkV2luID0gMDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3aW5EZXRhaWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICB0b3RhbEJhc2VXaW4gKz0gd2luRGV0YWlsc1tpXS5iYXNlV2luQW1vdW50O1xuICAgICAgICAgICAgdG90YWxNdWx0aXBsaWVkV2luICs9IHdpbkRldGFpbHNbaV0ubXVsdGlwbGllZFdpbkFtb3VudDtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBoYXNXaW46IHdpbkRldGFpbHMubGVuZ3RoID4gMCxcbiAgICAgICAgICAgIHdpbkRldGFpbHMsXG4gICAgICAgICAgICBhbGxXaW5uaW5nQ2VsbHMsXG4gICAgICAgICAgICBleHBsb2RlQ2VsbHMsXG4gICAgICAgICAgICBnb2xkVG9XaWxkQ2VsbHMsXG4gICAgICAgICAgICBhcHBsaWVkTXVsdGlwbGllcjogY3VycmVudE11bHRpcGxpZXIsXG4gICAgICAgICAgICB0b3RhbEJhc2VXaW46IFdheXNFdmFsdWF0b3Iucm91bmRDdXJyZW5jeSh0b3RhbEJhc2VXaW4pLFxuICAgICAgICAgICAgdG90YWxNdWx0aXBsaWVkV2luOiBXYXlzRXZhbHVhdG9yLnJvdW5kQ3VycmVuY3kodG90YWxNdWx0aXBsaWVkV2luKSxcbiAgICAgICAgICAgIHNjYXR0ZXJDZWxscyxcbiAgICAgICAgICAgIHRyaWdnZXJlZEZyZWVTcGlucyxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBD4bqtcCBuaOG6rXQgbWEgdHLhuq1uIGThu68gbGnhu4d1IGxvZ2ljIGBncmlkYCBjaG8gYsaw4bubYyBO4buVICYgUsahaSBEw6J5IENodXnhu4FuIChDYXNjYWRlIFN0ZXApOlxuICAgICAqIDEuIEJp4bq/biBjw6FjIMO0IHRyb25nIGBnb2xkVG9XaWxkQ2VsbHNgIHRow6BuaCBgU3ltYm9sSWQuV0lMRGAgKHThuq90IGPhu50gYGlzR29sZEZyYW1lZCA9IGZhbHNlYCksIGdp4buvIG5ndXnDqm4gduG7iyB0csOtIHRyxrDhu5tjIGtoaSBk4buTbiB0cuG7jW5nIGzhu7FjIVxuICAgICAqIDIuIFjDs2EgY8OhYyDDtCB0cm9uZyBgZXhwbG9kZUNlbGxzYC5cbiAgICAgKiAzLiBE4buTbiBjw6FjIMO0IGPDsm4gbOG6oWkgdHJvbmcgbeG7l2kgY+G7mXQgcsahaSB4deG7kW5nIMSRw6F5IChjaOG7iSBz4buRIGByb3dgIGdp4bqjbSB4deG7kW5nKSDigJQgYmFvIGfhu5NtIGPhuqMgYFdJTERgIHbhu6thIGJp4bq/biBow6xuaCBu4bq/dSBkxrDhu5tpIGNow6JuIG7DsyBjw7Mgw7QgbuG7lSFcbiAgICAgKiA0LiBTaW5oIHRow6ptIGPDoWMgw7QgbeG7m2kgdOG7qyDEkeG7iW5oIGPhu5l0IHLGoWkgeHXhu5FuZyBjaG8gxJHhu6cgYFJPV19DT1VOVFNbY29sXWAgKGAzLTQtNS01LTQtM2ApLlxuICAgICAqXG4gICAgICogVHLhuqMgduG7gSB0aMO0bmcgdGluIGThu4tjaCBjaHV54buDbiBjaGkgdGnhur90IGPhu6dhIHThu6tuZyBj4buZdCDEkeG7gyB04bqnbmcgVmlldyAoYFJlZWxDb2x1bW5gKSBjaOG6oXkgR3Jhdml0eSBUd2VlbiBjaMOtbmggeMOhYyAxMDAlLlxuICAgICAqL1xuICAgIHB1YmxpYyBzdGF0aWMgYXBwbHlDYXNjYWRlVG9HcmlkKFxuICAgICAgICBncmlkOiBJR3JpZENlbGxbXVtdLFxuICAgICAgICBldmFsUmVzdWx0OiBJRXZhbHVhdGlvblJlc3VsdFxuICAgICk6IHtcbiAgICAgICAgc3Vydml2b3JzUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgZnJvbVJvdzogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PjtcbiAgICAgICAgc3Bhd25lZFBlckNvbDogQXJyYXk8QXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IHNwYXduT2Zmc2V0SW5kZXg6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9Pj47XG4gICAgfSB7XG4gICAgICAgIGNvbnN0IGV4cGxvZGVTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBldmFsUmVzdWx0LmV4cGxvZGVDZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYyA9IGV2YWxSZXN1bHQuZXhwbG9kZUNlbGxzW2ldO1xuICAgICAgICAgICAgZXhwbG9kZVNldC5hZGQoYCR7Yy5jb2x9XyR7Yy5yb3d9YCk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBnb2xkVG9XaWxkU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXZhbFJlc3VsdC5nb2xkVG9XaWxkQ2VsbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGMgPSBldmFsUmVzdWx0LmdvbGRUb1dpbGRDZWxsc1tpXTtcbiAgICAgICAgICAgIGdvbGRUb1dpbGRTZXQuYWRkKGAke2MuY29sfV8ke2Mucm93fWApO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc3Vydml2b3JzUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgZnJvbVJvdzogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PiA9IFtdO1xuICAgICAgICBjb25zdCBzcGF3bmVkUGVyQ29sOiBBcnJheTxBcnJheTx7IGNlbGw6IElHcmlkQ2VsbDsgc3Bhd25PZmZzZXRJbmRleDogbnVtYmVyOyB0b1JvdzogbnVtYmVyIH0+PiA9IFtdO1xuXG4gICAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IFNsb3RDb25maWcuUkVFTF9DT1VOVDsgY29sKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldFJvd3MgPSBTbG90Q29uZmlnLlJPV19DT1VOVFNbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IG9sZENvbCA9IGdyaWRbY29sXTtcbiAgICAgICAgICAgIGNvbnN0IG5ld0NvbDogSUdyaWRDZWxsW10gPSBbXTtcbiAgICAgICAgICAgIGNvbnN0IGNvbFN1cnZpdm9yczogQXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IGZyb21Sb3c6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PiA9IFtdO1xuICAgICAgICAgICAgY29uc3QgY29sU3Bhd25lZDogQXJyYXk8eyBjZWxsOiBJR3JpZENlbGw7IHNwYXduT2Zmc2V0SW5kZXg6IG51bWJlcjsgdG9Sb3c6IG51bWJlciB9PiA9IFtdO1xuXG4gICAgICAgICAgICAvLyBCxrDhu5tjIDEgJiAyICYgMzogR2nhu68gbOG6oWkgY8OhYyDDtCBraMO0bmcgYuG7iyBu4buVIChiYW8gZ+G7k20gw7QgS2h1bmcgVsOgbmcgxJHDoyBow7NhIHRow6BuaCBXSUxEKSB2w6AgZOG7k24geHXhu5FuZyDEkcOheVxuICAgICAgICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgb2xkQ29sLmxlbmd0aDsgcm93KyspIHtcbiAgICAgICAgICAgICAgICBjb25zdCBrZXkgPSBgJHtjb2x9XyR7cm93fWA7XG4gICAgICAgICAgICAgICAgaWYgKGV4cGxvZGVTZXQuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgICAgICAgY29udGludWU7IC8vIMOUIG7DoHkgxJHDoyBu4buVIHR1bmchXG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgY29uc3QgY2VsbCA9IG9sZENvbFtyb3ddO1xuICAgICAgICAgICAgICAgIGlmIChnb2xkVG9XaWxkU2V0LmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIEJp4bq/biBow6xuaCB0aMOgbmggV0lMRCB04bqhaSBjaOG7lywgZ+G7oSBi4buPIGtodW5nIHbDoG5nXG4gICAgICAgICAgICAgICAgICAgIGNlbGwuc3ltYm9sSWQgPSBTeW1ib2xJZC5XSUxEO1xuICAgICAgICAgICAgICAgICAgICBjZWxsLmlzR29sZEZyYW1lZCA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIGNvbnN0IHRvUm93ID0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgICAgICBuZXdDb2wucHVzaChjZWxsKTtcbiAgICAgICAgICAgICAgICBjb2xTdXJ2aXZvcnMucHVzaCh7XG4gICAgICAgICAgICAgICAgICAgIGNlbGwsXG4gICAgICAgICAgICAgICAgICAgIGZyb21Sb3c6IHJvdyxcbiAgICAgICAgICAgICAgICAgICAgdG9Sb3csXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIELGsOG7m2MgNDogU2luaCB0aMOqbSBiaeG7g3UgdMaw4bujbmcgbeG7m2kgdOG7qyB0csOqbiDEkeG7iW5oIGPhu5l0IHLGoWkgeHXhu5FuZyBjaG8gxJHhu6cgc+G7kSBow6BuZyAoMy00LTUtNS00LTMpXG4gICAgICAgICAgICBjb25zdCBtaXNzaW5nQ291bnQgPSB0YXJnZXRSb3dzIC0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgbWlzc2luZ0NvdW50OyBzKyspIHtcbiAgICAgICAgICAgICAgICBjb25zdCBuZXdDZWxsID0gV2F5c0V2YWx1YXRvci5yb2xsUmFuZG9tQ2VsbChjb2wsIG5ld0NvbCwgZmFsc2UpO1xuICAgICAgICAgICAgICAgIGNvbnN0IHRvUm93ID0gbmV3Q29sLmxlbmd0aDtcbiAgICAgICAgICAgICAgICBuZXdDb2wucHVzaChuZXdDZWxsKTtcbiAgICAgICAgICAgICAgICBjb2xTcGF3bmVkLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICBjZWxsOiBuZXdDZWxsLFxuICAgICAgICAgICAgICAgICAgICBzcGF3bk9mZnNldEluZGV4OiBzLCAvLyAwIGzDoCDDtCByxqFpIHRo4bqlcCBuaOG6pXQgdHJvbmcgbmjDs20gbeG7m2kgc2luaCwgcyB0xINuZyBk4bqnbiBsw6puIGNhb1xuICAgICAgICAgICAgICAgICAgICB0b1JvdyxcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgZ3JpZFtjb2xdID0gbmV3Q29sO1xuICAgICAgICAgICAgc3Vydml2b3JzUGVyQ29sLnB1c2goY29sU3Vydml2b3JzKTtcbiAgICAgICAgICAgIHNwYXduZWRQZXJDb2wucHVzaChjb2xTcGF3bmVkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7IHN1cnZpdm9yc1BlckNvbCwgc3Bhd25lZFBlckNvbCB9O1xuICAgIH1cblxuICAgIC8qKiBMw6BtIHRyw7JuIHRp4buBbiB04buHIDIgY2jhu68gc+G7kSB0aOG6rXAgcGjDom4gY2jhu5FuZyBzYWkgc+G7kSBk4bqldSBwaOG6qXkgxJHhu5luZyBJRUVFLTc1NCAqL1xuICAgIHB1YmxpYyBzdGF0aWMgcm91bmRDdXJyZW5jeSh2YWw6IG51bWJlcik6IG51bWJlciB7XG4gICAgICAgIHJldHVybiBNYXRoLnJvdW5kKCh2YWwgKyBOdW1iZXIuRVBTSUxPTikgKiAxMDApIC8gMTAwO1xuICAgIH1cbn1cbiJdfQ==