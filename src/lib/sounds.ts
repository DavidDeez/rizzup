/**
 * Web Audio API feedback sounds + realistic SpeechSynthesis voice selection.
 */

let audioCtx: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function pickRealisticVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  // Prefer natural/neural/enhanced voices available on modern mobile & desktop browsers
  const preferredMatchers = [
    /natural/i,
    /neural/i,
    /online.*(guy|aria|jenny|ryan|davis|christopher)/i,
    /google us english/i,
    /google uk english male/i,
    /samantha/i,
    /daniel/i,
    /alex/i,
    /enhanced/i,
    /premium/i,
  ];

  for (const regex of preferredMatchers) {
    const found = pool.find((v) => regex.test(v.name));
    if (found) return found;
  }

  return pool.find((v) => v.localService) || pool[0];
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak = 0.08,
  type: OscillatorType = 'sine'
) {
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
  playTone(523.25, 0, 0.14, 0.07, 'triangle');
  playTone(659.25, 0.07, 0.18, 0.07, 'triangle');
}

export function playChallengeSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0, 0.12, 0.06, 'sine');
  playTone(880, 0.08, 0.22, 0.07, 'sine');
}

export function playStreakCelebrationSound(enabled: boolean, isMilestone: boolean) {
  if (!enabled) return;
  const notes = isMilestone
    ? [392.0, 523.25, 659.25, 783.99, 1046.5]
    : [440.0, 554.37, 659.25, 880.0];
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
  playTone(587.33, 0, 0.12, 0.07, 'triangle');
  playTone(880, 0.09, 0.22, 0.08, 'triangle');
}

export function shoutGoGoGo(enabled: boolean) {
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
      const utterance = new SpeechSynthesisUtterance('Go, go, go!');
      const voice = pickRealisticVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-US';
      }
      utterance.rate = 1.06;
      utterance.pitch = 1.02;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // fallback chime already played
    }
  }
}
