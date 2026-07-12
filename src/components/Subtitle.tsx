import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Segment } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';

interface SubtitleProps {
  segment: Segment;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function fitFontSize(line: string, maxWidth: number, fontFamily: string, fontWeight: number): number {
  const maxFs = FS.subtitle + 8;
  const minFs = FS.subtitle - 8;

  for (let fs = maxFs; fs >= minFs; fs -= 2) {
    const m = measureText({
      text: line,
      fontFamily,
      fontSize: fs,
      fontWeight: String(fontWeight),
    });
    if (m.width <= maxWidth) return fs;
  }

  return minFs;
}

export const Subtitle: React.FC<SubtitleProps> = ({ segment }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const dur = segment.end - segment.start;
  const elapsed = frame / fps;
  const relTime = elapsed - segment.start;
  const enterDur = 0.16;
  const exitDur = 0.2;

  const inP = clamp(relTime / enterDur, 0, 1);
  const outP = clamp((dur - relTime) / exitDur, 0, 1);
  const inAlpha = 1 - Math.pow(1 - inP, 3);
  const outAlpha = Math.pow(outP, 0.75);
  const alpha = inAlpha * outAlpha;
  if (alpha < 0.01) return null;

  const driftY = (1 - inAlpha) * 8;

  const rawText = segment.text.replace(/\s+/g, ' ').trim();
  const line = rawText;
  const font = HINT_FONT.subtitle;
  const weight = HINT_WEIGHT.subtitle;
  const maxW = width * 0.84;
  const fontSize = fitFontSize(line, maxW, font, weight);
  const lineHeight = 1.22;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '25%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity: alpha,
        transform: `translateY(${driftY}px)`,
      }}
    >
      <p
        style={{
          maxWidth: maxW,
          fontFamily: font,
          fontWeight: weight,
          fontSize,
          color: '#FFFFFF',
          textShadow: '0 3px 10px rgba(0,0,0,0.92), 0 1px 2px rgba(0,0,0,0.98)',
          textAlign: 'center',
          lineHeight,
          letterSpacing: 1,
          textRendering: 'geometricPrecision',
          WebkitFontSmoothing: 'antialiased',
          margin: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {line}
      </p>
    </div>
  );
};
