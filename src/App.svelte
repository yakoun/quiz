<script>
  import './app.css';
  import { onMount, onDestroy } from 'svelte';
  import { fly, fade, scale } from 'svelte/transition';
  import { tweened } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { quiz } from './lib/stores/quiz.svelte.js';
  import StartScreen from './lib/components/StartScreen.svelte';
  import Question    from './lib/components/Question.svelte';
  import Result      from './lib/components/Result.svelte';
  import Skeleton    from './lib/components/SkeletonQuestion.svelte';

  // Rolling score effect (v5.4)
  const displayScore = tweened(0, { duration: 800, easing: cubicOut });
  $effect(() => { displayScore.set(quiz.score); });

  // Sync Dark Mode Class (v5.6 Fix)
  $effect(() => {
    document.documentElement.classList.toggle('dark', quiz.isDark);
  });

  const onKeyDown = (e) => {
    const k = e.key;
    if (quiz.status === 'active' && !quiz.answered) {
      if (['1','2','3','4'].includes(k)) {
        const val = quiz.q.all_answers[parseInt(k)-1];
        if (val && !quiz.hidden.includes(val)) quiz.validate(val);
      }
      if (k.toLowerCase() === 'h') quiz.useFifty();
      if (k.toLowerCase() === 's') quiz.useSkip();
    }
    if (quiz.status === 'finished' && k === 'Enter') quiz.reset();
    if (k.toLowerCase() === 't') quiz.toggleDark();
  };

  onMount(() => window.addEventListener('keydown', onKeyDown));
  onDestroy(() => window.removeEventListener('keydown', onKeyDown));

  /* Mapping thème → couleur d'accent pour la barre du haut */
  const themeAccent = $derived({
    quantum:'#5b5ef6', ocean:'#06b6d4', forest:'#10b981', sunset:'#f59e0b'
  }[quiz.theme] ?? '#5b5ef6');
</script>

<div class="shell" style="--t-accent:{themeAccent}">

  <!-- ═══ APP BAR ═══ -->
  <header class="app-bar">
    
    <!-- XP PROGRESS BAR (v5.5) -->
    <div class="xp-track">
      <div class="xp-fill" style="width:{quiz.xpProgress}%; background:var(--t-accent)"></div>
    </div>

    <div class="bar-inner">
      <div class="bar-logo" role="img" aria-label="Quiz Master Home">
        <span class="bar-q">Q</span>
        <div class="bar-info">
          <span class="bar-name">Quiz Master <span class="player-rank">{quiz.rankName}</span></span>
          <span class="level-badge" style="background:var(--t-accent)">LVL {quiz.playerLevel}</span>
        </div>
        <button 
          class="dark-toggle" 
          onclick={() => quiz.toggleDark()} 
          title="Basculer le thème"
          aria-label="Changer vers le mode {quiz.isDark ? 'clair' : 'sombre'}"
        >
          {#key quiz.isDark}
            <div in:scale={{ duration: 300, start: 0.5 }} out:fade={{ duration: 150 }}>
              {quiz.isDark ? '☀️' : '🌙'}
            </div>
          {/key}
        </button>
      </div>

      {#if quiz.status === 'active' || quiz.status === 'finished'}
        <div class="bar-score" in:fly={{ x: 20, duration:300 }}>
          <span class="sc-label">Score</span>
          <span class="sc-val">{Math.round($displayScore)}</span>
        </div>
      {/if}
    </div>
    <!-- Barre d'accent -->
    <div class="bar-accent" style="background:var(--t-accent)"></div>
  </header>

  <!-- ═══ VIEWPORT ═══ -->
  <main class="viewport">
    
    <!-- TOAST NOTIF x3, x5... (v5.1) -->
    {#if quiz.notif}
      <div class="toast-wrap" in:fly={{ y: -40, duration: 450 }} out:fade>
        <div class="toast-notif">{quiz.notif.msg}</div>
      </div>
    {/if}

    <div class="scroll-area">
      <div class="content-card">
        {#key quiz.status}
          <div
            in:fly={{ y: 25, duration: 450 }}
            out:fade={{ duration: 250 }}
          >
            {#if quiz.status === 'config'}
              <StartScreen />

            {:else if quiz.status === 'loading'}
              <Skeleton />

            {:else if quiz.status === 'active'}
              <Question />

            {:else if quiz.status === 'finished'}
              <Result />
            {/if}
          </div>
        {/key}
      </div>

      <!-- FOOTER INSTITUTIONNEL (v5.8) -->
      <footer class="app-footer" in:fade={{ delay: 1000 }}>
        <p>© 2026 Quiz Master — <a href="https://yakoun.tech" target="_blank">yakoun.tech</a></p>
        <div class="f-dots"><span></span><span></span><span></span></div>
      </footer>
    </div>
  </main>

  <!-- ═══ BOTTOM SAFE AREA ═══ -->
  <div class="safe-bottom"></div>
</div>

<style>
  /* ──── SHELL ──── */
  .shell {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--q-bg);
    /* Gradient subtil en fond */
    background: radial-gradient(ellipse 80% 50% at 50% -10%,
      color-mix(in srgb, var(--t-accent) 8%, var(--q-bg)),
      var(--q-bg) 70%);
    transition: background 0.8s ease;
  }

  /* ──── APP BAR ──── */
  .app-bar {
    flex-shrink: 0;
    background: var(--q-surface);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--q-border);
    position: relative;
    z-index: 20;
    padding-top: env(safe-area-inset-top, 0px);
  }

  /* XP (v5.5) */
  .xp-track { height: 4px; background: rgba(0,0,0,0.05); width: 100%; overflow: hidden; }
  :root.dark .xp-track { background: rgba(255,255,255,0.05); }
  .xp-fill { height: 100%; transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1); }

  .bar-inner {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0.6rem 1rem;
    max-width: 640px; margin: 0 auto;
  }

  .bar-logo { display: flex; align-items: center; gap: 0.5rem; }
  .bar-info { display: flex; flex-direction: column; line-height: 1.1; margin-right: auto; margin-left: 0.5rem; }
  .bar-name { font-size: 0.95rem; font-weight: 800; color: var(--q-text); display: flex; align-items: center; gap: 6px; }
  .player-rank { font-size: 0.65rem; font-weight: 600; color: var(--q-text-muted); opacity: 0.8; }
  .level-badge {
    font-size: 0.55rem; font-weight: 900; color: white;
    padding: 1px 6px; border-radius: 4px; width: fit-content; margin-top: 1px;
    letter-spacing: 0.5px;
  }

  .bar-q {
    width: 28px; height: 28px; border-radius: 8px;
    background: var(--t-accent); color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.85rem; font-weight: 900;
    box-shadow: 0 4px 10px color-mix(in srgb, var(--t-accent) 40%, transparent);
    transition: background 0.5s;
    flex-shrink: 0;
  }

  .dark-toggle {
    font-size: 1.1rem; padding: 4px 8px; border-radius: 8px;
    background: color-mix(in srgb, var(--t-accent) 5%, transparent);
    border: 1px solid var(--q-border);
    transition: all 0.2s; margin-left: 0.5rem;
  }
  .dark-toggle:hover { 
    background: color-mix(in srgb, var(--t-accent) 15%, transparent); 
    transform: translateY(-1px); 
  }

  .bar-score {
    display: flex; align-items: baseline; gap: 5px;
    background: color-mix(in srgb, var(--t-accent) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--t-accent) 20%, transparent);
    border-radius: var(--q-radius-full); padding: 3px 12px;
    margin-left: 0.5rem;
  }
  .sc-label { font-size: 0.65rem; font-weight: 700; color: var(--q-text-muted); text-transform: uppercase; }
  .sc-val   { font-size: 1rem; font-weight: 900; color: var(--t-accent); }

  /* ──── VIEWPORT ──── */
  .viewport {
    flex: 1; overflow: hidden; display: flex; flex-direction: column; position: relative;
  }

  /* ──── NOTIFS (v5.1) ──── */
  .toast-wrap { 
    position: absolute; top: 1.5rem; left: 50%; transform: translateX(-50%);
    z-index: 100; pointer-events: none; width: 100%; display: flex; justify-content: center;
  }
  .toast-notif {
    background: linear-gradient(135deg, var(--t-accent), var(--q-secondary));
    color: white; padding: 0.6rem 1.4rem; border-radius: var(--q-radius-full);
    font-size: 0.85rem; font-weight: 800; box-shadow: var(--q-shadow-lg);
    border: 2px solid white;
    text-shadow: 0 1px 4px rgba(0,0,0,0.2);
  }

  .scroll-area {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior-y: contain;
    -webkit-overflow-scrolling: touch;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 1.25rem 1rem;
  }

  .content-card {
    width: 100%;
    max-width: 560px;
    background: var(--q-surface);
    border: 1px solid var(--q-border);
    border-radius: var(--q-radius-xl);
    padding: 1.5rem;
    box-shadow:
      0 4px 24px color-mix(in srgb, var(--t-accent) 10%, transparent),
      0 1px 2px rgba(0,0,0,0.04);
    transition: box-shadow 0.6s;
  }

  @media (min-width: 640px) {
    .scroll-area { padding: 2rem 1.5rem; }
    .content-card { padding: 2rem; }
  }

  /* ──── FOOTER (v5.8) ──── */
  .app-footer {
    padding: 2.5rem 1rem 1rem; text-align: center;
    display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
    opacity: 0.6; transition: opacity 0.3s;
  }
  .app-footer:hover { opacity: 0.9; }
  .app-footer p { font-size: 0.72rem; font-weight: 700; color: var(--q-text-muted); letter-spacing: 0.5px; }
  .app-footer a { 
    color: var(--t-accent); text-decoration: none; border-bottom: 2px solid transparent; 
    transition: all 0.2s; font-weight: 800; display: inline-block;
  }
  .app-footer a:hover { 
    border-bottom-color: var(--t-accent); 
    animation: foot-shake 0.3s ease-in-out infinite alternate;
    color: var(--q-primary);
  }
  @keyframes foot-shake {
    from { transform: rotate(-2deg); }
    to { transform: rotate(2deg); }
  }
  .f-dots span { width: 4px; height: 4px; border-radius: 50%; background: var(--q-border); }

  /* ──── SAFE BOTTOM (notch devices) ──── */
  .safe-bottom {
    flex-shrink: 0;
    height: env(safe-area-inset-bottom, 0px);
    background: var(--q-surface);
  }
</style>
