import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { VideoProps } from './lib/types';
import { toFrame } from './lib/timing';
import { BackgroundVideo } from './components/BackgroundVideo';
import { ThesisCard } from './components/ThesisCard';
import { QuoteBox } from './components/QuoteBox';
import { GridList } from './components/GridList';
import { SplitCompare } from './components/SplitCompare';
import { StateShift } from './components/StateShift';
import { DramaticPop } from './components/DramaticPop';
import { CenterReveal } from './components/CenterReveal';
import { WarningFlash } from './components/WarningFlash';
import { Subtitle } from './components/Subtitle';
import { SFXGroup } from './components/SFX';
import { VisualInset } from './components/VisualInset';
import type { SfxProps } from './components/SFX';
import type { Keyword } from './lib/types';

const leftKey = (kw: Keyword) => `${kw.visualHint}|${kw.start}|${kw.end}|${kw.text}`;

function estimateLeftBlockHeight(kw: Keyword): number {
  switch (kw.visualHint) {
    case 'grid-list':
      return 130 + Math.max(1, kw.items?.length || 0) * 82;
    case 'split-compare':
      return 236;
    case 'quote-box':
    default:
      return 128;
  }
}

export const KeywordMotionVideo: React.FC<VideoProps> = ({ segments = [], keywords = [], bgVideo }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  if (!segments.length && !keywords.length) {
    return (
      <div
        style={{
          width,
          height,
          background: '#0a0a14',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#888',
          fontSize: 36,
          fontFamily: 'sans-serif',
        }}
      >
        请在 Props 里传入 segments + keywords
      </div>
    );
  }

  const topHints = new Set(['thesis-card']);
  const leftHints = new Set(['quote-box', 'grid-list', 'split-compare']);

  const activeSeg = segments.find((s) => {
    const startF = toFrame(s.start, fps);
    const endF = toFrame(s.end, fps);
    return frame >= startF && frame <= endF;
  });

  const activeKws = keywords.filter((k) => {
    const startF = toFrame(k.start, fps);
    const endF = toFrame(k.end, fps);
    return frame >= startF && frame <= endF;
  });

  const topKws = activeKws.filter((k) => topHints.has(k.visualHint));
  const leftKws = activeKws.filter((k) => leftHints.has(k.visualHint));
  const centerKws = activeKws.filter((k) => !topHints.has(k.visualHint) && !leftHints.has(k.visualHint));
  const visualInsetKws = activeKws.filter((k) => k.visualInset).sort((a, b) => b.start - a.start);

  // Dynamic left-lane stacking to avoid pill/list overlap when multiple left templates are active.
  const leftOffsetMap = new Map<string, number>();
  let leftCursor = 0;
  for (const kw of leftKws.slice(0, 2)) {
    leftOffsetMap.set(leftKey(kw), leftCursor);
    leftCursor += estimateLeftBlockHeight(kw) + 24;
  }

  const renderKeyword = (kw: typeof activeKws[number]) => {
    const kwSafe = {
      ...kw,
      text: kw.text.replace(/\s+/g, ' ').trim(),
      items: kw.items?.map((it) => ({
        ...it,
        label: it.label.replace(/\s+/g, ' ').trim(),
        value: it.value.replace(/\s+/g, ' ').trim(),
      })),
    };
    let leftOffset = 0;
    if (leftHints.has(kw.visualHint)) {
      leftOffset = leftOffsetMap.get(leftKey(kw)) ?? 0;
    }

    switch (kw.visualHint) {
      case 'thesis-card':
        return <ThesisCard key={kw.text + kw.start} kw={kwSafe} />;
      case 'quote-box':
        return <QuoteBox key={kw.text + kw.start} kw={kwSafe} offset={leftOffset} />;
      case 'grid-list':
        return <GridList key={kw.text + kw.start} kw={kwSafe} offset={leftOffset} />;
      case 'split-compare':
        return <SplitCompare key={kw.text + kw.start} kw={kwSafe} offset={leftOffset} />;
      case 'state-shift':
        return <StateShift key={kw.text + kw.start} kw={kwSafe} />;
      case 'dramatic-pop':
        return <DramaticPop key={kw.text + kw.start} kw={kwSafe} />;
      case 'center-reveal':
        return <CenterReveal key={kw.text + kw.start} kw={kwSafe} />;
      case 'warning-flash':
        return <WarningFlash key={kw.text + kw.start} kw={kwSafe} />;
      default:
        return null;
    }
  };

  const sfxSounds: SfxProps[] = [];
  for (const kw of keywords) {
    const baseFrame = toFrame(kw.start, fps);
    switch (kw.visualHint) {
      case 'thesis-card':
        sfxSounds.push({ name: 'ding', frame: baseFrame, volume: 0.72 });
        break;
      case 'quote-box':
        sfxSounds.push({ name: 'click', frame: baseFrame, volume: 0.62 });
        break;
      case 'grid-list':
        sfxSounds.push({ name: 'whoosh', frame: baseFrame, volume: 0.72 });
        (kw.items || []).forEach((it, idx) => {
          sfxSounds.push({
            name: 'pop',
            frame: toFrame(it.start != null ? it.start : kw.start + 0.28 + idx * 0.25, fps),
            volume: 0.66,
          });
        });
        break;
      case 'split-compare':
        sfxSounds.push({ name: 'whoosh', frame: baseFrame, volume: 0.72 });
        if (kw.items?.[1]?.start != null) {
          sfxSounds.push({ name: 'ding', frame: toFrame(kw.items[1].start, fps), volume: 0.68 });
        }
        break;
      case 'state-shift':
        sfxSounds.push({ name: 'whoosh', frame: baseFrame, volume: 0.84 });
        if (kw.items?.[1]?.start != null) {
          sfxSounds.push({ name: 'click', frame: toFrame(Math.max(kw.start, kw.items[1].start - 0.08), fps), volume: 0.72 });
          sfxSounds.push({ name: 'impact', frame: toFrame(kw.items[1].start, fps), volume: 0.94 });
        }
        break;
      case 'dramatic-pop':
        sfxSounds.push({ name: 'impact', frame: baseFrame, volume: 0.92 });
        break;
      case 'center-reveal':
        sfxSounds.push({ name: 'swoosh', frame: baseFrame, volume: 0.78 });
        break;
      case 'warning-flash':
        sfxSounds.push({ name: 'impact', frame: baseFrame, volume: 0.88 });
        break;
      default:
        break;
    }

    if (kw.visualInset) {
      sfxSounds.push({ name: 'swoosh', frame: baseFrame + Math.round(fps * 0.04), volume: 0.46 });
    }
  }

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: '#0a0a14' }}>
      <BackgroundVideo src={bgVideo} />

      {topKws.map(renderKeyword)}
      {visualInsetKws.slice(0, 1).map((kw) => <VisualInset key={`inset-${kw.text}-${kw.start}`} kw={kw} />)}
      {leftKws.slice(0, 2).map(renderKeyword)}
      {centerKws.slice(0, 1).map(renderKeyword)}

      {activeSeg && <Subtitle segment={activeSeg} />}
      <SFXGroup sounds={sfxSounds} />
    </div>
  );
};
