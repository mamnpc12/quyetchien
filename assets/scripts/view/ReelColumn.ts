/**
 * ReelColumn.ts
 * Quản lý hiển thị và chuyển động vật lý (Gravity Tween) cho 1 cột quay trên bàn 6 cột.
 * Số hàng của cột được quyết định bởi `SlotConfig.ROW_COUNTS[colIndex]` (3 - 4 - 5 - 5 - 4 - 3).
 *
 * Mảng `_symbolNodes[row]` luôn đồng bộ 1-1 với mảng logic `grid[colIndex][row]`
 * (row = 0 là hàng dưới đáy cột, row = rowCount - 1 là hàng đỉnh cột).
 */

import { IGridCell, SlotConfig, SymbolId } from '../config/SlotConfig';
import { SymbolPool } from '../pool/SymbolPool';
import SymbolNode from './SymbolNode';

const { ccclass } = cc._decorator;

@ccclass
export default class ReelColumn extends cc.Component {
    private _colIndex: number = 0;
    private _rowCount: number = 3;
    /** Danh sách SymbolNode đang hiển thị tại các hàng 0..(rowCount-1) */
    private _symbolNodes: SymbolNode[] = [];
    /** Khung ánh sáng vàng chớp nháy khi cột rơi chậm săn SCATTER thứ 3+ */
    private _teaseGlowNode: cc.Node = null;

    public get colIndex(): number {
        return this._colIndex;
    }

    public get rowCount(): number {
        return this._rowCount;
    }

    /** Khởi tạo tọa độ X và thông số hàng của cột */
    public initColumn(colIndex: number): void {
        this._colIndex = colIndex;
        this._rowCount = SlotConfig.ROW_COUNTS[colIndex];
        this.node.x = SlotConfig.getColumnCenterX(colIndex);
        this.node.y = 0;
        this.node.setContentSize(SlotConfig.COL_WIDTH, this._rowCount * SlotConfig.ROW_HEIGHT);
        this.ensureTeaseGlowNode();
    }

    private ensureTeaseGlowNode(): void {
        if (this._teaseGlowNode) return;
        const glow = new cc.Node('ScatterTeaseGlow');
        glow.parent = this.node;
        glow.zIndex = -1;
        const w = SlotConfig.COL_WIDTH - 4;
        const h = this._rowCount * SlotConfig.ROW_HEIGHT + 16;
        const g = glow.addComponent(cc.Graphics);
        g.fillColor = cc.color(255, 206, 64, 62);
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.fill();
        g.lineWidth = 4.5;
        g.strokeColor = cc.color(255, 238, 122, 245);
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.stroke();
        glow.active = false;
        this._teaseGlowNode = glow;
    }

    /** Bật / tắt hiệu ứng chớp sáng vàng hồi hộp trên cột đang săn Scatter */
    public setScatterTeaseActive(active: boolean): void {
        this.ensureTeaseGlowNode();
        cc.Tween.stopAllByTarget(this._teaseGlowNode);
        if (active) {
            this._teaseGlowNode.active = true;
            this._teaseGlowNode.opacity = 255;
            cc.tween(this._teaseGlowNode)
                .repeatForever(
                    cc.tween()
                        .to(0.11, { opacity: 90 })
                        .to(0.11, { opacity: 255 })
                )
                .start();
        } else {
            this._teaseGlowNode.active = false;
        }
    }

    /** Phát sáng và nảy mạnh các biểu tượng SCATTER đã rơi trên cột này */
    public pulseScattersInColumn(): void {
        for (let r = 0; r < this._symbolNodes.length; r++) {
            const sym = this._symbolNodes[r];
            if (sym && sym.symbolId === SymbolId.SCATTER) {
                sym.playWinHighlight();
                cc.tween(sym.node)
                    .to(0.14, { scale: 1.18 }, { easing: 'quadOut' })
                    .to(0.16, { scale: 1.0 }, { easing: 'backOut' })
                    .start();
            }
        }
    }

    /** Chỉ thả rơi toàn bộ biểu tượng cũ ra khỏi đáy cột (dùng trước khi thả chậm cột săn Scatter) */
    public dropOutExistingSymbols(staggerDelay: number, dropOutDur: number): void {
        const oldNodes = this._symbolNodes.slice();
        this._symbolNodes = [];
        const dropDistance = 580;
        for (let r = 0; r < oldNodes.length; r++) {
            const oldSym = oldNodes[r];
            if (!oldSym) continue;
            const targetOutY = oldSym.node.y - dropDistance;
            cc.tween(oldSym.node)
                .delay(staggerDelay * 0.45)
                .to(dropOutDur, { y: targetOutY }, { easing: 'quadIn' })
                .call(() => {
                    SymbolPool.instance.release(oldSym);
                })
                .start();
        }
    }

    /**
     * Hiệu ứng RƠI CHẬM HỒI HỘP (Scatter Anticipation Slow-Motion Drop):
     * Khi các cột trước đã có >= 2 SCATTER, cột này chớp sáng vàng rực rồi các biểu tượng
     * mới từ từ rơi chậm dần từng ô xuống đáy tạo kịch tính tột độ!
     */
    public playSlowAnticipationDrop(
        newCells: ReadonlyArray<IGridCell>,
        teaseFlashHold: number,
        slowDropDur: number,
        onLandedCallback?: (colIndex: number) => void
    ): Promise<void> {
        return new Promise((resolve) => {
            this.setScatterTeaseActive(true);
            this._symbolNodes = [];

            const spawnBaseY = 355;
            let finishedCount = 0;

            for (let row = 0; row < this._rowCount; row++) {
                const newSym = SymbolPool.instance.acquire(newCells[row]);
                newSym.node.parent = this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnBaseY + row * (SlotConfig.ROW_HEIGHT + 24);
                this._symbolNodes[row] = newSym;

                const finalY = SlotConfig.getCellCenterY(this._colIndex, row);
                // Rơi chậm dần từng hàng một với đường cong giảm tốc cubicOut!
                const cellDelay = teaseFlashHold + row * 0.085;

                cc.tween(newSym.node)
                    .delay(cellDelay)
                    .to(slowDropDur, { y: finalY - 6 }, { easing: 'cubicOut' })
                    .to(0.09, { y: finalY }, { easing: 'sineOut' })
                    .call(() => {
                        finishedCount++;
                        if (finishedCount === 1 && onLandedCallback) {
                            onLandedCallback(this._colIndex);
                        }
                        if (finishedCount >= this._rowCount) {
                            this.setScatterTeaseActive(false);
                            this.pulseScattersInColumn();
                            resolve();
                        }
                    })
                    .start();
            }
        });
    }

    /** Đặt bàn cờ ban đầu ngay lập tức không qua hiệu ứng rơi */
    public populateInitial(cells: ReadonlyArray<IGridCell>): void {
        this.recycleAllNodes();
        for (let row = 0; row < this._rowCount; row++) {
            const sym = SymbolPool.instance.acquire(cells[row]);
            sym.node.parent = this.node;
            sym.node.x = 0;
            sym.node.y = SlotConfig.getCellCenterY(this._colIndex, row);
            this._symbolNodes[row] = sym;
        }
    }

    /**
     * Hiệu ứng Quay Mới (Spin Drop):
     * 1. Toàn bộ biểu tượng cũ trên cột trượt nhanh xuống đáy khỏi vùng Mask lục giác -> Thu hồi về Pool.
     * 2. Các biểu tượng mới của lượt quay lấy từ Pool xếp phía trên đỉnh cột -> Rơi xuống có độ nảy đàn hồi!
     */
    public playSpinDrop(
        newCells: ReadonlyArray<IGridCell>,
        staggerDelay: number,
        dropOutDur: number,
        dropInDur: number,
        onLandedCallback?: (colIndex: number) => void
    ): Promise<void> {
        return new Promise((resolve) => {
            const oldNodes = this._symbolNodes.slice();
            this._symbolNodes = [];

            // Bước 1: Thả rơi các biểu tượng cũ thoát khỏi khung Mask lục giác
            const dropDistance = 580;
            for (let r = 0; r < oldNodes.length; r++) {
                const oldSym = oldNodes[r];
                if (!oldSym) continue;
                const targetOutY = oldSym.node.y - dropDistance;
                cc.tween(oldSym.node)
                    .delay(staggerDelay * 0.45)
                    .to(dropOutDur, { y: targetOutY }, { easing: 'quadIn' })
                    .call(() => {
                        SymbolPool.instance.release(oldSym);
                    })
                    .start();
            }

            // Bước 2: Sinh các biểu tượng mới phía trên đỉnh khung Mask và thả rơi trọng lực
            const spawnBaseY = 340;
            let finishedCount = 0;

            for (let row = 0; row < this._rowCount; row++) {
                const newSym = SymbolPool.instance.acquire(newCells[row]);
                newSym.node.parent = this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnBaseY + row * (SlotConfig.ROW_HEIGHT + 18);
                this._symbolNodes[row] = newSym;

                const finalY = SlotConfig.getCellCenterY(this._colIndex, row);
                const cellDelay = staggerDelay + dropOutDur * 0.55 + row * 0.032;

                cc.tween(newSym.node)
                    .delay(cellDelay)
                    .to(dropInDur, { y: finalY - 10 }, { easing: 'quadIn' })
                    .to(0.085, { y: finalY }, { easing: 'sineOut' })
                    .call(() => {
                        finishedCount++;
                        if (finishedCount === 1 && onLandedCallback) {
                            onLandedCallback(this._colIndex);
                        }
                        if (finishedCount >= this._rowCount) {
                            resolve();
                        }
                    })
                    .start();
            }
        });
    }

    /** Bật sáng các ô thắng trong cột và làm mờ nhẹ các ô không thắng */
    public highlightWinningRows(winningRows: ReadonlyArray<number>): void {
        const winSet = new Set<number>(winningRows);
        for (let row = 0; row < this._symbolNodes.length; row++) {
            const sym = this._symbolNodes[row];
            if (!sym) continue;
            if (winSet.has(row)) {
                sym.playWinHighlight();
            } else {
                sym.setDimmed(true);
            }
        }
    }

    /** Khôi phục độ sáng 100% cho mọi ô trên cột */
    public clearDimming(): void {
        for (let row = 0; row < this._symbolNodes.length; row++) {
            const sym = this._symbolNodes[row];
            if (sym) {
                sym.setDimmed(false);
            }
        }
    }

    /** Lấy tọa độ World Space của một ô `(col, row)` để bắn hạt nổ VFX đúng tâm ô */
    public getCellWorldPosition(row: number): cc.Vec2 {
        const localY = SlotConfig.getCellCenterY(this._colIndex, row);
        const worldPos3 = this.node.convertToWorldSpaceAR(cc.v3(0, localY, 0));
        return cc.v2(worldPos3.x, worldPos3.y);
    }

    public getSymbolNodeAt(row: number): SymbolNode | null {
        return this._symbolNodes[row] || null;
    }

    /**
     * Thực thi pha NỔ & BIẾN HÌNH KHUNG VÀNG -> WILD trên cột hiện tại:
     * - Các hàng trong `explodeRows` phát hoạt ảnh nổ rồi trả Node về `SymbolPool`, đặt slot mảng = `null`.
     * - Các hàng trong `goldToWildRows` phát hoạt ảnh lật thẻ vàng hóa thành `WILD`, GIỮ NGUYÊN Node tại chỗ!
     */
    public playExplodeAndMorph(
        explodeRows: ReadonlyArray<number>,
        goldToWildRows: ReadonlyArray<number>,
        duration: number
    ): Promise<void> {
        this.clearDimming();
        const tasks: Array<Promise<void>> = [];

        for (let i = 0; i < explodeRows.length; i++) {
            const r = explodeRows[i];
            const sym = this._symbolNodes[r];
            if (sym) {
                this._symbolNodes[r] = null;
                tasks.push(
                    sym.playExplode(duration).then(() => {
                        SymbolPool.instance.release(sym);
                    })
                );
            }
        }

        for (let i = 0; i < goldToWildRows.length; i++) {
            const r = goldToWildRows[i];
            const sym = this._symbolNodes[r];
            if (sym) {
                tasks.push(sym.playMorphToWild(duration));
            }
        }

        if (tasks.length === 0) {
            return Promise.resolve();
        }
        return Promise.all(tasks).then(() => {});
    }

    /**
     * Thực thi pha RƠI DÂY CHUYỀN (Cascade / Gravity Tween):
     * 1. Dịch chuyển các Node sống sót (bao gồm cả WILD vừa biến hình nếu dưới nó có ô trống) rơi từ `fromRow` xuống `toRow`.
     * 2. Lấy các Node mới từ `SymbolPool` đặt trên đỉnh cột và thả rơi xuống `toRow` lấp đầy đủ `rowCount`.
     */
    public playCascadeFall(
        survivors: ReadonlyArray<{ cell: IGridCell; fromRow: number; toRow: number }>,
        spawned: ReadonlyArray<{ cell: IGridCell; spawnOffsetIndex: number; toRow: number }>,
        fallDuration: number
    ): Promise<void> {
        if (spawned.length === 0) {
            // Không có ô nào nổ trên cột này -> không cần dịch chuyển
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            const nextNodes: SymbolNode[] = new Array(this._rowCount);
            let tweenCount = 0;
            let completedCount = 0;

            const checkDone = () => {
                completedCount++;
                if (completedCount >= tweenCount) {
                    resolve();
                }
            };

            // 1. Dồn các Node sống sót từ trên rơi xuống đáy
            for (let i = 0; i < survivors.length; i++) {
                const sv = survivors[i];
                const existingSym = this._symbolNodes[sv.fromRow];
                nextNodes[sv.toRow] = existingSym;

                if (existingSym && sv.fromRow !== sv.toRow) {
                    tweenCount++;
                    const targetY = SlotConfig.getCellCenterY(this._colIndex, sv.toRow);
                    const dropRows = sv.fromRow - sv.toRow;
                    const dur = fallDuration * (0.75 + dropRows * 0.12);

                    cc.Tween.stopAllByTarget(existingSym.node);
                    cc.tween(existingSym.node)
                        .to(dur, { y: targetY - 8 }, { easing: 'quadIn' })
                        .to(0.075, { y: targetY }, { easing: 'sineOut' })
                        .call(checkDone)
                        .start();
                }
            }

            // 2. Sinh thêm các Node mới từ đỉnh cột rơi xuống lấp đầy
            const topRowY = SlotConfig.getCellCenterY(this._colIndex, this._rowCount - 1);
            const spawnStartBaseY = Math.max(topRowY + SlotConfig.ROW_HEIGHT * 1.35, 315);

            for (let i = 0; i < spawned.length; i++) {
                const sp = spawned[i];
                const newSym = SymbolPool.instance.acquire(sp.cell);
                newSym.node.parent = this.node;
                newSym.node.x = 0;
                newSym.node.y = spawnStartBaseY + sp.spawnOffsetIndex * (SlotConfig.ROW_HEIGHT + 14);
                nextNodes[sp.toRow] = newSym;

                tweenCount++;
                const targetY = SlotConfig.getCellCenterY(this._colIndex, sp.toRow);
                const delay = sp.spawnOffsetIndex * 0.038;

                cc.tween(newSym.node)
                    .delay(delay)
                    .to(fallDuration * 1.08, { y: targetY - 9 }, { easing: 'quadIn' })
                    .to(0.08, { y: targetY }, { easing: 'sineOut' })
                    .call(checkDone)
                    .start();
            }

            this._symbolNodes = nextNodes;

            if (tweenCount === 0) {
                resolve();
            }
        });
    }

    /** Thu hồi toàn bộ Node đang giữ về lại SymbolPool */
    public recycleAllNodes(): void {
        for (let i = 0; i < this._symbolNodes.length; i++) {
            if (this._symbolNodes[i]) {
                SymbolPool.instance.release(this._symbolNodes[i]);
            }
        }
        this._symbolNodes = [];
    }

    protected onDestroy(): void {
        this.recycleAllNodes();
    }
}
