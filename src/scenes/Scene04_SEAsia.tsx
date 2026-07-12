// Scene 00:32 — "东南亚 → 激情开麦" — ONE glass card, ALL text inside
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

const C = { bg: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', radius: 20, px: 32, py: 28, blur: 'blur(20px)', shadow: '0 2px 8px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.16)' };
const W = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;

export const Scene04_SEAsia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const lx = 80, cardY = height * 0.42;

  const dropS = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const dropY = interpolate(dropS, [0, 1], [-15, 0]);

  const i2f = Math.max(0, frame - fps * 1.7);
  const i2s = spring({ frame: i2f, fps, config: { damping: 8, stiffness: 300 } });
  const sx = i2f > fps * 0.8 && i2f < fps * 2.0 ? Math.sin(i2f * 0.6) * 2 : 0;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      <div style={{ position: 'absolute', left: lx, top: cardY, transform: 'translateY(-50%)', zIndex: 10,
        display: 'flex', flexDirection: 'column', gap: 14,
        background: C.bg, border: C.border, borderRadius: C.radius, padding: `${C.py}px ${C.px}px`,
        backdropFilter: C.blur, WebkitBackdropFilter: C.blur, boxShadow: C.shadow,
      }}>
        {/* Row 1 */}
        <div style={{ opacity: Math.min(1, frame / (fps * 0.12)), transform: `translateY(${dropY}px)` }}>
          <span style={{ fontSize: 18, marginRight: 6 }}>📍</span>
          <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 44, ...W }}>东南亚</span>
        </div>
        {/* Row 2 — emphasis */}
        <div style={{ opacity: Math.min(1, i2f / (fps * 0.06)), transform: `scale(${0.7 + 0.3 * i2s}) translateX(${sx}px)`, transformOrigin: 'left center' }}>
          <span style={{ fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 56, ...W }}>激情开麦</span>
        </div>
      </div>
    </div>
  );
};
