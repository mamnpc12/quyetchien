/**
 * SlotConfig.ts
 * Cấu hình trung tâm cho tựa game "Quyết Chiến Cao Bồi" (6 Reels: 3-4-5-5-4-3 = 3600 Ways).
 * Tách biệt hoàn toàn dữ liệu cấu hình Toán học (Paytable, Tỷ lệ rơi, Hệ số nhân) và thông số View.
 */

/** Định danh các loại biểu tượng trong game */
export enum SymbolId {
    // --- High Pay (Biểu tượng thưởng cao) ---
    BANDIT  = 'BANDIT',   // Cao bồi bịt mặt
    GUN     = 'GUN',      // Súng lục cao bồi
    HAT     = 'HAT',      // Mũ cao bồi
    WHISKY  = 'WHISKY',   // Chai rượu Whisky
    BOOTS   = 'BOOTS',    // Đôi ủng cao bồi cựa vàng

    // --- Low Pay (Biểu tượng chữ cái gỗ viền đồng) ---
    A       = 'A',
    K       = 'K',
    Q       = 'Q',
    J       = 'J',

    // --- Special Symbols (Biểu tượng đặc biệt) ---
    WILD    = 'WILD',     // Nữ cảnh sát trưởng Wild (thay thế mọi biểu tượng trừ Scatter)
    SCATTER = 'SCATTER',  // Thỏi vàng / Rương vàng Scatter (3+ kích hoạt Free Spins)
}

/** Phân nhóm biểu tượng */
export enum SymbolCategory {
    HIGH    = 'HIGH',
    LOW     = 'LOW',
    SPECIAL = 'SPECIAL',
}

/** Trạng thái của State Machine điều khiển luồng quay */
export enum SlotState {
    IDLE             = 'IDLE',             // Đang chờ người chơi nhấn SPIN
    SPINNING         = 'SPINNING',         // 6 cột đang quay / rơi biểu tượng mới
    EVALUATING       = 'EVALUATING',       // Đang quét thuật toán 3600 Ways
    EXPLODING        = 'EXPLODING',        // Đang phát hiệu ứng nổ & biến hình Khung Vàng -> WILD
    CASCADING        = 'CASCADING',        // Các biểu tượng phía trên rơi xuống lấp chỗ trống (Gravity Tween)
    FREE_SPIN_INTRO  = 'FREE_SPIN_INTRO',  // Hiệu ứng kích hoạt vòng quay miễn phí
    BIG_WIN_PRESENT  = 'BIG_WIN_PRESENT',  // Hiển thị bảng thắng lớn (Big / Mega / Super Mega Win)
}

/** Các bậc Jackpot trên đỉnh màn hình */
export enum JackpotTier {
    GRAND = 'GRAND',
    MAJOR = 'MAJOR',
    MINOR = 'MINOR',
    MINI  = 'MINI',
}

/** Cấu hình chi tiết cho từng loại biểu tượng */
export interface ISymbolDef {
    readonly id: SymbolId;
    readonly nameVi: string;
    readonly category: SymbolCategory;
    /** Đường dẫn tương đối trong thư mục assets/resources/ (dùng cho cc.resources.load) */
    readonly resourcePath: string;
    /** Trọng số xuất hiện ngẫu nhiên trên cuộn quay (càng lớn càng dễ ra) */
    readonly weight: number;
    /** Bảng trả thưởng theo số cột liên tiếp khớp (3, 4, 5, 6 cột) */
    readonly payouts: { readonly [reelCount: number]: number };
    /** Màu ánh sáng chủ đạo khi nổ hạt (Particle VFX) */
    readonly glowColorHex: string;
}

/** Dữ liệu logic của 1 ô trên lưới bàn quay 2D */
export interface IGridCell {
    /** ID duy nhất của từng lượt sinh ô giúp đồng bộ Logic <-> Node View */
    uid: number;
    symbolId: SymbolId;
    /** Cờ đánh dấu ô có Khung Viền Vàng (chỉ xuất hiện ở Cột 3 & Cột 4 -> index 2, 3) */
    isGoldFramed: boolean;
}

/** Tọa độ cột và hàng trên mảng 2D */
export interface ICellCoord {
    readonly col: number; // 0..5
    readonly row: number; // 0..(ROW_COUNTS[col]-1), tính từ dưới lên (0 là hàng đáy, row lớn ở trên)
}

/** Chi tiết 1 đường biểu tượng thắng */
export interface IWayWinDetail {
    readonly symbolId: SymbolId;
    /** Số cột liên tiếp tính từ cột 0 (tối thiểu 3, tối đa 6) */
    readonly matchedReels: number;
    /** Số đường thắng (Ways) = tích số lượng biểu tượng khớp trên từng cột */
    readonly waysCount: number;
    /** Hệ số trả thưởng gốc tra từ PAYTABLE */
    readonly paytableOdds: number;
    /** Tiền thắng gốc trước khi nhân thanh Multiplier */
    readonly baseWinAmount: number;
    /** Tiền thắng thực nhận sau khi nhân CurrentMultiplier */
    readonly multipliedWinAmount: number;
    /** Danh sách tọa độ các ô tham gia vào tổ hợp thắng của biểu tượng này */
    readonly winningCells: ICellCoord[];
}

/** Kết quả trả về của một lần quét bàn cờ WaysEvaluator */
export interface IEvaluationResult {
    readonly hasWin: boolean;
    /** Danh sách chi tiết từng biểu tượng thắng */
    readonly winDetails: IWayWinDetail[];
    /** Tất cả các ô thắng khôngซ้ำ nhau (dùng để bật khung sáng Highlight) */
    readonly allWinningCells: ICellCoord[];
    /** Các ô thắng thường sẽ NỔ TUNG và biến mất khỏi lưới */
    readonly explodeCells: ICellCoord[];
    /** Các ô thắng có Khung Viền Vàng (ở cột 2, 3) KHÔNG biến mất mà biến hình thành WILD */
    readonly goldToWildCells: ICellCoord[];
    /** Hệ số nhân áp dụng tại bước nổ hiện tại */
    readonly appliedMultiplier: number;
    /** Tổng điểm thắng gốc (chưa nhân Multiplier) */
    readonly totalBaseWin: number;
    /** Tổng điểm thắng sau khi nhân Multiplier của lượt nổ này */
    readonly totalMultipliedWin: number;
    /** Danh sách các ô chứa SCATTER trên toàn bàn cờ */
    readonly scatterCells: ICellCoord[];
    /** Số vòng quay miễn phí kích hoạt được (0 nếu < 3 Scatter) */
    readonly triggeredFreeSpins: number;
}

export class SlotConfig {
    // =========================================================================
    // 1. CẤU TRÚC BÀN QUAY 6 CỘT LỤC GIÁC (3 - 4 - 5 - 5 - 4 - 3 = 3600 WAYS)
    // =========================================================================
    public static readonly REEL_COUNT: number = 6;
    public static readonly ROW_COUNTS: readonly number[] = [3, 4, 5, 5, 4, 3];
    public static readonly MAX_WAYS: number = 3 * 4 * 5 * 5 * 4 * 3; // 3600 Ways
    public static readonly MIN_MATCH_REELS: number = 3;

    /** Chỉ Cột 3 và Cột 4 (index 2, 3) mới xuất hiện biểu tượng Khung Viền Vàng */
    public static readonly GOLD_FRAME_COLS: readonly number[] = [2, 3];
    /** Xác suất một biểu tượng thường ở cột 2, 3 mang Khung Viền Vàng (28%) */
    public static readonly GOLD_FRAME_CHANCE: number = 0.28;

    // =========================================================================
    // 2. THANH HỆ SỐ NHÂN LŨY TIẾN (PROGRESSIVE MULTIPLIER BAR)
    // =========================================================================
    public static readonly MULTIPLIERS: readonly number[] = [
        1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024
    ];
    /** Index khởi điểm ở chế độ Quay Thường (x1) */
    public static readonly BASE_START_MULTIPLIER_IDX: number = 0;
    /** Index khởi điểm ở chế độ Free Spins (x8 - chuẩn cao bồi săn thưởng kịch tính!) */
    public static readonly FREESPIN_START_MULTIPLIER_IDX: number = 3;

    // =========================================================================
    // 3. CẤU HÌNH SCATTER & FREE SPINS & FEATURE BUY
    // =========================================================================
    public static readonly SCATTER_TRIGGER_COUNT: number = 3;
    public static readonly BASE_FREE_SPINS: number = 10;
    public static readonly EXTRA_FREE_SPINS_PER_SCATTER: number = 2;
    /** Giá mua nhanh Feature Buy = 75x mức cược hiện tại */
    public static readonly FEATURE_BUY_COST_MULT: number = 75;

    // =========================================================================
    // 4. MỨC CƯỢC, QUY ĐỔI ĐƠN VỊ & JACKPOT
    // =========================================================================
    /** Hệ số chia cược cơ sở (Base Bet = 20 đường chuẩn Ways Slot) */
    public static readonly BASE_BET_DIVISOR: number = 20;
    public static readonly INITIAL_BALANCE: number = 10000.00;
    public static readonly BET_LEVELS: readonly number[] = [
        0.40, 1.00, 2.00, 5.00, 10.00, 20.00, 50.00, 100.00
    ];
    public static readonly DEFAULT_BET_INDEX: number = 2; // 2.00

    /** Giá trị khởi tạo ( nhân theo mức cược ) của 4 hũ Jackpot */
    public static readonly JACKPOT_MULTIPLIERS: Readonly<Record<JackpotTier, number>> = {
        [JackpotTier.GRAND]: 5000,
        [JackpotTier.MAJOR]: 1000,
        [JackpotTier.MINOR]: 250,
        [JackpotTier.MINI]:  50,
    };

    // =========================================================================
    // 5. DANH SÁCH BIỂU TƯỢNG & BẢNG TRẢ THƯỞNG (PAYTABLE)
    // =========================================================================
    public static readonly PAYABLE_SYMBOLS: readonly SymbolId[] = [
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

    public static readonly SYMBOLS: Readonly<Record<SymbolId, ISymbolDef>> = {
        [SymbolId.BANDIT]: {
            id: SymbolId.BANDIT,
            nameVi: 'Cao Bồi Bịt Mặt',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_bandit',
            weight: 20,
            payouts: { 3: 10, 4: 25, 5: 40, 6: 50 },
            glowColorHex: '#FF4D2E',
        },
        [SymbolId.GUN]: {
            id: SymbolId.GUN,
            nameVi: 'Súng Lục Rulo',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_gun',
            weight: 26,
            payouts: { 3: 8, 4: 20, 5: 30, 6: 40 },
            glowColorHex: '#FFB84D',
        },
        [SymbolId.HAT]: {
            id: SymbolId.HAT,
            nameVi: 'Mũ Cao Bồi',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_hat',
            weight: 32,
            payouts: { 3: 6, 4: 15, 5: 25, 6: 30 },
            glowColorHex: '#D16BFF',
        },
        [SymbolId.WHISKY]: {
            id: SymbolId.WHISKY,
            nameVi: 'Rượu Whisky',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_whisky',
            weight: 36,
            payouts: { 3: 5, 4: 10, 5: 15, 6: 20 },
            glowColorHex: '#FF9A2E',
        },
        [SymbolId.BOOTS]: {
            id: SymbolId.BOOTS,
            nameVi: 'Ủng Cựa Vàng',
            category: SymbolCategory.HIGH,
            resourcePath: 'symbols/sym_boots',
            weight: 38,
            payouts: { 3: 5, 4: 10, 5: 15, 6: 20 },
            glowColorHex: '#FFD257',
        },
        [SymbolId.A]: {
            id: SymbolId.A,
            nameVi: 'Chữ A',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_a',
            weight: 54,
            payouts: { 3: 2, 4: 4, 5: 6, 6: 10 },
            glowColorHex: '#FFE066',
        },
        [SymbolId.K]: {
            id: SymbolId.K,
            nameVi: 'Chữ K',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_k',
            weight: 56,
            payouts: { 3: 2, 4: 4, 5: 6, 6: 10 },
            glowColorHex: '#FF5C5C',
        },
        [SymbolId.Q]: {
            id: SymbolId.Q,
            nameVi: 'Chữ Q',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_q',
            weight: 62,
            payouts: { 3: 1, 4: 2, 5: 4, 6: 6 },
            glowColorHex: '#9CD67D',
        },
        [SymbolId.J]: {
            id: SymbolId.J,
            nameVi: 'Chữ J',
            category: SymbolCategory.LOW,
            resourcePath: 'symbols/sym_j',
            weight: 64,
            payouts: { 3: 1, 4: 2, 5: 4, 6: 6 },
            glowColorHex: '#7CC6FE',
        },
        [SymbolId.WILD]: {
            id: SymbolId.WILD,
            nameVi: 'Nữ Cảnh Sát WILD',
            category: SymbolCategory.SPECIAL,
            resourcePath: 'symbols/sym_wild',
            weight: 10, // Chỉ quay ra tự nhiên ở các cột 1..4 (không ra ở cột 0)
            payouts: {},
            glowColorHex: '#FFF078',
        },
        [SymbolId.SCATTER]: {
            id: SymbolId.SCATTER,
            nameVi: 'Kho Vàng SCATTER',
            category: SymbolCategory.SPECIAL,
            resourcePath: 'symbols/sym_scatter',
            weight: 7,
            payouts: {},
            glowColorHex: '#FFD700',
        },
    };

    // =========================================================================
    // 6. THÔNG SỐ TỌA ĐỘ HIỂN THỊ (VIEW GEOMETRY - MÀN HÌNH DỌC 720x1280)
    // =========================================================================
    public static readonly DESIGN_WIDTH: number = 720;
    public static readonly DESIGN_HEIGHT: number = 1280;

    /** Kích thước mỗi ô biểu tượng trên bàn quay lục giác */
    public static readonly COL_WIDTH: number = 106;
    public static readonly ROW_HEIGHT: number = 106;
    public static readonly SYMBOL_VISUAL_SIZE: number = 98;

    /** Tọa độ Y tâm bàn quay lục giác trên Canvas (720x1280) */
    public static readonly BOARD_CENTER_Y: number = 46;

    /**
     * Đỉnh đa giác lục giác cắt Mask (khớp khít 6 cột 3-4-5-5-4-3, mỗi cột rộng 106px, cao 106px/ô):
     * Cột 0,5 cao 318px (+-159); Cột 1,4 cao 424px (+-212); Cột 2,3 cao 530px (+-265)
     */
    public static readonly HEX_STENCIL_POINTS: ReadonlyArray<{ x: number; y: number }> = [
        { x: -106, y:  267 },
        { x:  106, y:  267 },
        { x:  318, y:  161 },
        { x:  318, y: -161 },
        { x:  106, y: -267 },
        { x: -106, y: -267 },
        { x: -318, y: -161 },
        { x: -318, y:  161 },
    ];

    // =========================================================================
    // 7. THỜI GIAN CHUYỂN ĐỘNG TWEEN (NORMAL vs TURBO)
    // =========================================================================
    public static readonly TIMING = {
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

    /** Tính tọa độ X của cột col (0..5) so với tâm bàn quay */
    public static getColumnCenterX(col: number): number {
        const halfCols = (SlotConfig.REEL_COUNT - 1) / 2; // 2.5
        return (col - halfCols) * SlotConfig.COL_WIDTH;   // -265, -159, -53, +53, +159, +265
    }

    /**
     * Tính tọa độ Y của hàng row (0..rowCount-1, tính từ dưới lên) trong cột col.
     * Nhờ căn tâm đối xứng theo từng cột (3, 4, 5, 5, 4, 3), các cột tự động xếp so le hình lục giác!
     */
    public static getCellCenterY(col: number, row: number): number {
        const rowCount = SlotConfig.ROW_COUNTS[col];
        const halfRows = (rowCount - 1) / 2;
        return (row - halfRows) * SlotConfig.ROW_HEIGHT;
    }
}
