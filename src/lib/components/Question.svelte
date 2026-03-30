<script>
  import { fly, scale, fade } from 'svelte/transition';
  import { quiz } from '../stores/quiz.svelte.js';
  import Timer from './Timer.svelte';
  import ParticleBurst from './ParticleBurst.svelte';

  let burstRef;
  const q = $derived(quiz.q);

  const handleSelect = (ans, event) => {
    if (quiz.answered) return;
    
    // Déclencher le burst à la position du clic/touche
    if (burstRef) {
      const x = event.clientX || (event.touches ? event.touches[0].clientX : 0);
      const y = event.clientY || (event.touches ? event.touches[0].clientY : 0);
      burstRef.burst(x, y);
    }
    
    quiz.validate(ans);
  };

  const diffLabel = (d) => ({easy:'Facile',medium:'Moyen',hard:'Difficile'}[d] ?? d);
  const diffColor = (d) => ({easy:'var(--q-green)',medium:'var(--q-amber)',hard:'var(--q-red)'}[d] ?? '#888');

  const ansLabel = (i) => ['A','B','C','D'][i] ?? i;

  const stateOf = (ans) => {
    if (!quiz.answered) return 'idle';
    if (ans === q.correct_answer) return 'correct';
    if (ans === quiz.chosen) return 'wrong';
    return 'dim';
  };

  // User Guidance System (v5.7)
  let showGuide = $state(false);
  $effect(() => {
    if (quiz.answered) { showGuide = false; return; }
    const t = setTimeout(() => { if (!quiz.answered) showGuide = true; }, 8000);
    return () => { clearTimeout(t); showGuide = false; };
  });
</script>

<ParticleBurst bind:this={burstRef} />

{#if q}
  {#key quiz.idx}
    <div class="qview" id="q-viewport" in:fly={{ x:60, duration:420 }} out:fly={{ x:-60, duration:300 }}>

      <!-- TOP BAR -->
      <div class="top-bar">
        <div class="progress-pill">
          <span class="q-num">{quiz.idx + 1}</span>
          <span class="q-sep">/</span>
          <span class="q-total">{quiz.questions.length}</span>
        </div>

        {#if quiz.streak >= 2}
          <div class="streak-badge" in:scale={{ duration:300 }}>
            🔥 x{quiz.streak} combo
          </div>
        {/if}

        <Timer duration={15} />
      </div>

      <!-- PROGRESS LINE -->
      <div class="prog-track">
        <div class="prog-fill" style="width:{quiz.progress * 100}%"></div>
      </div>

      <!-- META -->
      <div class="meta-row">
        <span class="cat-chip">{q.category}</span>
        <span class="diff-chip" style="color:{diffColor(q.difficulty)};border-color:{diffColor(q.difficulty)}">
          {diffLabel(q.difficulty)}
        </span>
      </div>

      <!-- QUESTION -->
      <p class="question-text">{q.question}</p>

      <!-- OPTIONS -->
      <div class="options">
        {#each q.all_answers as ans, i}
          {#if !quiz.hidden.includes(ans)}
            {@const state = stateOf(ans)}
            <button
              class="opt opt-{state}"
              class:opt-shake={quiz.answered && ans === quiz.chosen && ans !== q.correct_answer}
              onclick={(e) => handleSelect(ans, e)}
              disabled={quiz.answered}
              in:fly={{ x: i % 2 === 0 ? -20 : 20, delay: i * 60, duration: 300 }}
            >
              <span class="opt-letter">{ansLabel(i)}</span>
              <span class="opt-text">{@html ans}</span>
              {#if quiz.answered && ans === q.correct_answer}
                <span class="opt-icon" in:scale>✓</span>
              {:else if quiz.answered && ans === quiz.chosen && ans !== q.correct_answer}
                <span class="opt-icon" in:scale>✕</span>
              {/if}
            </button>
          {:else}
            <div class="opt-ghost"></div>
          {/if}
        {/each}
      </div>

      <!-- FEEDBACK -->
      {#if quiz.answered}
        <div class="feedback {quiz.isCorrect ? 'fb-ok' : 'fb-err'}" in:fly={{ y:20, duration:300 }}>
          {#if quiz.isCorrect}
            <div class="points-add" in:fly={{ y: -20, duration: 800 }}>+{Math.round(100 * quiz.multiplier)}</div>
            <strong>✓ Exact !</strong>
            <span>+{Math.round(100 * quiz.multiplier)} pts</span>
          {:else}
            <strong>✗ Incorrect</strong>
            <span>Réponse : {q.correct_answer}</span>
          {/if}
        </div>
      {/if}

      <!-- JOKERS -->
      <div class="jokers-bar">
        <button
          class="jk {quiz.jokers.fifty <= 0 ? 'jk-used' : ''}"
          class:pulse-guide={showGuide && quiz.jokers.fifty > 0}
          onclick={() => quiz.useFifty()}
          disabled={quiz.jokers.fifty <= 0 || quiz.answered}
          title="50/50 — Supprime 2 mauvaises réponses"
        >
          <span class="jk-icon">½</span>
          <span class="jk-label">50:50</span>
          {#if quiz.jokers.fifty > 0}<span class="jk-dot"></span>{/if}
        </button>

        <button
          class="jk {quiz.jokers.skip <= 0 ? 'jk-used' : ''}"
          class:pulse-guide={showGuide && quiz.jokers.skip > 0}
          onclick={() => quiz.useSkip()}
          disabled={quiz.jokers.skip <= 0 || quiz.answered}
          title="Passer sans perdre de vie"
        >
          <span class="jk-icon">⏩</span>
          <span class="jk-label">Passer</span>
          {#if quiz.jokers.skip > 0}<span class="jk-dot"></span>{/if}
        </button>
      </div>

    </div>
  {/key}
{/if}

<style>
  .qview { width: 100%; display: flex; flex-direction: column; gap: 1rem; position: relative; }

  /* TOP BAR */
  .top-bar {
    display: flex; align-items: center; gap: 0.5rem;
    justify-content: space-between;
  }
  .progress-pill {
    display: flex; align-items: baseline; gap: 2px;
    background: var(--q-surface2); border: 1px solid var(--q-border);
    border-radius: var(--q-radius-full); padding: 4px 12px;
  }
  .q-num  { font-size: 1rem; font-weight: 800; color: var(--q-primary); }
  .q-sep  { font-size: 0.75rem; color: var(--q-text-muted); margin: 0 1px; }
  .q-total{ font-size: 0.8rem; font-weight: 600; color: var(--q-text-muted); }

  .streak-badge {
    flex: 1; text-align: center;
    background: linear-gradient(135deg,#fff7ed,#fef3c7);
    border: 1px solid #fde68a; border-radius: var(--q-radius-full);
    padding: 3px 10px; font-size: 0.75rem; font-weight: 700; color: #92400e;
  }

  /* PROGRESS */
  .prog-track {
    height: 4px; background: var(--q-border); border-radius: 99px; overflow: hidden;
  }
  .prog-fill {
    height: 100%; background: var(--q-grad-main); border-radius: 99px;
    transition: width 0.5s var(--q-ease-in-out);
  }

  /* META */
  .meta-row { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
  .cat-chip {
    font-size: 0.72rem; font-weight: 600; color: var(--q-text-muted);
    background: var(--q-surface2); border: 1px solid var(--q-border);
    border-radius: var(--q-radius-full); padding: 3px 10px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px;
  }
  .diff-chip {
    font-size: 0.72rem; font-weight: 700; border: 1px solid;
    border-radius: var(--q-radius-full); padding: 3px 10px;
  }

  /* QUESTION */
  .question-text {
    font-size: 1.15rem; font-weight: 700; line-height: 1.45;
    color: var(--q-text); margin: 0.25rem 0;
  }
  @media (min-width: 400px) { .question-text { font-size: 1.25rem; } }

  /* OPTIONS */
  .options { display: flex; flex-direction: column; gap: 0.6rem; }

  .opt {
    display: flex; align-items: center; gap: 0.75rem;
    width: 100%; padding: 0.9rem 1rem;
    border-radius: var(--q-radius-md);
    border: 1.5px solid var(--q-border);
    background: var(--q-surface);
    color: var(--q-text); text-align: left;
    transition: all 0.18s var(--q-ease-out);
    -webkit-tap-highlight-color: transparent;
  }
  .opt:not(:disabled):hover {
    border-color: var(--q-primary);
    background: linear-gradient(135deg,rgba(91,94,246,0.04),rgba(168,85,247,0.04));
    transform: translateY(-1px);
    box-shadow: var(--q-shadow-sm);
  }
  .opt:not(:disabled):active { transform: scale(0.98); }

  .opt-letter {
    width: 28px; height: 28px; border-radius: 8px;
    background: var(--q-surface2); border: 1px solid var(--q-border);
    display: flex; align-items: center; justify-content: center;
    font-size: 0.75rem; font-weight: 800; color: var(--q-primary);
    flex-shrink: 0; transition: all 0.18s;
  }
  .opt-text { flex: 1; font-size: 0.9rem; font-weight: 600; }
  .opt-icon { font-size: 0.9rem; font-weight: 900; flex-shrink: 0; }

  /* States */
  .opt-correct {
    border-color: var(--q-green);
    background: linear-gradient(135deg,rgba(16,185,129,0.08),rgba(52,211,153,0.08));
    color: #065f46;
  }
  .opt-correct .opt-letter { background: var(--q-green); color: #fff; border-color: var(--q-green); }
  .opt-correct .opt-icon { color: var(--q-green); }

  .opt-wrong {
    border-color: var(--q-red);
    background: linear-gradient(135deg,rgba(239,68,68,0.08),rgba(248,113,113,0.08));
    color: #991b1b;
  }
  .opt-wrong .opt-letter { background: var(--q-red); color: #fff; border-color: var(--q-red); }
  .opt-wrong .opt-icon { color: var(--q-red); }

  .opt-shake { animation: shake 0.4s var(--q-ease-out); }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-6px); }
    40%, 80% { transform: translateX(6px); }
  }

  .opt-dim { opacity: 0.45; }
  .opt-ghost { height: 50px; } /* Espace pour 50/50 */

  /* FEEDBACK */
  .feedback {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0.85rem 1.25rem; border-radius: var(--q-radius-md);
    font-size: 0.9rem;
    position: relative;
  }
  .fb-ok {
    background: linear-gradient(135deg,rgba(16,185,129,0.1),rgba(52,211,153,0.1));
    border: 1px solid rgba(16,185,129,0.3); color: #065f46;
  }
  .fb-err {
    background: linear-gradient(135deg,rgba(239,68,68,0.08),rgba(248,113,113,0.08));
    border: 1px solid rgba(239,68,68,0.25); color: #991b1b;
  }
  .fb-ok strong { font-weight: 800; }
  .fb-ok span, .fb-err span {
    font-size: 0.8rem; opacity: 0.8; font-weight: 600;
    text-align: right; max-width: 60%;
  }

  /* Score Float */
  .points-add {
    position: absolute;
    top: -30px;
    right: 20px;
    font-weight: 900;
    font-size: 1.2rem;
    color: var(--q-green);
    pointer-events: none;
  }

  /* JOKERS */
  .jokers-bar {
    display: flex; gap: 0.75rem; justify-content: center;
    padding-top: 0.25rem; border-top: 1px solid var(--q-border);
    margin-top: 0.25rem;
  }
  .jk {
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 0.5rem 1rem; border-radius: var(--q-radius-md);
    border: 1.5px solid var(--q-border); background: var(--q-surface);
    color: var(--q-text); transition: all 0.2s; position: relative; min-width: 72px;
  }
  .jk:not(:disabled):hover { border-color: var(--q-primary); background: var(--q-surface2); }
  .jk:disabled { opacity: 0.4; cursor: not-allowed; }
  .jk-icon { font-size: 1rem; }
  .jk-label { font-size: 0.65rem; font-weight: 700; color: var(--q-text-muted); }
  .jk-dot {
    position: absolute; top: 6px; right: 6px;
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--q-primary);
  }
  .jk-used { opacity: 0.35; }

  /* Pulse Guide (v5.7) */
  .pulse-guide {
    animation: pg-pulsing 1.5s infinite var(--q-ease-in-out);
    border-color: var(--q-primary) !important;
    background: color-mix(in srgb, var(--q-primary) 8%, transparent) !important;
  }
  @keyframes pg-pulsing {
    0%   { transform: scale(1); box-shadow: 0 0 0 0 rgba(91,94,246,0.2); }
    50%  { transform: scale(1.05); box-shadow: 0 0 0 8px rgba(91,94,246,0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(91,94,246,0); }
  }

  /* Glare Gloss effect */
  .qview::before {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 40%, rgba(255,255,255,0.05) 100%);
    border-radius: inherit; z-index: 10; opacity: 0.5;
  }
  :root.dark .qview::before { background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 45%, rgba(0,0,0,0.1) 100%); }
</style>
