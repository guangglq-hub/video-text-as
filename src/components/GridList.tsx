import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { GlassPill } from './GlassPill';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; offset?: number; }

export const GridList: React.FC<Props> = ({ kw, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;
  const items = kw.items || [];
  if (items.length === 0) return null;

  const exitP = exitProgress(frame, kw, fps, 0.25);
  const rowH = 82;
  const labelFS = FS['grid-list'];
  const titleFS = FS['grid-title'];
  const font = HINT_FONT['grid-list'];
  const weight = HINT_WEIGHT['grid-list'];
  const startY = height * LAYOUT.gridSY + offset;
  const titleTop = startY - 112;
  const titlePH = 56;
  const firstItemY = startY + 56;
  const theme = resolveTheme(kw, 'blue');

  // Title entrance — uses registry variant for the whole grid-list
  const variant = getKeywordEntrance(kw);
  const titleEnt = useEntrance(Math.max(0, localFrame), fps, variant);
  const titleAlpha = titleEnt.opacity * exitP;
  const hasItems = items.some(item => {
    const itemStart = item.start != null ? item.start : kw.start + 0.28;
    return frame >= fps * itemStart;
  });
  if (!hasItems && titleAlpha < 0.01) return null;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {/* Title pill */}
      {kw.text && (
        <div
          style={{
            position: 'absolute',
            left: LAYOUT.leftX + titleEnt.driftX,
            top: titleTop + titleEnt.driftY,
            transform: `scale(${titleEnt.scale})`,
            opacity: titleAlpha,
          }}
        >
          <GlassPill
            fill={theme.panelFill}
            borderColor={theme.panelBorder}
            textColor={theme.text}
            padX={22}
            padY={10}
            borderRadius={titlePH / 2}
          >
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: titleFS, color: theme.primary, whiteSpace: 'nowrap' }}>{kw.text}</span>
          </GlassPill>
        </div>
      )}

      {/* Items — Apple-style: each row fades + drifts up */}
      {items.map((item, i) => {
        // Per-item speech timing: use item.start if set, otherwise stagger from kw.start
        const itemStartSec = item.start != null ? item.start : kw.start + 0.28 + 0.25 * i;
        const itemStartFrame = fps * itemStartSec;
        const itemFrame = Math.max(0, frame - itemStartFrame);
        if (itemFrame < 0) return null;
        const itemS = Math.min(1, itemFrame / (fps * 0.22));
        const driftY = (1 - itemS) * 6;
        const itemAlpha = itemS * exitP;
        if (itemAlpha < 0.02) return null;

        const iy = firstItemY + i * rowH;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: LAYOUT.leftX,
              top: iy + driftY,
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              opacity: itemAlpha,
            }}
          >
            {/* Soft dot — Apple-style subtle indicator */}
            <div
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                background: theme.primary,
                flexShrink: 0,
                opacity: 0.85,
              }}
            />
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: labelFS, color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>
              {item.label}
            </span>
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: labelFS, color: theme.accent, marginLeft: 14, textShadow: '0 2px 8px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>
              {item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
};
