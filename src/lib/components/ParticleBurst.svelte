<script>
  /**
   * ════════════════════
   * PARTICLE BURST
   * Confettis CSS purs
   * ════════════════════
   */
  let particles = $state([]);

  export const burst = (x, y) => {
    const colors = ['#5b5ef6','#a855f7','#10b981','#f59e0b','#ec4899','#06b6d4'];
    const count  = 14;
    const now    = Date.now();

    const newParticles = Array.from({ length: count }, (_, i) => ({
      id:    `${now}-${i}`,
      x,
      y,
      color: colors[i % colors.length],
      angle: (360 / count) * i,
      dist:  40 + Math.random() * 60,
      size:  4 + Math.random() * 5,
      shape: Math.random() > 0.5 ? 'circle' : 'square',
    }));

    particles = [...particles, ...newParticles];

    setTimeout(() => {
      particles = particles.filter(p => !newParticles.find(n => n.id === p.id));
    }, 900);
  };
</script>

<!-- Rendu des particules en haut de l'arbre DOM -->
{#each particles as p (p.id)}
  <div
    class="particle {p.shape}"
    style="
      --x: {p.x}px; --y: {p.y}px;
      --dx: {Math.cos(p.angle * Math.PI / 180) * p.dist}px;
      --dy: {Math.sin(p.angle * Math.PI / 180) * p.dist}px;
      --size: {p.size}px;
      --color: {p.color};
    "
  ></div>
{/each}

<style>
  .particle {
    position: fixed;
    left: var(--x);
    top: var(--y);
    width: var(--size);
    height: var(--size);
    background: var(--color);
    pointer-events: none;
    z-index: 9999;
    animation: particleFly 0.85s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  }
  .circle { border-radius: 50%; }
  .square { border-radius: 2px; transform: rotate(45deg); }

  @keyframes particleFly {
    0%   { transform: translate(0, 0) scale(1); opacity: 1; }
    60%  { opacity: 0.8; }
    100% {
      transform: translate(var(--dx), var(--dy)) scale(0);
      opacity: 0;
    }
  }
</style>
