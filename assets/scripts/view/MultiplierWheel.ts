/**
 * MultiplierWheel.ts
 * Thanh Hệ Số Nhân Lũy Tiến dạng vòng cung gỗ treo xích trên đỉnh bàn quay:
 * Hiển thị băng chuyền xoay tròn gồm 11 mốc: [x1, x2, x4, x8, x16, x32, x64, x128, x256, x512, x1024].
 * Ví dụ khi đang ở x1, hai bên trái hiển thị x512, x1024 và hai bên phải hiển thị x2, x4 đúng chuẩn bảng gỗ cong!
 */

import { SlotConfig } from '../config/SlotConfig';
import { AssetRegistry } from '../pool/AssetRegistry';

const { ccclass } = cc._decorator;

interface IWheelSlotItem {
    node: cc.Node;
    label: cc.Label;
    outline: cc.LabelOutline;
    relativeOffset: number; // -2, -1, 0, +1, +2
}

@ccclass
export default class MultiplierWheel extends cc.Component {
    private _currentIndex: number = 0;
    private _slots: IWheelSlotItem[] = [];
    private _wheelContainer: cc.Node = null;
    private _centerGlow: cc.Graphics = null;

    /** Tọa độ cong (x, y, góc xoay, tỉ lệ scale, độ mờ) cho 5 vị trí nhìn thấy trên bảng gỗ cong */
    private static readonly ARC_SLOTS: ReadonlyArray<{
        offset: number;
        x: number;
        y: number;
        angle: number;
        scale: number;
        opacity: number;
    }> = [
        { offset: -2, x: -214, y: 12,  angle:  15, scale: 0.62, opacity: 155 },
        { offset: -1, x: -116, y: -4,  angle:   8, scale: 0.78, opacity: 205 },
        { offset:  0, x:    0, y: -10, angle:   0, scale: 1.28, opacity: 255 },
        { offset:  1, x:  116, y: -4,  angle:  -8, scale: 0.78, opacity: 205 },
        { offset:  2, x:  214, y: 12,  angle: -15, scale: 0.62, opacity: 155 },
    ];

    public get currentIndex(): number {
        return this._currentIndex;
    }

    public get currentMultiplier(): number {
        return SlotConfig.MULTIPLIERS[this._currentIndex];
    }

    /** Dựng giao diện bảng gỗ cong treo xích và 5 ô nhãn xoay */
    public buildUI(): void {
        this.node.setContentSize(620, 148);

        // 1. Nền bảng gỗ cong treo xích
        const bgNode = new cc.Node('ArchWoodBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(620, 148);
        const bgSprite = bgNode.addComponent(cc.Sprite);
        bgSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = AssetRegistry.getUIFrame('ui/ui_multiplier_arch');

        // 2. Vầng hào quang tâm điểm phát sáng khi nhân cao (x8..x1024)
        const glowNode = new cc.Node('CenterGlow');
        glowNode.parent = this.node;
        glowNode.y = -10;
        this._centerGlow = glowNode.addComponent(cc.Graphics);
        this.drawCenterSpotlight(false);

        // 3. Khung chứa 5 mốc hiển thị trên vòng cung
        this._wheelContainer = new cc.Node('WheelLabels');
        this._wheelContainer.parent = this.node;

        this._slots = [];
        for (let i = 0; i < MultiplierWheel.ARC_SLOTS.length; i++) {
            const spec = MultiplierWheel.ARC_SLOTS[i];
            const itemNode = new cc.Node(`MultSlot_${spec.offset}`);
            itemNode.parent = this._wheelContainer;

            const lbl = itemNode.addComponent(cc.Label);
            lbl.fontFamily = 'Segoe UI';
            lbl.fontSize = 42;
            lbl.lineHeight = 46;
            lbl.enableBold = true;
            lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

            const outline = itemNode.addComponent(cc.LabelOutline);
            outline.width = 3;
            outline.color = cc.color(42, 18, 6, 255);

            const shadow = itemNode.addComponent(cc.LabelShadow);
            shadow.color = cc.color(15, 6, 2, 190);
            shadow.offset = cc.v2(2, -3);
            shadow.blur = 2;

            this._slots.push({
                node: itemNode,
                label: lbl,
                outline,
                relativeOffset: spec.offset,
            });
        }

        this.resetToIndex(SlotConfig.BASE_START_MULTIPLIER_IDX, false);
    }

    /** Đặt lại hệ số nhân về mốc khởi điểm (x1 ở Base Game, x8 ở Free Spins) */
    public resetToIndex(targetIdx: number, animate: boolean = true): void {
        this._currentIndex = Math.max(0, Math.min(SlotConfig.MULTIPLIERS.length - 1, targetIdx));
        this.refreshSlotLabels();
        this.drawCenterSpotlight(this._currentIndex >= 3);

        if (animate) {
            cc.Tween.stopAllByTarget(this.node);
            cc.tween(this.node)
                .to(0.10, { scale: 1.05 })
                .to(0.14, { scale: 1.0 })
                .start();
        }
    }

    /**
     * Xoay thanh hệ số nhân sang mốc nhân đôi tiếp theo (`x1 -> x2 -> x4 ... -> x1024`)
     * với hiệu ứng trượt vòng cung mượt mà và bùng sáng ở mốc trung tâm!
     */
    public advanceNext(isTurbo: boolean): Promise<number> {
        if (this._currentIndex >= SlotConfig.MULTIPLIERS.length - 1) {
            // Đã đạt kịch trần x1024 -> nháy sáng cực mạnh giữ nguyên x1024
            this.pulseActiveSlot();
            return Promise.resolve(this.currentMultiplier);
        }

        const dur = isTurbo
            ? SlotConfig.TIMING.TURBO.multiplierSlideDuration
            : SlotConfig.TIMING.NORMAL.multiplierSlideDuration;

        return new Promise((resolve) => {
            this._currentIndex++;
            const total = SlotConfig.MULTIPLIERS.length;

            // Đặt mỗi ô nhãn lùi về vị trí xuất phát bên phải (+1 nấc cung) rồi trượt sang trái về vị trí đích!
            for (let i = 0; i < this._slots.length; i++) {
                const slot = this._slots[i];
                const destSpec = MultiplierWheel.ARC_SLOTS[i];
                const fromSpec = MultiplierWheel.ARC_SLOTS[Math.min(i + 1, MultiplierWheel.ARC_SLOTS.length - 1)];

                const valIdx = (this._currentIndex + slot.relativeOffset + total * 4) % total;
                const multVal = SlotConfig.MULTIPLIERS[valIdx];
                this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);

                cc.Tween.stopAllByTarget(slot.node);
                if (i < MultiplierWheel.ARC_SLOTS.length - 1) {
                    slot.node.setPosition(fromSpec.x, fromSpec.y);
                    slot.node.angle = fromSpec.angle;
                    slot.node.scale = fromSpec.scale;
                    slot.node.opacity = fromSpec.opacity;
                } else {
                    // Ô ngoài cùng bên phải mới trượt từ mép phải vào
                    slot.node.setPosition(285, 26);
                    slot.node.angle = -22;
                    slot.node.scale = 0.42;
                    slot.node.opacity = 0;
                }

                const targetScale = slot.relativeOffset === 0 ? destSpec.scale * 1.18 : destSpec.scale;
                cc.tween(slot.node)
                    .to(
                        dur * 0.72,
                        {
                            x: destSpec.x,
                            y: destSpec.y,
                            angle: destSpec.angle,
                            scale: targetScale,
                            opacity: destSpec.opacity,
                        },
                        { easing: 'cubicOut' }
                    )
                    .to(dur * 0.28, { scale: destSpec.scale }, { easing: 'backOut' })
                    .start();
            }

            this.drawCenterSpotlight(this._currentIndex >= 2);

            this.scheduleOnce(() => {
                resolve(this.currentMultiplier);
            }, dur);
        });
    }

    /** Hiệu ứng nhịp đập tại ô nhân trung tâm khi cộng thưởng */
    public pulseActiveSlot(): void {
        const centerSlot = this._slots[2]; // offset = 0
        if (!centerSlot) return;
        const baseScale = MultiplierWheel.ARC_SLOTS[2].scale;
        cc.Tween.stopAllByTarget(centerSlot.node);
        cc.tween(centerSlot.node)
            .to(0.11, { scale: baseScale * 1.25 }, { easing: 'quadOut' })
            .to(0.15, { scale: baseScale }, { easing: 'backOut' })
            .start();
    }

    private refreshSlotLabels(): void {
        const total = SlotConfig.MULTIPLIERS.length;
        for (let i = 0; i < this._slots.length; i++) {
            const slot = this._slots[i];
            const spec = MultiplierWheel.ARC_SLOTS[i];
            const valIdx = (this._currentIndex + slot.relativeOffset + total * 4) % total;
            const multVal = SlotConfig.MULTIPLIERS[valIdx];

            this.applyLabelStyle(slot, multVal, slot.relativeOffset === 0);

            slot.node.setPosition(spec.x, spec.y);
            slot.node.angle = spec.angle;
            slot.node.scale = spec.scale;
            slot.node.opacity = spec.opacity;
        }
    }

    private applyLabelStyle(slot: IWheelSlotItem, multVal: number, isCenter: boolean): void {
        slot.label.string = `x${multVal}`;
        if (multVal >= 512) {
            // Mốc nhân cực đại x512, x1024 sơn đỏ rực viền vàng kim giống bản gốc!
            slot.label.node.color = isCenter ? cc.color(255, 92, 56) : cc.color(224, 96, 66);
            slot.outline.color = cc.color(255, 224, 118, 255);
            slot.outline.width = isCenter ? 3.5 : 2.2;
        } else if (isCenter) {
            slot.label.node.color = multVal >= 8 ? cc.color(255, 236, 118) : cc.color(246, 206, 128);
            slot.outline.color = cc.color(58, 26, 8, 255);
            slot.outline.width = 3.5;
        } else {
            slot.label.node.color = cc.color(198, 152, 94);
            slot.outline.color = cc.color(45, 22, 8, 230);
            slot.outline.width = 2.2;
        }
    }

    private drawCenterSpotlight(isHot: boolean): void {
        if (!this._centerGlow) return;
        this._centerGlow.clear();
        if (isHot) {
            this._centerGlow.fillColor = cc.color(255, 195, 55, 58);
            this._centerGlow.circle(0, 0, 56);
            this._centerGlow.fill();

            this._centerGlow.fillColor = cc.color(255, 120, 25, 36);
            this._centerGlow.circle(0, 0, 82);
            this._centerGlow.fill();
        }
    }
}
