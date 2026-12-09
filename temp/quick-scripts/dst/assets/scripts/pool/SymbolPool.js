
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