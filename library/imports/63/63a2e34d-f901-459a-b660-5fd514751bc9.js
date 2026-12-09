"use strict";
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