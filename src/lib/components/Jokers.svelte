<script>
  import { quiz } from '../stores/quiz.svelte.js';
</script>

<div class="jokers-area">
  <p class="joker-title">Jokers</p>
  <div class="jokers-grid">
    <button 
      class="joker-btn {quiz.jokers.fifty <= 0 ? 'used' : ''}" 
      onclick={() => quiz.useFifty()}
      disabled={quiz.jokers.fifty <= 0 || quiz.answered}
    >
      <span class="icon">½</span>
      <span class="label">50/50</span>
    </button>

    <button 
      class="joker-btn {quiz.jokers.skip <= 0 ? 'used' : ''}" 
      onclick={() => quiz.useSkip()}
      disabled={quiz.jokers.skip <= 0 || quiz.answered}
    >
      <span class="icon">⏩</span>
      <span class="label">Passer</span>
    </button>
  </div>
</div>

<style>
  .jokers-area { margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--q-border); }
  .joker-title { font-size: 0.62rem; text-transform: uppercase; font-weight: 700; opacity: 0.45; margin-bottom: 0.5rem; color: var(--q-text-muted); }
  .jokers-grid { display: flex; gap: 0.5rem; }
  .joker-btn {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 0.5rem 0.75rem;
    border-radius: var(--q-radius-sm, 12px);
    border: 1.5px solid var(--q-border);
    background: var(--q-surface2, #f7f9ff);
    color: var(--q-text); cursor: pointer;
    transition: all 0.18s;
  }
  .joker-btn:hover:not(:disabled) {
    border-color: var(--q-primary); background: var(--q-surface);
  }
  .joker-btn:disabled { cursor: not-allowed; }
  .joker-btn.used { opacity: 0.3; }
  .icon { font-size: 1rem; }
  .label { font-size: 0.62rem; font-weight: 700; color: var(--q-text-muted); }
</style>
