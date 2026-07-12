import type { Keyword, KeywordTheme } from './types';

export interface ThemeColors {
  primary: string;
  accent: string;
  panelFill: string;
  panelBorder: string;
  text: string;
}

const THEME_MAP: Record<KeywordTheme, ThemeColors> = {
  orange: {
    primary: '#FF8A3D',
    accent: '#63B3ED',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(255,138,61,0.38)',
    text: '#FFFFFF',
  },
  blue: {
    primary: '#63B3ED',
    accent: '#F43F5E',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(99,179,237,0.38)',
    text: '#FFFFFF',
  },
  green: {
    primary: '#34D399',
    accent: '#FF8A3D',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(52,211,153,0.38)',
    text: '#FFFFFF',
  },
  red: {
    primary: '#F43F5E',
    accent: '#FFD700',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(244,63,94,0.40)',
    text: '#FFFFFF',
  },
  gold: {
    primary: '#FFD700',
    accent: '#63B3ED',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(255,215,0,0.38)',
    text: '#FFFFFF',
  },
  neutral: {
    primary: '#FFFFFF',
    accent: '#63B3ED',
    panelFill: 'rgba(9,14,22,0.24)',
    panelBorder: 'rgba(255,255,255,0.24)',
    text: '#FFFFFF',
  },
};

export const DEFAULT_THEME: KeywordTheme = 'neutral';

export function resolveTheme(kw: Keyword, fallback: KeywordTheme = DEFAULT_THEME): ThemeColors {
  const theme = kw.theme || fallback;
  const accentTheme = kw.accentTheme || null;
  const base = THEME_MAP[theme] || THEME_MAP.neutral;
  if (!accentTheme || !THEME_MAP[accentTheme]) return base;
  return { ...base, accent: THEME_MAP[accentTheme].primary };
}

