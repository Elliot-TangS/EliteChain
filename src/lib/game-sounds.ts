// ============================================================
// Game Sound Effects — Web Audio API synthesized sounds
// Zero dependencies, no audio files needed
// Global volume control via localStorage
// ============================================================

let audioCtx: AudioContext | null = null;

// ── Volume state (0–100, persisted) ──────────────────────────

const VOLUME_KEY = "elitechain-sound-volume";

function getStoredVolume(): number {
  if (typeof window === "undefined") return 50;
  const stored = localStorage.getItem(VOLUME_KEY);
  return stored !== null ? Number(stored) : 50;
}

let _volume = typeof window !== "undefined" ? getStoredVolume() : 50;
const _listeners = new Set<(v: number) => void>();

export function getSoundVolume(): number {
  return _volume;
}

export function setSoundVolume(v: number) {
  _volume = Math.max(0, Math.min(100, Math.round(v)));
  if (typeof window !== "undefined") {
    localStorage.setItem(VOLUME_KEY, String(_volume));
  }
  _listeners.forEach((fn) => fn(_volume));
}

export function onVolumeChange(fn: (v: number) => void): () => void {
  _listeners.add(fn);
  return () => { _listeners.delete(fn); };
}

// ── Audio context ────────────────────────────────────────────

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.15,
  delay = 0
) {
  if (_volume === 0) return; // muted
  try {
    const ctx = getCtx();
    const scaledVol = volume * (_volume / 100);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(scaledVol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Silently fail — sound is non-critical
  }
}

/** Pleasant ascending two-tone chime */
export function playCorrect() {
  playTone(523, 0.15, "sine", 0.12, 0);     // C5
  playTone(659, 0.2, "sine", 0.12, 0.1);    // E5
}

/** Low descending buzz */
export function playWrong() {
  playTone(200, 0.25, "square", 0.08, 0);
  playTone(150, 0.3, "square", 0.06, 0.12);
}

/** Triumphant ascending arpeggio for level/game complete */
export function playComplete() {
  playTone(523, 0.12, "sine", 0.1, 0);      // C5
  playTone(659, 0.12, "sine", 0.1, 0.08);   // E5
  playTone(784, 0.12, "sine", 0.1, 0.16);   // G5
  playTone(1047, 0.25, "sine", 0.12, 0.24); // C6
}

/** Subtle click for taps and selections */
export function playClick() {
  playTone(800, 0.05, "sine", 0.08, 0);
}

/** Soft pop for bubble pop */
export function playPop() {
  if (_volume === 0) return;
  try {
    const ctx = getCtx();
    const scaledVol = 0.15 * (_volume / 100);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(scaledVol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    // silent
  }
}

/** Quick whoosh for card flips */
export function playFlip() {
  if (_volume === 0) return;
  try {
    const ctx = getCtx();
    const scaledVol = 0.06 * (_volume / 100);
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * scaledVol;
    }
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(ctx.destination);
    source.start();
  } catch {
    // silent
  }
}

/** Boss battle hit — impact sound */
export function playHit() {
  playTone(120, 0.15, "sawtooth", 0.1, 0);
  playTone(80, 0.2, "square", 0.08, 0.05);
}

/** Gentle chime for breathing break */
export function playChime() {
  playTone(880, 0.4, "sine", 0.06, 0);
  playTone(1320, 0.5, "sine", 0.04, 0.15);
}

/** Streak / combo sound — rising pitch */
export function playStreak() {
  playTone(440, 0.08, "sine", 0.08, 0);
  playTone(554, 0.08, "sine", 0.08, 0.06);
  playTone(659, 0.12, "sine", 0.1, 0.12);
}
