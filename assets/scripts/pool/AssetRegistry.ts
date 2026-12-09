/**
 * AssetRegistry.ts
 * Quản lý tải và lưu bộ nhớ đệm (Cache) toàn bộ SpriteFrame của biểu tượng và giao diện UI
 * từ thư mục `assets/resources/`. Cho phép game chạy mượt không giật khung hình khi quay/nổ.
 */

import { SlotConfig, SymbolId } from '../config/SlotConfig';

export class AssetRegistry {
    private static _symbolFrames: Map<SymbolId, cc.SpriteFrame> = new Map();
    private static _uiFrames: Map<string, cc.SpriteFrame> = new Map();
    private static _loaded: boolean = false;

    private static readonly UI_KEYS: readonly string[] = [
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

    /** Tải đồng loạt toàn bộ tài nguyên SpriteFrame trước khi khởi tạo bàn quay */
    public static preloadAll(): Promise<void> {
        if (AssetRegistry._loaded) {
            return Promise.resolve();
        }

        const tasks: Array<Promise<void>> = [];

        // 1. Tải toàn bộ 11 biểu tượng từ SlotConfig
        const symIds = Object.keys(SlotConfig.SYMBOLS) as SymbolId[];
        for (let i = 0; i < symIds.length; i++) {
            const symId = symIds[i];
            const path = SlotConfig.SYMBOLS[symId].resourcePath;
            tasks.push(
                new Promise<void>((resolve) => {
                    cc.resources.load(path, cc.SpriteFrame, (err, frame: cc.SpriteFrame) => {
                        if (!err && frame) {
                            const tex = frame.getTexture();
                            if (tex) {
                                tex.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
                            }
                            AssetRegistry._symbolFrames.set(symId, frame);
                        } else {
                            cc.warn(`[AssetRegistry] Không tải được biểu tượng: ${path}`, err);
                        }
                        resolve();
                    });
                })
            );
        }

        // 2. Tải toàn bộ khung gỗ, nút bấm, stencil lục giác, viền vàng
        for (let i = 0; i < AssetRegistry.UI_KEYS.length; i++) {
            const uiKey = AssetRegistry.UI_KEYS[i];
            tasks.push(
                new Promise<void>((resolve) => {
                    cc.resources.load(uiKey, cc.SpriteFrame, (err, frame: cc.SpriteFrame) => {
                        if (!err && frame) {
                            const tex = frame.getTexture();
                            if (tex) {
                                tex.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
                            }
                            AssetRegistry._uiFrames.set(uiKey, frame);
                        } else {
                            cc.warn(`[AssetRegistry] Không tải được UI texture: ${uiKey}`, err);
                        }
                        resolve();
                    });
                })
            );
        }

        return Promise.all(tasks).then(() => {
            AssetRegistry._loaded = true;
        });
    }

    /** Cho phép ghi đè SpriteFrame từ Inspector (@property) nếu Designer kéo thả thủ công */
    public static registerSymbolOverride(symId: SymbolId, frame: cc.SpriteFrame): void {
        if (frame) {
            AssetRegistry._symbolFrames.set(symId, frame);
        }
    }

    public static getSymbolFrame(symId: SymbolId): cc.SpriteFrame | null {
        return AssetRegistry._symbolFrames.get(symId) || null;
    }

    public static getUIFrame(uiKey: string): cc.SpriteFrame | null {
        return AssetRegistry._uiFrames.get(uiKey) || null;
    }
}
