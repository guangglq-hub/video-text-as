import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { LAYOUT } from '../lib/colors';
import { useEntrance } from '../lib/animations';
import { getKeywordEntrance } from '../lib/animationRegistry';
import { exitProgress } from '../lib/timing';
import { GlassPill } from './GlassPill';
import { resolveTheme } from '../lib/theme';

interface Props { kw: Keyword; offset?: number; }

export const SplitCompare: React.FC<Props> = ({ kw, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;
  const items = kw.items || [];
  if (items.length < 2) return null;

  const exitP = exitProgress(frame, kw, fps, 0.30);
  const variant = getKeywordEntrance(kw);
  const ent = useEntrance(Math.max(0, localFrame), fps, variant);
  const alpha = ent.opacity * exitP;
  if (alpha < 0.01) return null;

  const left = items[0];
  const right = items[1];
  const ph = 88;
  const gap = 24;
  const lx = LAYOUT.leftX;
  const cy = height * LAYOUT.splitCY + offset;
  const font = HINT_FONT['split-compare'];
  const weight = HINT_WEIGHT['split-compare'];
  const labelFS = FS['split-label'];
  const valueFS = FS['split-value'];
  const theme = resolveTheme(kw, 'blue');

  // Measure
  const lvW = measureText({ text: left.value || left.label, fontFamily: font, fontSize: valueFS, fontWeight: String(weight) }).width;
  const rvW = measureText({ text: right.value || right.label, fontFamily: font, fontSize: valueFS, fontWeight: String(weight) }).width;
  const llW = measureText({ text: left.label, fontFamily: font, fontSize: labelFS, fontWeight: String(weight) }).width;
  const rlW = measureText({ text: right.label, fontFamily: font, fontSize: labelFS, fontWeight: String(weight) }).width;
  const maxW = Math.max(lvW, rvW, llW, rlW) + 48;

  // Per-row speech timing: row appears when corresponding point is spoken.
  const topStart = left.start != null ? left.start : kw.start + 0.06;
  const botStart = right.start != null ? right.start : kw.start + 0.42;
  const topEnt = Math.min(1, Math.max(0, frame - fps * topStart) / (fps * 0.24));
  const botEnt = Math.min(1, Math.max(0, frame - fps * botStart) / (fps * 0.24));

  const topY = cy - ph - gap / 2;
  const botY = topY + ph + gap;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: alpha }}>
      {/* Top pill */}
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: topY,
          transform: `scale(${0.92 + 0.08 * topEnt})`,
          transformOrigin: 'left center',
          opacity: topEnt,
        }}
      >
        <GlassPill fill={theme.panelFill} borderColor={theme.panelBorder} textColor={theme.text} padX={24} padY={14} borderRadius={ph / 3}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: labelFS, color: theme.primary, whiteSpace: 'nowrap' }}>{left.label}</span>
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: valueFS, color: '#FFFFFF', whiteSpace: 'nowrap' }}>{left.value || left.label}</span>
          </div>
        </GlassPill>
      </div>

      {/* Bottom pill */}
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: botY,
          transform: `scale(${0.92 + 0.08 * botEnt})`,
          transformOrigin: 'left center',
          opacity: botEnt,
        }}
      >
        <GlassPill fill={theme.panelFill} borderColor={theme.panelBorder} textColor={theme.text} padX={24} padY={14} borderRadius={ph / 3}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: labelFS, color: theme.accent, whiteSpace: 'nowrap' }}>{right.label}</span>
            <span style={{ fontFamily: font, fontWeight: weight, fontSize: valueFS, color: theme.accent, whiteSpace: 'nowrap' }}>{right.value || right.label}</span>
          </div>
        </GlassPill>
      </div>
    </div>
  );
};
