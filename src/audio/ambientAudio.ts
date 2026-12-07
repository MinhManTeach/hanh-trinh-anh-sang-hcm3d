/**
 * Gentle Web Audio API synthesizer for both:
 * 1. Museum pentatonic ambient mode (`start()`)
 * 2. Ceremonial military-march & lyrical anthem (`startMarch()`) for the entrance splash
 * 100% original synthesis — zero external copyrighted MP3 dependencies.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private mode: 'ambient' | 'march' = 'ambient';
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;

  // Vietnamese pentatonic scale (C4, D4, F4, G4, A4, C5, D5, F5)
  private readonly notes = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];
  private step = 0;

  // Original uplifting ceremonial march melody (frequencies in Hz, F major / pentatonic heroic feel)
  private readonly marchMelody: { freq: number; beats: number }[] = [
    { freq: 349.23, beats: 1 },
    { freq: 440.0, beats: 1 },
    { freq: 523.25, beats: 2 },
    { freq: 587.33, beats: 1 },
    { freq: 523.25, beats: 1 },
    { freq: 440.0, beats: 2 },
    { freq: 392.0, beats: 1 },
    { freq: 440.0, beats: 1 },
    { freq: 523.25, beats: 1 },
    { freq: 440.0, beats: 1 },
    { freq: 349.23, beats: 4 },
    { freq: 523.25, beats: 1 },
    { freq: 587.33, beats: 1 },
    { freq: 698.46, beats: 2 },
    { freq: 587.33, beats: 1 },
    { freq: 523.25, beats: 1 },
    { freq: 440.0, beats: 2 },
    { freq: 392.0, beats: 1 },
    { freq: 523.25, beats: 1 },
    { freq: 440.0, beats: 1 },
    { freq: 392.0, beats: 1 },
    { freq: 349.23, beats: 4 }
  ];
  private marchIdx = 0;
  private marchBeat = 0;

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    if (this.mode === 'march') {
      this.startMarch();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  public start() {
    this.mode = 'ambient';
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.09, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    this.isPlaying = true;
    this.scheduleNextAmbient();
  }

  public startMarch(): boolean {
    this.mode = 'march';
    if (this.isPlaying) return true;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.14, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    this.isPlaying = true;
    this.marchIdx = 0;
    this.marchBeat = 0;
    this.scheduleNextMarch();
    return ctx.state === 'running';
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
    }
  }

  private scheduleNextAmbient() {
    if (!this.isPlaying || this.mode !== 'ambient' || !this.ctx || !this.masterGain) return;

    const pattern = [0, 2, 3, 5, 4, 3, 2, 1, 0, 3, 5, 7, 5, 4, 3, 2];
    const freq = this.notes[pattern[this.step % pattern.length]];
    this.playPluck(freq);
    this.step++;

    const delay = this.step % 4 === 0 ? 1500 : 850;
    this.timerId = window.setTimeout(() => this.scheduleNextAmbient(), delay);
  }

  private scheduleNextMarch() {
    if (!this.isPlaying || this.mode !== 'march' || !this.ctx || !this.masterGain) return;

    const item = this.marchMelody[this.marchIdx % this.marchMelody.length];
    const beatMs = 460;
    const durSec = (item.beats * beatMs) / 1000;

    this.playBrassLead(item.freq, durSec);
    for (let b = 0; b < item.beats; b++) {
      const beatDelay = (b * beatMs) / 1000;
      const isStrong = (this.marchBeat + b) % 2 === 0;
      this.playMarchDrum(beatDelay, isStrong);
    }

    this.marchBeat += item.beats;
    this.marchIdx++;
    this.timerId = window.setTimeout(() => this.scheduleNextMarch(), item.beats * beatMs);
  }

  private playBrassLead(freq: number, durSec: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 0.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.05);
    env.gain.exponentialRampToValueAtTime(0.18, now + durSec * 0.65);
    env.gain.exponentialRampToValueAtTime(0.001, now + durSec * 0.96);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    sub.start(now);
    osc.stop(now + durSec);
    sub.stop(now + durSec);
  }

  private playMarchDrum(delaySec: number, isBass: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime + delaySec;

    if (isBass) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.14);
      env.gain.setValueAtTime(0.28, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    } else {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.06);
      env.gain.setValueAtTime(0.1, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  private playPluck(freq: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.35, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 2.3);
  }
}

export const ambientAudio = new AmbientAudioEngine();
