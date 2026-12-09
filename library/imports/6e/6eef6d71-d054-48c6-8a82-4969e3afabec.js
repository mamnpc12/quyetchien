"use strict";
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