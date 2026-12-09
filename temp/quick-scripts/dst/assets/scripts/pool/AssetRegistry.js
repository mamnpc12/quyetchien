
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