import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Load all fonts before rendering. Called from calculateMetadata.
export async function loadAllFonts() {
  await Promise.all([
    loadFont({
      family: 'Songti SC',
      url: staticFile('fonts/SongtiSC-Black.ttf'),
      weight: '900',
    }),
    loadFont({
      family: 'Songti SC',
      url: staticFile('fonts/SongtiSC-Regular.ttf'),
      weight: '400',
    }),
    loadFont({
      family: 'Heiti SC',
      url: staticFile('fonts/STHeitiSC-Medium.ttf'),
      weight: '700',
    }),
  ]);
}

// Font families per visualHint
export const HINT_FONT: Record<string, string> = {
  'thesis-card':    '"Songti SC", serif',
  'chapter-tag':    '"PingFang SC", "Hiragino Sans GB", "Heiti SC", sans-serif',
  'quote-box':      '"Songti SC", serif',
  'grid-list':      '"PingFang SC", "Hiragino Sans GB", "Heiti SC", sans-serif',
  'split-compare':  '"Songti SC", serif',
  'dramatic-pop':   '"Songti SC", serif',
  'center-reveal':  '"Songti SC", serif',
  'warning-flash':  '"Songti SC", serif',
  'subtitle':       '"PingFang SC", "Hiragino Sans GB", "Heiti SC", sans-serif',
};

// Font sizes per visualHint
export const FS: Record<string, number> = {
  'thesis-card':    60,
  'chapter-tag':    36,
  'quote-box':      40,
  'grid-list':      32,
  'grid-title':     30,
  'split-label':    20,
  'split-value':    28,
  'dramatic-pop':   120,
  'center-reveal':  80,
  'warning-flash':  64,
  'subtitle':       42,
};

// Padding (per design law: padX >= 0.6*fs, padY >= 0.5*fs)
export const PAD: Record<string, { x: number; y: number }> = {
  'chapter-tag':    { x: 36, y: 20 },
  'quote-box':      { x: 40, y: 28 },
  'dramatic-pop':   { x: 56, y: 40 },
  'center-reveal':  { x: 52, y: 36 },
  'warning-flash':  { x: 48, y: 32 },
};

// Font weight per visualHint (always bold/heavy)
export const HINT_WEIGHT: Record<string, number> = {
  'thesis-card':    900,
  'chapter-tag':    700,
  'quote-box':      900,
  'grid-list':      700,
  'split-compare':  900,
  'dramatic-pop':   900,
  'center-reveal':  900,
  'warning-flash':  900,
  'subtitle':       700,
};
