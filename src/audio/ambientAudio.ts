/**
 * Audio controller for:
 * 1. Splash/Entrance Military Band March (`/audio/splash-march.mp3` - "Thanh niên làm theo lời Bác",
 *    Đoàn Nghi lễ Quân đội, CC BY-SA 4.0 via Wikimedia Commons)
 * 2. Gentle Web Audio API pentatonic museum ambient (`start()`)
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private marchAudio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private mode: 'ambient' | 'march' = 'ambient';
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;

  // Vietnamese pentatonic scale (C4, D4, F4, G4, A4, C5, D5, F5)
  private readonly notes = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];
  private step = 0;

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  private ensureMarchAudio(): HTMLAudioElement {
    if (!this.marchAudio) {
      const audio = new Audio('/audio/splash-march.mp3');
      audio.loop = true;
      audio.volume = 0.45;
      audio.preload = 'auto';
      this.marchAudio = audio;
    }
    return this.marchAudio;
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
    this.stopMarchOnly();
    this.mode = 'ambient';
    if (this.isPlaying) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.isPlaying = true;
    this.scheduleNextAmbient();
  }

  public startMarch(onBlocked?: () => void): boolean {
    this.stopAmbientOnly();
    this.mode = 'march';
    const audio = this.ensureMarchAudio();
    this.isPlaying = true;

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Browser blocked autoplay before user gesture
        this.isPlaying = false;
        if (onBlocked) onBlocked();
      });
    }
    return true;
  }

  public stop() {
    this.isPlaying = false;
    this.stopMarchOnly();
    this.stopAmbientOnly();
  }

  private stopMarchOnly() {
    if (this.marchAudio) {
      this.marchAudio.pause();
    }
  }

  private stopAmbientOnly() {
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
