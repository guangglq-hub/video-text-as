// Scene: 00:08 — "需求不是问出来的，而是需要真正的去挖掘出来"
// Concept: "问" → shakes, dims. "挖掘" → bursts from below, slams to center.
// Apple palette: white primary, gold accent, minimal color.
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

export const Scene01_AskVsDig: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const digPhase = 3.5;

  // ── "问" — appears, shakes, dims ──
  const askAppear = spring({ frame, fps, config: { damping: 200, stiffness: 300 } });
  const askShake = frame > fps * 1.5 && frame < fps * 2.5
    ? Math.sin((frame - fps * 1.5) * 0.8) * 6 * (1 - (frame - fps * 1.5) / (fps * 1.0))
    : 0;
  const askDim = frame > fps * 2.5 ? Math.max(0, 1 - (frame - fps * 2.5) / (fps * 0.3)) : 1;

  // "？" — delayed bounce
  const qAppear = spring({ frame: Math.max(0, frame - fps * 0.3), fps, config: { damping: 8, stiffness: 300 } });

  // ── "挖掘" — from below, slams to center ──
  const digStartFrame = fps * digPhase;
  const digFrame = Math.max(0, frame - digStartFrame);
  const digSpring = spring({ frame: digFrame, fps, config: { damping: 12, stiffness: 200 } });
  const digY = interpolate(digSpring, [0, 1], [height * 0.35, 0]);
  const digScale = interpolate(digSpring, [0, 1], [0.6, 1]);
  const digOpacity = Math.min(1, digFrame / (fps * 0.08));

  // Impact subtle shake
  const impactFrame = Math.max(0, frame - (digStartFrame + fps * 0.38));
  const impactShake = impactFrame < fps * 0.12
    ? Math.sin(impactFrame * 2.5) * 3 * (1 - impactFrame / (fps * 0.12))
    : 0;

  // Wedge scale — off during flight, snaps open on impact
  const wedgeScale = digSpring > 0.7 ? interpolate(digSpring, [0.7, 1], [0, 1]) : 0;

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {/* ── "问" + "？" ── */}
      <div style={{
        position: 'absolute',
        top: height * 0.32,
        left: width / 2 + askShake,
        transform: 'translate(-50%, -50%)',
        opacity: askAppear * askDim,
        zIndex: 10,
        display: 'flex', alignItems: 'baseline', gap: 4,
      }}>
        <span style={{
          fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 100,
          color: '#FFFFFF',
          textShadow: '0 2px 8px rgba(0,0,0,0.5)',
        }}>
          问
        </span>
        <span style={{
          fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 80,
          color: '#FFD700',
          opacity: qAppear * askDim * 0.7,
          transform: `scale(${0.5 + 0.5 * qAppear})`,
          textShadow: '0 1px 4px rgba(0,0,0,0.3)',
        }}>
          ？
        </span>
      </div>

      {/* ── "挖掘" — bursts from below ── */}
      <div style={{
        position: 'absolute',
        top: height * 0.55 + digY + impactShake,
        left: width / 2,
        transform: `translate(-50%, -50%) scale(${digScale})`,
        opacity: digOpacity,
        zIndex: 10,
        display: 'flex', alignItems: 'center', gap: 20,
      }}>
        {/* Wedge — white, subtle */}
        <div style={{
          width: 0, height: 0,
          borderLeft: '18px solid transparent',
          borderRight: '18px solid transparent',
          borderBottom: '32px solid rgba(255,255,255,0.35)',
          transform: `rotate(-15deg) scale(${wedgeScale})`,
          filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.2))',
        }} />

        <span style={{
          fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 120,
          color: '#FFFFFF',
          textShadow: '0 0 12px rgba(255,215,0,0.25), 0 4px 12px rgba(0,0,0,0.8)',
        }}>
          挖掘
        </span>

        {/* Wedge — mirrored */}
        <div style={{
          width: 0, height: 0,
          borderLeft: '18px solid transparent',
          borderRight: '18px solid transparent',
          borderBottom: '32px solid rgba(255,255,255,0.35)',
          transform: `rotate(15deg) scale(${wedgeScale})`,
          filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.2))',
        }} />
      </div>

      {/* ── Bottom label: fades in after dig ── */}
      {digFrame > fps * 0.5 && (
        <div style={{
          position: 'absolute',
          bottom: height * 0.20,
          left: 0, right: 0,
          textAlign: 'center',
          opacity: Math.min(1, (digFrame - fps * 0.5) / (fps * 0.35)),
          zIndex: 10,
        }}>
          <span style={{
            fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 36,
            color: '#FFFFFF',
            textShadow: '0 2px 8px rgba(0,0,0,0.6)',
          }}>
            真正的去挖掘出来
          </span>
        </div>
      )}
    </div>
  );
};
