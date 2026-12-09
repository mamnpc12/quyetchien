"use strict";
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