"use strict";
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