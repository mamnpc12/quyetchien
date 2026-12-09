/**
 * SymbolPool.ts
 * Quản lý Object Pooling (`cc.NodePool`) cho các `SymbolNode`.
 * Giúp tái sử dụng 100% các Node biểu tượng trong suốt hàng trăm vòng nổ dây chuyền (Cascade)
 * mà không cần `instantiate` / `destroy` gây khựng khung hình (GC Spike).
 */

import { IGridCell } from '../config/SlotConfig';
import SymbolNode from '../view/SymbolNode';

export class SymbolPool {
    private static _instance: SymbolPool = null;
    private _pool: cc.NodePool;
    private _prefab: cc.Prefab = null;

    private constructor() {
        // Truyền tên handler 'SymbolNode' để cc.NodePool tự gọi unuse() và reuse()
        this._pool = new cc.NodePool('SymbolNode');
    }

    public static get instance(): SymbolPool {
        if (!SymbolPool._instance) {
            SymbolPool._instance = new SymbolPool();
        }
        return SymbolPool._instance;
    }

    /**
     * Khởi tạo sẵn một số lượng Node vào bể chứa (Pre-warm).
     * Bàn quay có tổng 3+4+5+5+4+3 = 24 ô, khởi tạo trước 48 Node dư sức cho cả 6 cột rơi cùng lúc.
     */
    public init(symbolPrefab: cc.Prefab = null, prewarmCount: number = 48): void {
        this._prefab = symbolPrefab;
        const currentSize = this._pool.size();
        for (let i = currentSize; i < prewarmCount; i++) {
            const node = this.createFreshNode();
            this._pool.put(node);
        }
    }

    /** Lấy một SymbolNode từ Pool và gán ngay dữ liệu ô `cell` */
    public acquire(cell: IGridCell): SymbolNode {
        let node: cc.Node = null;
        if (this._pool.size() > 0) {
            node = this._pool.get();
        } else {
            node = this.createFreshNode();
        }

        node.active = true;
        const comp = node.getComponent(SymbolNode) || node.addComponent(SymbolNode);
        comp.setup(cell);
        return comp;
    }

    /** Thu hồi SymbolNode về lại Pool sau khi nổ hoặc rơi khỏi đáy màn hình */
    public release(symComp: SymbolNode | cc.Node): void {
        if (!symComp) {
            return;
        }
        const node = symComp instanceof cc.Node ? symComp : symComp.node;
        if (!cc.isValid(node)) {
            return;
        }
        this._pool.put(node);
    }

    /** Dọn sạch Pool khi hủy Scene (`onDestroy`) */
    public clear(): void {
        this._pool.clear();
    }

    public get poolSize(): number {
        return this._pool.size();
    }

    private createFreshNode(): cc.Node {
        if (this._prefab) {
            const pNode = cc.instantiate(this._prefab);
            const comp = pNode.getComponent(SymbolNode) || pNode.addComponent(SymbolNode);
            comp.ensureStructure();
            return pNode;
        }

        const node = new cc.Node('SymbolNode');
        const comp = node.addComponent(SymbolNode);
        comp.ensureStructure();
        return node;
    }
}
