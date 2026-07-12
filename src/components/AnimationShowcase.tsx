// Simple single-keyword renderer for browsing animations one by one
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Keyword, Segment } from '../lib/types';
import { BackgroundVideo } from './BackgroundVideo';
import { ThesisCard } from './ThesisCard';
import { ChapterTag } from './ChapterTag';
import { QuoteBox } from './QuoteBox';
import { GridList } from './GridList';
import { SplitCompare } from './SplitCompare';
import { StateShift } from './StateShift';
import { DramaticPop } from './DramaticPop';
import { CenterReveal } from './CenterReveal';
import { WarningFlash } from './WarningFlash';

interface Props {
  label: string;
  kw: Keyword;
  segments: Segment[];
}

export const AnimationShowcase: React.FC<Props> = ({ label, kw, segments }) => {
  const { width, height } = useVideoConfig();

  const renderKw = () => {
    switch (kw.visualHint) {
      case 'thesis-card':   return <ThesisCard kw={kw} />;
      case 'chapter-tag':   return <ChapterTag kw={kw} />;
      case 'quote-box':     return <QuoteBox kw={kw} />;
      case 'grid-list':     return <GridList kw={kw} />;
      case 'split-compare': return <SplitCompare kw={kw} />;
      case 'state-shift':   return <StateShift kw={kw} />;
      case 'dramatic-pop':  return <DramaticPop kw={kw} />;
      case 'center-reveal': return <CenterReveal kw={kw} />;
      case 'warning-flash': return <WarningFlash kw={kw} />;
      default: return null;
    }
  };

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: '#0a0a14' }}>
      {/* Dark gradient bg (no video for showcase) */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #08080d 0%, #0f0f19 45%, #0a0a14 100%)' }} />

      {/* Label overlay — top left */}
      <div style={{
        position: 'absolute', top: 20, left: 20,
        color: 'rgba(255,255,255,0.5)', fontSize: 18,
        fontFamily: 'sans-serif', zIndex: 100,
      }}>
        {label}
      </div>

      {/* The animation */}
      {renderKw()}
    </div>
  );
};
