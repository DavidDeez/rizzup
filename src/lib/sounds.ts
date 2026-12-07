/**
 * Lightweight Web Audio API feedback sounds.
 * Zero external assets; strictly respects user soundEnabled setting.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, startOffset: number, duration: number, gainPeak = 0.08, type: OscillatorType = 'sine') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playLogSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 0.07, 'triangle'); // C5
  playTone(659.25, 0.07, 0.18, 0.07, 'triangle'); // E5
}

export function playChallengeSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0, 0.12, 0.06, 'sine'); // D5
  playTone(880, 0.08, 0.22, 0.07, 'sine'); // A5
}

export function playStreakCelebrationSound(enabled: boolean, isMilestone: boolean) {
  if (!enabled) return;
  const notes = isMilestone
    ? [392.0, 523.25, 659.25, 783.99, 1046.5] // G4 C5 E5 G5 C6
    : [440.0, 554.37, 659.25, 880.0]; // A4 C#5 E5 A5
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.09, 0.32, 0.08, 'triangle');
  });
}

export function playCountdownTick(enabled: boolean) {
  if (!enabled) return;
  playTone(660, 0, 0.07, 0.045, 'sine');
}

export function playGoSignal(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0, 0.12, 0.08, 'triangle');
  playTone(880, 0.09, 0.24, 0.09, 'triangle');
}

export function shoutGoGoGo(enabled: boolean) {
  // Subtle mobile haptic burst if supported
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([120, 60, 120, 60, 220]);
    } catch {
      // ignore
    }
  }

  if (!enabled) return;

  playGoSignal(true);

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance('Go! Go! Go!');
      utterance.rate = 1.25;
      utterance.pitch = 1.15;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // fallback already played via Web Audio chime
    }
  }
}
