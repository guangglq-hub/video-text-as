// Scene 00:05 — "不是技术 → 用户需求" — ONE glass card, ALL text inside
import { useCurrentFrame, spring, useVideoConfig } from 'remotion';

const C = {
  bg: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', radius: 20, px: 32, py: 28,
  blur: 'blur(20px)', shadow: '0 2px 8px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.16)',
};
const W = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;
const G = { color: '#FFD700', textShadow: '0 0 12px rgba(255,215,0,0.3), 0 4px 12px rgba(0,0,0,0.7)' } as const;

export const Scene00_NotTech: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const lx = 80, cardY = height * 0.42;

  const a1 = spring({ frame, fps, config: { damping: 200, stiffness: 300 } });
  const sp = frame > fps * 1.8 ? Math.min(1, (frame - fps * 1.8) / (fps * 0.3)) : 0;
  const d1 = frame > fps * 2.5 ? Math.max(0.3, 1 - (frame - fps * 2.5) / (fps * 0.3)) : 1;

  const i2f = Math.max(0, frame - fps * 2.2);
  const i2s = spring({ frame: i2f, fps, config: { damping: 8, stiffness: 300 } });

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      <div style={{ position: 'absolute', left: lx, top: cardY, transform: 'translateY(-50%)', zIndex: 10,
        display: 'flex', flexDirection: 'column', gap: 14,
        background: C.bg, border: C.border, borderRadius: C.radius, padding: `${C.py}px ${C.px}px`,
        backdropFilter: C.blur, WebkitBackdropFilter: C.blur, boxShadow: C.shadow,
      }}>
        {/* Row 1 */}
        <div style={{ opacity: a1 * d1, position: 'relative' }}>
          <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 44, ...W }}>不是技术</span>
          {sp > 0 && <span style={{ position: 'absolute', top: '50%', left: '-2%', width: `${sp * 104}%`, height: 3, background: 'rgba(252,129,129,0.85)', transform: 'translateY(-50%) rotate(-2deg)', borderRadius: 2 }} />}
        </div>
        {/* Row 2 — gold */}
        <div style={{ opacity: Math.min(1, i2f / (fps * 0.06)) }}>
          <span style={{ fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 60, ...G, display: 'inline-block', transform: `scale(${0.6 + 0.4 * i2s})`, transformOrigin: 'left center' }}>用户需求</span>
        </div>
      </div>
    </div>
  );
};
