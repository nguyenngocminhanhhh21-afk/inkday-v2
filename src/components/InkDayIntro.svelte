<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { DioramaParticle, IntroMode, SeasonId, TimeOfDay } from '../lib/types';
  import { SEASONS_CATALOG, getGreetingMessage, playGentleIntroChime } from '../lib/greetings';
  import { DIORAMA_H, DIORAMA_W, createSeasonParticles, renderRuralDioramaFrame } from '../lib/ruralDiorama';
  import { pad2 } from '../lib/storage';
  import SketchScene from './SketchScene.svelte';

  interface Props {
    visible: boolean;
    mode: IntroMode;
    season: SeasonId;
    tod: TimeOfDay;
    durationMs?: number;
    soundOn?: boolean;
    onfinish?: () => void;
  }

  let {
    visible = true,
    mode = 'pixel',
    season = 'spring',
    tod = 'day',
    durationMs = 1750,
    soundOn = true,
    onfinish
  }: Props = $props();

  let fadingOut = $state(false);
  let progress = $state(0);
  let canvasEl = $state<HTMLCanvasElement | null>(null);

  let rafId: number | null = null;
  let fadeTimer: number | null = null;
  let particles: DioramaParticle[] = [];
  let elapsedMs = 0;
  let lastTs = 0;

  let meta = $derived(SEASONS_CATALOG[season]);
  let greeting = $derived(getGreetingMessage(season, tod));
  let nowText = $derived.by(() => {
    const d = new Date();
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  });

  function clearLoops(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (fadeTimer !== null) {
      window.clearTimeout(fadeTimer);
      fadeTimer = null;
    }
  }

  function finishIntro(): void {
    if (fadingOut) return;
    fadingOut = true;
    progress = 100;
    fadeTimer = window.setTimeout(() => {
      clearLoops();
      onfinish?.();
    }, 300);
  }

  $effect(() => {
    if (!visible) {
      clearLoops();
      return;
    }
    const preVeil = document.getElementById('inkday-pre-veil');
    if (preVeil) {
      preVeil.classList.add('done');
      window.setTimeout(() => {
        if (preVeil.parentNode) preVeil.parentNode.removeChild(preVeil);
      }, 260);
    }

    fadingOut = false;
    progress = 0;
    elapsedMs = 0;
    lastTs = performance.now();
    particles = createSeasonParticles(season, tod);
    playGentleIntroChime(mode === 'pixel', soundOn);

    const step = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (document.hidden) {
        rafId = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.008, rawDt));
      elapsedMs += dt * 1000;
      progress = Math.min(100, Math.round((elapsedMs / durationMs) * 100));

      if (mode === 'pixel' && canvasEl) {
        const g = canvasEl.getContext('2d');
        if (g) {
          renderRuralDioramaFrame(g, season, tod, elapsedMs / 1000, particles, dt);
        }
      }

      if (elapsedMs >= durationMs) {
        finishIntro();
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      clearLoops();
    };
  });

  onDestroy(() => {
    clearLoops();
  });
</script>

{#if visible}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="intro-backdrop"
    class:pixel-mode={mode === 'pixel'}
    class:night-mode={tod === 'night'}
    class:fading={fadingOut}
    style="--paper-bg: {meta.paperBg}; --accent: {meta.accent}; --wood-dark: {meta.woodDark}; --wood-mid: {meta.woodMid}; --wood-light: {meta.woodLight};"
    onclick={finishIntro}
  >
    <div class="intro-stage">
      <div class="brand-header">
        <span class="brand-pill">{meta.icon} {meta.badge}</span>
        <h1 class="brand-title">INKDAY</h1>
      </div>

      {#if mode === 'pixel'}
        <div class="diorama-wood-frame">
          <canvas
            bind:this={canvasEl}
            width={DIORAMA_W}
            height={DIORAMA_H}
            class="diorama-canvas"
          ></canvas>
        </div>
      {:else}
       <SketchScene {season} timeOfDay={tod === 'sunset' ? 'dusk' : tod} />
      {/if}

      <p class="greeting-box">{greeting}</p>

      <div class="wood-dock-loader" aria-label="Đang mở sổ">
        <span class="dock-ic" aria-hidden="true">🎒</span>
        <span class="dock-ic" aria-hidden="true">📔</span>
        <div class="progress-track">
          <div class="progress-fill" style="width: {progress}%"></div>
        </div>
        <span class="dock-ic" aria-hidden="true">📅</span>
        <span class="dock-ic" aria-hidden="true">🧡</span>
      </div>

      <span class="skip-hint">Chạm bất kỳ đâu để vào sổ ngay ▸</span>
    </div>
  </div>
{/if}

<style>
  .intro-backdrop {
    position: fixed;
    inset: 0;
    z-index: 99990;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
    background: var(--paper-bg);
    color: #3B261C;
    cursor: pointer;
    user-select: none;
    transition: opacity 0.3s ease, transform 0.3s ease;
    font-family: 'Quicksand', sans-serif;
  }
  .intro-backdrop.pixel-mode {
    background: #D9B675;
    background-image:
      linear-gradient(rgba(59, 38, 28, 0.06) 2px, transparent 2px),
      linear-gradient(90deg, rgba(59, 38, 28, 0.06) 2px, transparent 2px);
    background-size: 16px 16px;
    font-family: 'Chakra Petch', monospace;
  }
  .intro-backdrop.pixel-mode.night-mode {
    background: #2C3325;
    color: #FFF6E5;
  }
  .intro-backdrop.fading {
    opacity: 0;
    transform: scale(1.025);
    pointer-events: none;
  }

  .intro-stage {
    width: 100%;
    max-width: 380px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
  }

  .brand-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .brand-pill {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.8px;
    padding: 3px 11px;
    border-radius: 999px;
    border: 2px solid var(--wood-dark);
    background: #FFF6E5;
    color: var(--wood-dark);
    box-shadow: 0 2px 0 var(--wood-dark);
  }
  .pixel-mode .brand-pill {
    border-radius: 6px;
    font-family: 'VT323', monospace;
    font-size: 17px;
    padding: 1px 10px;
  }

  .brand-title {
    margin: 0;
    font-size: 32px;
    font-weight: 900;
    letter-spacing: 2px;
    color: var(--wood-dark);
    line-height: 1;
  }
  .pixel-mode .brand-title {
    font-family: 'VT323', monospace;
    font-size: 44px;
    color: #FFF6E5;
    text-shadow: 3px 3px 0 #3B261C, -1px -1px 0 #3B261C, 1px -1px 0 #3B261C, -1px 1px 0 #3B261C;
  }

  .diorama-wood-frame {
    width: 100%;
    max-width: 344px;
    padding: 7px;
    border-radius: 10px;
    border: 3px solid #3B261C;
    background: linear-gradient(180deg, #D9A76C 0%, #B47B44 100%);
    box-shadow:
      inset 0 2px 0 #F5D5A6,
      inset 0 -3px 0 #7C4F28,
      0 0 0 2.5px #FFF6E5,
      0 6px 0 2.5px rgba(59, 38, 28, 0.85);
  }
  .diorama-canvas {
    width: 100%;
    height: auto;
    aspect-ratio: 160 / 112;
    display: block;
    border: 2.5px solid #3B261C;
    border-radius: 4px;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
  }

  .greeting-box {
    margin: 0;
    width: 100%;
    max-width: 344px;
    padding: 9px 12px;
    border-radius: 12px;
    border: 2.4px solid #3B261C;
    background: #FFF9EE;
    color: #3B261C;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.4;
    box-shadow: 0 3px 0 rgba(59, 38, 28, 0.35);
  }
  .pixel-mode .greeting-box {
    border-radius: 8px;
    box-shadow: inset 0 -2px 0 #E8D5B0, 0 0 0 2px #FFFDF8, 0 4px 0 2px #3B261C;
  }

  .wood-dock-loader {
    width: 100%;
    max-width: 344px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 11px;
    border-radius: 12px;
    border: 2.8px solid #3B261C;
    background: linear-gradient(180deg, #D49E66 0%, #B57D46 58%, #986332 100%);
    box-shadow:
      inset 0 2px 0 #F2CB99,
      inset 0 -2px 0 #6B4220,
      0 4px 0 rgba(59, 38, 28, 0.5);
  }
  .dock-ic {
    font-size: 16px;
    line-height: 1;
    filter: drop-shadow(0 1.5px 0 #3B261C);
  }
  .progress-track {
    flex: 1;
    height: 11px;
    border-radius: 5px;
    border: 2px solid #3B261C;
    background: #4E3122;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    background: linear-gradient(180deg, #B5E673 0%, #7CC443 55%, #559430 100%);
    transition: width 0.08s linear;
  }

  .skip-hint {
    font-size: 11.5px;
    font-weight: 700;
    opacity: 0.78;
    letter-spacing: 0.3px;
  }
</style>
