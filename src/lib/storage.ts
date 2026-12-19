import type { IntroMode, IntroSettings, SeasonId, TimeOfDay } from './types';

const INTRO_CFG_KEY = 'inkday_intro_v1';
const INTRO_SESSION_KEY = 'inkday_intro_seen_session';
const PIXEL_CFG_KEY = 'inkday_pixel_cfg_v1';
const SEASONS_CFG_KEY = 'inkday_seasons_v1';

export const DEFAULT_INTRO_SETTINGS: IntroSettings = {
  frequency: 'daily',
  lastSeenDay: '',
  durationMs: 1750,
  soundOn: true
};

export function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

export function getTodayKey(date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function loadIntroSettings(): IntroSettings {
  try {
    const raw = localStorage.getItem(INTRO_CFG_KEY);
    if (!raw) return { ...DEFAULT_INTRO_SETTINGS };
    const parsed = JSON.parse(raw);
    const merged: IntroSettings = {
      ...DEFAULT_INTRO_SETTINGS,
      ...(parsed && typeof parsed === 'object' ? parsed : {})
    };
    if (!['daily', 'session', 'always', 'off'].includes(merged.frequency)) {
      merged.frequency = 'daily';
    }
    return merged;
  } catch {
    return { ...DEFAULT_INTRO_SETTINGS };
  }
}

export function saveIntroSettings(cfg: IntroSettings): void {
  try {
    localStorage.setItem(INTRO_CFG_KEY, JSON.stringify(cfg));
  } catch {
    // Storage unavailable
  }
}

export function shouldShowIntro(cfg: IntroSettings): boolean {
  if (cfg.frequency === 'off') return false;
  if (cfg.frequency === 'always') return true;
  if (cfg.frequency === 'session') {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  }
  return cfg.lastSeenDay !== getTodayKey();
}

export function markIntroSeen(cfg: IntroSettings): IntroSettings {
  const next: IntroSettings = { ...cfg, lastSeenDay: getTodayKey() };
  saveIntroSettings(next);
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore
  }
  return next;
}

export function detectAppMode(): IntroMode {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('px-mode')) {
    return 'pixel';
  }
  try {
    const raw = localStorage.getItem(PIXEL_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.mode === 'auto' || parsed.mode === 'tamagotchi')) {
        return 'pixel';
      }
    }
  } catch {
    // Ignore
  }
  return 'sketch';
}

export function detectCurrentSeason(): SeasonId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-season');
    if (attr === 'spring' || attr === 'summer' || attr === 'autumn' || attr === 'winter') {
      return attr;
    }
  }
  try {
    const raw = localStorage.getItem(SEASONS_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const s = parsed && (parsed.manualSeason || parsed.season || parsed.activeSeason);
      if (s === 'spring' || s === 'summer' || s === 'autumn' || s === 'winter') {
        return s;
      }
    }
  } catch {
    // Ignore
  }
  const m = new Date().getMonth() + 1;
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function detectTimeOfDay(date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 19 || h < 5) return 'night';
  if (h >= 16 && h < 19) return 'sunset';
  return 'day';
}

export function isHostSoundMuted(): boolean {
  try {
    const raw = localStorage.getItem('inkday_state_v1') || localStorage.getItem('inkday_state');
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.sound === false) return true;
    }
  } catch {
    // Ignore
  }
  return false;
}
