// Scene 01:17 — "欢迎加入群里面跟我沟通"
// Bottom CTA with tap gesture glow. Clean, inviting.
import { useCurrentFrame, spring, useVideoConfig } from 'remotion';

export const Scene09_JoinGroup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Slide up from bottom + glow pulse
  const appear = spring({ frame, fps, config: { damping: 200, stiffness: 250 } });
  const slideY = 1 - appear; // 0→1

  // Tap ring pulse
  const tapFrame = frame > fps * 1.2 ? frame - fps * 1.2 : 0;
  const tapPulse = tapFrame > 0 && tapFrame < fps * 2.0
    ? Math.sin(tapFrame * 0.15) * 0.5 + 0.5
    : 0;

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      <div style={{
        position: 'absolute',
        bottom: height * 0.18 + (1 - appear) * 60,
        left: 0, right: 0,
        textAlign: 'center',
        opacity: appear,
        zIndex: 10,
      }}>
        {/* Tap icon — simple circle with rings */}
        <div style={{
          display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 20,
        }}>
          {/* Animated rings */}
          <div style={{
            position: 'relative', width: 56, height: 56,
          }}>
            <div style={{
              position: 'absolute', inset: -8,
              borderRadius: '50%',
              border: '1px solid rgba(255,215,0,0.3)',
              opacity: 0.3 + 0.3 * tapPulse,
              transform: `scale(${1 + 0.3 * tapPulse})`,
            }} />
            <div style={{
              position: 'absolute', inset: -16,
              borderRadius: '50%',
              border: '1px solid rgba(255,215,0,0.15)',
              opacity: 0.15 + 0.15 * tapPulse,
              transform: `scale(${1 + 0.5 * tapPulse})`,
            }} />
            {/* Center dot */}
            <div style={{
              position: 'absolute', inset: 12,
              borderRadius: '50%',
              background: 'rgba(255,215,0,0.5)',
              boxShadow: '0 0 12px rgba(255,215,0,0.3)',
            }} />
          </div>

          <span style={{
            fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 36,
            color: '#FFFFFF',
            textShadow: '0 0 12px rgba(255,215,0,0.25), 0 2px 6px rgba(0,0,0,0.5)',
          }}>
            欢迎加入群聊沟通
          </span>
        </div>
      </div>
    </div>
  );
};
