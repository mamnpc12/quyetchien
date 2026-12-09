/**
 * HexBoardView.ts
 * Quản lý tổng thể Bàn Quay 6 Cột Lục Giác (3 - 4 - 5 - 5 - 4 - 3):
 * - Lớp 1 (Dưới cùng): Nền gỗ sồi sẫm 6 cột (`hex_board_bg`)
 * - Lớp 2 (Giữa - Gắn cc.Mask IMAGE_STENCIL): Chứa 6 `ReelColumn` được cắt chéo 26.56 độ chuẩn hình lục giác
 * - Lớp 3 (Trên cùng): Khung viền đồng nổi 3D dập chữ `"3600 ĐƯỜNG"` (`hex_board_frame`) che mép cắt mượt mà
 */

import { WesternAudioSynth } from '../audio/WesternAudioSynth';
import { IEvaluationResult, IGridCell, SlotConfig, SymbolId } from '../config/SlotConfig';
import { AssetRegistry } from '../pool/AssetRegistry';
import ReelColumn from './ReelColumn';

const { ccclass } = cc._decorator;

@ccclass
export default class HexBoardView extends cc.Component {
    private _columns: ReelColumn[] = [];
    private _maskNode: cc.Node = null;
    private _frameNode: cc.Node = null;
    private _boardFlashNode: cc.Node = null;

    public get columns(): ReadonlyArray<ReelColumn> {
        return this._columns;
    }

    /** Dựng toàn bộ cấu trúc cây Node của bàn quay lục giác */
    public buildBoard(): void {
        this.node.setContentSize(688, 620);

        // 1. Nền gỗ lục giác phía sau các cuộn quay
        const bgNode = new cc.Node('HexBoardBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(688, 620);
        const bgSprite = bgNode.addComponent(cc.Sprite);
        bgSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = AssetRegistry.getUIFrame('ui/hex_board_bg');

        // 2. Vùng Mask cắt biểu tượng theo đúng đa giác lục giác
        this._maskNode = new cc.Node('HexMaskContainer');
        this._maskNode.parent = this.node;
        this._maskNode.setContentSize(688, 620);
        const mask = this._maskNode.addComponent(cc.Mask);
        const stencilFrame = AssetRegistry.getUIFrame('ui/hex_board_stencil');
        if (stencilFrame) {
            mask.type = cc.Mask.Type.IMAGE_STENCIL;
            mask.spriteFrame = stencilFrame;
            mask.alphaThreshold = 0.15;
        } else {
            mask.type = cc.Mask.Type.RECT;
        }

        // Tạo 6 cột quay (3-4-5-5-4-3) bên trong HexMaskContainer
        this._columns = [];
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            const colNode = new cc.Node(`ReelCol_${col}`);
            colNode.parent = this._maskNode;
            const reelCol = colNode.addComponent(ReelColumn);
            reelCol.initColumn(col);
            this._columns.push(reelCol);
        }

        // 3. Khung viền đồng "3600 ĐƯỜNG" nằm đè lên mép Mask
        this._frameNode = new cc.Node('HexBoardFrame');
        this._frameNode.parent = this.node;
        this._frameNode.setContentSize(688, 620);
        const frameSprite = this._frameNode.addComponent(cc.Sprite);
        frameSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        frameSprite.spriteFrame = AssetRegistry.getUIFrame('ui/hex_board_frame');

        // 4. Lớp chớp sáng vàng toàn khung lục giác khi kích hoạt Săn Scatter (>= 2 Scatter)
        this._boardFlashNode = new cc.Node('BoardScatterFlash');
        this._boardFlashNode.parent = this.node;
        const fg = this._boardFlashNode.addComponent(cc.Graphics);
        const pts = SlotConfig.HEX_STENCIL_POINTS;
        fg.lineWidth = 10;
        fg.strokeColor = cc.color(255, 232, 98, 240);
        fg.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            fg.lineTo(pts[i].x, pts[i].y);
        }
        fg.close();
        fg.stroke();
        this._boardFlashNode.active = false;
    }

    /** Bật / tắt hiệu ứng chớp sáng vàng toàn khung bàn quay lục giác */
    public setBoardScatterFlash(active: boolean): void {
        if (!this._boardFlashNode) return;
        cc.Tween.stopAllByTarget(this._boardFlashNode);
        if (active) {
            this._boardFlashNode.active = true;
            this._boardFlashNode.opacity = 255;
            cc.tween(this._boardFlashNode)
                .repeatForever(
                    cc.tween()
                        .to(0.14, { opacity: 55 })
                        .to(0.14, { opacity: 255 })
                )
                .start();
        } else {
            this._boardFlashNode.active = false;
        }
    }

    /** Điền bàn cờ khởi tạo */
    public renderInitialGrid(grid: ReadonlyArray<ReadonlyArray<IGridCell>>): void {
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            this._columns[col].populateInitial(grid[col]);
        }
    }

    /**
     * Phát hiệu ứng quay 6 cột so le từ trái sang phải.
     * - Nếu tổng số SCATTER đã xuất hiện đạt >= 2 ở bất kỳ cột nào trước cột cuối,
     *   bàn quay lập tức CHỚP SÁNG VÀNG và các cột tiếp theo sẽ RƠI CHẬM DẦN TỪNG CỘT tạo độ hồi hộp cao!
     */
    public async playSpinAllColumns(
        newGrid: ReadonlyArray<ReadonlyArray<IGridCell>>,
        isTurbo: boolean,
        onColumnLanded?: (col: number) => void,
        onScatterAnticipationStart?: () => void
    ): Promise<void> {
        const timing = isTurbo ? SlotConfig.TIMING.TURBO : SlotConfig.TIMING.NORMAL;

        // Xác định cột đầu tiên mà tổng Scatter tích lũy đạt >= 2
        let scatterCount = 0;
        let teaseStartCol = SlotConfig.REEL_COUNT; // Mặc định không có cột rơi chậm
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            const hasSc = newGrid[col].some((c) => c.symbolId === SymbolId.SCATTER);
            if (hasSc) {
                scatterCount++;
                if (scatterCount >= 2 && teaseStartCol === SlotConfig.REEL_COUNT) {
                    teaseStartCol = col + 1; // Từ cột kế tiếp trở đi sẽ chớp sáng & rơi chậm!
                }
            }
        }

        // 1. Các cột trước mốc `teaseStartCol` rơi với tốc độ bình thường; các cột sau thả cũ ra sẵn
        let landedScatters = 0;
        const normalTasks: Array<Promise<void>> = [];

        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            const stagger = col * timing.reelStaggerDelay;
            if (col < teaseStartCol) {
                const colHasScatter = newGrid[col].some((c) => c.symbolId === SymbolId.SCATTER);
                normalTasks.push(
                    this._columns[col]
                        .playSpinDrop(
                            newGrid[col],
                            stagger,
                            timing.dropOutDuration,
                            timing.spinDropDuration,
                            (landedCol) => {
                                if (onColumnLanded) onColumnLanded(landedCol);
                                if (colHasScatter) {
                                    landedScatters++;
                                    WesternAudioSynth.playScatterLand(landedScatters);
                                    this._columns[landedCol].pulseScattersInColumn();
                                }
                            }
                        )
                );
            } else {
                // Thả rơi các biểu tượng cũ ra khỏi cột để chuẩn bị pha chớp sáng rơi chậm
                this._columns[col].dropOutExistingSymbols(stagger, timing.dropOutDuration);
            }
        }

        await Promise.all(normalTasks);

        // 2. Pha HỒI HỘP SĂN SCATTER: Chớp sáng toàn khung & rơi chậm dần từng cột tiếp theo!
        if (teaseStartCol < SlotConfig.REEL_COUNT) {
            this.setBoardScatterFlash(true);
            if (onScatterAnticipationStart) {
                onScatterAnticipationStart();
            }

            for (let col = teaseStartCol; col < SlotConfig.REEL_COUNT; col++) {
                const teaseIdx = col - teaseStartCol;
                WesternAudioSynth.playScatterTeasePulse(teaseIdx);

                // Thời gian chớp giữ & rơi chậm tăng dần nhẹ theo từng cột để tăng kịch tính
                const holdDur = isTurbo ? 0.16 + teaseIdx * 0.04 : 0.34 + teaseIdx * 0.08;
                const slowDropDur = isTurbo ? 0.30 + teaseIdx * 0.06 : 0.56 + teaseIdx * 0.12;
                const colHasScatter = newGrid[col].some((c) => c.symbolId === SymbolId.SCATTER);

                await this._columns[col].playSlowAnticipationDrop(
                    newGrid[col],
                    holdDur,
                    slowDropDur,
                    (landedCol) => {
                        if (onColumnLanded) onColumnLanded(landedCol);
                        if (colHasScatter) {
                            landedScatters++;
                            WesternAudioSynth.playScatterLand(landedScatters);
                        }
                    }
                );
            }

            this.setBoardScatterFlash(false);
        }
    }

    /** Bật sáng toàn bộ các ô tham gia tổ hợp thắng 3600 Ways */
    public highlightWinCells(evalResult: IEvaluationResult): void {
        const rowsByCol: number[][] = [[], [], [], [], [], []];
        for (let i = 0; i < evalResult.allWinningCells.length; i++) {
            const c = evalResult.allWinningCells[i];
            rowsByCol[c.col].push(c.row);
        }

        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            this._columns[col].highlightWinningRows(rowsByCol[col]);
        }
    }

    /** Tắt hiệu ứng làm mờ trên cả 6 cột */
    public clearAllHighlights(): void {
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            this._columns[col].clearDimming();
        }
    }

    /** Lấy tọa độ World Space của ô `(col, row)` */
    public getCellWorldPos(col: number, row: number): cc.Vec2 {
        return this._columns[col].getCellWorldPosition(row);
    }

    /** Nổ các ô thắng thường & lật thẻ hóa WILD cho các ô Khung Vàng trên cả 6 cột */
    public playExplodeAndWildMorph(evalResult: IEvaluationResult, isTurbo: boolean): Promise<void> {
        const dur = isTurbo ? SlotConfig.TIMING.TURBO.explodeDuration : SlotConfig.TIMING.NORMAL.explodeDuration;
        const explodeByCol: number[][] = [[], [], [], [], [], []];
        const goldByCol: number[][] = [[], [], [], [], [], []];

        for (let i = 0; i < evalResult.explodeCells.length; i++) {
            const c = evalResult.explodeCells[i];
            explodeByCol[c.col].push(c.row);
        }
        for (let i = 0; i < evalResult.goldToWildCells.length; i++) {
            const c = evalResult.goldToWildCells[i];
            goldByCol[c.col].push(c.row);
        }

        const tasks: Array<Promise<void>> = [];
        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            tasks.push(this._columns[col].playExplodeAndMorph(explodeByCol[col], goldByCol[col], dur));
        }

        return Promise.all(tasks).then(() => {});
    }

    /** Thả rơi dây chuyền (Gravity Tween) cho cả 6 cột */
    public playCascadeAllColumns(
        cascadeData: {
            survivorsPerCol: Array<Array<{ cell: IGridCell; fromRow: number; toRow: number }>>;
            spawnedPerCol: Array<Array<{ cell: IGridCell; spawnOffsetIndex: number; toRow: number }>>;
        },
        isTurbo: boolean
    ): Promise<void> {
        const dur = isTurbo
            ? SlotConfig.TIMING.TURBO.cascadeFallDuration
            : SlotConfig.TIMING.NORMAL.cascadeFallDuration;
        const tasks: Array<Promise<void>> = [];

        for (let col = 0; col < SlotConfig.REEL_COUNT; col++) {
            tasks.push(
                this._columns[col].playCascadeFall(
                    cascadeData.survivorsPerCol[col],
                    cascadeData.spawnedPerCol[col],
                    dur
                )
            );
        }

        return Promise.all(tasks).then(() => {});
    }
}
