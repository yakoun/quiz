<script>
  import { onMount, onDestroy } from 'svelte';
  import { quiz } from '../stores/quiz.svelte.js';
  import * as audio from '../audio';
  import * as haptics from '../haptics';

  let { duration = 15 } = $props();
  
  // État du timer
  let t = $state(duration);
  let timerId = null;
  let startTime = null;
  let lastTickT = duration;

  const pct = $derived(Math.max(0, Math.min(100, (t / duration) * 100)));
  const low = $derived(t <= 5);

  const tick = (now) => {
    if (!startTime) startTime = now;
    const elapsed = (now - startTime) / 1000;
    const nextT = Math.max(0, duration - elapsed);
    
    // Si on change de seconde entière
    if (Math.floor(nextT) < Math.floor(t)) {
      t = nextT;
      
      // Sons et haptique si temps faible
      if (t <= 5 && t > 0) {
        audio.playTick();
        haptics.hapticTick();
      }
    } else {
      t = nextT;
    }

    if (t <= 0) {
      t = 0;
      quiz.validate(null);
      return;
    }

    if (!quiz.answered) {
      timerId = requestAnimationFrame(tick);
    }
  };

  onMount(() => {
    timerId = requestAnimationFrame(tick);
  });

  onDestroy(() => {
    if (timerId) cancelAnimationFrame(timerId);
  });
</script>

<div class="timer-wrap">
  <div class="arc-track" class:low>
    <svg viewBox="0 0 44 44" class="arc-svg">
      <circle cx="22" cy="22" r="18" fill="none" stroke="var(--q-border)" stroke-width="3"/>
      <circle
        cx="22" cy="22" r="18" fill="none"
        stroke={low ? 'var(--q-red)' : 'var(--q-primary)'}
        stroke-width="3"
        stroke-dasharray="{Math.PI * 36}"
        stroke-dashoffset="{Math.PI * 36 * (1 - pct/100)}"
        stroke-linecap="round"
        transform="rotate(-90 22 22)"
        style="transition: stroke-dashoffset 0.1s linear, stroke 0.3s"
      />
    </svg>
    <span class="arc-val" class:low>{Math.ceil(t)}</span>
  </div>
</div>

<style>
  .timer-wrap { display: flex; align-items: center; justify-content: center; }
  .arc-track { position: relative; width: 44px; height: 44px; transition: transform 0.2s; }
  .arc-track.low { transform: scale(1.1); }
  .arc-svg { width: 100%; height: 100%; }
  .arc-val {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.75rem; font-weight: 800; color: var(--q-text);
  }
  .arc-val.low { color: var(--q-red); animation: blink 0.5s infinite alternate; }
  @keyframes blink { to { opacity: 0.5; } }
</style>
