import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS, PAD } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { resolveTheme } from '../lib/theme';
import { GlassPill } from './GlassPill';

interface Props { kw: Keyword; }

export const ChapterTag: React.FC<Props> = ({ kw }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;

  const exitP = exitProgress(frame, kw, fps, 0.25);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  const fs = FS['chapter-tag'];
  const pad = PAD['chapter-tag'];
  const cy = height * LAYOUT.chapterCY;
  const exitOffsetY = exitP < 1 ? (1 - exitP) * -8 : 0;
  const theme = resolveTheme(kw, 'blue');

  return (
    <div
      style={{
        position: 'absolute',
        top: cy + exitOffsetY + ent.driftY,
        left: `calc(50% + ${ent.driftX}px)`,
        transform: `translate(-50%, -50%) scale(${ent.scale})`,
        opacity: alpha,
        zIndex: 5,
      }}
    >
      <GlassPill
        fill={theme.panelFill}
        borderColor={theme.panelBorder}
        textColor={theme.text}
        padX={pad.x}
        padY={pad.y}
      >
        <span
          style={{
            fontFamily: HINT_FONT['chapter-tag'],
            fontWeight: HINT_WEIGHT['chapter-tag'],
            fontSize: fs,
            color: theme.primary,
            lineHeight: 1,
            whiteSpace: 'nowrap',
            textShadow: '0 2px 8px rgba(0,0,0,0.55)',
          }}
        >
          {kw.text}
        </span>
      </GlassPill>
    </div>
  );
};
