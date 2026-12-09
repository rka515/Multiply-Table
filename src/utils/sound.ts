/**
 * Offline Web Audio API sound synthesizer.
 * Zero external files required; fails silently if blocked or unsupported.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.06,
  delaySeconds = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startTime = ctx.currentTime + delaySeconds;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  } catch {
    // Ignore audio errors when browser blocks playback
  }
}

export const soundEngine = {
  click(enabled: boolean): void {
    if (!enabled) return;
    playTone(540, 0.055, 'triangle', 0.04);
  },

  generate(enabled: boolean): void {
    if (!enabled) return;
    playTone(392, 0.11, 'sine', 0.05, 0);
    playTone(523.25, 0.14, 'sine', 0.055, 0.06);
    playTone(659.25, 0.2, 'sine', 0.05, 0.12);
  },

  correct(enabled: boolean): void {
    if (!enabled) return;
    playTone(523.25, 0.1, 'sine', 0.055, 0);
    playTone(783.99, 0.18, 'sine', 0.06, 0.07);
  },

  incorrect(enabled: boolean): void {
    if (!enabled) return;
    playTone(260, 0.12, 'triangle', 0.045, 0);
    playTone(220, 0.16, 'triangle', 0.04, 0.08);
  },

  achievement(enabled: boolean): void {
    if (!enabled) return;
    playTone(523.25, 0.14, 'sine', 0.06, 0);
    playTone(659.25, 0.14, 'sine', 0.06, 0.09);
    playTone(783.99, 0.16, 'sine', 0.06, 0.18);
    playTone(1046.5, 0.34, 'sine', 0.07, 0.27);
  },

  tableUnlocked(enabled: boolean): void {
    if (!enabled) return;
    playTone(587.33, 0.11, 'sine', 0.045, 0);
    playTone(783.99, 0.14, 'sine', 0.05, 0.07);
    playTone(1046.5, 0.24, 'sine', 0.055, 0.14);
  },
};
