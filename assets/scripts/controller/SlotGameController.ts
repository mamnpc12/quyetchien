/**
 * SlotGameController.ts
 * Bộ điều khiển trung tâm (State Machine & Main Controller) của tựa game "Quyết Chiến Cao Bồi".
 *
 * Luồng State Machine chuẩn Casino:
 * IDLE -> SPINNING -> EVALUATING -> (nếu thắng) EXPLODING -> CASCADING -> tăng Multiplier -> EVALUATING ...
 *      -> (khi hết tổ hợp thắng) kiểm tra SCATTER Free Spins / Big Win -> quay về IDLE (hoặc tự quay tiếp nếu Auto/FreeSpins).
 */

import { WesternAudioSynth } from '../audio/WesternAudioSynth';
import {
    IEvaluationResult,
    IGridCell,
    SlotConfig,
    SlotState,
} from '../config/SlotConfig';
import { WaysEvaluator } from '../core/WaysEvaluator';
import { AssetRegistry } from '../pool/AssetRegistry';
import { SymbolPool } from '../pool/SymbolPool';
import HexBoardView from '../view/HexBoardView';
import JackpotBar from '../view/JackpotBar';
import MultiplierWheel from '../view/MultiplierWheel';
import VfxManager from '../view/VfxManager';

const { ccclass, property } = cc._decorator;

@ccclass
export default class SlotGameController extends cc.Component {
    /** Cho phép Designer kéo thả Prefab SymbolNode tùy chỉnh nếu muốn (mặc định tự tạo tối ưu) */
    @property(cc.Prefab)
    public customSymbolPrefab: cc.Prefab = null;

    // --- Dữ liệu trạng thái Game (Model & State) ---
    private _state: SlotState = SlotState.IDLE;
    private _grid: IGridCell[][] = [];
    private _balance: number = SlotConfig.INITIAL_BALANCE;
    private _betIndex: number = SlotConfig.DEFAULT_BET_INDEX;
    private _roundTotalWin: number = 0;

    private _isTurbo: boolean = false;
    private _isAutoSpin: boolean = false;
    private _freeSpinsRemaining: number = 0;
    private _isInFreeSpinsMode: boolean = false;

    // --- Các thành phần hiển thị (View Components) ---
    private _jackpotBar: JackpotBar = null;
    private _multiplierWheel: MultiplierWheel = null;
    private _hexBoard: HexBoardView = null;
    private _vfxManager: VfxManager = null;

    // --- Các nhãn & nút HUD điều khiển ---
    private _balanceLabel: cc.Label = null;
    private _betLabel: cc.Label = null;
    private _roundWinLabel: cc.Label = null;
    private _marqueeLabel: cc.Label = null;
    private _spinBtnNode: cc.Node = null;
    private _turboSprite: cc.Sprite = null;
    private _turboIndicator: cc.Node = null;
    private _autoLabel: cc.Label = null;
    private _freeSpinBadgeNode: cc.Node = null;
    private _freeSpinCountLabel: cc.Label = null;
    private _featureBuyNode: cc.Node = null;
    private _featureBuyPriceLabel: cc.Label = null;
    private _demoBigWinNode: cc.Node = null;
    private _bottomDeckNode: cc.Node = null;

    public get currentBet(): number {
        return SlotConfig.BET_LEVELS[this._betIndex];
    }

    // =========================================================================
    // VÒNG ĐỜI COMPONENT COCOS CREATOR
    // =========================================================================
    protected onLoad(): void {
        // Bật độ phân giải Retina / HiDPI giúp toàn bộ chữ và hình ảnh sắc nét tối đa
        if (cc.view && cc.view.enableRetina) {
            cc.view.enableRetina(true);
        }
        const cam = cc.Camera.main;
        if (cam) {
            cam.backgroundColor = cc.color(24, 16, 10, 255);
        }
        // Phím tắt 'B' trên bàn phím để xem nhanh hiệu ứng BIG WIN (Bảng Gỗ Mũ Cao Bồi) bất kỳ lúc nào
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
    }

    protected async start(): Promise<void> {
        // 1. Tải toàn bộ SpriteFrame từ assets/resources/
        await AssetRegistry.preloadAll();

        // 2. Khởi tạo Object Pool cho 48 SymbolNode
        SymbolPool.instance.init(this.customSymbolPrefab, 48);

        // 3. Dựng toàn bộ cây giao diện chuẩn màn hình dọc 720x1280
        this.buildFullPortraitScene();

        // 4. Sinh bàn cờ khởi điểm và hiển thị lên 6 cột lục giác
        this._grid = WaysEvaluator.generateInitialGrid(false);
        this._hexBoard.renderInitialGrid(this._grid);
        this.refreshHudLabels();
        this.setMarqueeText('Số nhân tăng gấp đôi sau mỗi lượt thắng!');
    }

    protected onDestroy(): void {
        cc.systemEvent.off(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        SymbolPool.instance.clear();
    }

    private onKeyDown(event: cc.Event.EventKeyboard): void {
        if (event.keyCode === cc.macro.KEY.b && this._state === SlotState.IDLE) {
            this.previewBigWinShowcase();
        }
    }

    private async previewBigWinShowcase(): Promise<void> {
        if (this._state !== SlotState.IDLE) return;
        this._state = SlotState.BIG_WIN_PRESENT;
        WesternAudioSynth.playBigWinFanfare();
        await this._vfxManager.showBigWinOverlay(28500.00, this.currentBet);
        this._state = SlotState.IDLE;
    }

    // =========================================================================
    // XÂY DỰNG CÂY NODE GIAO DIỆN MÀN HÌNH DỌC (720 x 1280)
    // =========================================================================
    private buildFullPortraitScene(): void {
        // Lưu lại tọa độ các cụm UI phòng trường hợp Designer kéo chỉnh vị trí trực tiếp trên Scene Editor,
        // sau đó dọn các Node preview tĩnh để thay bằng hệ thống Component tương tác động (không bị nhân đôi Node!)
        const readPos = (name: string, defX: number, defY: number): cc.Vec2 => {
            const existing = this.node.getChildByName(name);
            return existing ? cc.v2(existing.x, existing.y) : cc.v2(defX, defY);
        };

        const jpPos     = readPos('JackpotBar', 0, 590);
        const multPos   = readPos('MultiplierWheel', 0, 476);
        const boardPos  = readPos('HexBoardContainer', 0, 82);
        const fbPos     = readPos('BtnFeatureBuy', 264, -184);
        const bannerPos = readPos('WinMarqueeBanner', 0, -274);
        const walletPos = readPos('WalletInfoRow', 0, -354);
        const deckPos   = readPos('BottomControlDeck', 0, -496);

        const childrenCopy = this.node.children.slice();
        for (let i = 0; i < childrenCopy.length; i++) {
            const ch = childrenCopy[i];
            if (ch.name !== 'Main Camera' && !ch.getComponent(cc.Camera)) {
                ch.removeFromParent();
                ch.destroy();
            }
        }

        // 1. Ảnh nền Thị Trấn / Quán Rượu Cao Bồi
        const bgNode = new cc.Node('WesternBackground');
        bgNode.parent = this.node;
        bgNode.setContentSize(720, 1280);
        const bgSpr = bgNode.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry.getUIFrame('ui/bg_western');

        // 2. Thanh 4 Hũ Jackpot trên đỉnh
        const jpNode = new cc.Node('JackpotBar');
        jpNode.parent = this.node;
        jpNode.setPosition(jpPos);
        this._jackpotBar = jpNode.addComponent(JackpotBar);
        this._jackpotBar.buildUI(this.currentBet);

        // 3. Thanh Bảng Gỗ Cong Xoay Hệ Số Nhân x1 -> x1024
        const multNode = new cc.Node('MultiplierWheel');
        multNode.parent = this.node;
        multNode.setPosition(multPos);
        this._multiplierWheel = multNode.addComponent(MultiplierWheel);
        this._multiplierWheel.buildUI();

        // 4. Bàn Quay 6 Cột Lục Giác 3600 Ways
        const boardNode = new cc.Node('HexBoardContainer');
        boardNode.parent = this.node;
        boardNode.setPosition(boardPos);
        this._hexBoard = boardNode.addComponent(HexBoardView);
        this._hexBoard.buildBoard();

        // 5. Nút "TÍNH NĂNG MUA" (Feature Buy)
        this.buildFeatureBuyButton(fbPos);

        // 6. Huy hiệu đếm vòng Free Spins (ẩn ở Base Game, hiện sáng ở Free Spins)
        this.buildFreeSpinCounterBadge();

        // 7. Bảng Gỗ Thông Báo & Móng Ngựa Vàng
        this.buildMarqueeWinBanner(bannerPos);

        // 8. Thanh Ví Tiền - Tiền Thắng Lượt - Mức Cược
        this.buildWalletAndBetRow(walletPos);

        // 9. Bàn Điều Khiển Phía Dưới: Turbo | Trừ Cược | SPIN | Cộng Cược | Auto
        this.buildBottomControlDeck(deckPos);

        // 10. Lớp Hiệu ứng VFX & Popup Thắng Lớn trên cùng
        const vfxNode = new cc.Node('VfxLayer');
        vfxNode.parent = this.node;
        this._vfxManager = vfxNode.addComponent(VfxManager);
    }

    private buildFeatureBuyButton(pos: cc.Vec2 = cc.v2(264, -184)): void {
        const fbNode = new cc.Node('BtnFeatureBuy');
        fbNode.parent = this.node;
        fbNode.setPosition(pos);
        fbNode.setContentSize(172, 74);
        this._featureBuyNode = fbNode;

        const spr = fbNode.addComponent(cc.Sprite);
        spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spr.spriteFrame = AssetRegistry.getUIFrame('ui/feature_buy_btn');

        const lblNode = new cc.Node('FbLabel');
        lblNode.parent = fbNode;
        lblNode.x = 6;
        lblNode.y = 11;
        lblNode.color = cc.color(255, 232, 148);
        const lbl = lblNode.addComponent(cc.Label);
        lbl.fontFamily = 'Segoe UI';
        lbl.string = 'TÍNH NĂNG MUA';
        lbl.fontSize = 14;
        lbl.lineHeight = 18;
        lbl.enableBold = true;
        lbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const out = lblNode.addComponent(cc.LabelOutline);
        out.color = cc.color(42, 18, 6, 255);
        out.width = 2.2;

        // Nhãn giá Mua Hũ tương ứng trực tiếp với mức cược hiện tại (75x Bet)
        const priceNode = new cc.Node('FbPriceLbl');
        priceNode.parent = fbNode;
        priceNode.x = 6;
        priceNode.y = -13;
        priceNode.color = cc.color(170, 255, 160);
        this._featureBuyPriceLabel = priceNode.addComponent(cc.Label);
        this._featureBuyPriceLabel.fontFamily = 'Segoe UI';
        this._featureBuyPriceLabel.fontSize = 17;
        this._featureBuyPriceLabel.lineHeight = 20;
        this._featureBuyPriceLabel.enableBold = true;
        this._featureBuyPriceLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._featureBuyPriceLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        const pOut = priceNode.addComponent(cc.LabelOutline);
        pOut.color = cc.color(20, 32, 14, 255);
        pOut.width = 2.2;

        this.bindButtonScaleFeedback(fbNode, () => this.onFeatureBuyClicked());

        // Nút nhỏ góc trái dưới bàn lục giác để test nhanh màn hình BIG WIN (28,500.00) đúng mẫu Ảnh 1
        const demoBw = new cc.Node('BtnDemoBigWin');
        demoBw.parent = this.node;
        demoBw.setPosition(-262, -214);
        demoBw.setContentSize(148, 42);
        this._demoBigWinNode = demoBw;
        const dg = demoBw.addComponent(cc.Graphics);
        dg.fillColor = cc.color(78, 42, 18, 228);
        dg.roundRect(-74, -21, 148, 42, 10);
        dg.fill();
        dg.lineWidth = 2;
        dg.strokeColor = cc.color(238, 194, 98, 240);
        dg.roundRect(-74, -21, 148, 42, 10);
        dg.stroke();

        const dTxt = new cc.Node('DemoLbl');
        dTxt.parent = demoBw;
        dTxt.y = 0;
        dTxt.color = cc.color(255, 228, 132);
        const dLbl = dTxt.addComponent(cc.Label);
        dLbl.fontFamily = 'Segoe UI';
        dLbl.string = '★ XEM BIG WIN';
        dLbl.fontSize = 15;
        dLbl.lineHeight = 19;
        dLbl.enableBold = true;
        dLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        dLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;
        this.bindButtonScaleFeedback(demoBw, () => this.previewBigWinShowcase());
    }

    /**
     * Bảng gỗ đếm VÒNG QUAY MIỄN PHÍ CÒN LẠI phong cách Ảnh 2:
     * Tự động thay thế cụm nút Spin ở quầy gỗ phía dưới (`y = -496`) khi đang trong chế độ Free Spins!
     */
    private buildFreeSpinCounterBadge(): void {
        const panel = new cc.Node('FreeSpinCounterPanel');
        panel.parent = this.node;
        panel.setPosition(0, -496);
        panel.setContentSize(660, 176);
        panel.active = false;
        this._freeSpinBadgeNode = panel;

        const bgSpr = panel.addComponent(cc.Sprite);
        bgSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        bgSpr.spriteFrame = AssetRegistry.getUIFrame('ui/freespin_counter_panel');

        // Cụm chữ bên trái: "VÒNG QUAY MIỄN" / "PHÍ CÒN LẠI:" màu vàng đồng dập nổi 3D như Ảnh 2
        const txtNode = new cc.Node('FsTitleLabel');
        txtNode.parent = panel;
        txtNode.setPosition(-96, 2);
        txtNode.color = cc.color(238, 188, 92);
        const tLbl = txtNode.addComponent(cc.Label);
        tLbl.fontFamily = 'Segoe UI';
        tLbl.string = 'VÒNG QUAY MIỄN\nPHÍ CÒN LẠI:';
        tLbl.fontSize = 31;
        tLbl.lineHeight = 40;
        tLbl.enableBold = true;
        tLbl.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        tLbl.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const tOut = txtNode.addComponent(cc.LabelOutline);
        tOut.color = cc.color(42, 16, 4, 255);
        tOut.width = 4.2;

        const tSh = txtNode.addComponent(cc.LabelShadow);
        tSh.color = cc.color(18, 6, 2, 235);
        tSh.offset = cc.v2(0, -4);
        tSh.blur = 3;

        // Con số lượt quay còn lại KHỔNG LỒ dập nổi vàng kim bên phải (như số 8 trong Ảnh 2!)
        const numNode = new cc.Node('FsBigCountLbl');
        numNode.parent = panel;
        numNode.setPosition(174, 2);
        numNode.color = cc.color(255, 224, 108);
        this._freeSpinCountLabel = numNode.addComponent(cc.Label);
        this._freeSpinCountLabel.fontFamily = 'Segoe UI';
        this._freeSpinCountLabel.string = '10';
        this._freeSpinCountLabel.fontSize = 96;
        this._freeSpinCountLabel.lineHeight = 104;
        this._freeSpinCountLabel.enableBold = true;
        this._freeSpinCountLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._freeSpinCountLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const nOut = numNode.addComponent(cc.LabelOutline);
        nOut.color = cc.color(68, 28, 6, 255);
        nOut.width = 6.5;

        const nSh = numNode.addComponent(cc.LabelShadow);
        nSh.color = cc.color(20, 8, 2, 245);
        nSh.offset = cc.v2(0, -6);
        nSh.blur = 4;
    }

    private buildMarqueeWinBanner(pos: cc.Vec2 = cc.v2(0, -274)): void {
        const bannerNode = new cc.Node('WinMarqueeBanner');
        bannerNode.parent = this.node;
        bannerNode.setPosition(pos);
        bannerNode.setContentSize(640, 92);

        const spr = bannerNode.addComponent(cc.Sprite);
        spr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spr.spriteFrame = AssetRegistry.getUIFrame('ui/win_banner');

        const txtNode = new cc.Node('MarqueeText');
        txtNode.parent = bannerNode;
        txtNode.y = -8;
        txtNode.color = cc.color(255, 236, 188);
        this._marqueeLabel = txtNode.addComponent(cc.Label);
        this._marqueeLabel.fontFamily = 'Segoe UI';
        this._marqueeLabel.overflow = cc.Label.Overflow.NONE;
        this._marqueeLabel.fontSize = 20;
        this._marqueeLabel.lineHeight = 26;
        this._marqueeLabel.enableBold = true;
        this._marqueeLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._marqueeLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;

        const out = txtNode.addComponent(cc.LabelOutline);
        out.color = cc.color(36, 16, 6, 255);
        out.width = 2.4;
    }

    private buildWalletAndBetRow(pos: cc.Vec2 = cc.v2(0, -354)): void {
        const rowNode = new cc.Node('WalletInfoRow');
        rowNode.parent = this.node;
        rowNode.setPosition(pos);

        // 1. Khung Số Dư Ví (bên trái) - dùng đúng sticker ui_khung_so_du.png đã làm sạch nền chữ
        const balBox = new cc.Node('BalancePill');
        balBox.parent = rowNode;
        balBox.setPosition(-224, 0);
        balBox.setContentSize(218, 46);
        const balSpr = balBox.addComponent(cc.Sprite);
        balSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        balSpr.spriteFrame = AssetRegistry.getUIFrame('ui/ui_khung_so_du');

        const balTxt = new cc.Node('BalanceLabel');
        balTxt.parent = balBox;
        balTxt.x = 16;
        balTxt.y = 0;
        balTxt.color = cc.color(255, 228, 138);
        this._balanceLabel = balTxt.addComponent(cc.Label);
        this._balanceLabel.fontFamily = 'Segoe UI';
        this._balanceLabel.fontSize = 18;
        this._balanceLabel.lineHeight = 22;
        this._balanceLabel.enableBold = true;
        this._balanceLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._balanceLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;

        // 2. Ô Tiền Thắng Lượt Quay ở chính giữa
        const winBox = new cc.Node('RoundWinPill');
        winBox.parent = rowNode;
        winBox.setPosition(0, 0);
        const wg = winBox.addComponent(cc.Graphics);
        wg.fillColor = cc.color(74, 54, 34, 238);
        wg.roundRect(-96, -23, 192, 46, 23);
        wg.fill();
        wg.lineWidth = 2;
        wg.strokeColor = cc.color(208, 166, 94, 220);
        wg.roundRect(-96, -23, 192, 46, 23);
        wg.stroke();

        const winTxt = new cc.Node('RoundWinLabel');
        winTxt.parent = winBox;
        winTxt.x = 0;
        winTxt.y = 0;
        winTxt.color = cc.color(165, 245, 148);
        this._roundWinLabel = winTxt.addComponent(cc.Label);
        this._roundWinLabel.fontFamily = 'Segoe UI';
        this._roundWinLabel.fontSize = 18;
        this._roundWinLabel.lineHeight = 22;
        this._roundWinLabel.enableBold = true;
        this._roundWinLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._roundWinLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;

        // 3. Khung Mức Cược (bên phải) - dùng đúng sticker ui_muc_cuoc.png
        const betBox = new cc.Node('BetPill');
        betBox.parent = rowNode;
        betBox.setPosition(224, 0);
        betBox.setContentSize(218, 46);
        const betSpr = betBox.addComponent(cc.Sprite);
        betSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        betSpr.spriteFrame = AssetRegistry.getUIFrame('ui/ui_muc_cuoc');

        const betTxt = new cc.Node('BetLabel');
        betTxt.parent = betBox;
        betTxt.x = -16;
        betTxt.y = 0;
        betTxt.color = cc.color(255, 228, 138);
        this._betLabel = betTxt.addComponent(cc.Label);
        this._betLabel.fontFamily = 'Segoe UI';
        this._betLabel.fontSize = 18;
        this._betLabel.lineHeight = 22;
        this._betLabel.enableBold = true;
        this._betLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._betLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
    }

    private buildBottomControlDeck(pos: cc.Vec2 = cc.v2(0, -496)): void {
        const deck = new cc.Node('BottomControlDeck');
        deck.parent = this.node;
        deck.setPosition(pos);
        this._bottomDeckNode = deck;

        // 1. Nút TURBO (Tăng tốc) - tự đổi giữa icon có gạch (TẮT) và tia sét vàng không gạch (BẬT)
        const btnTurbo = new cc.Node('BtnTurbo');
        btnTurbo.parent = deck;
        btnTurbo.setPosition(-258, 0);
        btnTurbo.setContentSize(74, 74);
        const turboSpr = btnTurbo.addComponent(cc.Sprite);
        turboSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        turboSpr.spriteFrame = AssetRegistry.getUIFrame(
            this._isTurbo ? 'ui/ui_nut_tang_toc_on' : 'ui/ui_nut_tang_toc'
        );
        this._turboSprite = turboSpr;

        // Vòng sáng vàng báo hiệu khi bật Turbo
        const turboRing = new cc.Node('TurboActiveRing');
        turboRing.parent = btnTurbo;
        turboRing.active = false;
        const trg = turboRing.addComponent(cc.Graphics);
        trg.lineWidth = 4;
        trg.strokeColor = cc.color(255, 218, 75, 255);
        trg.circle(0, 0, 39);
        trg.stroke();
        this._turboIndicator = turboRing;
        this.bindButtonScaleFeedback(btnTurbo, () => this.onToggleTurbo());

        // 2. Nút Giảm Cược (-) - dùng sticker ui_nut_tru.png
        const btnMinus = new cc.Node('BtnBetMinus');
        btnMinus.parent = deck;
        btnMinus.setPosition(-142, 0);
        btnMinus.setContentSize(72, 72);
        const minusSpr = btnMinus.addComponent(cc.Sprite);
        minusSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        minusSpr.spriteFrame = AssetRegistry.getUIFrame('ui/ui_nut_tru');
        this.bindButtonScaleFeedback(btnMinus, () => this.onAdjustBet(-1));

        // 3. Nút SPIN Chính Giữa - dùng sticker ui_nut_quay.png
        const btnSpin = new cc.Node('BtnSpinMain');
        btnSpin.parent = deck;
        btnSpin.setPosition(0, 0);
        btnSpin.setContentSize(148, 148);
        const spinSpr = btnSpin.addComponent(cc.Sprite);
        spinSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        spinSpr.spriteFrame = AssetRegistry.getUIFrame('ui/ui_nut_quay');
        this._spinBtnNode = btnSpin;
        this.bindButtonScaleFeedback(btnSpin, () => this.onSpinButtonClicked());

        // 4. Nút Tăng Cược (+) - dùng sticker ui_nut_cong.png
        const btnPlus = new cc.Node('BtnBetPlus');
        btnPlus.parent = deck;
        btnPlus.setPosition(142, 0);
        btnPlus.setContentSize(72, 72);
        const plusSpr = btnPlus.addComponent(cc.Sprite);
        plusSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        plusSpr.spriteFrame = AssetRegistry.getUIFrame('ui/ui_nut_cong');
        this.bindButtonScaleFeedback(btnPlus, () => this.onAdjustBet(1));

        // 5. Nút AUTO SPIN (Tự động quay) đồng bộ phong cách tròn viền đồng bên phải
        const btnAuto = new cc.Node('BtnAutoSpin');
        btnAuto.parent = deck;
        btnAuto.setPosition(258, 0);
        btnAuto.setContentSize(74, 74);
        const ag = btnAuto.addComponent(cc.Graphics);
        ag.fillColor = cc.color(46, 52, 46, 245);
        ag.circle(0, 0, 36);
        ag.fill();
        ag.lineWidth = 2.5;
        ag.strokeColor = cc.color(205, 168, 96, 225);
        ag.circle(0, 0, 36);
        ag.stroke();

        const autoTxt = new cc.Node('AutoLbl');
        autoTxt.parent = btnAuto;
        autoTxt.y = 0;
        autoTxt.color = cc.color(242, 232, 210);
        this._autoLabel = autoTxt.addComponent(cc.Label);
        this._autoLabel.fontFamily = 'Segoe UI';
        this._autoLabel.string = 'AUTO';
        this._autoLabel.fontSize = 17;
        this._autoLabel.lineHeight = 22;
        this._autoLabel.enableBold = true;
        this._autoLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        this._autoLabel.verticalAlign = cc.Label.VerticalAlign.CENTER;
        this.bindButtonScaleFeedback(btnAuto, () => this.onToggleAutoSpin());
    }

    // =========================================================================
    // XỬ LÝ SỰ KIỆN TƯƠNG TÁC NGƯỜI CHƠI
    // =========================================================================
    private onSpinButtonClicked(): void {
        if (this._state !== SlotState.IDLE) {
            return;
        }
        this.executeSpinRound(false);
    }

    private onAdjustBet(delta: number): void {
        if (this._state !== SlotState.IDLE || this._isInFreeSpinsMode) {
            return;
        }
        WesternAudioSynth.playUiClick();
        const nextIdx = Math.max(0, Math.min(SlotConfig.BET_LEVELS.length - 1, this._betIndex + delta));
        if (nextIdx !== this._betIndex) {
            this._betIndex = nextIdx;
            this._jackpotBar.setBetAmount(this.currentBet);
            this.refreshHudLabels();
        }
    }

    private onToggleTurbo(): void {
        WesternAudioSynth.playUiClick();
        this._isTurbo = !this._isTurbo;
        if (this._turboSprite) {
            this._turboSprite.spriteFrame = AssetRegistry.getUIFrame(
                this._isTurbo ? 'ui/ui_nut_tang_toc_on' : 'ui/ui_nut_tang_toc'
            );
        }
        if (this._turboIndicator) {
            this._turboIndicator.active = this._isTurbo;
        }
        this.setMarqueeText(this._isTurbo ? 'Đã BẬT chế độ Quay Siêu Tốc (Turbo)!' : 'Đã TẮT chế độ Quay Siêu Tốc.');
    }

    private onToggleAutoSpin(): void {
        WesternAudioSynth.playUiClick();
        this._isAutoSpin = !this._isAutoSpin;
        if (this._autoLabel) {
            this._autoLabel.string = this._isAutoSpin ? 'DỪNG' : 'AUTO';
            this._autoLabel.node.color = this._isAutoSpin ? cc.color(255, 214, 78) : cc.color(242, 232, 210);
        }
        if (this._isAutoSpin && this._state === SlotState.IDLE) {
            this.executeSpinRound(false);
        }
    }

    private async onFeatureBuyClicked(): Promise<void> {
        if (this._state !== SlotState.IDLE || this._isInFreeSpinsMode) {
            return;
        }
        // Tạm tắt Auto Spin nếu đang bật để người chơi xác nhận mua hũ an toàn
        if (this._isAutoSpin) {
            this._isAutoSpin = false;
            if (this._autoLabel) {
                this._autoLabel.string = 'AUTO';
                this._autoLabel.node.color = cc.color(242, 232, 210);
            }
        }

        WesternAudioSynth.playUiClick();
        // Tạm khóa state để chặn nhấn quay trong lúc hộp thoại xác nhận đang mở
        this._state = SlotState.FREE_SPIN_INTRO;

        const modalResult = await this._vfxManager.showFeatureBuyConfirmModal(
            this._betIndex,
            this._balance,
            (newBetIdx: number) => {
                this._betIndex = newBetIdx;
                this._jackpotBar.setBetAmount(this.currentBet);
                this.refreshHudLabels();
            }
        );

        this._state = SlotState.IDLE;

        // Chỉ khi người chơi nhấn nút "ĐỒNG Ý" mới tiến hành trừ tiền mua hũ và quay Scatter!
        if (modalResult.confirmed) {
            this._betIndex = modalResult.selectedBetIndex;
            this._jackpotBar.setBetAmount(this.currentBet);
            this.refreshHudLabels();
            this.executeSpinRound(true);
        }
    }

    // =========================================================================
    // VÒNG LẶP CỐT LÕI: SPIN -> EVALUATE 3600 WAYS -> EXPLODE/WILD -> CASCADE
    // =========================================================================
    private async executeSpinRound(isFeatureBuy: boolean): Promise<void> {
        // 1. Trừ tiền cược (hoặc trừ lượt Free Spin)
        if (this._isInFreeSpinsMode && this._freeSpinsRemaining > 0) {
            this._freeSpinsRemaining--;
            this.updateFreeSpinBadge();
        } else {
            const cost = isFeatureBuy
                ? WaysEvaluator.roundCurrency(this.currentBet * SlotConfig.FEATURE_BUY_COST_MULT)
                : this.currentBet;

            if (this._balance < cost) {
                this._isAutoSpin = false;
                if (this._autoLabel) this._autoLabel.string = 'AUTO';
                this.setMarqueeText('Số dư không đủ, vui lòng giảm mức cược!');
                return;
            }
            this._balance = WaysEvaluator.roundCurrency(this._balance - cost);
            this._roundTotalWin = 0;
        }

        // 2. Đặt hệ số nhân khởi điểm của lượt quay:
        //    - Base Game: x1 (index 0)
        //    - Free Spins: x8 (index 3)
        const startMultIdx = this._isInFreeSpinsMode
            ? SlotConfig.FREESPIN_START_MULTIPLIER_IDX
            : SlotConfig.BASE_START_MULTIPLIER_IDX;
        this._multiplierWheel.resetToIndex(startMultIdx, true);
        this.refreshHudLabels();

        // 3. Chuyển sang trạng thái SPINNING
        this._state = SlotState.SPINNING;
        WesternAudioSynth.playSpinStart();
        this.animateSpinButtonRotation(true);
        this.setMarqueeText(
            isFeatureBuy
                ? 'Đang săn Kho Vàng SCATTER kích hoạt Free Spins...'
                : '3600 ĐƯỜNG THẮNG - Chúc Cao Bồi Đại Thắng!'
        );

        // Sinh bàn cờ mới và thả rơi 6 cột lục giác (tự chớp sáng & rơi chậm dần nếu ra >= 2 SCATTER!)
        this._grid = WaysEvaluator.generateInitialGrid(isFeatureBuy);
        await this._hexBoard.playSpinAllColumns(
            this._grid,
            this._isTurbo,
            (col) => {
                WesternAudioSynth.playReelLand(col);
            },
            () => {
                this.setMarqueeText('★ Đã có 2 SCATTER! Hồi hộp săn Kho Vàng thứ 3...');
            }
        );
        this.animateSpinButtonRotation(false);

        // 4. Vòng lặp Nổ Dây Chuyền (Cascade / Tumble Loop)
        let cascadeStep = 0;
        while (true) {
            this._state = SlotState.EVALUATING;
            const currentMult = this._multiplierWheel.currentMultiplier;
            const evalResult: IEvaluationResult = WaysEvaluator.evaluate(
                this._grid,
                this.currentBet,
                currentMult
            );

            // Không còn tổ hợp nào thắng -> kết thúc chuỗi Cascade!
            if (!evalResult.hasWin) {
                break;
            }

            cascadeStep++;

            // 4a. Cộng tiền thắng của bước nổ hiện tại & phát sáng các ô thắng
            this._roundTotalWin = WaysEvaluator.roundCurrency(
                this._roundTotalWin + evalResult.totalMultipliedWin
            );
            this._balance = WaysEvaluator.roundCurrency(this._balance + evalResult.totalMultipliedWin);
            this.refreshHudLabels();

            this._hexBoard.highlightWinCells(evalResult);
            this._multiplierWheel.pulseActiveSlot();

            // Hiển thị thông tin đường thắng lên thanh Marquee
            const mainWin = evalResult.winDetails[0];
            const symName = SlotConfig.SYMBOLS[mainWin.symbolId].nameVi;
            this.setMarqueeText(
                `${symName} (${mainWin.waysCount} Đường) x${currentMult} = +đ${evalResult.totalMultipliedWin.toFixed(2)}!`
            );
            this._vfxManager.spawnFloatingWinPopup(evalResult.totalMultipliedWin, currentMult);

            const holdTime = this._isTurbo
                ? SlotConfig.TIMING.TURBO.winHighlightHold
                : SlotConfig.TIMING.NORMAL.winHighlightHold;
            await this.waitSeconds(holdTime);

            // 4b. Pha EXPLODING: Nổ tung các ô thắng thường & Biến hình Khung Vàng -> WILD!
            this._state = SlotState.EXPLODING;
            WesternAudioSynth.playCascadeExplode(cascadeStep);
            if (evalResult.goldToWildCells.length > 0) {
                WesternAudioSynth.playWildMorph();
            }

            // Bắn tia lửa VFX tại từng ô nổ & tia sao vàng tại từng ô hóa WILD
            for (let i = 0; i < evalResult.explodeCells.length; i++) {
                const c = evalResult.explodeCells[i];
                const symId = this._grid[c.col][c.row].symbolId;
                const hex = SlotConfig.SYMBOLS[symId].glowColorHex;
                const wPos = this._hexBoard.getCellWorldPos(c.col, c.row);
                this._vfxManager.spawnCellExplosion(wPos, hex);
            }
            for (let i = 0; i < evalResult.goldToWildCells.length; i++) {
                const c = evalResult.goldToWildCells[i];
                const wPos = this._hexBoard.getCellWorldPos(c.col, c.row);
                this._vfxManager.spawnWildMorphFlash(wPos);
            }

            if (currentMult >= 4 || cascadeStep >= 2) {
                this._vfxManager.shakeTarget(this._hexBoard.node, Math.min(12, 4 + cascadeStep * 2));
            }

            await this._hexBoard.playExplodeAndWildMorph(evalResult, this._isTurbo);

            // 4c. Pha CASCADING: Cập nhật mảng logic 2D và thả rơi biểu tượng phía trên + sinh mới
            this._state = SlotState.CASCADING;
            const cascadeData = WaysEvaluator.applyCascadeToGrid(this._grid, evalResult);

            // Đồng thời xoay Thanh Multiplier sang mốc nhân đôi tiếp theo (x1 -> x2 -> x4 ... -> x1024)
            WesternAudioSynth.playMultiplierUp(this._multiplierWheel.currentIndex + 1);
            await Promise.all([
                this._hexBoard.playCascadeAllColumns(cascadeData, this._isTurbo),
                this._multiplierWheel.advanceNext(this._isTurbo),
            ]);
        }

        this._hexBoard.clearAllHighlights();

        // 5. Kiểm tra kích hoạt SCATTER Free Spins sau khi bàn cờ đã ổn định
        const finalCheck = WaysEvaluator.evaluate(this._grid, this.currentBet, 1);
        if (finalCheck.triggeredFreeSpins > 0) {
            this._state = SlotState.FREE_SPIN_INTRO;
            WesternAudioSynth.playBigWinFanfare();
            const isRetrigger = this._isInFreeSpinsMode;
            this._freeSpinsRemaining += finalCheck.triggeredFreeSpins;
            this._isInFreeSpinsMode = true;
            this.updateFreeSpinBadge();

            await this._vfxManager.showFreeSpinsPoster(finalCheck.triggeredFreeSpins, isRetrigger);
        }

        // 6. Kiểm tra Vinh Danh Thắng Lớn (Big Win >= 10x mức cược)
        if (!this._isInFreeSpinsMode && this._roundTotalWin >= this.currentBet * 10) {
            this._state = SlotState.BIG_WIN_PRESENT;
            WesternAudioSynth.playBigWinFanfare();
            await this._vfxManager.showBigWinOverlay(this._roundTotalWin, this.currentBet);
        }

        // Nếu vừa kết thúc lượt Free Spin cuối cùng -> Tổng kết toàn bộ chiến lợi phẩm Free Spins!
        if (this._isInFreeSpinsMode && this._freeSpinsRemaining <= 0) {
            this._isInFreeSpinsMode = false;
            this.updateFreeSpinBadge();
            if (this._roundTotalWin > 0) {
                this._state = SlotState.BIG_WIN_PRESENT;
                WesternAudioSynth.playBigWinFanfare();
                await this._vfxManager.showBigWinOverlay(this._roundTotalWin, this.currentBet);
            }
            this._multiplierWheel.resetToIndex(SlotConfig.BASE_START_MULTIPLIER_IDX, true);
            this.setMarqueeText('Kết thúc Vòng Quay Miễn Phí! Sẵn sàng lượt săn mới.');
        } else if (this._roundTotalWin > 0 && !this._isInFreeSpinsMode) {
            this.setMarqueeText(`Tổng thắng lượt này: đ${this._roundTotalWin.toFixed(2)}!`);
        }

        // 7. Đưa State Machine về IDLE (hoặc tự động quay tiếp nếu còn Free Spins / đang bật Auto)
        this._state = SlotState.IDLE;

        if (this._isInFreeSpinsMode && this._freeSpinsRemaining > 0) {
            await this.waitSeconds(this._isTurbo ? 0.22 : 0.45);
            this.executeSpinRound(false);
        } else if (this._isAutoSpin) {
            await this.waitSeconds(this._isTurbo ? 0.20 : 0.42);
            if (this._isAutoSpin && this._state === SlotState.IDLE) {
                this.executeSpinRound(false);
            }
        }
    }

    // =========================================================================
    // CÁC HÀM BỔ TRỢ GIAO DIỆN HUD
    // =========================================================================
    private refreshHudLabels(): void {
        if (this._balanceLabel) {
            this._balanceLabel.string = `đ${VfxManager.formatCommaNumber(this._balance)}`;
        }
        if (this._betLabel) {
            this._betLabel.string = `đ${VfxManager.formatCommaNumber(this.currentBet)}`;
        }
        if (this._roundWinLabel) {
            this._roundWinLabel.string = `đ${VfxManager.formatCommaNumber(this._roundTotalWin)}`;
        }
        if (this._featureBuyPriceLabel) {
            const buyCost = WaysEvaluator.roundCurrency(this.currentBet * SlotConfig.FEATURE_BUY_COST_MULT);
            this._featureBuyPriceLabel.string = `đ${VfxManager.formatCommaNumber(buyCost)}`;
        }
    }

    private updateFreeSpinBadge(): void {
        if (!this._freeSpinBadgeNode || !this._freeSpinCountLabel) return;
        const inFs = this._isInFreeSpinsMode;

        // Khi vào Free Spins: Ẩn cụm nút Spin/Cược & nút Mua Hũ/Demo, thay bằng bảng gỗ "VÒNG QUAY MIỄN PHÍ CÒN LẠI" như Ảnh 2!
        this._freeSpinBadgeNode.active = inFs;
        if (this._bottomDeckNode) {
            this._bottomDeckNode.active = !inFs;
        }
        if (this._featureBuyNode) {
            this._featureBuyNode.active = !inFs;
        }
        if (this._demoBigWinNode) {
            this._demoBigWinNode.active = !inFs;
        }

        this._freeSpinCountLabel.string = `${this._freeSpinsRemaining}`;
        if (inFs) {
            cc.Tween.stopAllByTarget(this._freeSpinCountLabel.node);
            this._freeSpinCountLabel.node.scale = 1.24;
            cc.tween(this._freeSpinCountLabel.node)
                .to(0.22, { scale: 1.0 }, { easing: 'backOut' })
                .start();
        }
    }

    private setMarqueeText(msg: string): void {
        if (this._marqueeLabel) {
            this._marqueeLabel.string = msg;
            // Tự động co tỷ lệ nhẹ nếu câu thông báo dài để luôn gọn đẹp trong khung 560px
            const estWidth = msg.length * 11.2;
            const scale = estWidth > 540 ? Math.max(0.74, 540 / estWidth) : 1.0;
            this._marqueeLabel.node.scale = scale;
        }
    }

    private animateSpinButtonRotation(spinning: boolean): void {
        if (!this._spinBtnNode) return;
        cc.Tween.stopAllByTarget(this._spinBtnNode);
        if (spinning) {
            cc.tween(this._spinBtnNode)
                .repeatForever(cc.tween().by(0.55, { angle: -360 }))
                .start();
        } else {
            this._spinBtnNode.angle = 0;
        }
    }

    private bindButtonScaleFeedback(node: cc.Node, callback: () => void): void {
        node.on(
            cc.Node.EventType.TOUCH_START,
            () => {
                cc.tween(node).to(0.06, { scale: 0.91 }).start();
            },
            this
        );
        node.on(
            cc.Node.EventType.TOUCH_CANCEL,
            () => {
                cc.tween(node).to(0.08, { scale: 1.0 }).start();
            },
            this
        );
        node.on(
            cc.Node.EventType.TOUCH_END,
            () => {
                cc.tween(node).to(0.08, { scale: 1.0 }, { easing: 'backOut' }).start();
                callback();
            },
            this
        );
    }

    private waitSeconds(sec: number): Promise<void> {
        return new Promise((resolve) => {
            this.scheduleOnce(() => resolve(), sec);
        });
    }
}
