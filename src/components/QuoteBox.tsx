import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS, PAD } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { GlassPill } from './GlassPill';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; offset?: number; }

export const QuoteBox: React.FC<Props> = ({ kw, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();
  const localFrame = frame - fps * kw.start;

  const exitP = exitProgress(frame, kw, fps, 0.30);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  let fs = FS['quote-box'];
  const pad = PAD['quote-box'];
  const font = HINT_FONT['quote-box'];
  const weight = HINT_WEIGHT['quote-box'];
  const cy = height * LAYOUT.quoteCY + offset;
  const exitScaleY = exitP < 1 ? Math.max(0.01, exitP) : 1;
  const theme = resolveTheme(kw, 'orange');
  const maxTextW = width * 0.78;
  const textW = measureText({ text: kw.text, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  if (textW > maxTextW) {
    fs = Math.max(28, Math.floor(fs * (maxTextW / textW)));
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.leftX + ent.driftX,
        top: cy + ent.driftY,
        transform: `translateY(-50%) scale(${ent.scale}) scaleY(${exitScaleY})`,
        transformOrigin: 'left center',
        opacity: alpha,
      }}
    >
      {/* Left gold accent */}
      <div
        style={{
          position: 'absolute',
          left: -14,
          top: '10%',
          bottom: '10%',
          width: 3,
          background: `linear-gradient(180deg, ${theme.primary}, rgba(255,255,255,0.10))`,
          borderRadius: 1,
        }}
      />
      <GlassPill
        fill={theme.panelFill}
        borderColor={theme.panelBorder}
        textColor={theme.text}
        padX={pad.x}
        padY={pad.y}
      >
        <span
          style={{
            fontFamily: font,
            fontWeight: weight,
            fontSize: fs,
            lineHeight: 1,
            color: theme.text,
            textShadow: '0 2px 10px rgba(0,0,0,0.66)',
            whiteSpace: 'nowrap',
          }}
        >
          {kw.text}
        </span>
      </GlassPill>
    </div>
  );
};
