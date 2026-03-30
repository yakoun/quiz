import { fetchQuestions } from '../api/opentdb';
import * as audio from '../audio';
import * as haptics from '../haptics';

export function createQuiz() {
  /* ── état ── */
  let questions   = $state([]);
  let idx         = $state(0);
  let score       = $state(0);
  let status      = $state('config');   // config | loading | active | finished
  let error       = $state(null);
  let theme       = $state('quantum');  // quantum | ocean | forest | sunset
  let studyLevel  = $state('college');
  let isDark      = $state(false);
  let lang        = $state('fr');
  let xp          = $state(0);

  /* ── dérivés XP (v5.5) ── */
  const playerLevel = $derived(Math.floor(xp / 1000) + 1);
  const xpProgress  = $derived((xp % 1000) / 10); // 0-100%
  const rankName    = $derived(() => {
    if (playerLevel >= 50) return "☀️ Dieu Quantique";
    if (playerLevel >= 30) return "🔮 Grand Sage";
    if (playerLevel >= 15) return "🏛️ Académicien";
    if (playerLevel >= 5)  return "⚔️ Chevalier";
    return "🌱 Novice";
  });

  /* ── réponse ── */
  let chosen      = $state(null);
  let answered    = $state(false);
  let hidden      = $state([]);

  let notif       = $state(null);

  /* ── synchro logic (v5.6 Fix) ── */
  const toggleDark = () => {
    isDark = !isDark;
    localStorage.setItem('qm_dark', String(isDark));
  };

  // Initialisation au démarrage
  if (typeof window !== 'undefined') {
    isDark = localStorage.getItem('qm_dark') === 'true';
    xp     = parseInt(localStorage.getItem('qm_xp') || '0');
  }

  /* ── streak & jokers ── */
  let streak      = $state(0);
  let maxStreak   = $state(0);
  let jokers      = $state({ fifty: 1, skip: 1 });

  const showNotif = (msg) => {
    notif = { id: Date.now(), msg };
    setTimeout(() => { if (notif?.msg === msg) notif = null; }, 2000);
  };

  /* ── dérivés ── */
  const q           = $derived(questions[idx] || null);
  const progress    = $derived(questions.length ? idx / questions.length : 0);
  const multiplier  = $derived(parseFloat((1 + streak * 0.1).toFixed(1)));
  const isCorrect   = $derived(answered && chosen === q?.correct_answer);

  /* ── config / niveau ── */
  const levelDefaults = {
    primaire:   { amount: 5,  difficulty: 'easy'   },
    college:    { amount: 10, difficulty: 'medium'  },
    lycee_mod:  { amount: 15, difficulty: 'hard'    },
    lycee_tech: { amount: 15, difficulty: 'hard'    },
    superieur:  { amount: 20, difficulty: 'hard'    },
  };

  let config = $state({ amount: 10, category: '', difficulty: 'medium' });
  let prefetched   = $state(null);
  let prefetchCtrl = null;

  const prefetchQuestions = async (signal) => {
    if (typeof window === 'undefined') return;
    try {
      const data = await fetchQuestions(config.amount, config.category, config.difficulty, signal, lang);
      prefetched = { data, config: JSON.parse(JSON.stringify(config)), lang };
    } catch (e) {
      if (e.message !== 'COOLDOWN' && e.name !== 'CanceledError' && e.name !== 'AbortError') {
        console.warn("Prefetch skipped", e);
      }
    }
  };

  let prefetchT = null;
  const _triggerPrefetch = () => {
    if (typeof window === 'undefined') return;
    if (prefetchT) clearTimeout(prefetchT);
    if (prefetchCtrl) prefetchCtrl.abort();
    prefetchT = setTimeout(() => {
      prefetchCtrl = new AbortController();
      prefetchQuestions(prefetchCtrl.signal);
    }, 2000);
  };

  const setLang = (l) => {
    lang = l;
    localStorage.setItem('qm_lang', l);
    _triggerPrefetch();
  };

  const setLevel = (l) => {
    studyLevel = l;
    const d = levelDefaults[l];
    if (d) { config.amount = d.amount; config.difficulty = d.difficulty; }
    _triggerPrefetch();
  };
  const setTheme        = (t) => theme = t;
  const updateConfig    = (k, v) => {
    config[k] = v;
    _triggerPrefetch();
  };

  /* ── initialisation ── */
  if (typeof window !== 'undefined') {
    lang = localStorage.getItem('qm_lang') || 'fr';
    // Initial prefetch (only after lang is set)
    setTimeout(_triggerPrefetch, 500);
  }

  /* ── actions ── */
  const startQuiz = async () => {
    status = 'loading';
    error  = null;
    
    // Check if we have pre-fetched data matching current config
    const isMatch = prefetched && 
                   prefetched.lang === lang &&
                   prefetched.config.amount === config.amount &&
                   prefetched.config.category === config.category &&
                   prefetched.config.difficulty === config.difficulty;

    try {
      if (isMatch) {
        questions = prefetched.data;
        prefetched = null; // consume it
      } else {
        questions = await fetchQuestions(config.amount, config.category, config.difficulty, null, lang);
      }
      
      idx = 0; score = 0; streak = 0; maxStreak = 0;
      jokers = { fifty: 1, skip: 1 };
      status = 'active';
      audio.playStart();
      _resetTurn();
    } catch (e) {
      if (e.message === 'COOLDOWN' || e.response?.status === 429) {
        error = "L'API est saturée ! Attendez 5 à 10s avant de réessayer. ⏳";
      } else {
        error = "Impossible de lancer la session. Vérifiez votre connexion. 📡";
      }
      status = 'config';
    }
  };

  const _resetTurn = () => { chosen = null; answered = false; hidden = []; };

  const validate = (answer) => {
    if (answered) return;
    chosen = answer;
    answered = true;
    
    if (answer === q.correct_answer) {
      score += Math.round(100 * multiplier);
      streak++;
      if (streak > maxStreak) maxStreak = streak;
      
      // Feedback
      audio.playCorrect();
      haptics.hapticCorrect();
      
      if (streak === 3) showNotif("Hébété ! 🌩️ Combo x3");
      if (streak === 5) showNotif("On Fire ! 🔥 Combo x5");
      if (streak === 10) showNotif("LÉGENDAIRE ! 🏆 Combo x10");
      
      // Combo milestone every 5 for audio/haptic
      if (streak > 0 && streak % 5 === 0) {
        audio.playCombo();
        haptics.hapticCombo();
      }
    } else {
      streak = 0;
      audio.playWrong();
      haptics.hapticWrong();
    }
    setTimeout(() => next(), 2000);
  };

  const next = () => {
    if (idx < questions.length - 1) { 
      idx++; 
      _resetTurn(); 
    }
    else { 
      status = 'finished'; 
      audio.playFinish();
      haptics.hapticFinish();
      _save(); 
    }
  };

  const useFifty = () => {
    if (jokers.fifty <= 0 || answered || !q) return;
    jokers.fifty--;
    haptics.hapticJoker();
    const wrong = q.all_answers.filter(a => a !== q.correct_answer);
    const keep  = wrong[Math.floor(Math.random() * wrong.length)];
    hidden = wrong.filter(a => a !== keep);
  };

  const useSkip = () => {
    if (jokers.skip <= 0 || answered) return;
    jokers.skip--;
    haptics.hapticJoker();
    next();
  };

  const reset = () => {
    status = 'config'; questions = []; idx = 0; score = 0; error = null; _resetTurn();
  };

  const _save = () => {
    try {
      xp += score;
      localStorage.setItem('qm_xp', String(xp));
      const list = JSON.parse(localStorage.getItem('qm_scores') || '[]');
      list.unshift({ score, total: questions.length, level: studyLevel, date: new Date().toLocaleDateString('fr-FR') });
      localStorage.setItem('qm_scores', JSON.stringify(list.slice(0, 5)));
    } catch {}
  };

  const scores = () => {
    try { return JSON.parse(localStorage.getItem('qm_scores') || '[]'); } catch { return []; }
  };

  return {
    get questions()    { return questions; },
    get idx()          { return idx; },
    get score()        { return score; },
    get status()       { return status; },
    get error()        { return error; },
    get config()       { return config; },
    get q()            { return q; },
    get progress()     { return progress; },
    get answered()     { return answered; },
    get chosen()       { return chosen; },
    get isCorrect()    { return isCorrect; },
    get streak()       { return streak; },
    get maxStreak()    { return maxStreak; },
    get multiplier()   { return multiplier; },
    get jokers()       { return jokers; },
    get hidden()       { return hidden; },
    get theme()        { return theme; },
    get studyLevel()   { return studyLevel; },
    get notif()        { return notif; },
    get lang()         { return lang; },
    get isDark()       { return isDark; },
    get xp()           { return xp; },
    get playerLevel()  { return playerLevel; },
    get xpProgress()   { return xpProgress; },
    get rankName()     { return rankName(); },
    toggleDark, setLevel, setTheme, setLang, updateConfig, startQuiz, validate, useFifty, useSkip, reset, scores, showNotif, prefetchQuestions,
  };
}

export const quiz = createQuiz();
