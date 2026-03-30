/**
 * ════════════════════════════════════
 * HAPTIC ENGINE — Vibration API
 * Natif Android, silencieux sur iOS
 * ════════════════════════════════════
 */

const vibe = (...pattern) => {
  try { navigator.vibrate?.(pattern.length === 1 ? pattern[0] : pattern); } catch {}
};

/** ✅ Bonne réponse — vibration douce */
export const hapticCorrect = () => vibe(40);

/** ❌ Mauvaise réponse — double secousse */
export const hapticWrong = () => vibe(80, 40, 80);

/** 🔥 Combo milestone — impulsion rapide */
export const hapticCombo = () => vibe(20, 20, 20, 20, 60);

/** ⚡ Joker utilisé — vibration courte */
export const hapticJoker = () => vibe(30);

/** ⏰ Timer critique — pulse */
export const hapticTick = () => vibe(15);

/** 🏆 Fin de partie — longue vibration festive */
export const hapticFinish = () => vibe(100, 50, 100, 50, 200);
