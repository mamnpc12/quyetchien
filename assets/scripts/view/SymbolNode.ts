/**
 * SymbolNode.ts
 * Component đại diện cho 1 ô Biểu tượng trên màn hình (Tầng View).
 * Hỗ trợ đầy đủ cơ chế tái sử dụng của cc.NodePool (`unuse` / `reuse`),
 * hiệu ứng Khung Viền Vàng (Gold Frame) lấp lánh ở cột 3-4, hiệu ứng Nổ và Biến hình thành WILD.
 */

import { IGridCell, SlotConfig, SymbolId } from '../config/SlotConfig';
import { AssetRegistry } from '../pool/AssetRegistry';

const { ccclass, property } = cc._decorator;

@ccclass
export default class SymbolNode extends cc.Component {
    @property(cc.Sprite)
    public goldFrameSprite: cc.Sprite = null;

    @property(cc.Sprite)
    public iconSprite: cc.Sprite = null;

    @property(cc.Graphics)
    public winGlowGraphics: cc.Graphics = null;

    /** Dữ liệu logic gắn với Node hiện tại */
    private _cellData: IGridCell = null;

    public get cellData(): IGridCell {
        return this._cellData;
    }

    public get symbolId(): SymbolId {
        return this._cellData ? this._cellData.symbolId : SymbolId.J;
    }

    public get isGoldFramed(): boolean {
        return this._cellData ? this._cellData.isGoldFramed : false;
    }

    /** Khởi tạo cấu trúc Node con tự động nếu không dùng Prefab kéo thả sẵn */
    public ensureStructure(): void {
        const size = SlotConfig.ROW_HEIGHT;
        this.node.setContentSize(size, size);

        // 1. Lớp nền Khung Viền Vàng 3D kiểu cổng Sheriff (chỉ bật khi isGoldFramed = true)
        if (!this.goldFrameSprite) {
            const gfNode = new cc.Node('GoldFrame');
            gfNode.parent = this.node;
            gfNode.setContentSize(size + 2, size + 2);
            this.goldFrameSprite = gfNode.addComponent(cc.Sprite);
            this.goldFrameSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }

        // 2. Lớp vẽ hào quang thắng (Win Glow Ring)
        if (!this.winGlowGraphics) {
            const glowNode = new cc.Node('WinGlow');
            glowNode.parent = this.node;
            this.winGlowGraphics = glowNode.addComponent(cc.Graphics);
            glowNode.active = false;
        }

        // 3. Lớp Icon biểu tượng chính
        if (!this.iconSprite) {
            const iconNode = new cc.Node('IconSprite');
            iconNode.parent = this.node;
            iconNode.setContentSize(SlotConfig.SYMBOL_VISUAL_SIZE, SlotConfig.SYMBOL_VISUAL_SIZE);
            this.iconSprite = iconNode.addComponent(cc.Sprite);
            this.iconSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        }
    }

    /** Gán dữ liệu ô logic và cập nhật hình ảnh hiển thị */
    public setup(cell: IGridCell): void {
        this.ensureStructure();
        this._cellData = cell;

        cc.Tween.stopAllByTarget(this.node);
        cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        cc.Tween.stopAllByTarget(this.iconSprite.node);

        this.node.scale = 1;
        this.node.angle = 0;
        this.node.opacity = 255;
        this.iconSprite.node.scale = 1;
        this.iconSprite.node.opacity = 255;
        this.winGlowGraphics.node.active = false;

        // Cập nhật ảnh biểu tượng
        const symFrame = AssetRegistry.getSymbolFrame(cell.symbolId);
        if (symFrame) {
            this.iconSprite.spriteFrame = symFrame;
        }

        // Kích thước hiển thị:
        // - WILD & SCATTER to nổi bật
        // - Ô có Khung Viền Vàng thu nhẹ icon vào giữa (78px) để lộ rõ toàn bộ thanh ngang & chóp vàng 3D bọc xung quanh như mẫu!
        const isSpecial = cell.symbolId === SymbolId.WILD || cell.symbolId === SymbolId.SCATTER;
        const targetSize = isSpecial
            ? SlotConfig.SYMBOL_VISUAL_SIZE + 4
            : cell.isGoldFramed
            ? 78
            : SlotConfig.SYMBOL_VISUAL_SIZE - 4;
        this.iconSprite.node.setContentSize(targetSize, targetSize);

        // Bật / tắt Khung Viền Vàng (Cột 3 & Cột 4)
        if (cell.isGoldFramed) {
            const gfFrame = AssetRegistry.getUIFrame('ui/gold_frame');
            if (gfFrame) {
                this.goldFrameSprite.spriteFrame = gfFrame;
            }
            this.goldFrameSprite.node.active = true;
            this.goldFrameSprite.node.opacity = 255;
            // Hiệu ứng nhịp thở ánh kim nhẹ nhàng cho ô Khung Vàng
            cc.tween(this.goldFrameSprite.node)
                .repeatForever(
                    cc.tween()
                        .to(0.85, { opacity: 200 })
                        .to(0.85, { opacity: 255 })
                )
                .start();
        } else {
            this.goldFrameSprite.node.active = false;
        }
    }

    /** Làm tối nhẹ các ô không tham gia tổ hợp thắng để tôn bật đường thắng 3600 Ways */
    public setDimmed(dimmed: boolean): void {
        cc.Tween.stopAllByTarget(this.node);
        cc.tween(this.node)
            .to(0.12, { opacity: dimmed ? 120 : 255 })
            .start();
    }

    /** Bật khung sáng hào quang và nảy nhẹ biểu tượng khi trúng thưởng */
    public playWinHighlight(): void {
        this.node.opacity = 255;
        this.drawWinAura();
        this.winGlowGraphics.node.active = true;

        cc.Tween.stopAllByTarget(this.iconSprite.node);
        cc.tween(this.iconSprite.node)
            .to(0.14, { scale: 1.16 }, { easing: 'quadOut' })
            .to(0.14, { scale: 1.05 }, { easing: 'sineInOut' })
            .start();
    }

    /**
     * Hiệu ứng Nổ Tung biểu tượng thắng thường (trước khi thu hồi về NodePool)
     */
    public playExplode(duration: number): Promise<void> {
        return new Promise((resolve) => {
            cc.Tween.stopAllByTarget(this.node);
            cc.Tween.stopAllByTarget(this.iconSprite.node);

            cc.tween(this.node)
                .to(duration * 0.32, { scale: 1.24, angle: (Math.random() - 0.5) * 16 }, { easing: 'quadOut' })
                .to(duration * 0.68, { scale: 0.08, opacity: 0, angle: (Math.random() - 0.5) * 45 }, { easing: 'backIn' })
                .call(() => {
                    resolve();
                })
                .start();
        });
    }

    /**
     * Hiệu ứng Đặc Biệt: Biểu tượng Khung Viền Vàng ở Cột 3, 4 KHÔNG biến mất
     * mà lật thẻ ánh hoàng kim biến hình thành biểu tượng WILD ngay tại vị trí đó!
     */
    public playMorphToWild(duration: number): Promise<void> {
        return new Promise((resolve) => {
            if (this._cellData) {
                this._cellData.symbolId = SymbolId.WILD;
                this._cellData.isGoldFramed = false;
            }

            cc.Tween.stopAllByTarget(this.node);
            cc.Tween.stopAllByTarget(this.iconSprite.node);
            cc.Tween.stopAllByTarget(this.goldFrameSprite.node);

            // Bước 1: Phóng sáng & thu hẹp trục X như lật thẻ vàng 3D
            cc.tween(this.node)
                .to(duration * 0.42, { scaleX: 0.04, scaleY: 1.22 }, { easing: 'quadIn' })
                .call(() => {
                    // Đổi hình sang WILD và ẩn khung vàng cũ
                    this.goldFrameSprite.node.active = false;
                    const wildFrame = AssetRegistry.getSymbolFrame(SymbolId.WILD);
                    if (wildFrame) {
                        this.iconSprite.spriteFrame = wildFrame;
                    }
                    const sz = SlotConfig.SYMBOL_VISUAL_SIZE + 4;
                    this.iconSprite.node.setContentSize(sz, sz);
                    this.winGlowGraphics.node.active = false;
                })
                // Bước 2: Bung thẻ WILD ra mạnh mẽ với độ nảy đàn hồi
                .to(duration * 0.58, { scaleX: 1.0, scaleY: 1.0 }, { easing: 'backOut' })
                .call(() => {
                    resolve();
                })
                .start();
        });
    }

    /** Vẽ viền sáng vàng rực quanh ô trúng thưởng */
    private drawWinAura(): void {
        const g = this.winGlowGraphics;
        g.clear();
        const half = (SlotConfig.ROW_HEIGHT - 8) / 2;

        g.fillColor = cc.color(255, 210, 65, 52);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.fill();

        g.lineWidth = 3.5;
        g.strokeColor = cc.color(255, 236, 120, 245);
        g.roundRect(-half, -half, half * 2, half * 2, 14);
        g.stroke();
    }

    // =========================================================================
    // HOOKS TỰ ĐỘNG CỦA cc.NodePool
    // =========================================================================
    public unuse(): void {
        cc.Tween.stopAllByTarget(this.node);
        if (this.goldFrameSprite) {
            cc.Tween.stopAllByTarget(this.goldFrameSprite.node);
        }
        if (this.iconSprite) {
            cc.Tween.stopAllByTarget(this.iconSprite.node);
        }
        if (this.winGlowGraphics) {
            this.winGlowGraphics.node.active = false;
        }
        this._cellData = null;
    }

    public reuse(): void {
        this.node.opacity = 255;
        this.node.scale = 1;
        this.node.angle = 0;
    }
}
