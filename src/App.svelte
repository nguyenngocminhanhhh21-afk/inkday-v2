<script lang="ts">
  import InkDayIntro from './components/InkDayIntro.svelte';
  import { SEASONS_CATALOG } from './lib/greetings';
  import {
    detectAppMode,
    detectCurrentSeason,
    detectTimeOfDay,
    isHostSoundMuted,
    loadIntroSettings,
    markIntroSeen,
    saveIntroSettings,
    shouldShowIntro
  } from './lib/storage';
  import type { IntroFrequency, IntroMode, SeasonId, TimeOfDay } from './lib/types';

  let settings = $state(loadIntroSettings());
  let mode = $state<IntroMode>(detectAppMode());
  let season = $state<SeasonId>(detectCurrentSeason());
  let tod = $state<TimeOfDay>(detectTimeOfDay());
  let showIntro = $state(shouldShowIntro(settings));

  const seasonsList: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
  const freqOptions: Array<{ id: IntroFrequency; label: string }> = [
    { id: 'daily', label: '1 lần / ngày (Khuyên dùng)' },
    { id: 'session', label: '1 lần / phiên mở tab' },
    { id: 'always', label: 'Luôn phát khi tải lại' },
    { id: 'off', label: 'Tắt Intro' }
  ];

  function handleIntroFinish(): void {
    showIntro = false;
    settings = markIntroSeen(settings);
  }

  function replayIntro(nextSeason?: SeasonId, nextMode?: IntroMode, nextTod?: TimeOfDay): void {
    if (nextSeason) season = nextSeason;
    if (nextMode) mode = nextMode;
    if (nextTod) tod = nextTod;
    showIntro = true;
  }

  function updateFrequency(freq: IntroFrequency): void {
    settings = { ...settings, frequency: freq };
    saveIntroSettings(settings);
  }

  function toggleSound(): void {
    settings = { ...settings, soundOn: !settings.soundOn };
    saveIntroSettings(settings);
  }
</script>

<InkDayIntro
  visible={showIntro}
  {mode}
  {season}
  {tod}
  durationMs={settings.durationMs}
  soundOn={settings.soundOn && !isHostSoundMuted()}
  onfinish={handleIntroFinish}
/>

<main class="demo-shell">
  <header class="demo-card header-card">
    <div class="eyebrow">INKDAY × SVELTE 5 + VITE + TYPESCRIPT</div>
    <h2>🎬 Bộ Khung Intro 4 Mùa Đồng Quê</h2>
    <p class="desc">
      Tự đồng bộ 2 phong cách (<b>Pixel 16-Bit Đồng Quê</b> &amp; <b>Nét Vẽ Tay</b>), đổi cảnh theo <b>4 Mùa + Giờ thực</b> với <b>Shiba &amp; Bé Hải Cẩu</b>, chạm bất kỳ đâu để bỏ qua tức thì.
    </p>
  </header>

  <section class="demo-card">
    <h3>1. Xem thử nhanh 4 Mùa × 2 Phong Cách</h3>
    <div class="btn-row">
      <button type="button" class:active={mode === 'pixel'} onclick={() => (mode = 'pixel')}>
        🐾 Pixel Đồng Quê 16-Bit
      </button>
      <button type="button" class:active={mode === 'sketch'} onclick={() => (mode = 'sketch')}>
        ✏️ Nét Vẽ Tay Sổ Tay
      </button>
    </div>

    <div class="btn-row">
      {#each seasonsList as s}
        <button type="button" class:active={season === s} onclick={() => replayIntro(s)}>
          {SEASONS_CATALOG[s].icon} {SEASONS_CATALOG[s].viName}
        </button>
      {/each}
    </div>

    <div class="btn-row">
      <button type="button" class:active={tod === 'day'} onclick={() => replayIntro(season, mode, 'day')}>☀️ Ban ngày</button>
      <button type="button" class:active={tod === 'sunset'} onclick={() => replayIntro(season, mode, 'sunset')}>🌇 Hoàng hôn</button>
      <button type="button" class:active={tod === 'night'} onclick={() => replayIntro(season, mode, 'night')}>🌙 Ban đêm (Đom đóm/Đèn)</button>
    </div>

    <button type="button" class="play-cta" onclick={() => replayIntro()}>
      ▶ Phát lại Intro ngay ({SEASONS_CATALOG[season].icon} {SEASONS_CATALOG[season].viName})
    </button>
  </section>

  <section class="demo-card">
    <h3>2. Cài đặt tần suất chạy (Không gây phiền khi vội)</h3>
    <div class="btn-row">
      {#each freqOptions as f}
        <button type="button" class:active={settings.frequency === f.id} onclick={() => updateFrequency(f.id)}>
          {f.label}
        </button>
      {/each}
    </div>
    <div class="toggle-line">
      <span>🔔 Chuông mở sổ dịu nhẹ</span>
      <button type="button" class:active={settings.soundOn} onclick={toggleSound}>
        {settings.soundOn ? 'ĐANG BẬT' : 'ĐANG TẮT'}
      </button>
    </div>
  </section>
</main>

<style>
  .demo-shell {
    max-width: 560px;
    margin: 0 auto;
    padding: 20px 14px 40px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .demo-card {
    background: #FFFDF8;
    border: 2.5px solid #3B261C;
    border-radius: 16px;
    padding: 16px;
    box-shadow: 4px 4px 0 #3B261C;
  }
  .header-card {
    background: linear-gradient(160deg, #FFF7E2 0%, #FFE9F0 100%);
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #B45309;
    margin-bottom: 4px;
  }
  h2 { margin: 0 0 6px; font-size: 21px; }
  h3 { margin: 0 0 10px; font-size: 15px; }
  .desc { margin: 0; font-size: 13.5px; line-height: 1.5; color: #5C4334; }
  .btn-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }
  button {
    font-family: 'Quicksand', sans-serif;
    font-size: 13px;
    font-weight: 800;
    padding: 7px 12px;
    border-radius: 10px;
    border: 2px solid #3B261C;
    background: #FFF6E5;
    color: #3B261C;
    cursor: pointer;
    box-shadow: 2px 2px 0 #3B261C;
    transition: transform 0.1s ease;
  }
  button:active { transform: translate(2px, 2px); box-shadow: none; }
  button.active {
    background: #7CC443;
    color: #FFFFFF;
    text-shadow: 1px 1px 0 #3B261C;
  }
  .play-cta {
    width: 100%;
    padding: 11px;
    font-size: 15px;
    background: #E86A58;
    color: #FFFFFF;
    text-shadow: 1px 1px 0 #3B261C;
  }
  .toggle-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 700;
    font-size: 13.5px;
    padding-top: 6px;
    border-top: 1.5px dashed rgba(59, 38, 28, 0.2);
  }
</style>
