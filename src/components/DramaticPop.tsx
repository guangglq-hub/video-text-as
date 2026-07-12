import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; }

export const DramaticPop: React.FC<Props> = ({ kw }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;

  const exitP = exitProgress(frame, kw, fps, 0.25);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  let fs = FS['dramatic-pop'];
  const font = HINT_FONT['dramatic-pop'];
  const weight = HINT_WEIGHT['dramatic-pop'];
  const maxTextW = width * 0.88;
  const theme = resolveTheme(kw, 'orange');
  let textW = measureText({ text: kw.text, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  if (textW > maxTextW) {
    fs = Math.floor(fs * maxTextW / textW);
  }
  const cx = width / 2;
  const cy = height * LAYOUT.dramaticCY;

  // Glow pulse
  const glowPulse = localFrame >= 0 && localFrame < fps * 0.4 ? (1 - localFrame / (fps * 0.4)) * 30 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx + ent.driftX,
        top: cy + ent.driftY,
        transform: `translate(-50%, -50%) scale(${ent.scale})`,
        opacity: alpha,
        filter: glowPulse > 0 ? `drop-shadow(0 0 ${glowPulse}px rgba(255,107,53,0.5))` : 'none',
      }}
    >
      <span
        style={{
          fontFamily: font,
          fontWeight: weight,
          fontSize: fs,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          color: theme.primary,
          letterSpacing: 2,
          WebkitTextStroke: '2px rgba(0,0,0,0.70)',
          paintOrder: 'stroke fill',
          textShadow: `
            0 4px 14px rgba(0,0,0,0.64),
            0 0 26px rgba(255,138,61,0.30)
          `,
        }}
      >
        {kw.text}
      </span>
    </div>
  );
};
