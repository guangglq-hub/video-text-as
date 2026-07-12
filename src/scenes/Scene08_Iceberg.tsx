// Scene 01:02 — "想象方案 → 深入挖掘 → 真实需求" — iceberg, all white text, NO gray
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

const W = { color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,0.6)' } as const;
const G = { color: '#FFD700', textShadow: '0 0 20px rgba(255,215,0,0.35), 0 4px 16px rgba(0,0,0,0.7)' } as const;

export const Scene08_Iceberg: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();

  // Layer 1: "想象出的方案" — top, floats up and fades (~2.4s after start = 64.4s)
  const l1Fade = frame > fps * 7.0 ? Math.max(0, 1 - (frame - fps * 7.0) / (fps * 0.6)) : 1;
  const l1Y = interpolate(Math.min(1, frame / (fps * 3.0)), [0, 1], [0, -30]);

  // Layer 2: "深入挖掘" — middle, appears at ~9.2s (71.2s)
  const l2Start = fps * 9.2;
  const l2Frame = Math.max(0, frame - l2Start);
  const l2Spring = spring({ frame: l2Frame, fps, config: { damping: 15, stiffness: 200 } });
  const l2Y = interpolate(l2Spring, [0, 1], [20, 0]);
  const l2Fade = frame > fps * 13.5 ? Math.max(0, 1 - (frame - fps * 13.5) / (fps * 0.4)) : 1;

  // Layer 3: "真实需求" — bottom, anchors at ~12.4s (74.4s), gold
  const l3Start = fps * 12.4;
  const l3Frame = Math.max(0, frame - l3Start);
  const l3Spring = spring({ frame: l3Frame, fps, config: { damping: 10, stiffness: 250 } });
  const l3Scale = interpolate(l3Spring, [0, 1], [0.6, 1]);
  const l3Opacity = Math.min(1, l3Frame / (fps * 0.08));

  // Arrow visible between layer 1 fading and layer 3 appearing
  const arrowVisible = frame > fps * 4.0 && frame < fps * 12.0;

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {/* Layer 1: 用户想象出的解决方案 */}
      <div style={{
        position: 'absolute', top: height * 0.22 + l1Y, left: 0, right: 0,
        textAlign: 'center', zIndex: 10, opacity: l1Fade,
      }}>
        <span style={{ fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 42, ...W }}>
          用户想象出的解决方案
        </span>
      </div>

      {/* Down arrow */}
      {arrowVisible && (
        <div style={{
          position: 'absolute', top: height * 0.32, left: width / 2,
          transform: 'translateX(-50%)', zIndex: 10,
          opacity: 0.4 + 0.2 * Math.sin(frame * 0.2),
        }}>
          <span style={{ color: '#FFFFFF', fontSize: 32, textShadow: '0 2px 6px rgba(0,0,0,0.5)' }}>↓</span>
        </div>
      )}

      {/* Layer 2: 深入挖掘 */}
      <div style={{
        position: 'absolute', top: height * 0.45 + l2Y, left: 0, right: 0,
        textAlign: 'center', zIndex: 10,
        opacity: Math.min(1, l2Frame / (fps * 0.2)) * l2Fade,
      }}>
        <span style={{ fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 72, ...W }}>
          深入挖掘
        </span>
      </div>

      {/* Layer 3: 真实需求 — gold, heavy */}
      <div style={{
        position: 'absolute', top: height * 0.60, left: width / 2,
        transform: `translate(-50%, -50%) scale(${l3Scale})`,
        opacity: l3Opacity, zIndex: 10,
      }}>
        <span style={{ fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 80, ...G }}>
          真实需求
        </span>
      </div>
    </div>
  );
};
