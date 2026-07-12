// Color palette — same as original Canvas version
export const C = {
  accent:  [255, 107, 53]  as const, // orange #FF6B35
  accent2: [99, 179, 237]  as const, // blue   #63B3ED
  gold:    [255, 215, 0]   as const, // gold   #FFD700
  red:     [252, 129, 129] as const, // red    #FC8181
  glass:   [255, 255, 255] as const, // white
};

// Glass pill fill colors (rgba)
export const PILL_COLORS: Record<string, { fill: string; text: string }> = {
  orange:  { fill: 'rgba(255,107,53,0.28)',  text: '#FFFFFF' },
  blue:    { fill: 'rgba(99,179,237,0.25)',   text: '#FFFFFF' },
  gold:    { fill: 'rgba(255,215,0,0.20)',    text: '#FFFFFF' },
  red:     { fill: 'rgba(252,129,129,0.28)',  text: '#FFFFFF' },
  gray:    { fill: 'rgba(120,120,135,0.28)',  text: '#FFFFFF' },
};

// Font sizes per visualHint
export const FS: Record<string, number> = {
  'thesis-card':    60,
  'chapter-tag':    36,
  'quote-box':      48,
  'grid-list':      38,
  'grid-title':     36,
  'split-label':    22,
  'split-value':    32,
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

// Layout positions
export const LAYOUT = {
  thesisCY:   0.10,  // H*0.10 — thesis card
  chapterCY:  0.15,  // H*0.15 — chapter tag
  leftX:      50,    // px from left
  dramaticCY: 0.29,  // dramatic pop
  revealCY:   0.34,  // center reveal
  warningCY:  0.32,  // warning flash
  quoteCY:    0.48,  // quote box (left)
  gridSY:     0.45,  // grid list start Y (left)
  splitCY:    0.47,  // split compare (left)
  subtitleY:  0.62,  // subtitle bottom area
};
