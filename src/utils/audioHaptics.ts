// Synthesized Web Audio API cues + Haptic Feedback controller (zero external audio dependencies, 100% offline)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export class FeedbackEngine {
  soundEnabled = true;
  hapticsEnabled = true;

  vibrate(pattern: number | number[]) {
    if (!this.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore browsers without vibration permission
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    if (!this.soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this.vibrate(12);
    this.playTone(540, 0.055, 'triangle', 0.07, 0, 420);
  }

  softPop() {
    this.vibrate(18);
    this.playTone(460, 0.08, 'sine', 0.09, 0, 680);
  }

  holdStart() {
    this.vibrate(15);
    this.playTone(320, 0.12, 'sine', 0.06, 0, 440);
  }

  holdReveal() {
    this.vibrate([22, 30, 35]);
    this.playTone(523.25, 0.12, 'triangle', 0.11, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.11, 0.06);
  }

  timerStart() {
    this.vibrate([35, 35, 60]);
    this.playTone(440, 0.12, 'triangle', 0.14, 0);
    this.playTone(660, 0.18, 'triangle', 0.16, 0.11);
    this.playTone(880, 0.25, 'sine', 0.18, 0.22);
  }

  timerTick(urgent = false) {
    this.vibrate(urgent ? 25 : 10);
    this.playTone(urgent ? 880 : 620, urgent ? 0.09 : 0.05, 'triangle', urgent ? 0.14 : 0.06);
  }

  timerStop() {
    this.vibrate([120, 60, 120, 60, 220]);
    this.playTone(420, 0.22, 'sawtooth', 0.14, 0, 380);
    this.playTone(310, 0.35, 'sawtooth', 0.16, 0.18, 260);
    this.playTone(520, 0.45, 'square', 0.09, 0.18, 260);
  }

  correctGuess() {
    this.vibrate([20, 25, 45]);
    this.playTone(523.25, 0.11, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.13, 'triangle', 0.15, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.16, 0.16);
  }

  wrongGuess() {
    this.vibrate([80, 50, 140]);
    this.playTone(230, 0.18, 'sawtooth', 0.13, 0, 180);
    this.playTone(170, 0.32, 'sawtooth', 0.14, 0.14, 130);
  }

  victoryFanfare() {
    this.vibrate([40, 40, 40, 40, 140, 60, 180]);
    const notes = [
      {f: 523.25, d: 0.14, t: 0},
      {f: 659.25, d: 0.14, t: 0.12},
      {f: 783.99, d: 0.16, t: 0.24},
      {f: 1046.5, d: 0.42, t: 0.38},
      {f: 783.99, d: 0.14, t: 0.58},
      {f: 1046.5, d: 0.6, t: 0.72},
    ];
    notes.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.16, n.t));
  }

  defeatChord() {
    this.vibrate([90, 60, 160]);
    this.playTone(349.23, 0.25, 'triangle', 0.12, 0);
    this.playTone(311.13, 0.28, 'triangle', 0.12, 0.2);
    this.playTone(261.63, 0.55, 'sine', 0.14, 0.42, 240);
  }
}

export const feedback = new FeedbackEngine();
