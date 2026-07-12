// Keyword type from kw.json
export type VisualHint =
  | 'thesis-card'
  | 'chapter-tag'
  | 'quote-box'
  | 'grid-list'
  | 'split-compare'
  | 'state-shift'
  | 'dramatic-pop'
  | 'center-reveal'
  | 'warning-flash';

export type KeywordTheme = 'orange' | 'blue' | 'green' | 'red' | 'gold' | 'neutral';

export interface KeyItem {
  label: string;
  value: string;
  start?: number; // per-item speech timestamp; if omitted, uses stagger from parent
}

export interface Keyword {
  text: string;
  start: number;
  end: number;
  visualHint: VisualHint;
  items?: KeyItem[];
  entrance?: string; // override entrance animation from registry
  theme?: KeywordTheme;
  accentTheme?: KeywordTheme;
  punch?: boolean; // no plate style for explosive keyword
  visualInset?: {
    kind:
      | 'paper'
      | 'surgery'
      | 'bottom-up'
      | 'execution-explanation'
      | 'result-loop'
      | 'mechanism-graph'
      | 'counter-relation';
    anchor?: 'top-left' | 'top-right' | 'mid-left' | 'mid-right' | 'lower-left' | 'lower-right';
    caption?: string;
    opacity?: number;
  };
}

export interface Segment {
  start: number;
  end: number;
  text: string;
}

export interface VideoProps {
  segments: Segment[];
  keywords: Keyword[];
  bgVideo: string | null;
}
