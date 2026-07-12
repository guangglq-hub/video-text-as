import { useCurrentFrame, useVideoConfig } from 'remotion';
import { measureText } from '@remotion/layout-utils';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT, FS } from '../lib/fonts';
import { AppleSpring } from '../lib/animations';
import { exitProgress } from '../lib/timing';

interface Props { kw: Keyword; }

export const ThesisCard: React.FC<Props> = ({ kw }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const localFrame = frame - fps * kw.start;
  const exitP = exitProgress(frame, kw, fps, 0.25);
  const alpha = Math.min(1, Math.max(0, localFrame) / Math.max(1, fps * 0.18)) * exitP;
  if (alpha < 0.01) return null;

  const text = kw.text.replace(/^(核心论点|章节|论点|标题)[：:]\s*/i, '').trim();
  const chars = [...text];
  let fs = FS['thesis-card'];
  const font = HINT_FONT['thesis-card'];
  const weight = HINT_WEIGHT['thesis-card'];

  // Measure total width
  let rawW = 0;
  for (const c of chars) {
    rawW += measureText({ text: c, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
  }
  const minSpacing = 12;
  const hardMaxW = width * 0.92;
  if (rawW + minSpacing * (chars.length - 1) > hardMaxW) {
    fs = Math.max(38, Math.floor(fs * (hardMaxW - minSpacing * (chars.length - 1)) / rawW));
    rawW = 0;
    for (const c of chars) {
      rawW += measureText({ text: c, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
    }
  }
  const targetW = width * 0.72;
  const spacing = Math.max(minSpacing, (targetW - rawW) / Math.max(chars.length - 1, 1));
  const totalW = rawW + spacing * (chars.length - 1);
  const cy = height * 0.10;
  const exitOffsetY = exitP < 1 ? (1 - exitP) * -12 : 0;
  const charDelay = 0.04;

  const startX = width / 2 - totalW / 2;
  let cx = startX;

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width, height, pointerEvents: 'none' }}>
      {chars.map((ch, i) => {
        const charStart = i * charDelay;
        const charFrame = localFrame - fps * charStart;
        if (charFrame < 0) return null;
        const cw = measureText({ text: ch, fontFamily: font, fontSize: fs, fontWeight: String(weight) }).width;
        // Apple-style: gentle drift up + fade, no bounce
        const s = Math.min(1, charFrame / (fps * 0.2));
        const driftY = (1 - s) * 4;
        const charAlpha = s;
        const mx = cx + cw / 2;
        cx += cw + spacing;
        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: mx,
              top: cy + exitOffsetY + driftY,
              transform: 'translate(-50%, -50%)',
              fontFamily: font,
              fontWeight: weight,
              fontSize: fs,
              color: '#FFD700',
              opacity: charAlpha * alpha,
              WebkitTextStroke: '6px rgba(0,0,0,0.85)',
              paintOrder: 'stroke fill',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};
