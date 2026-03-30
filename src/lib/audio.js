/**
 * ════════════════════════════════════
 * QUANTUM AUDIO ENGINE — Web Audio API
 * Zéro dépendance externe
 * ════════════════════════════════════
 */

let ctx = null;

const getCtx = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

const playTone = (freq, duration, type = 'sine', vol = 0.25) => {
  try {
    const c = getCtx();
    const osc  = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  } catch {}
};

const playChord = (freqs, duration, delay = 0, type = 'sine') => {
  freqs.forEach((f, i) => setTimeout(() => playTone(f, duration, type), i * delay));
};

/** ✅ Bonne réponse → accord majeur ascendant */
export const playCorrect = () => {
  playChord([523, 659, 784], 0.25, 60);   // Do Mi Sol
};

/** ❌ Mauvaise réponse → note grave */
export const playWrong = () => {
  playTone(180, 0.4, 'sawtooth', 0.18);
};

/** ⏰ Timer critique (< 5s) → bip court */
export const playTick = () => {
  playTone(880, 0.06, 'square', 0.08);
};

/** 🏁 Fin de partie → fanfare */
export const playFinish = () => {
  const melody = [523, 659, 784, 1047];
  melody.forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'sine', 0.2), i * 120));
};

/** 🔥 Combo milestone → arpège montant rapide */
export const playCombo = () => {
  [392, 523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => playTone(f, 0.15, 'triangle', 0.15), i * 50)
  );
};

/** ▶️ Démarrage → bip de départ */
export const playStart = () => {
  playChord([392, 523], 0.3, 80);
};
