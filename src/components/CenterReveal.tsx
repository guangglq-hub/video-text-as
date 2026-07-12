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

export const CenterReveal: React.FC<Props> = ({ kw, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;

  const exitP = exitProgress(frame, kw, fps, 0.30);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  let fs = FS['center-reveal'];
  const pad = PAD['center-reveal'];
  const font = HINT_FONT['center-reveal'];
  const weight = HINT_WEIGHT['center-reveal'];
  const maxPillW = width * 0.90;
  const theme = resolveTheme(kw, 'blue');
  let textW = measureText({ text: kw.text, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  if (textW + pad.x * 2 > maxPillW) {
    fs = Math.floor(fs * (maxPillW - pad.x * 2) / textW);
    textW = measureText({ text: kw.text, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  }
  const cx = width / 2;
  const cy = height * LAYOUT.revealCY + offset;

  // Clip reveal: smooth left→right
  const clipP = Math.min(1, Math.max(0, localFrame) / (fps * 0.35));
  const clipW = Math.min(pad.x * 2 + textW, (pad.x * 2 + textW) * clipP);

  // Underline: extends from center after clip completes
  const lineFrame = Math.max(0, localFrame - fps * 0.25);
  const lineP = Math.min(1, lineFrame / (fps * 0.2));
  const lineW = textW * 0.6 * lineP;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx + ent.driftX,
        top: cy + ent.driftY,
        transform: `translate(-50%, -50%) scale(${ent.scale})`,
        opacity: alpha,
      }}
    >
      <div style={{ overflow: 'hidden', width: clipW }}>
        <GlassPill fill={theme.panelFill} borderColor={theme.panelBorder} textColor={theme.text} padX={pad.x} padY={pad.y}>
          <span style={{ fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap', color: theme.primary, textShadow: '0 2px 8px rgba(0,0,0,0.6)' }}>
            {kw.text}
          </span>
        </GlassPill>
      </div>
      {/* Underline */}
      {lineW > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: pad.y - 8,
            left: '50%',
            transform: 'translateX(-50%)',
            width: lineW,
            height: 2,
            background: theme.accent,
            borderRadius: 1,
          }}
        />
      )}
    </div>
  );
};
