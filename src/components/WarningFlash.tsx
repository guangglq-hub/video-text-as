import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; offset?: number; }

export const WarningFlash: React.FC<Props> = ({ kw, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;

  const exitP = exitProgress(frame, kw, fps, 0.30);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  let fs = FS['warning-flash'];
  const font = HINT_FONT['warning-flash'];
  const weight = HINT_WEIGHT['warning-flash'];
  const cx = width / 2;
  const cy = height * LAYOUT.warningCY + offset;
  const theme = resolveTheme(kw, 'red');
  const maxTextW = width * 0.90;
  const textW = measureText({ text: kw.text, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  if (textW > maxTextW) {
    fs = Math.max(40, Math.floor(fs * (maxTextW / textW)));
  }

  // Subtle shake — Apple-style is brief, small amplitude
  const shakePhase = localFrame >= 0 && localFrame < fps * 0.25;
  const shakeX = shakePhase ? Math.sin(localFrame * 5) * 3 * (1 - localFrame / (fps * 0.25)) : 0;

  // Brief red overlay flash
  const flashAlpha = localFrame >= 0 && localFrame < fps * 0.04 ? 0.12 * (1 - localFrame / (fps * 0.04)) : 0;

  // Subtle red glow ring
  const glowRing = localFrame >= 0 && localFrame < fps * 0.3 ? (1 - localFrame / (fps * 0.3)) * 20 : 0;

  return (
    <>
      {flashAlpha > 0 && (
        <div
          style={{
            position: 'absolute', inset: 0,
            background: `rgba(252,129,129,${flashAlpha})`,
            zIndex: 30, pointerEvents: 'none',
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: cx + shakeX + ent.driftX,
          top: cy + ent.driftY,
          transform: `translate(-50%, -50%) scale(${ent.scale})`,
          opacity: alpha,
          filter: glowRing > 0 ? `drop-shadow(0 0 ${glowRing}px rgba(244,63,94,0.45))` : 'none',
        }}
      >
        <span
          style={{
            fontFamily: font,
            fontWeight: weight,
            fontSize: fs,
            lineHeight: 1,
            color: theme.primary,
            WebkitTextStroke: '2px rgba(0,0,0,0.72)',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 12px rgba(0,0,0,0.66), 0 0 24px rgba(244,63,94,0.30)',
            whiteSpace: 'nowrap',
          }}
        >
          {kw.text}
        </span>
      </div>
    </>
  );
};
