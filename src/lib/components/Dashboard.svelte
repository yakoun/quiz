<script>
  import { quizStore } from '../stores/quiz.svelte.js';

  const currentNum = $derived(quizStore.currentQuestionIndex + 1);
  const totalNum = $derived(quizStore.questions.length);
  const percentComplete = $derived(Math.round((quizStore.currentQuestionIndex / totalNum) * 100));
</script>

<div class="dashboard-floating">
  <!-- VIES - Élément visuel fort (BLOC Améliorations) -->
  <div class="lives-card {quizStore.lives === 1 ? 'danger' : ''}">
    <div class="hearts">
      {#each Array(3) as _, i}
        <span class="heart {i < quizStore.lives ? 'full' : 'empty'}">❤️</span>
      {/each}
    </div>
    <span class="label">Vies</span>
  </div>

  <div class="info-grid">
    <div class="stat-card score">
      <span class="label">Points</span>
      <span class="value">{quizStore.score}</span>
      {#if quizStore.combo > 1}
        <span class="combo-indicator">x{quizStore.multiplier.toFixed(1)}</span>
      {/if}
    </div>
    
    <div class="stat-card progress">
      <div class="progress-info">
        <span class="label">Progression</span>
        <span class="value">{currentNum} / {totalNum}</span>
      </div>
      <div class="mini-bar-bg">
        <div 
          class="mini-bar-fill" 
          style="width: {percentComplete}%"
        ></div>
      </div>
    </div>
  </div>
</div>

<style>
  .dashboard-floating {
    position: fixed;
    top: 1.5rem;
    right: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    z-index: 100;
    pointer-events: none;
    width: 200px;
    animation: slideIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  @keyframes slideIn {
    from { transform: translateX(50px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  .lives-card {
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    padding: 0.6rem 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    transition: all 0.3s;
    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
  }

  .lives-card.danger {
    background: rgba(239, 68, 68, 0.2);
    border-color: #ef4444;
    animation: criticalHeartbeat 1s infinite;
  }

  @keyframes criticalHeartbeat {
    from { transform: scale(1); }
    to { transform: scale(1.05); }
  }

  .hearts {
    display: flex;
    gap: 0.3rem;
    font-size: 1.2rem;
  }

  .heart {
    filter: drop-shadow(0 0 5px rgba(239, 68, 68, 0.4));
    transition: transform 0.3s;
  }

  .heart.empty {
    filter: grayscale(1) opacity(0.3);
  }

  .heart.full {
    animation: heartPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  @keyframes heartPop {
    from { transform: scale(0.5); }
    to { transform: scale(1); }
  }

  .info-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .stat-card {
    background: rgba(25, 25, 40, 0.6);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 0.75rem 1rem;
    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    display: flex;
    flex-direction: column;
    gap: 2px;
    position: relative;
    overflow: hidden;
  }

  .stat-card.score {
    border-left: 3px solid #7c3aed;
  }

  .label {
    font-size: 0.6rem;
    text-transform: uppercase;
    font-weight: 800;
    letter-spacing: 1px;
    opacity: 0.6;
    color: white;
  }

  .value {
    font-size: 1.3rem;
    font-weight: 800;
    color: #fff;
    line-height: 1;
  }

  .combo-indicator {
    position: absolute;
    top: -2px;
    right: -2px;
    background: #7c3aed;
    color: white;
    font-size: 0.6rem;
    padding: 1rem 0.5rem 0.2rem;
    transform: rotate(45deg) translate(5px, -15px);
    width: 60px;
    text-align: center;
    font-weight: 800;
    box-shadow: 0 0 10px rgba(124, 58, 237, 0.4);
  }

  .mini-bar-bg {
    width: 100%;
    height: 6px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
    overflow: hidden;
    margin-top: 6px;
  }

  .mini-bar-fill {
    height: 100%;
    background: linear-gradient(to right, #7c3aed, #db2777);
    border-radius: 3px;
    transition: width 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    box-shadow: 0 0 10px rgba(124, 58, 237, 0.3);
  }

  @media (max-width: 768px) {
    .dashboard-floating {
      top: auto;
      bottom: 0;
      right: 0;
      left: 0;
      width: 100%;
      flex-direction: row;
      justify-content: center;
      padding: 1rem;
      box-sizing: border-box;
      background: linear-gradient(to top, rgba(15, 23, 42, 0.95), transparent);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      animation: slideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes slideUp {
      from { transform: translateY(50px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .lives-card {
      flex: 0 0 auto;
      padding: 0.4rem 0.8rem;
    }

    .info-grid {
      flex: 1;
      flex-direction: row;
    }

    .stat-card {
      flex: 1;
      padding: 0.4rem 0.8rem;
    }
    
    .combo-indicator {
        display: none;
    }
  }
</style>
