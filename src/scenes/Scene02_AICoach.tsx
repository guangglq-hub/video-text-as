// Scene 00:14 — "初衷就是希望...有个AI教练在旁边指导你"
// "AI教练" typewriter + robot icon blink. "上手更简单" fade in below.
import { useCurrentFrame, spring, useVideoConfig } from 'remotion';

export const Scene02_AICoach: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const chars = 'AI教练';
  const charDelay = 0.12;

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {/* Typewriter "AI教练" */}
      <div style={{
        position: 'absolute', top: height * 0.32, left: width / 2,
        transform: 'translate(-50%, -50%)', zIndex: 10,
        display: 'flex', gap: 8,
      }}>
        {[...chars].map((ch, i) => {
          const charFrame = frame - fps * (i * charDelay);
          const visible = charFrame > 0;
          const bounce = visible ? spring({ frame: charFrame, fps, config: { damping: 8, stiffness: 400 } }) : 0;
          return (
            <span key={i} style={{
              fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 100,
              color: '#FFFFFF',
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
              opacity: visible ? 1 : 0,
              transform: `scale(${0.6 + 0.4 * bounce})`,
            }}>
              {ch}
            </span>
          );
        })}
      </div>

      {/* Robot icon — simple blinking dot */}
      {frame > fps * 1.0 && (
        <div style={{
          position: 'absolute', top: height * 0.28, left: width / 2 + 160,
          width: 12, height: 12, borderRadius: '50%',
          background: '#63B3ED',
          opacity: 0.5 + 0.5 * Math.sin(frame * 0.3),
          boxShadow: '0 0 8px rgba(99,179,237,0.6)',
          zIndex: 10,
        }} />
      )}

      {/* "在旁边指导你" — fades in below */}
      {frame > fps * 1.5 && (
        <div style={{
          position: 'absolute', top: height * 0.45, left: 0, right: 0,
          textAlign: 'center', zIndex: 10,
          opacity: Math.min(1, (frame - fps * 1.5) / (fps * 0.3)),
        }}>
          <span style={{
            fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 36,
            color: '#FFFFFF',
            textShadow: '0 2px 8px rgba(0,0,0,0.6)',
          }}>
            在旁边指导你
          </span>
        </div>
      )}
    </div>
  );
};
