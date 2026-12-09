/**
 * VfxManager.ts
 * Hệ thống Hiệu ứng Hình ảnh (Visual Effects) & Popup Cao Cấp cho "Quyết Chiến Cao Bồi":
 * - Pháo sáng & tia lửa vàng nổ tung tại từng ô thắng (Pooled Particle Sparks + Shockwave Ring)
 * - Hào quang sao vàng sheriff khi ô Khung Viền Vàng hóa thành WILD
 * - Màn hình BIG WIN chuẩn Bảng Gỗ Mũ Cao Bồi + Dây Thừng + Hào Quang Mặt Trời + Đồng Xu PG (Ảnh 1)
 * - Hộp thoại Xác Nhận MUA HŨ (Feature Buy) tính giá tự động theo từng mức cược, có chỉnh cược [-]/[+] và nút HUỶ / ĐỒNG Ý
 * - Màn hình Vinh Danh 10+ VÒNG QUAY MIỄN PHÍ (Free Spins Trophy Board) cực bắt mắt với Súng Đôi Mạ Bạc, Đỉnh Thỏi Vàng 24K & nút BẮT ĐẦU NGAY
 */

import { WesternAudioSynth } from '../audio/WesternAudioSynth';
import { SlotConfig } from '../config/SlotConfig';
import { WaysEvaluator } from '../core/WaysEvaluator';
import { AssetRegistry } from '../pool/AssetRegistry';

const { ccclass } = cc._decorator;

@ccclass
export default class VfxManager extends cc.Component {
    private static readonly UI_FONT: string = 'Segoe UI';
    private _sparkPool: cc.NodePool = new cc.NodePool();
    private _overlayNode: cc.Node = null;

    protected onLoad(): void {
        for (let i = 0; i < 60; i++) {
            this._sparkPool.put(this.createSparkNode());
        }
    }

    /** Định dạng số tiền có dấu phẩy hàng nghìn chuẩn Casino (VD: 28,500.00) */
    public static formatCommaNumber(val: number): string {
        const parts = val.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `${parts[0]}.${parts[1]}`;
    }

    /** Bắn vòng sóng xung kích + chùm tia lửa vàng rực tại tọa độ World Space của ô nổ */
    public spawnCellExplosion(worldPos: cc.Vec2, colorHex: string = '#FFD24D'): void {
        const localPos3 = this.node.convertToNodeSpaceAR(cc.v3(worldPos.x, worldPos.y, 0));
        const cx = localPos3.x;
        const cy = localPos3.y;
        const tint = cc.Color.WHITE.fromHEX(colorHex);

        const ringNode = new cc.Node('ShockRing');
        ringNode.parent = this.node;
        ringNode.setPosition(cx, cy);
        ringNode.scale = 0.25;
        const rg = ringNode.addComponent(cc.Graphics);
        rg.lineWidth = 4.5;
        rg.strokeColor = cc.color(255, 236, 140, 235);
        rg.circle(0, 0, 44);
        rg.stroke();

        cc.tween(ringNode)
            .to(0.28, { scale: 1.32, opacity: 0 }, { easing: 'quadOut' })
            .call(() => ringNode.destroy())
            .start();

        const sparkCount = 10;
        for (let i = 0; i < sparkCount; i++) {
            const spark = this._sparkPool.size() > 0 ? this._sparkPool.get() : this.createSparkNode();
            spark.parent = this.node;
            spark.setPosition(cx, cy);
            spark.opacity = 255;
            spark.scale = 0.7 + Math.random() * 0.75;
            spark.color = i % 2 === 0 ? cc.color(255, 238, 130) : tint;

            const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.45;
            const dist = 48 + Math.random() * 58;
            const tx = cx + Math.cos(angle) * dist;
            const ty = cy + Math.sin(angle) * dist - 18;

            cc.Tween.stopAllByTarget(spark);
            cc.tween(spark)
                .to(0.34, { x: tx, y: ty, scale: 0.15, opacity: 0 }, { easing: 'cubicOut' })
                .call(() => {
                    this._sparkPool.put(spark);
                })
                .start();
        }
    }

    /** Hiệu ứng tia chớp hoàng kim đặc biệt khi ô Khung Vàng biến thành WILD */
    public spawnWildMorphFlash(worldPos: cc.Vec2): void {
        const localPos3 = this.node.convertToNodeSpaceAR(cc.v3(worldPos.x, worldPos.y, 0));
        const flashNode = new cc.Node('WildStarFlash');
        flashNode.parent = this.node;
        flashNode.setPosition(localPos3.x, localPos3.y);
        flashNode.scale = 0.3;

        const g = flashNode.addComponent(cc.Graphics);
        g.fillColor = cc.color(255, 235, 110, 210);
        for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const rOuter = i % 2 === 0 ? 64 : 42;
            const px = Math.cos(ang) * rOuter;
            const py = Math.sin(ang) * rOuter;
            g.moveTo(0, 0);
            g.lineTo(Math.cos(ang - 0.18) * 14, Math.sin(ang - 0.18) * 14);
            g.lineTo(px, py);
            g.lineTo(Math.cos(ang + 0.18) * 14, Math.sin(ang + 0.18) * 14);
            g.close();
            g.fill();
        }

        cc.tween(flashNode)
            .to(0.20, { scale: 1.18, angle: 35 }, { easing: 'quadOut' })
            .to(0.22, { scale: 0.2, opacity: 0, angle: 70 }, { easing: 'quadIn' })
            .call(() => flashNode.destroy())
            .start();
    }

    /** Hiển thị con số tiền thắng bay lên rõ nét, đều chữ số */
    public spawnFloatingWinPopup(amount: number, appliedMultiplier: number, yOffset: number = 45): void {
        const popNode = new cc.Node('FloatingWinText');
        popNode.parent = this.node;
        popNode.setPosition(0, yOffset);
        popNode.scale = 0.45;
        popNode.color = cc.color(255, 242, 132);

        const lbl = popNode.addComponent(cc.Label);
        lbl.fontFamily = VfxManager.UI_FONT;
        const multTag = appliedMultiplier > 1 ? ` (x${appliedMultiplier})` : '';
        lbl.string = `+${VfxManager.formatCommaNumber(amount)}${multTag}`;
        lbl.fontSize = 36;
        lbl.lineHeight = 44;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const out = popNode.addComponent(cc.LabelOutline);
        out.color = cc.color(52, 20, 6, 255);
        out.width = 4;

        const sh = popNode.addComponent(cc.LabelShadow);
        sh.color = cc.color(0, 0, 0, 210);
        sh.offset = cc.v2(2, -3);
        sh.blur = 3;

        cc.tween(popNode)
            .to(0.18, { scale: 1.14, y: yOffset + 18 }, { easing: 'backOut' })
            .delay(0.36)
            .to(0.32, { y: yOffset + 68, opacity: 0, scale: 0.92 }, { easing: 'sineIn' })
            .call(() => popNode.destroy())
            .start();
    }

    /** Rung lắc bàn quay tạo cảm giác uy lực khi nổ dây chuyền lớn */
    public shakeTarget(target: cc.Node, intensity: number = 7): void {
        if (!target) return;
        const origX = 0;
        const origY = target.y;
        cc.tween(target)
            .to(0.035, { x: origX - intensity, y: origY + intensity * 0.6 })
            .to(0.035, { x: origX + intensity, y: origY - intensity * 0.6 })
            .to(0.035, { x: origX - intensity * 0.5, y: origY + intensity * 0.3 })
            .to(0.035, { x: origX, y: origY })
            .start();
    }

    /**
     * =========================================================================
     * HỘP THOẠI XÁC NHẬN MUA TÍNH NĂNG / MUA HŨ (FEATURE BUY CONFIRMATION MODAL)
     * - Hiển thị giá Mua Hũ tương ứng trực tiếp với từng mức cược (75 x Mức Cược).
     * - Hỗ trợ nút [-] / [+] đổi mức cược ngay trong hộp thoại để người chơi chọn gói phù hợp.
     * - Chỉ khi người chơi nhấn "ĐỒNG Ý" mới trả về `{ confirmed: true, betIndex }`.
     * =========================================================================
     */
    public showFeatureBuyConfirmModal(
        initialBetIndex: number,
        currentBalance: number,
        onBetIndexChanged?: (newIdx: number) => void
    ): Promise<{ confirmed: boolean; selectedBetIndex: number }> {
        return new Promise((resolve) => {
            this.clearOverlay();
            let selIdx = initialBetIndex;

            const root = new cc.Node('FeatureBuyConfirmOverlay');
            root.parent = this.node;
            root.setContentSize(720, 1280);
            this._overlayNode = root;

            // Lớp nền tối mờ chặn click xuyên xuống bàn quay
            const dimBg = root.addComponent(cc.Graphics);
            dimBg.fillColor = cc.color(8, 4, 2, 218);
            dimBg.rect(-360, -640, 720, 1280);
            dimBg.fill();
            root.on(cc.Node.EventType.TOUCH_START, (e: cc.Event.EventTouch) => e.stopPropagation(), this);

            // Khung bảng gỗ vát đồng đính Thỏi Vàng & Súng Đôi (620 x 640)
            const dialog = new cc.Node('FeatureBuyModalCard');
            dialog.parent = root;
            dialog.setContentSize(620, 640);
            dialog.scale = 0.45;
            const dSpr = dialog.addComponent(cc.Sprite);
            dSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            dSpr.spriteFrame = AssetRegistry.getUIFrame('ui/feature_buy_modal');

            // 1. Tiêu đề chính & mô tả tính năng
            const titleLbl = this.createStyledLabel(
                dialog,
                'MUA HŨ MIỄN PHÍ',
                0,
                138,
                32,
                cc.color(255, 228, 118),
                cc.color(46, 18, 6, 255),
                4
            );
            titleLbl.node.setContentSize(500, 44);

            this.createStyledLabel(
                dialog,
                'Kích hoạt ngay 10+ Vòng Quay Miễn Phí (Nhân từ x8!)',
                0,
                94,
                18,
                cc.color(255, 240, 200),
                cc.color(36, 14, 4, 245),
                2.5
            );

            // 2. Cụm chọn Mức Cược trực tiếp bên trong lòng khung Xanh Ngọc (y = +24)
            const betRowY = 24;
            const betValueLbl = this.createStyledLabel(
                dialog,
                'Mức cược: đ2.00',
                0,
                betRowY,
                21,
                cc.color(215, 248, 224),
                cc.color(12, 24, 18, 255),
                2.8
            );

            // Nút [-] giảm mức cược trong popup
            const btnMinus = this.createWesternButton(
                dialog,
                'BtnModalMinus',
                -172,
                betRowY,
                56,
                46,
                '−',
                28,
                cc.color(92, 48, 22, 255),
                cc.color(232, 188, 98, 255)
            );
            // Nút [+] tăng mức cược trong popup
            const btnPlus = this.createWesternButton(
                dialog,
                'BtnModalPlus',
                172,
                betRowY,
                56,
                46,
                '+',
                26,
                cc.color(92, 48, 22, 255),
                cc.color(232, 188, 98, 255)
            );

            // 3. Nhãn Giá Mua Hũ (75 x Mức cược hiện tại) to rực rỡ ở tâm (y = -48)
            this.createStyledLabel(
                dialog,
                `GIÁ MUA HŨ (${SlotConfig.FEATURE_BUY_COST_MULT}x MỨC CƯỢC):`,
                0,
                -14,
                15,
                cc.color(214, 186, 122),
                cc.color(12, 22, 16, 240),
                2
            );

            const costValueLbl = this.createStyledLabel(
                dialog,
                'đ150.00',
                0,
                -58,
                46,
                cc.color(255, 232, 106),
                cc.color(52, 22, 4, 255),
                5
            );

            // 4. Dòng trạng thái Số dư hiện tại (y = -112)
            const balanceStatusLbl = this.createStyledLabel(
                dialog,
                '',
                0,
                -110,
                17,
                cc.color(185, 236, 192),
                cc.color(10, 20, 15, 245),
                2.2
            );

            // 5. Hai nút hành động chính: [HUỶ] (Trái) và [ĐỒNG Ý] (Phải) ở y = -208
            const btnCancel = this.createWesternButton(
                dialog,
                'BtnCancelBuy',
                -132,
                -208,
                212,
                68,
                'HUỶ BỎ',
                23,
                cc.color(126, 34, 26, 255),
                cc.color(232, 182, 98, 255)
            );

            const btnConfirm = this.createWesternButton(
                dialog,
                'BtnConfirmBuy',
                132,
                -208,
                212,
                68,
                'ĐỒNG Ý',
                24,
                cc.color(32, 118, 62, 255),
                cc.color(255, 226, 108, 255)
            );

            const refreshModalNumbers = () => {
                const bet = SlotConfig.BET_LEVELS[selIdx];
                const buyCost = WaysEvaluator.roundCurrency(bet * SlotConfig.FEATURE_BUY_COST_MULT);
                const canAfford = currentBalance >= buyCost;

                betValueLbl.string = `Mức cược: đ${VfxManager.formatCommaNumber(bet)}`;
                costValueLbl.string = `đ${VfxManager.formatCommaNumber(buyCost)}`;

                if (canAfford) {
                    balanceStatusLbl.string = `Số dư ví: đ${VfxManager.formatCommaNumber(currentBalance)} (Đủ điều kiện mua)`;
                    balanceStatusLbl.node.color = cc.color(172, 244, 178);
                    btnConfirm.opacity = 255;
                } else {
                    balanceStatusLbl.string = `Số dư đ${VfxManager.formatCommaNumber(currentBalance)} không đủ — Hãy giảm mức cược!`;
                    balanceStatusLbl.node.color = cc.color(255, 122, 108);
                    btnConfirm.opacity = 125;
                }

                btnMinus.opacity = selIdx > 0 ? 255 : 115;
                btnPlus.opacity = selIdx < SlotConfig.BET_LEVELS.length - 1 ? 255 : 115;
            };

            refreshModalNumbers();

            // Gắn sự kiện nút [-] và [+]
            this.bindSimpleTap(btnMinus, () => {
                if (selIdx > 0) {
                    WesternAudioSynth.playUiClick();
                    selIdx--;
                    if (onBetIndexChanged) onBetIndexChanged(selIdx);
                    refreshModalNumbers();
                }
            });

            this.bindSimpleTap(btnPlus, () => {
                if (selIdx < SlotConfig.BET_LEVELS.length - 1) {
                    WesternAudioSynth.playUiClick();
                    selIdx++;
                    if (onBetIndexChanged) onBetIndexChanged(selIdx);
                    refreshModalNumbers();
                }
            });

            let settled = false;
            const closeWith = (confirmed: boolean) => {
                if (settled) return;
                const bet = SlotConfig.BET_LEVELS[selIdx];
                const buyCost = WaysEvaluator.roundCurrency(bet * SlotConfig.FEATURE_BUY_COST_MULT);
                if (confirmed && currentBalance < buyCost) {
                    // Nháy đỏ cảnh báo nếu cố bấm Đồng Ý khi thiếu tiền
                    WesternAudioSynth.playUiClick();
                    this.shakeTarget(dialog, 8);
                    return;
                }
                settled = true;
                WesternAudioSynth.playUiClick();
                cc.tween(dialog)
                    .to(0.16, { scale: 0.5, opacity: 0 }, { easing: 'backIn' })
                    .call(() => {
                        this.clearOverlay();
                        resolve({ confirmed, selectedBetIndex: selIdx });
                    })
                    .start();
            };

            this.bindSimpleTap(btnCancel, () => closeWith(false));
            this.bindSimpleTap(btnConfirm, () => closeWith(true));

            cc.tween(dialog)
                .to(0.26, { scale: 1.0 }, { easing: 'backOut' })
                .start();
        });
    }

    /**
     * =========================================================================
     * MÀN HÌNH BIG WIN CHUẨN ẢNH 1 (BẢNG GỖ VÒM MŨ CAO BỒI + DÂY THỪNG + XU PG)
     * =========================================================================
     */
    public showBigWinOverlay(totalWin: number, betAmount: number): Promise<void> {
        return new Promise((resolve) => {
            this.clearOverlay();

            const ratio = totalWin / Math.max(0.01, betAmount);
            let tierTitle = 'BIG WIN';
            if (ratio >= 60) {
                tierTitle = 'SUPER WIN';
            } else if (ratio >= 30) {
                tierTitle = 'MEGA WIN';
            }

            const root = new cc.Node('BigWinOverlay');
            root.parent = this.node;
            root.setContentSize(720, 1280);
            this._overlayNode = root;

            const dimBg = root.addComponent(cc.Graphics);
            dimBg.fillColor = cc.color(8, 4, 2, 228);
            dimBg.rect(-360, -640, 720, 1280);
            dimBg.fill();

            const boardHolder = new cc.Node('SaloonBigWinBoard');
            boardHolder.parent = root;
            boardHolder.setContentSize(720, 1280);
            boardHolder.scale = 0.72;
            const boardSpr = boardHolder.addComponent(cc.Sprite);
            boardSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            boardSpr.spriteFrame = AssetRegistry.getUIFrame('ui/bigwin_board');

            const flareNode = new cc.Node('SunburstPulse');
            flareNode.parent = boardHolder;
            flareNode.y = 22;
            const fg = flareNode.addComponent(cc.Graphics);
            fg.fillColor = cc.color(255, 226, 128, 65);
            fg.circle(0, 0, 148);
            fg.fill();
            cc.tween(flareNode)
                .repeatForever(
                    cc.tween()
                        .to(0.55, { scale: 1.18, opacity: 220 })
                        .to(0.55, { scale: 0.92, opacity: 145 })
                )
                .start();

            const titleNode = new cc.Node('BigWinTitle');
            titleNode.parent = boardHolder;
            titleNode.y = 188;
            titleNode.color = cc.color(116, 56, 22);
            const tLbl = titleNode.addComponent(cc.Label);
            tLbl.fontFamily = 'Impact';
            tLbl.string = tierTitle;
            tLbl.fontSize = 82;
            tLbl.lineHeight = 92;
            tLbl.enableBold = true;
            tLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            tLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

            const tOut = titleNode.addComponent(cc.LabelOutline);
            tOut.color = cc.color(255, 236, 156, 255);
            tOut.width = 5;

            const tSh = titleNode.addComponent(cc.LabelShadow);
            tSh.color = cc.color(38, 14, 4, 230);
            tSh.offset = cc.v2(0, -6);
            tSh.blur = 4;

            cc.tween(titleNode)
                .repeatForever(
                    cc.tween()
                        .to(0.45, { scale: 1.07 })
                        .to(0.45, { scale: 0.98 })
                )
                .start();

            const numNode = new cc.Node('BigWinAmount');
            numNode.parent = boardHolder;
            numNode.y = 16;
            numNode.color = cc.color(255, 228, 128);
            const nLbl = numNode.addComponent(cc.Label);
            nLbl.fontFamily = VfxManager.UI_FONT;
            nLbl.string = '0.00';
            nLbl.fontSize = 72;
            nLbl.lineHeight = 84;
            nLbl.enableBold = true;
            nLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
            nLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

            const nOut = numNode.addComponent(cc.LabelOutline);
            nOut.color = cc.color(74, 30, 8, 255);
            nOut.width = 6;

            const nSh = numNode.addComponent(cc.LabelShadow);
            nSh.color = cc.color(28, 10, 2, 240);
            nSh.offset = cc.v2(0, -6);
            nSh.blur = 3;

            this.createStyledLabel(
                boardHolder,
                'Chạm màn hình để thu thưởng',
                0,
                -435,
                21,
                cc.color(246, 214, 152),
                cc.color(28, 12, 4, 240),
                2.5
            );

            this.spawnCoinRain(root, 26);

            cc.tween(boardHolder)
                .to(0.32, { scale: 1.0 }, { easing: 'backOut' })
                .start();

            let finished = false;
            const counterObj = { val: 0 };

            const finishNow = () => {
                if (finished) return;
                finished = true;
                cc.Tween.stopAllByTarget(counterObj);
                nLbl.string = VfxManager.formatCommaNumber(totalWin);
                cc.tween(root)
                    .delay(0.45)
                    .to(0.24, { opacity: 0 })
                    .call(() => {
                        this.clearOverlay();
                        resolve();
                    })
                    .start();
            };

            root.on(cc.Node.EventType.TOUCH_END, finishNow, this);

            cc.tween(counterObj)
                .to(
                    1.85,
                    { val: totalWin },
                    {
                        progress: (start: number, end: number, current: number, ratioP: number) => {
                            const v = start + (end - start) * ratioP;
                            nLbl.string = VfxManager.formatCommaNumber(v);
                            return v;
                        },
                    }
                )
                .delay(0.65)
                .call(finishNow)
                .start();
        });
    }

    /**
     * =========================================================================
     * MÀN HÌNH VINH DANH 10+ LƯỢT QUAY MIỄN PHÍ HOÀNG KIM (FREE SPINS TROPHY)
     * Sử dụng khung 2.5D `ui/freespin_board` (Súng Đôi Mạ Bạc + Đỉnh Vàng 24K + Mũ & Ủng Cao Bồi)
     * kèm con số "10" khổng lồ phát sáng và nút "BẮT ĐẦU NGAY" cực bắt mắt!
     * =========================================================================
     */
    public showFreeSpinsPoster(spinsAwarded: number, isRetrigger: boolean = false): Promise<void> {
        return new Promise((resolve) => {
            this.clearOverlay();

            const root = new cc.Node('FreeSpinsTrophyOverlay');
            root.parent = this.node;
            root.setContentSize(720, 1280);
            this._overlayNode = root;

            const bg = root.addComponent(cc.Graphics);
            bg.fillColor = cc.color(8, 4, 2, 232);
            bg.rect(-360, -640, 720, 1280);
            bg.fill();
            root.on(cc.Node.EventType.TOUCH_START, (e: cc.Event.EventTouch) => e.stopPropagation(), this);

            // Khung Trophy Hoàng Kim 720x1280
            const trophy = new cc.Node('FreeSpinBoardSprite');
            trophy.parent = root;
            trophy.setContentSize(720, 1280);
            trophy.scale = 0.65;
            const spr = trophy.addComponent(cc.Sprite);
            spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            spr.spriteFrame = AssetRegistry.getUIFrame('ui/freespin_board');

            // Vòng sáng xoay ở tâm sau con số 10
            const aura = new cc.Node('CenterSunAura');
            aura.parent = trophy;
            aura.y = 58;
            const ag = aura.addComponent(cc.Graphics);
            ag.fillColor = cc.color(255, 232, 120, 72);
            ag.circle(0, 0, 138);
            ag.fill();
            cc.tween(aura)
                .repeatForever(
                    cc.tween()
                        .to(0.5, { scale: 1.18, opacity: 230 })
                        .to(0.5, { scale: 0.92, opacity: 140 })
                )
                .start();

            // Dòng 1: CHÚC MỪNG!
            this.createStyledLabel(
                trophy,
                isRetrigger ? 'THƯỞNG THÊM LƯỢT!' : 'CHÚC MỪNG CAO BỒI!',
                0,
                252,
                34,
                cc.color(255, 232, 118),
                cc.color(56, 18, 6, 255),
                4.5
            );

            // Dòng 2: BẠN ĐÃ GIÀNH ĐƯỢC
            this.createStyledLabel(
                trophy,
                isRetrigger ? 'CỘNG THÊM NGAY' : 'BẠN ĐÃ GIÀNH ĐƯỢC',
                0,
                198,
                22,
                cc.color(255, 244, 214),
                cc.color(44, 14, 4, 245),
                3
            );

            // Con số "10" (hoặc +12, +14) KHỔNG LỒ dập nổi vàng kim ở chính giữa tâm mặt trời!
            const bigNumLbl = this.createStyledLabel(
                trophy,
                isRetrigger ? `+${spinsAwarded}` : `${spinsAwarded}`,
                0,
                62,
                142,
                cc.color(255, 236, 116),
                cc.color(72, 26, 6, 255),
                8
            );
            const numShadow = bigNumLbl.node.addComponent(cc.LabelShadow);
            numShadow.color = cc.color(26, 8, 2, 245);
            numShadow.offset = cc.v2(0, -8);
            numShadow.blur = 4;

            cc.tween(bigNumLbl.node)
                .repeatForever(
                    cc.tween()
                        .to(0.48, { scale: 1.10 }, { easing: 'sineInOut' })
                        .to(0.48, { scale: 0.98 }, { easing: 'sineInOut' })
                )
                .start();

            // Dòng 3: LƯỢT QUAY MIỄN PHÍ
            this.createStyledLabel(
                trophy,
                'VÒNG QUAY MIỄN PHÍ',
                0,
                -58,
                34,
                cc.color(255, 224, 112),
                cc.color(54, 18, 6, 255),
                4.5
            );

            // Huy hiệu Xanh Ngọc viền Vàng thông báo Đặc Quyền Nhân x8 -> x1024
            const perkBadge = new cc.Node('MultiplierPerkPill');
            perkBadge.parent = trophy;
            perkBadge.y = -124;
            const pg = perkBadge.addComponent(cc.Graphics);
            pg.fillColor = cc.color(20, 52, 38, 242);
            pg.roundRect(-228, -25, 456, 50, 25);
            pg.fill();
            pg.lineWidth = 2.6;
            pg.strokeColor = cc.color(246, 204, 102, 255);
            pg.roundRect(-228, -25, 456, 50, 25);
            pg.stroke();

            this.createStyledLabel(
                perkBadge,
                '★ Hệ số nhân khởi điểm nâng lên x8 ➔ x1024!',
                0,
                0,
                19,
                cc.color(174, 255, 168),
                cc.color(10, 24, 14, 255),
                2.5
            );

            // Nút "BẮT ĐẦU NGAY" 3D Xanh Lục Bảo viền Vàng Hoàng Kim phía dưới kệ gỗ (y = -396)
            const btnStart = this.createWesternButton(
                trophy,
                'BtnStartFreeSpins',
                0,
                -396,
                292,
                76,
                'BẮT ĐẦU NGAY',
                26,
                cc.color(28, 122, 60, 255),
                cc.color(255, 232, 112, 255)
            );
            cc.tween(btnStart)
                .repeatForever(
                    cc.tween()
                        .to(0.55, { scale: 1.06 })
                        .to(0.55, { scale: 1.0 })
                )
                .start();

            // Mưa xu vàng PG chúc mừng rực rỡ
            this.spawnCoinRain(root, 20);

            cc.tween(trophy)
                .to(0.32, { scale: 1.0 }, { easing: 'backOut' })
                .start();

            let closed = false;
            const startNow = () => {
                if (closed) return;
                closed = true;
                WesternAudioSynth.playUiClick();
                cc.tween(root)
                    .to(0.22, { opacity: 0 })
                    .call(() => {
                        this.clearOverlay();
                        resolve();
                    })
                    .start();
            };

            this.bindSimpleTap(btnStart, startNow);
            root.on(cc.Node.EventType.TOUCH_END, startNow, this);
        });
    }

    // =========================================================================
    // HÀM TIỆN ÍCH DỰNG NÚT BẤM WESTERN 3D & NHÃN CHỮ CHUẨN TIẾNG VIỆT
    // =========================================================================
    private createStyledLabel(
        parent: cc.Node,
        text: string,
        x: number,
        y: number,
        fontSize: number,
        textColor: cc.Color,
        outlineColor: cc.Color,
        outlineWidth: number
    ): cc.Label {
        const n = new cc.Node('StyledLbl');
        n.parent = parent;
        n.setPosition(x, y);
        n.color = textColor;
        const lbl = n.addComponent(cc.Label);
        lbl.fontFamily = VfxManager.UI_FONT;
        lbl.string = text;
        lbl.fontSize = fontSize;
        lbl.lineHeight = fontSize + 8;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const out = n.addComponent(cc.LabelOutline);
        out.color = outlineColor;
        out.width = outlineWidth;
        return lbl;
    }

    private createWesternButton(
        parent: cc.Node,
        name: string,
        x: number,
        y: number,
        w: number,
        h: number,
        caption: string,
        fontSize: number,
        bgCol: cc.Color,
        borderCol: cc.Color
    ): cc.Node {
        const btn = new cc.Node(name);
        btn.parent = parent;
        btn.setPosition(x, y);
        btn.setContentSize(w, h);

        const g = btn.addComponent(cc.Graphics);
        // Bóng đổ 3D dưới đáy nút
        g.fillColor = cc.color(14, 6, 2, 190);
        g.roundRect(-w / 2, -h / 2 - 4, w, h, 16);
        g.fill();

        // Thân nút chính
        g.fillColor = bgCol;
        g.roundRect(-w / 2, -h / 2, w, h, 16);
        g.fill();

        // Lớp bóng gương sáng nửa trên nút
        g.fillColor = cc.color(255, 255, 240, 38);
        g.roundRect(-w / 2 + 4, 0, w - 8, h / 2 - 4, 12);
        g.fill();

        // Viền vàng đồng nổi
        g.lineWidth = 3.5;
        g.strokeColor = borderCol;
        g.roundRect(-w / 2, -h / 2, w, h, 16);
        g.stroke();

        this.createStyledLabel(
            btn,
            caption,
            0,
            1,
            fontSize,
            cc.color(255, 248, 222),
            cc.color(26, 12, 4, 255),
            3.2
        );

        return btn;
    }

    private bindSimpleTap(btn: cc.Node, onTap: () => void): void {
        btn.on(
            cc.Node.EventType.TOUCH_START,
            (e: cc.Event.EventTouch) => {
                e.stopPropagation();
                cc.tween(btn).to(0.06, { scale: 0.92 }).start();
            },
            this
        );
        btn.on(
            cc.Node.EventType.TOUCH_CANCEL,
            (e: cc.Event.EventTouch) => {
                e.stopPropagation();
                cc.tween(btn).to(0.08, { scale: 1.0 }).start();
            },
            this
        );
        btn.on(
            cc.Node.EventType.TOUCH_END,
            (e: cc.Event.EventTouch) => {
                e.stopPropagation();
                cc.tween(btn).to(0.08, { scale: 1.0 }, { easing: 'backOut' }).start();
                onTap();
            },
            this
        );
    }

    private spawnCoinRain(parent: cc.Node, count: number): void {
        const coinFrame = AssetRegistry.getUIFrame('ui/pg_coin');
        if (!coinFrame) return;
        for (let c = 0; c < count; c++) {
            const coin = new cc.Node('PgGoldCoin');
            coin.parent = parent;
            const startX = (Math.random() - 0.5) * 660;
            const startY = 660 + Math.random() * 520;
            coin.setPosition(startX, startY);
            const sz = 44 + Math.random() * 28;
            coin.setContentSize(sz, sz);

            const cs = coin.addComponent(cc.Sprite);
            cs.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            cs.spriteFrame = coinFrame;

            const driftX = startX + (Math.random() - 0.5) * 140;
            cc.tween(coin)
                .delay(Math.random() * 0.9)
                .to(
                    1.5 + Math.random() * 0.9,
                    { x: driftX, y: -700, angle: (Math.random() > 0.5 ? 1 : -1) * 360 },
                    { easing: 'quadIn' }
                )
                .start();
        }
    }

    private clearOverlay(): void {
        if (this._overlayNode && cc.isValid(this._overlayNode)) {
            this._overlayNode.destroy();
        }
        this._overlayNode = null;
    }

    private createSparkNode(): cc.Node {
        const n = new cc.Node('GoldSpark');
        const g = n.addComponent(cc.Graphics);
        g.fillColor = cc.Color.WHITE;
        g.moveTo(0, 7);
        g.lineTo(5, 0);
        g.lineTo(0, -7);
        g.lineTo(-5, 0);
        g.close();
        g.fill();
        return n;
    }

    protected onDestroy(): void {
        this._sparkPool.clear();
        this.clearOverlay();
    }
}
