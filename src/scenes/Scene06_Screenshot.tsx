// Scene 00:43 — "输出 → 输入 → 截图翻译" — rows stay visible, result appears below
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

const C = { bg: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', radius: 20, px: 32, py: 28, blur: 'blur(20px)', shadow: '0 2px 8px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.16)' };
const W = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;

export const Scene06_Screenshot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const lx = 80, cardY = height * 0.40;

  // Arrows slide toward each other, then lock in place (don't fade)
  const oS = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });
  const oX = interpolate(oS, [0, 1], [0, 25]);
  const iS = spring({ frame: Math.max(0, frame - fps * 0.1), fps, config: { damping: 20, stiffness: 200 } });
  const iX = interpolate(iS, [0, 1], [0, -25]);

  // Dim slightly after result appears (but stay visible)
  const dim = frame > fps * 2.4 ? 0.4 : 1;

  // Result
  const i3f = Math.max(0, frame - fps * 1.8);
  const i3s = spring({ frame: i3f, fps, config: { damping: 10, stiffness: 250 } });
  const flf = Math.max(0, frame - (fps * 2.1));
  const flA = flf < fps * 0.15 ? (1 - flf / (fps * 0.15)) * 0.12 : 0;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {flA > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(255,255,255,${flA})`, zIndex: 5, pointerEvents: 'none' }} />}
      <div style={{ position: 'absolute', left: lx, top: cardY, transform: 'translateY(-50%)', zIndex: 10,
        display: 'flex', flexDirection: 'column', gap: 14,
        background: C.bg, border: C.border, borderRadius: C.radius, padding: `${C.py}px ${C.px}px`,
        backdropFilter: C.blur, WebkitBackdropFilter: C.blur, boxShadow: C.shadow,
      }}>
        {/* Row 1 — stays visible, dims after result */}
        <div style={{ opacity: Math.min(1, frame / (fps * 0.12)) * dim, transform: `translateX(${oX}px)`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 44, ...W }}>有输出</span>
          <span style={{ color: '#FF6B35', fontSize: 24 }}>→</span>
        </div>
        {/* Row 2 — stays visible, dims after result */}
        <div style={{ opacity: Math.min(1, Math.max(0, frame - fps * 0.1) / (fps * 0.12)) * dim, transform: `translateX(${iX}px)`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#63B3ED', fontSize: 24 }}>←</span>
          <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 44, ...W }}>没输入</span>
        </div>
        {/* Row 3 — result, appears below */}
        <div style={{ opacity: Math.min(1, i3f / (fps * 0.06)), transform: `scale(${0.6 + 0.4 * i3s})`, transformOrigin: 'left center' }}>
          <span style={{ fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 56, ...W }}>截图翻译</span>
        </div>
      </div>
    </div>
  );
};
