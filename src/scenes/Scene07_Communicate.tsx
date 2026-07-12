// Scene 00:49 — "文斗 → 沟通工具 → 被放大了"
// ONE glass card. ALL text inside. No double glass. No outside elements.
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

const CARD = {
  bg: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',
  radius: 20,
  px: 32, py: 28,
  blur: 'blur(20px)',
  shadow: '0 2px 8px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.16)',
};

const WHITE = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;
const S = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;
const GOLD = { color: '#FFD700', textShadow: '0 0 10px rgba(255,215,0,0.2), 0 2px 6px rgba(0,0,0,0.5)' } as const;

export const Scene07_Communicate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  const lx = 80;
  const cardY = height * 0.42;

  // Item timings
  const labelOp = Math.min(1, frame / (fps * 0.2));
  const s1 = spring({ frame, fps, config: { damping: 200, stiffness: 300 } });
  const shrink1 = frame > fps * 2.5 ? Math.max(0.4, 1 - interpolate(frame - fps * 2.5, [0, fps * 0.8], [0, 0.6])) : 1;

  const i2Frame = Math.max(0, frame - fps * 3.0);
  const i2Spring = spring({ frame: i2Frame, fps, config: { damping: 15, stiffness: 200 } });

  const i3Frame = Math.max(0, frame - fps * 6.5);
  const i3Spring = spring({ frame: i3Frame, fps, config: { damping: 200, stiffness: 250 } });

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {/* ONE card, ALL text inside */}
      <div style={{
        position: 'absolute', left: lx, top: cardY, transform: 'translateY(-50%)', zIndex: 10,
        display: 'flex', flexDirection: 'column', gap: 14,
        background: CARD.bg, border: CARD.border, borderRadius: CARD.radius,
        padding: `${CARD.py}px ${CARD.px}px`,
        backdropFilter: CARD.blur, WebkitBackdropFilter: CARD.blur,
        boxShadow: CARD.shadow,
      }}>
        {/* Row 0: label */}
        <div style={{ opacity: labelOp }}>
          <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 22, ...S }}>
            缺的不是
          </span>
        </div>

        {/* Row 1: "文斗" */}
        <div style={{ opacity: s1 }}>
          <span style={{
            fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 56,
            ...WHITE,
            display: 'inline-block', transform: `scale(${shrink1})`, transformOrigin: 'left center',
          }}>
            文斗
          </span>
        </div>

        {/* Row 2: "沟通工具" */}
        <div style={{ opacity: Math.min(1, i2Frame / (fps * 0.1)) }}>
          <span style={{
            fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 52,
            ...WHITE,
            display: 'inline-block',
            transform: `scale(${0.3 + 0.7 * i2Spring})`, transformOrigin: 'left center',
          }}>
            沟通工具
          </span>
        </div>

        {/* Row 3: "被放大了" */}
        <div style={{ opacity: Math.min(1, i3Frame / (fps * 0.2)) }}>
          <span style={{
            fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 28,
            ...GOLD,
            display: 'inline-block',
            transform: `scale(${0.95 + 0.05 * i3Spring})`, transformOrigin: 'left center',
          }}>
            所以它被放大了
          </span>
        </div>
      </div>
    </div>
  );
};
