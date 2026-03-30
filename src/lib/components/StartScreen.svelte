<script>
  import { onMount } from 'svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import { quiz } from '../stores/quiz.svelte.js';
  import { fetchCategories } from '../api/opentdb';
  import * as haptics from '../haptics';

  let cats = $state([]);
  let loading = $state(true);
  let err = $state(null);

  const selectLevel = (id) => {
    quiz.setLevel(id);
    haptics.hapticTick();
  };

  const startSession = () => {
    haptics.hapticCombo();
    quiz.startQuiz();
  };

  const levels = [
    { id:'primaire',  label:'Primaire',     icon:'🎒', sub:'CE1 → CM2 • Facile'      },
    { id:'college',   label:'Collège',       icon:'📖', sub:'6ème → 3ème • Moyen'      },
    { id:'lycee_mod', label:'Lycée Général', icon:'🎓', sub:'2nde → Term • Difficile'  },
    { id:'lycee_tech',label:'Lycée Techno',  icon:'⚙️', sub:'Bac Techno • Sciences'   },
    { id:'superieur', label:'Supérieur',     icon:'🔬', sub:'Fac / BTS / Grande École' },
  ];

  const themes = [
    { id:'quantum', label:'Quantum',   from:'#5b5ef6', to:'#a855f7' },
    { id:'ocean',   label:'Océan',     from:'#06b6d4', to:'#0ea5e9' },
    { id:'forest',  label:'Forêt',     from:'#10b981', to:'#84cc16' },
    { id:'sunset',  label:'Coucher',   from:'#f59e0b', to:'#ef4444' },
  ];

  const langs = [
    { id:'fr', label:'Français', icon:'🇫🇷' },
    { id:'en', label:'English',  icon:'🇬🇧' },
    { id:'es', label:'Español',  icon:'🇪🇸' },
    { id:'de', label:'Deutsch',  icon:'🇩🇪' },
  ];

  onMount(async () => {
    try { cats = await fetchCategories(); }
    catch { err = 'Impossible de charger les domaines.'; }
    finally { loading = false; }
  });
</script>

<div class="setup" in:fade={{ duration: 300 }}>
  <!-- HERO -->
  <div class="hero">
    <div class="logo-ring">
      <span class="logo-q">Q</span>
      <div class="ring r1"></div>
      <div class="ring r2"></div>
    </div>
    <h1 class="quantum-text">Quiz Master</h1>
    <p class="sub">Plateforme Éducative Futuriste</p>
  </div>

  {#if loading}
    <div class="skeleton-setup">
      <div class="sk-sec pulse"></div>
      <div class="sk-grid">
        <div class="sk-item pulse"></div>
        <div class="sk-item pulse"></div>
        <div class="sk-item pulse"></div>
      </div>
    </div>
  {:else if err}
    <div class="err-card" in:scale>
      <div class="err-icon">⚠️</div>
      <p>{err}</p>
      <button onclick={() => window.location.reload()}>Actualiser</button>
    </div>
  {:else}
    <!-- SESSION ERROR (v5.8.1 Fix 429) -->
    {#if quiz.error}
      <div class="err-mini" in:scale>
        <span>⚠️ {quiz.error}</span>
      </div>
    {/if}

    <!-- THEME SELECTION -->
    <section in:fly={{ y:20, delay:0, duration:500 }}>
      <h2 class="sec-title">Mode Énergie</h2>
      <div class="theme-row">
        {#each themes as th}
          <button
            class="theme-pill {quiz.theme === th.id ? 'active' : ''}"
            style="--f:{th.from};--t:{th.to}"
            onclick={() => quiz.setTheme(th.id)}
          >
            <span class="th-dot" style="background:linear-gradient(135deg,{th.from},{th.to})"></span>
            {th.label}
          </button>
        {/each}
      </div>
    </section>

    <!-- LANG SELECTION (v6.0 Global) -->
    <section in:fly={{ y:20, delay:80, duration:500 }}>
      <h2 class="sec-title">Langue du Quiz</h2>
      <div class="theme-row">
        {#each langs as l}
          <button
            class="theme-pill {quiz.lang === l.id ? 'active' : ''}"
            style="--f:var(--q-primary);--t:var(--q-secondary)"
            onclick={() => quiz.setLang(l.id)}
          >
            <span class="th-lang-icon">{l.icon}</span>
            {l.label}
          </button>
        {/each}
      </div>
    </section>

    <!-- STUDY LEVEL -->
    <section in:fly={{ y:20, delay:120, duration:500 }}>
      <h2 class="sec-title">Univers d'Étude</h2>
      <div class="level-grid">
        {#each levels as lv, i}
          <button
            class="lv-card {quiz.studyLevel === lv.id ? 'active' : ''}"
            onclick={() => quiz.setLevel(lv.id)}
            in:fly={{ y:10, delay: 200 + i * 60, duration: 400 }}
          >
            <span class="lv-icon">{lv.icon}</span>
            <div class="lv-text">
              <strong>{lv.label}</strong>
              <small>{lv.sub}</small>
            </div>
            {#if quiz.studyLevel === lv.id}
              <div class="lv-check" in:scale>✓</div>
            {/if}
          </button>
        {/each}
      </div>
    </section>

    <!-- DOMAIN / CATEGORY -->
    <section in:fly={{ y:20, delay:240, duration:500 }}>
      <h2 class="sec-title">Champ d'expertise</h2>
      <div class="select-wrap">
        <label for="cat-select" class="sr-only">Choisir un domaine</label>
        <select
          id="cat-select"
          value={quiz.config.category}
          onchange={e => quiz.updateConfig('category', e.target.value)}
        >
          <option value="">Tous les champs disponibles</option>
          {#each cats as c}
            <option value={c.id}>{c.name}</option>
          {/each}
        </select>
        <div class="select-icon">🌐</div>
      </div>
    </section>

    <!-- CTA ACTION -->
    <div class="cta-box" in:fly={{ y:20, delay:350, duration:500 }}>
      <button
        class="cta-btn"
        onclick={() => quiz.startQuiz()}
      >
        <div class="cta-content">
          <span class="cta-main">Lancer la Simulation</span>
          <span class="cta-sub">Configuration optimisée ⚡</span>
        </div>
        <span class="cta-arrow">→</span>
      </button>
      <p class="cta-meta">Questions prêtes en cache • Zero-Wait</p>
    </div>
  {/if}
</div>

<style>
  .setup { display: flex; flex-direction: column; gap: 1.75rem; width: 100%; }

  /* HERO */
  .hero { text-align: center; margin-bottom: 0.25rem; }
  .logo-ring { position: relative; width: 72px; height: 72px; margin: 0 auto 0.75rem; display: flex; align-items: center; justify-content: center; }
  .logo-q { position: relative; z-index: 2; font-size: 1.8rem; font-weight: 950; color: var(--q-primary); letter-spacing: -1.5px; }
  .ring { position: absolute; inset: 0; border-radius: 50%; border: 3px solid transparent; }
  .r1 {
    background: linear-gradient(var(--q-surface),var(--q-surface)) padding-box,
                linear-gradient(135deg,var(--q-primary),var(--q-secondary)) border-box;
    animation: rotateRing 4s linear infinite;
  }
  .r2 {
    inset: 7px;
    background: linear-gradient(var(--q-surface),var(--q-surface)) padding-box,
                linear-gradient(-135deg,var(--q-accent),var(--q-primary)) border-box;
    animation: rotateRing 6s linear infinite reverse;
  }
  @keyframes rotateRing { to { transform: rotate(360deg); } }

  .quantum-text {
    font-size: 1.8rem; font-weight: 900; color: var(--q-text);
    background: linear-gradient(135deg, var(--q-primary), var(--q-secondary));
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.75px;
  }
  .sub { font-size: 0.8rem; color: var(--q-text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }

  /* SECTION */
  section { display: flex; flex-direction: column; gap: 0.75rem; }
  .sec-title { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: var(--q-text-muted); opacity: 0.7; }

  /* THEME */
  .theme-row { display: flex; gap: 0.6rem; flex-wrap: wrap; }
  .theme-pill {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 16px; border-radius: var(--q-radius-full);
    border: 1.5px solid var(--q-border);
    background: var(--q-surface); color: var(--q-text);
    font-size: 0.8rem; font-weight: 700; transition: all 0.2s var(--q-ease);
  }
  .theme-pill.active {
    background: linear-gradient(135deg,var(--f),var(--t));
    color: white; border-color: transparent;
    box-shadow: 0 4px 15px color-mix(in srgb, var(--f) 30%, transparent);
  }
  .th-dot { width: 10px; height: 10px; border-radius: 50%; }

  /* LEVELS */
  .level-grid { display: flex; flex-direction: column; gap: 0.6rem; }
  .lv-card {
    display: flex; align-items: center; gap: 1rem;
    padding: 1rem 1.25rem; border-radius: var(--q-radius-lg);
    border: 1.5px solid var(--q-border);
    background: var(--q-surface); color: var(--q-text);
    text-align: left; transition: all 0.2s var(--q-ease);
    position: relative; overflow: hidden;
  }
  .lv-card:hover:not(.active) { border-color: var(--q-primary); background: var(--q-surface2); transform: translateX(4px); }
  .lv-card.active { border-color: var(--q-primary); background: var(--q-surface2); box-shadow: var(--q-shadow-sm); }
  .lv-card.active::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px;
    background: linear-gradient(to bottom, var(--q-primary), var(--q-secondary));
  }
  .lv-icon { font-size: 1.4rem; }
  .lv-text { flex: 1; }
  .lv-text strong { display: block; font-size: 0.95rem; font-weight: 800; }
  .lv-text small { font-size: 0.75rem; color: var(--q-text-muted); font-weight: 500; }
  .lv-check { background: var(--q-primary); color: white; width: 20px; height: 20px; border-radius: 50%; font-size: 0.7rem; display: flex; align-items: center; justify-content: center; font-weight: 900; }

  /* SELECT */
  .select-wrap { position: relative; }
  select {
    width: 100%; padding: 0.9rem 1rem 0.9rem 2.8rem;
    border: 1.5px solid var(--q-border); border-radius: var(--q-radius-lg);
    background: var(--q-surface); color: var(--q-text);
    font-size: 0.95rem; font-weight: 700; cursor: pointer;
    transition: all 0.2s; outline: none; appearance: none;
  }
  select:focus { border-color: var(--q-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--q-primary) 10%, transparent); }
  .select-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); opacity: 0.5; font-size: 1.1rem; }
  .select-wrap::after { content: '▾'; position: absolute; right: 1.2rem; top: 50%; transform: translateY(-50%); opacity: 0.5; pointer-events: none; }

  /* CTA */
  .cta-box { display: flex; flex-direction: column; gap: 0.5rem; align-items: center; margin-top: 0.5rem; }
  .cta-btn {
    width: 100%; display: flex; align-items: center; justify-content: space-between;
    padding: 1.1rem 1.75rem; border-radius: var(--q-radius-xl);
    background: var(--q-grad-cta); color: white;
    box-shadow: 0 10px 30px color-mix(in srgb, var(--q-primary) 40%, transparent);
    transition: all 0.3s var(--q-ease);
  }
  .cta-btn:hover { transform: translateY(-3px); box-shadow: 0 15px 40px color-mix(in srgb, var(--q-primary) 50%, transparent); }
  .cta-btn:active { transform: scale(0.98); }
  .cta-content { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.2; text-align: left; }
  .cta-main { font-size: 1.1rem; font-weight: 900; letter-spacing: -0.25px; }
  .cta-sub { font-size: 0.7rem; font-weight: 600; opacity: 0.8; }
  .cta-arrow { font-size: 1.4rem; font-weight: 900; }
  .cta-meta { font-size: 0.65rem; font-weight: 700; color: var(--q-text-muted); text-transform: uppercase; letter-spacing: 1px; }

  /* SKELETON */
  .skeleton-setup { display: flex; flex-direction: column; gap: 1rem; padding: 1rem 0; }
  .sk-sec { width: 120px; height: 16px; border-radius: 4px; margin-bottom: 0.5rem; }
  .sk-grid { display: flex; flex-direction: column; gap: 0.75rem; }
  .sk-item { width: 100%; height: 64px; border-radius: var(--q-radius-lg); }
  .pulse { background: var(--q-surface2); animation: pulseAnim 1.5s infinite ease-in-out; }
  @keyframes pulseAnim { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }

  /* ERROR */
  .err-card {
    background: #fff5f5; border: 1.5px solid #feb2b2; border-radius: var(--q-radius-lg);
    padding: 2rem 1.5rem; text-align: center; color: #c53030;
  }
  :root.dark .err-card { background: #2d1616; border-color: #5d2525; color: #fc8181; }
  .err-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
  .err-card p { font-size: 0.95rem; font-weight: 700; margin-bottom: 1.25rem; }
  .err-card button { background: #c53030; color: white; padding: 0.75rem 1.5rem; border-radius: var(--q-radius-md); font-weight: 800; }

  /* MINI ERROR (v5.8.1 Fix 429) */
  .err-mini {
    background: #fffbeb; border: 1.5px solid #fde68a; border-radius: var(--q-radius-md);
    padding: 0.75rem 1rem; text-align: center; color: #92400e;
    font-size: 0.85rem; font-weight: 700; margin-bottom: 0.5rem;
    box-shadow: 0 4px 12px rgba(245,158,11,0.1);
  }
  :root.dark .err-mini { background: #1e1503; border-color: #453005; color: #fbbf24; }

  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0; }
</style>
