<script>
  import { onMount, onDestroy } from 'svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { tweened } from 'svelte/motion';
  import { quiz } from '../stores/quiz.svelte.js';
  import ParticleBurst from './ParticleBurst.svelte';

  let burstRef;
  const acc = Math.round((quiz.score / (quiz.questions.length * 100)) * 100) || 0;
  const hs  = quiz.scores();

  // XP Progress Animation (v5.6)
  const xpTween = tweened(quiz.xp - quiz.score, { duration: 1500, easing: cubicOut });
  
  onMount(() => {
    xpTween.set(quiz.xp);
    // Celebration (v5.8)
    if (acc >= 80) {
      setTimeout(() => {
        if (burstRef) burstRef.burst(window.innerWidth/2, window.innerHeight/3);
      }, 500);
    }
  });

  const levelNames = {
    primaire:   'Primaire', college: 'Collège',
    lycee_mod:  'Lycée Général', lycee_tech: 'Lycée Techno', superieur: 'Supérieur'
  };

  let copied = $state(false);
  const share = () => {
    const text = `🏆 Quiz Master\n🔥 Score: ${quiz.score}\n📖 Niveau: ${levelNames[quiz.studyLevel]}\n🎯 Précision: ${acc}%\n${Array(Math.floor(acc/10)).fill('🟦').join('')}${Array(10-Math.floor(acc/10)).fill('⬜').join('')}\nJouez ici: ${window.location.href}`;
    navigator.clipboard.writeText(text);
    copied = true;
    setTimeout(() => copied = false, 1500);
  };

  const getEncouragement = () => {
    if (acc >= 100) return "PERFECTION ! ✨ Vous êtes une légende.";
    if (acc >= 80)  return "EXCEPTIONNEL ! 🚀 Futur génie quantum.";
    if (acc >= 50)  return "TRÈS BIEN ! 👍 Persévérez, vous approchez du sommet.";
    return "CONTINUEZ ! 🌱 Chaque erreur est un pas vers le savoir.";
  };
</script>

<div class="result" in:fade={{ duration: 400 }}>
  <ParticleBurst bind:this={burstRef} />
  
  <div class="res-hero">
    <div class="score-ring">
      <svg viewBox="0 0 100 100" class="ring-svg">
        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--q-surface2)" stroke-width="8" />
        <circle
          cx="50" cy="50" r="45" fill="none"
          stroke="var(--q-primary)" stroke-width="8"
          stroke-dasharray="283"
          stroke-dashoffset={283 - (283 * acc / 100)}
          stroke-linecap="round"
          transform="rotate(-90 50 50)"
          style="transition: stroke-dashoffset 1.5s var(--q-ease)"
        />
      </svg>
      <div class="score-data" in:scale={{ delay: 400, duration: 600 }}>
        <span class="score-num">{quiz.score}</span>
        <span class="score-lbl">Points</span>
      </div>
    </div>
    <p class="final-txt" in:fly={{ y:10, delay: 600 }}>{getEncouragement()}</p>
  </div>

  <!-- XP PROGRESS (v5.6) -->
  <div class="xp-gain-box" in:fly={{ y:20, delay: 800 }}>
    <div class="xp-header">
      <span class="xp-title">Croissance XP</span>
      <span class="xp-val">+{quiz.score} XP</span>
    </div>
    <div class="xp-bar-track">
      <div class="xp-bar-fill" style="width:{(($xpTween % 1000) / 10)}%; background:var(--q-primary)"></div>
    </div>
    <div class="xp-footer">Niveau {Math.floor($xpTween/1000)+1} • {quiz.rankName}</div>
  </div>

  <div class="stats-row" in:fly={{ y:20, delay: 1000 }}>
    <div class="stat-card">
      <span class="s-val">{acc}%</span>
      <span class="s-lbl">Précisie</span>
    </div>
    <div class="stat-card">
      <span class="s-val">x{quiz.maxStreak}</span>
      <span class="s-lbl">Combo Max</span>
    </div>
    <div class="stat-card">
      <span class="s-val">#{levelNames[quiz.studyLevel]}</span>
      <span class="s-lbl">Niveau</span>
    </div>
  </div>

  <!-- PALMARÈS -->
  {#if hs.length > 0}
    <div class="hs-section" in:fly={{ y:20, delay: 1200 }}>
      <h3 class="hs-title">Dernières Performances</h3>
      <div class="hs-list">
        {#each hs as h, i}
          <div class="hs-item" in:fly={{ x:-10, delay: 1300 + i*100 }}>
            <span class="hs-date">{h.date}</span>
            <span class="hs-lvl">{levelNames[h.level]}</span>
            <span class="hs-pts">{h.score} pts</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- ACTIONS -->
  <div class="actions" in:fly={{ y:20, delay: 1500 }}>
    <button class="share-btn" onclick={share}>
      {copied ? '✅ Copié avec succès !' : '📤 Partager mon succès'}
    </button>
    <button class="replay-btn" onclick={() => quiz.reset()}>
      Nouvelle Session
    </button>
  </div>

</div>

<style>
  .result { display: flex; flex-direction: column; gap: 1.5rem; text-align: center; }

  /* HERO */
  .res-hero { margin-top: 0.5rem; }
  .score-ring { position: relative; width: 140px; height: 140px; margin: 0 auto 1rem; }
  .ring-svg { width: 100%; height: 100%; filter: drop-shadow(0 4px 15px rgba(91,94,246,0.2)); }
  .score-data { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .score-num { font-size: 2.2rem; font-weight: 950; color: var(--q-primary); line-height: 1; letter-spacing: -1px; }
  .score-lbl { font-size: 0.7rem; font-weight: 700; color: var(--q-text-muted); text-transform: uppercase; letter-spacing: 1.5px; }
  .final-txt { font-size: 1rem; font-weight: 800; color: var(--q-text); margin-top: 0.5rem; }

  /* XP GAIN */
  .xp-gain-box { background: var(--q-surface2); border: 1.5px solid var(--q-border); border-radius: var(--q-radius-lg); padding: 1rem 1.25rem; text-align: left; }
  .xp-header { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
  .xp-title { font-size: 0.8rem; font-weight: 800; color: var(--q-text); }
  .xp-val { font-size: 0.8rem; font-weight: 900; color: var(--q-primary); }
  .xp-bar-track { height: 6px; background: rgba(0,0,0,0.05); border-radius: 99px; overflow: hidden; margin-bottom: 4px; }
  :root.dark .xp-bar-track { background: rgba(255,255,255,0.05); }
  .xp-bar-fill { height: 100%; border-radius: 99px; }
  .xp-footer { font-size: 0.65rem; font-weight: 600; color: var(--q-text-muted); text-align: center; margin-top: 4px; }

  /* STATS */
  .stats-row { display: flex; gap: 0.75rem; justify-content: center; }
  .stat-card {
    flex: 1; min-width: 0; background: var(--q-surface); border: 1.5px solid var(--q-border); border-radius: var(--q-radius-md); padding: 0.75rem 0.5rem;
  }
  .s-val { display: block; font-size: 1.1rem; font-weight: 900; color: var(--q-primary); }
  .s-lbl { font-size: 0.6rem; font-weight: 700; color: var(--q-text-muted); text-transform: uppercase; letter-spacing: 0.5px; }

  /* HS */
  .hs-section { text-align: left; }
  .hs-title { font-size: 0.7rem; font-weight: 800; color: var(--q-text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.75rem; }
  .hs-list { display: flex; flex-direction: column; gap: 0.5rem; }
  .hs-item { display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; padding: 0.6rem 0.85rem; background: var(--q-surface2); border-radius: var(--q-radius-md); border: 1px solid var(--q-border); }
  .hs-date { font-size: 0.75rem; color: var(--q-text-muted); }
  .hs-lvl { font-weight: 600; color: var(--q-text); }
  .hs-pts { font-weight: 800; color: var(--q-primary); }

  /* ACTIONS */
  .actions { display: flex; flex-direction: column; gap: 0.75rem; width: 100%; }
  .share-btn {
    width: 100%; padding: 1rem; background: transparent; border: 2.5px solid var(--q-primary); color: var(--q-primary); border-radius: var(--q-radius-lg); font-size: 0.95rem; font-weight: 900; transition: all 0.2s;
  }
  .replay-btn {
    width: 100%; padding: 1.1rem; background: var(--q-grad-cta); color: white; border-radius: var(--q-radius-lg); font-size: 1rem; font-weight: 900; box-shadow: 0 8px 20px rgba(91,94,246,0.25); transition: all 0.2s;
  }
  .replay-btn:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(91,94,246,0.35); }
</style>
