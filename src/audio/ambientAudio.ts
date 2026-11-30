/**
 * Gentle Web Audio API ambient Vietnamese pentatonic synthesizer.
 * Avoids external MP3 dependencies and 404s.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;

  // Vietnamese pentatonic scale (C4, D4, F4, G4, A4, C5, D5, F5)
  private readonly notes = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];
  private step = 0;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
    }
  }

  private scheduleNext() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const pattern = [0, 2, 3, 5, 4, 3, 2, 1, 0, 3, 5, 7, 5, 4, 3, 2];
    const freq = this.notes[pattern[this.step % pattern.length]];
    this.playPluck(freq);
    this.step++;

    const delay = this.step % 4 === 0 ? 1500 : 850;
    this.timerId = window.setTimeout(() => this.scheduleNext(), delay);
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
