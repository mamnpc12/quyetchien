/**
 * WaysEvaluator.ts
 * Thuật toán thuần TypeScript dò thắng 3600 Ways (Left-to-Right) trên lưới 6 cột [3, 4, 5, 5, 4, 3],
 * xử lý nổ dây chuyền (Cascade/Tumble), biến hình Khung Viền Vàng -> WILD và kích hoạt Free Spins.
 *
 * Đặc điểm kiến trúc:
 * - Zero Engine Dependency: Không phụ thuộc vào cc.Node hay View, có thể chạy độc lập trên cả Client & Server.
 */

import {
    ICellCoord,
    IEvaluationResult,
    IGridCell,
    IWayWinDetail,
    SlotConfig,
    SymbolId,
} from '../config/SlotConfig';

/** Bộ đếm tự tăng để cấp UID duy nhất cho mỗi ô dữ liệu sinh ra */
let _nextCellUid: number = 1;

export class WaysEvaluator {
    /** Tạo một ô dữ liệu mới với UID duy nhất */
    public static createCell(symbolId: SymbolId, isGoldFramed: boolean = false): IGridCell {
        return {
            uid: _nextCellUid++,
            symbolId,
            isGoldFramed,
        };
    }

    /**
     * Sinh ngẫu nhiên một biểu tượng cho cột `col` dựa trên bảng trọng số (Weight).
     * - Cột 0 không sinh WILD tự nhiên để đảm bảo chuẩn toán học Ways Slot.
     * - Cột 2 và Cột 3 (Cột 3 & 4 trên giao diện) có tỷ lệ `GOLD_FRAME_CHANCE` xuất hiện Khung Viền Vàng
     *   cho các biểu tượng thường (High/Low pay).
     * - Giới hạn tối đa 1 SCATTER trên cùng một cột để tránh trùng lặp vô nghĩa.
     */
    public static rollRandomCell(
        col: number,
        existingColCells: ReadonlyArray<IGridCell> = [],
        forceNoScatter: boolean = false
    ): IGridCell {
        const hasScatterInCol = forceNoScatter || existingColCells.some(c => c.symbolId === SymbolId.SCATTER);

        const candidates: SymbolId[] = [];
        const weights: number[] = [];
        let totalWeight = 0;

        const allIds = Object.keys(SlotConfig.SYMBOLS) as SymbolId[];
        for (let i = 0; i < allIds.length; i++) {
            const symId = allIds[i];
            // WILD tự nhiên chỉ xuất hiện từ cột 1..4 (biến hình Khung Vàng ở cột 2, 3)
            if (symId === SymbolId.WILD && (col === 0 || col === 5)) {
                continue;
            }
            if (symId === SymbolId.SCATTER && hasScatterInCol) {
                continue;
            }
            const w = SlotConfig.SYMBOLS[symId].weight;
            if (w > 0) {
                candidates.push(symId);
                weights.push(w);
                totalWeight += w;
            }
        }

        let r = Math.random() * totalWeight;
        let chosen: SymbolId = SymbolId.J;
        for (let i = 0; i < candidates.length; i++) {
            r -= weights[i];
            if (r <= 0) {
                chosen = candidates[i];
                break;
            }
        }

        // Kiểm tra điều kiện gắn Khung Viền Vàng ở Cột 3 & Cột 4 (index 2, 3)
        const canHaveGoldFrame =
            SlotConfig.GOLD_FRAME_COLS.indexOf(col) !== -1 &&
            chosen !== SymbolId.WILD &&
            chosen !== SymbolId.SCATTER;

        const isGoldFramed = canHaveGoldFrame && Math.random() < SlotConfig.GOLD_FRAME_CHANCE;
        return WaysEvaluator.createCell(chosen, isGoldFramed);
    }

    /**
     * Sinh toàn bộ ma trận bàn quay mới `grid[6][ROW_COUNTS[col]]`.
     * @param guaranteeFeatureBuy Nếu = true (Mua Free Spins), đảm bảo rơi tối thiểu 3 biểu tượng SCATTER!
     */
    public static generateInitialGrid(guaranteeFeatureBuy: boolean = false): IGridCell[][] {
        const grid: IGridCell[][] = [];
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            const rowCount = SlotConfig.ROW_COUNTS[col];
            const colArr: IGridCell[] = [];
            for (let row = 0; row < rowCount; row++) {
                colArr.push(WaysEvaluator.rollRandomCell(col, colArr, guaranteeFeatureBuy));
            }
            grid.push(colArr);
        }

        if (guaranteeFeatureBuy) {
            // Chọn ngẫu nhiên 3 hoặc 4 cột khác nhau để đặt SCATTER chắc chắn kích hoạt Free Spins
            const scatterCount = Math.random() < 0.22 ? 4 : 3;
            const colIndices = [0, 1, 2, 3, 4, 5];
            for (let i = colIndices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = colIndices[i];
                colIndices[i] = colIndices[j];
                colIndices[j] = tmp;
            }
            for (let k = 0; k < scatterCount; k++) {
                const c = colIndices[k];
                const r = Math.floor(Math.random() * SlotConfig.ROW_COUNTS[c]);
                grid[c][r] = WaysEvaluator.createCell(SymbolId.SCATTER, false);
            }
        }

        return grid;
    }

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
    public static evaluate(
        grid: ReadonlyArray<ReadonlyArray<IGridCell>>,
        totalBet: number,
        currentMultiplier: number
    ): IEvaluationResult {
        if (!grid || grid.length !== SlotConfig.REEL_COUNT) {
            throw new Error(`[WaysEvaluator] Ma trận grid không hợp lệ! Cần đủ ${SlotConfig.REEL_COUNT} cột.`);
        }

        const winDetails: IWayWinDetail[] = [];
        const uniqueWinCellMap: Map<string, ICellCoord> = new Map();
        const unitBet = totalBet / SlotConfig.BASE_BET_DIVISOR;

        // Tập biểu tượng ứng viên cần xét:
        // - Nếu cột 0 không có WILD: chỉ cần xét các biểu tượng thường thực sự có mặt ở cột 0 (tối đa 3 loại!).
        // - Nếu cột 0 có WILD: xét toàn bộ 9 biểu tượng thường để WILD cột 0 nối được với mọi biểu tượng cột 1+.
        const col0 = grid[0];
        const col0HasWild = col0.some(c => c.symbolId === SymbolId.WILD);
        const candidateSymbols: SymbolId[] = [];

        if (col0HasWild) {
            for (let i = 0; i < SlotConfig.PAYABLE_SYMBOLS.length; i++) {
                candidateSymbols.push(SlotConfig.PAYABLE_SYMBOLS[i]);
            }
        } else {
            for (let r = 0; r < col0.length; r++) {
                const sym = col0[r].symbolId;
                if (
                    sym !== SymbolId.SCATTER &&
                    sym !== SymbolId.WILD &&
                    candidateSymbols.indexOf(sym) === -1
                ) {
                    candidateSymbols.push(sym);
                }
            }
        }

        // Quét từ trái sang phải cho từng biểu tượng ứng viên
        for (let sIdx = 0; sIdx < candidateSymbols.length; sIdx++) {
            const targetSym = candidateSymbols[sIdx];
            const matchedPerCol: ICellCoord[][] = [];
            let hasActualTargetSymbol = false;

            for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
                const colCells = grid[col];
                const colMatches: ICellCoord[] = [];

                for (let row = 0; row < colCells.length; row++) {
                    const cellSym = colCells[row].symbolId;
                    if (cellSym === targetSym) {
                        hasActualTargetSymbol = true;
                        colMatches.push({ col, row });
                    } else if (cellSym === SymbolId.WILD) {
                        colMatches.push({ col, row });
                    }
                }

                // Đứt chuỗi liên tiếp từ trái sang phải -> dừng quét biểu tượng này
                if (colMatches.length === 0) {
                    break;
                }
                matchedPerCol.push(colMatches);
            }

            const matchedReels = matchedPerCol.length;

            // Trường hợp cực hiếm cả 3+ cột đầu toàn WILD mà không có biểu tượng thường nào:
            // Chỉ tính thưởng 1 lần theo biểu tượng cao điểm nhất (BANDIT) để không cộng trùng 9 lần.
            if (!hasActualTargetSymbol && targetSym !== SymbolId.BANDIT) {
                continue;
            }

            if (matchedReels >= SlotConfig.MIN_MATCH_REELS) {
                // Tính tích số đường thắng: count[0] * count[1] * ... * count[matchedReels - 1]
                let waysCount = 1;
                const symbolWinningCells: ICellCoord[] = [];

                for (let c = 0; c < matchedReels; c++) {
                    waysCount *= matchedPerCol[c].length;
                    for (let m = 0; m < matchedPerCol[c].length; m++) {
                        const coord = matchedPerCol[c][m];
                        symbolWinningCells.push(coord);
                        const key = `${coord.col}_${coord.row}`;
                        if (!uniqueWinCellMap.has(key)) {
                            uniqueWinCellMap.set(key, coord);
                        }
                    }
                }

                const symDef = SlotConfig.SYMBOLS[targetSym];
                const paytableOdds = symDef.payouts[matchedReels] || 0;
                const baseWinAmount = waysCount * paytableOdds * unitBet;
                const multipliedWinAmount = baseWinAmount * currentMultiplier;

                winDetails.push({
                    symbolId: targetSym,
                    matchedReels,
                    waysCount,
                    paytableOdds,
                    baseWinAmount: WaysEvaluator.roundCurrency(baseWinAmount),
                    multipliedWinAmount: WaysEvaluator.roundCurrency(multipliedWinAmount),
                    winningCells: symbolWinningCells,
                });
            }
        }

        // Phân tách danh sách ô thắng thành:
        // 1) goldToWildCells: Ô thắng có Khung Viền Vàng (Cột 2, 3) -> Biến thành WILD tại chỗ
        // 2) explodeCells: Ô thắng bình thường (hoặc WILD đã dùng) -> Nổ tung và biến mất
        const allWinningCells: ICellCoord[] = [];
        const explodeCells: ICellCoord[] = [];
        const goldToWildCells: ICellCoord[] = [];

        uniqueWinCellMap.forEach((coord) => {
            allWinningCells.push(coord);
            const cell = grid[coord.col][coord.row];
            const isEligibleGold =
                cell.isGoldFramed &&
                SlotConfig.GOLD_FRAME_COLS.indexOf(coord.col) !== -1 &&
                cell.symbolId !== SymbolId.WILD &&
                cell.symbolId !== SymbolId.SCATTER;

            if (isEligibleGold) {
                goldToWildCells.push(coord);
            } else {
                explodeCells.push(coord);
            }
        });

        // Quét biểu tượng SCATTER trên toàn bộ 6 cột (chỉ xét kích hoạt Free Spins khi chuỗi Cascade đã dừng hoặc tổng kết)
        const scatterCells: ICellCoord[] = [];
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            for (let row = 0; row < grid[col].length; row++) {
                if (grid[col][row].symbolId === SymbolId.SCATTER) {
                    scatterCells.push({ col, row });
                }
            }
        }

        let triggeredFreeSpins = 0;
        if (scatterCells.length >= SlotConfig.SCATTER_TRIGGER_COUNT) {
            const extraScatters = scatterCells.length - SlotConfig.SCATTER_TRIGGER_COUNT;
            triggeredFreeSpins =
                SlotConfig.BASE_FREE_SPINS + extraScatters * SlotConfig.EXTRA_FREE_SPINS_PER_SCATTER;
        }

        let totalBaseWin = 0;
        let totalMultipliedWin = 0;
        for (let i = 0; i < winDetails.length; i++) {
            totalBaseWin += winDetails[i].baseWinAmount;
            totalMultipliedWin += winDetails[i].multipliedWinAmount;
        }

        return {
            hasWin: winDetails.length > 0,
            winDetails,
            allWinningCells,
            explodeCells,
            goldToWildCells,
            appliedMultiplier: currentMultiplier,
            totalBaseWin: WaysEvaluator.roundCurrency(totalBaseWin),
            totalMultipliedWin: WaysEvaluator.roundCurrency(totalMultipliedWin),
            scatterCells,
            triggeredFreeSpins,
        };
    }

    /**
     * Cập nhật ma trận dữ liệu logic `grid` cho bước Nổ & Rơi Dây Chuyền (Cascade Step):
     * 1. Biến các ô trong `goldToWildCells` thành `SymbolId.WILD` (tắt cờ `isGoldFramed = false`), giữ nguyên vị trí trước khi dồn trọng lực!
     * 2. Xóa các ô trong `explodeCells`.
     * 3. Dồn các ô còn lại trong mỗi cột rơi xuống đáy (chỉ số `row` giảm xuống) — bao gồm cả `WILD` vừa biến hình nếu dưới chân nó có ô nổ!
     * 4. Sinh thêm các ô mới từ đỉnh cột rơi xuống cho đủ `ROW_COUNTS[col]` (`3-4-5-5-4-3`).
     *
     * Trả về thông tin dịch chuyển chi tiết của từng cột để tầng View (`ReelColumn`) chạy Gravity Tween chính xác 100%.
     */
    public static applyCascadeToGrid(
        grid: IGridCell[][],
        evalResult: IEvaluationResult
    ): {
        survivorsPerCol: Array<Array<{ cell: IGridCell; fromRow: number; toRow: number }>>;
        spawnedPerCol: Array<Array<{ cell: IGridCell; spawnOffsetIndex: number; toRow: number }>>;
    } {
        const explodeSet = new Set<string>();
        for (let i = 0; i < evalResult.explodeCells.length; i++) {
            const c = evalResult.explodeCells[i];
            explodeSet.add(`${c.col}_${c.row}`);
        }

        const goldToWildSet = new Set<string>();
        for (let i = 0; i < evalResult.goldToWildCells.length; i++) {
            const c = evalResult.goldToWildCells[i];
            goldToWildSet.add(`${c.col}_${c.row}`);
        }

        const survivorsPerCol: Array<Array<{ cell: IGridCell; fromRow: number; toRow: number }>> = [];
        const spawnedPerCol: Array<Array<{ cell: IGridCell; spawnOffsetIndex: number; toRow: number }>> = [];

        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            const targetRows = SlotConfig.ROW_COUNTS[col];
            const oldCol = grid[col];
            const newCol: IGridCell[] = [];
            const colSurvivors: Array<{ cell: IGridCell; fromRow: number; toRow: number }> = [];
            const colSpawned: Array<{ cell: IGridCell; spawnOffsetIndex: number; toRow: number }> = [];

            // Bước 1 & 2 & 3: Giữ lại các ô không bị nổ (bao gồm ô Khung Vàng đã hóa thành WILD) và dồn xuống đáy
            for (let row = 0; row < oldCol.length; row++) {
                const key = `${col}_${row}`;
                if (explodeSet.has(key)) {
                    continue; // Ô này đã nổ tung!
                }

                const cell = oldCol[row];
                if (goldToWildSet.has(key)) {
                    // Biến hình thành WILD tại chỗ, gỡ bỏ khung vàng
                    cell.symbolId = SymbolId.WILD;
                    cell.isGoldFramed = false;
                }

                const toRow = newCol.length;
                newCol.push(cell);
                colSurvivors.push({
                    cell,
                    fromRow: row,
                    toRow,
                });
            }

            // Bước 4: Sinh thêm biểu tượng mới từ trên đỉnh cột rơi xuống cho đủ số hàng (3-4-5-5-4-3)
            const missingCount = targetRows - newCol.length;
            for (let s = 0; s < missingCount; s++) {
                const newCell = WaysEvaluator.rollRandomCell(col, newCol, false);
                const toRow = newCol.length;
                newCol.push(newCell);
                colSpawned.push({
                    cell: newCell,
                    spawnOffsetIndex: s, // 0 là ô rơi thấp nhất trong nhóm mới sinh, s tăng dần lên cao
                    toRow,
                });
            }

            grid[col] = newCol;
            survivorsPerCol.push(colSurvivors);
            spawnedPerCol.push(colSpawned);
        }

        return { survivorsPerCol, spawnedPerCol };
    }

    /** Làm tròn tiền tệ 2 chữ số thập phân chống sai số dấu phẩy động IEEE-754 */
    public static roundCurrency(val: number): number {
        return Math.round((val + Number.EPSILON) * 100) / 100;
    }
}
