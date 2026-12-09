/**
 * WesternAudioSynth.ts
 * Bộ tổng hợp âm thanh WebAudio API thời gian thực phong cách Miền Tây Hoang Dã (Wild West).
 * Tạo tiếng cò súng Rulo, tiếng gỗ rơi đầm chắc, tiếng nổ Cascade tăng dần cao độ theo Combo,
 * tiếng chuông vàng Scatter và kèn chiến thắng Big Win mà không cần file âm thanh rời!
 */

export class WesternAudioSynth {
    private static _ctx: AudioContext = null;
    private static _muted: boolean = false;

    public static get isMuted(): boolean {
        return WesternAudioSynth._muted;
    }

    public static toggleMute(): boolean {
        WesternAudioSynth._muted = !WesternAudioSynth._muted;
        return WesternAudioSynth._muted;
    }

    private static getCtx(): AudioContext | null {
        if (WesternAudioSynth._muted) return null;
        if (!WesternAudioSynth._ctx) {
            const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
                WesternAudioSynth._ctx = new AudioCtx();
            }
        }
        if (WesternAudioSynth._ctx && WesternAudioSynth._ctx.state === 'suspended') {
            WesternAudioSynth._ctx.resume().catch(() => {});
        }
        return WesternAudioSynth._ctx;
    }

    /** Tiếng lên đạn ổ xoay súng lục Rulo khi nhấn nút SPIN */
    public static playSpinStart(): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        for (let i = 0; i < 4; i++) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520 + i * 110, now + i * 0.032);
            gain.gain.setValueAtTime(0.11, now + i * 0.032);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.032 + 0.028);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.032);
            osc.stop(now + i * 0.032 + 0.03);
        }
    }

    /** Tiếng gỗ sồi chạm đáy đầm chắc khi từng cột quay dừng lại */
    public static playReelLand(colIndex: number): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 128 + colIndex * 12;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.075);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.085);
    }

    /** Tiếng nổ súng cao bồi + tiếng chuông hợp âm tăng dần theo bậc Combo Cascade */
    public static playCascadeExplode(cascadeStep: number): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;

        // 1. Tiếng nổ White Noise ngắn gọn như phát súng Rulo
        const bufferSize = Math.floor(ctx.sampleRate * 0.14);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        whiteNoise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        whiteNoise.start(now);

        // 2. Hợp âm thắng tăng nửa cung mỗi chuỗi nổ liên hoàn!
        const semitone = Math.min(cascadeStep, 12);
        const rootFreq = 440 * Math.pow(2, semitone / 12);
        const ratios = [1, 1.25, 1.5];
        for (let i = 0; i < ratios.length; i++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(rootFreq * ratios[i], now + i * 0.03);
            g.gain.setValueAtTime(0.11, now + i * 0.03);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + i * 0.03);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.03);
            osc.stop(now + 0.32 + i * 0.03);
        }
    }

    /** Tiếng huy hiệu sao vàng ngân vang khi ô Khung Viền Vàng hóa thành WILD */
    public static playWildMorph(): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const notes = [659.25, 880, 1318.5];
        for (let i = 0; i < notes.length; i++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(notes[i], now + i * 0.045);
            g.gain.setValueAtTime(0.13, now + i * 0.045);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.045);
            osc.stop(now + 0.35);
        }
    }

    /** Tiếng quay bánh xe nhân x2, x4, x8... */
    public static playMultiplierUp(multIndex: number): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        const freq = 320 + multIndex * 75;
        osc.frequency.setValueAtTime(freq * 0.8, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.16);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
    }

    /** Tiếng nhạc hiệu chiến thắng rộn ràng khi nổ Hũ Lớn hoặc kích hoạt Free Spins */
    public static playBigWinFanfare(): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const melody = [523.25, 659.25, 783.99, 1046.5];
        for (let i = 0; i < melody.length; i++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            const t = now + i * 0.11;
            osc.frequency.setValueAtTime(melody[i], t);
            g.gain.setValueAtTime(0.16, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.4);
        }
    }

    /** Tiếng chuông vàng vang lên theo cao độ tăng dần khi rơi ra từng biểu tượng SCATTER */
    public static playScatterLand(scatterOrder: number): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const baseFreq = 587.33 * Math.pow(1.18, Math.min(scatterOrder - 1, 5)); // D5 -> F5 -> G#5 -> B5...
        const freqs = [baseFreq, baseFreq * 1.5];
        for (let i = 0; i < freqs.length; i++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freqs[i], now + i * 0.04);
            g.gain.setValueAtTime(0.16, now + i * 0.04);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.42 + i * 0.04);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.04);
            osc.stop(now + 0.45 + i * 0.04);
        }
    }

    /** Âm thanh nhịp tim hồi hộp + tia điện dâng cao khi đã ra >= 2 SCATTER và các cột sau rơi chậm */
    public static playScatterTeasePulse(teaseStep: number): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        // 1. Nhịp trống trầm hồi hộp (thump-thump)
        for (let b = 0; b < 2; b++) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            const t = now + b * 0.16;
            osc.frequency.setValueAtTime(115 + teaseStep * 14, t);
            osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);
            g.gain.setValueAtTime(0.19, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.15);
        }
        // 2. Dải âm cao ngân rung tăng kịch tính
        const shimmer = ctx.createOscillator();
        const sg = ctx.createGain();
        shimmer.type = 'triangle';
        const fStart = 420 + teaseStep * 95;
        shimmer.frequency.setValueAtTime(fStart, now);
        shimmer.frequency.linearRampToValueAtTime(fStart * 1.28, now + 0.42);
        sg.gain.setValueAtTime(0.075, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        shimmer.connect(sg);
        sg.connect(ctx.destination);
        shimmer.start(now);
        shimmer.stop(now + 0.46);
    }

    /** Tiếng click nút UI gọn sắc */
    public static playUiClick(): void {
        const ctx = WesternAudioSynth.getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, now);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
    }
}
