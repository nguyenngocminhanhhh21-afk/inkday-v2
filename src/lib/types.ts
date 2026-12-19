export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type IntroMode = 'pixel' | 'sketch';
export type IntroFrequency = 'daily' | 'session' | 'always' | 'off';
export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface IntroSettings {
  frequency: IntroFrequency;
  lastSeenDay: string;
  durationMs: number;
  soundOn: boolean;
}

export interface SeasonThemeMeta {
  id: SeasonId;
  viName: string;
  badge: string;
  icon: string;
  paperBg: string;
  accent: string;
  accentSoft: string;
  woodDark: string;
  woodMid: string;
  woodLight: string;
  caption: string;
}

export interface DioramaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}
