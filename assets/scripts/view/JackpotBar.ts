/**
 * JackpotBar.ts
 * Thanh 4 Hũ Jackpot phong cách Quán Rượu Miền Tây (Gỗ Đỏ / Gỗ Óc Chó / Xanh Ngọc / Đồng Hun viền Vàng):
 * GRAND, MAJOR, MINOR, MINI — đồng bộ 100% tông màu với nền quán rượu và khung lục giác.
 */

import { JackpotTier, SlotConfig } from '../config/SlotConfig';
import { AssetRegistry } from '../pool/AssetRegistry';

const { ccclass } = cc._decorator;

interface IJackpotBox {
    tier: JackpotTier;
    valueLabel: cc.Label;
    bonusAccum: number;
}

@ccclass
export default class JackpotBar extends cc.Component {
    private _boxes: IJackpotBox[] = [];
    private _currentBet: number = 2.0;

    private static readonly TIER_STYLES: ReadonlyArray<{
        tier: JackpotTier;
        x: number;
        titleColor: cc.Color;
        valueColor: cc.Color;
    }> = [
        {
            tier: JackpotTier.GRAND,
            x: -258,
            titleColor: cc.color(255, 224, 108),
            valueColor: cc.color(255, 248, 214),
        },
        {
            tier: JackpotTier.MAJOR,
            x: -86,
            titleColor: cc.color(248, 206, 126),
            valueColor: cc.color(255, 245, 212),
        },
        {
            tier: JackpotTier.MINOR,
            x: 86,
            titleColor: cc.color(198, 232, 178),
            valueColor: cc.color(246, 248, 224),
        },
        {
            tier: JackpotTier.MINI,
            x: 258,
            titleColor: cc.color(228, 194, 138),
            valueColor: cc.color(252, 240, 210),
        },
    ];

    public buildUI(initialBet: number): void {
        this._currentBet = initialBet;
        this.node.setContentSize(696, 76);

        // Nền thanh 4 bảng gỗ vát cạnh viền đồng đinh tán đồng bộ nền quán rượu
        const bgNode = new cc.Node('JackpotBarBg');
        bgNode.parent = this.node;
        bgNode.setContentSize(696, 76);
        const bgSpr = bgNode.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry.getUIFrame('ui/jackpot_bar_bg');

        this._boxes = [];

        for (let i = 0; i < JackpotBar.TIER_STYLES.length; i++) {
            const st = JackpotBar.TIER_STYLES[i];
            const boxNode = new cc.Node(`Jackpot_${st.tier}`);
            boxNode.parent = this.node;
            boxNode.setPosition(st.x, 2);

            // Nhãn tiêu đề bậc hũ (GRAND / MAJOR / MINOR / MINI)
            const titleNode = new cc.Node('Title');
            titleNode.parent = boxNode;
            titleNode.y = 14;
            titleNode.color = st.titleColor;
            const titleLbl = titleNode.addComponent(cc.Label);
            titleLbl.fontFamily = 'Segoe UI';
            titleLbl.string = st.tier;
            titleLbl.fontSize = 13;
            titleLbl.lineHeight = 17;
            titleLbl.enableBold = true;
            titleLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            titleLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

            const tOut = titleNode.addComponent(cc.LabelOutline);
            tOut.color = cc.color(26, 11, 4, 250);
            tOut.width = 1.8;

            // Nhãn giá trị tiền thưởng hũ căn giữa chuẩn lining-numerals
            const valNode = new cc.Node('Value');
            valNode.parent = boxNode;
            valNode.y = -11;
            valNode.color = st.valueColor;
            const valLbl = valNode.addComponent(cc.Label);
            valLbl.fontFamily = 'Segoe UI';
            valLbl.fontSize = 17;
            valLbl.lineHeight = 22;
            valLbl.enableBold = true;
            valLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            valLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

            const vOut = valNode.addComponent(cc.LabelOutline);
            vOut.color = cc.color(28, 12, 4, 250);
            vOut.width = 2.0;

            this._boxes.push({
                tier: st.tier,
                valueLabel: valLbl,
                bonusAccum: Math.random() * 12.5,
            });
        }

        this.refreshDisplay();
    }

    public setBetAmount(bet: number): void {
        this._currentBet = bet;
        this.refreshDisplay();
    }

    protected update(dt: number): void {
        if (this._boxes.length === 0) return;
        this._boxes[0].bonusAccum += dt * 0.37;
        this._boxes[1].bonusAccum += dt * 0.14;
        this._boxes[2].bonusAccum += dt * 0.05;
        this._boxes[3].bonusAccum += dt * 0.02;
        this.refreshDisplay();
    }

    private refreshDisplay(): void {
        for (let i = 0; i < this._boxes.length; i++) {
            const b = this._boxes[i];
            const baseVal = this._currentBet * SlotConfig.JACKPOT_MULTIPLIERS[b.tier];
            const val = baseVal + b.bonusAccum;
            b.valueLabel.string = this.formatMoney(val);
        }
    }

    private formatMoney(n: number): string {
        const parts = n.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `đ${parts[0]}.${parts[1]}`;
    }
}
