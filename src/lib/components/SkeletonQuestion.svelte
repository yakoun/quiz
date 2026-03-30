<!-- 
  ════════════════════════
  SKELETON QUESTION
  Effet de chargement pulse
  ════════════════════════
-->
<div class="skeleton-q">
  <div class="top-row">
    <div class="pill pulse"></div>
    <div class="circle pulse"></div>
  </div>
  
  <div class="track pulse"></div>
  
  <div class="meta pulse"></div>
  
  <div class="title pulse"></div>
  <div class="title-sub pulse"></div>
  
  <div class="options">
    <div class="opt pulse"></div>
    <div class="opt pulse"></div>
    <div class="opt pulse"></div>
    <div class="opt pulse"></div>
  </div>
</div>

<style>
  .skeleton-q { width: 100%; display: flex; flex-direction: column; gap: 1.25rem; }
  
  .pulse {
    background: linear-gradient(90deg, var(--q-surface2) 25%, var(--q-border) 50%, var(--q-surface2) 75%);
    background-size: 200% 100%;
    animation: skeletonPulse 1.5s infinite linear;
    border-radius: var(--q-radius-md);
  }

  @keyframes skeletonPulse {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .top-row { display: flex; justify-content: space-between; align-items: center; }
  .pill    { width: 80px; height: 32px; border-radius: 99px; }
  .circle  { width: 44px; height: 44px; border-radius: 50%; }

  .track   { width: 100%; height: 4px; border-radius: 99px; }
  
  .meta    { width: 140px; height: 24px; border-radius: 99px; }

  .title   { width: 100%; height: 28px; }
  .title-sub { width: 60%; height: 28px; }

  .options { display: flex; flex-direction: column; gap: 0.75rem; }
  .opt     { width: 100%; height: 56px; }
</style>
