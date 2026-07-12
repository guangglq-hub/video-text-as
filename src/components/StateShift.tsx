import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; }

export const StateShift: React.FC<Props> = ({ kw }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const items = kw.items || [];
  if (items.length < 2) return null;

  const fromText = items[0].value || items[0].label;
  const toText = items[1].value || items[1].label;
  const transitionSec = items[1].start != null ? items[1].start : kw.start + (kw.end - kw.start) * 0.55;
  const localFrame = frame - fps * kw.start;
  const transitionFrame = fps * (transitionSec - kw.start);
  const shiftFrame = localFrame - transitionFrame;

  const exitP = exitProgress(frame, kw, fps, 0.30);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  const fsFrom = FS['warning-flash'];
  const fsTo = FS['dramatic-pop'];
  const font = HINT_FONT['dramatic-pop'];
  const weight = HINT_WEIGHT['dramatic-pop'];
  const cx = width / 2;
  const cy = height * LAYOUT.warningCY;
  const theme = resolveTheme(kw, 'blue');

  const shiftP = Math.max(0, Math.min(1, shiftFrame / (fps * 0.30)));
  const slashP = Math.max(0, Math.min(1, shiftFrame / (fps * 0.20)));
  const toS = spring({ frame: Math.max(0, shiftFrame - fps * 0.10), fps, config: { damping: 10, stiffness: 260 } });
  const toOpacity = Math.max(0, Math.min(1, (shiftFrame + fps * 0.04) / (fps * 0.22)));
  const fromLift = interpolate(shiftP, [0, 1], [0, -34]);
  const fromScale = interpolate(shiftP, [0, 1], [1, 0.90]);
  const fromColorMix = interpolate(shiftP, [0, 1], [0, 1]);
  const slashW = interpolate(slashP, [0, 1], [0, Math.min(width * 0.72, fromText.length * fsFrom * 1.05)]);
  const showQuestionShake = /[问?？]/.test(fromText);
  const qShake = showQuestionShake && shiftFrame > -fps * 0.18 && shiftFrame < fps * 0.28
    ? Math.sin(shiftFrame * 1.15) * 7 * (1 - Math.abs(shiftFrame) / (fps * 0.30))
    : 0;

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
      <div style={{ position: 'relative', width: width * 0.8, height: 190 }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 38 + fromLift,
            transform: `translate(-50%, -50%) scale(${fromScale})`,
            fontFamily: font,
            fontWeight: weight,
            fontSize: fsFrom,
            color: `rgba(255,255,255,${1 - 0.55 * fromColorMix})`,
            WebkitTextStroke: '2px rgba(0,0,0,0.68)',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 12px rgba(0,0,0,0.62)',
            whiteSpace: 'nowrap',
          }}
        >
          {fromText}
          {showQuestionShake && (
            <span style={{ color: theme.accent, marginLeft: 6, display: 'inline-block', transform: `translateY(${qShake}px)` }}>？</span>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 44 + fromLift,
            width: slashW,
            height: 4,
            transform: 'translate(-50%, -50%) rotate(-11deg)',
            transformOrigin: 'center',
            borderRadius: 2,
            background: `linear-gradient(90deg, rgba(255,255,255,0.15), ${theme.primary}, rgba(255,255,255,0.15))`,
            boxShadow: `0 0 14px ${theme.primary}66`,
            opacity: slashP,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 118,
            transform: `translate(-50%, -50%) scale(${interpolate(toS, [0, 1], [0.74, 1])})`,
            opacity: toOpacity,
            fontFamily: font,
            fontWeight: weight,
            fontSize: fsTo,
            letterSpacing: 2,
            color: theme.primary,
            WebkitTextStroke: '2px rgba(0,0,0,0.74)',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 18px rgba(0,0,0,0.70), 0 0 28px rgba(255,138,61,0.30)',
            whiteSpace: 'nowrap',
          }}
        >
          {toText}
        </div>
      </div>
    </div>
  );
};
