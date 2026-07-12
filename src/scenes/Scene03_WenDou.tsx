// Scene 00:24 — "评论区冒出来出乎意料的需求...文斗系统"
// "出乎意料!" explode. "文斗系统" fire vibe — warm glow, bold impact.
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

export const Scene03_WenDou: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // "出乎意料!" — quick pop
  const surpriseFrame = Math.max(0, frame);
  const surpriseSpring = spring({ frame: surpriseFrame, fps, config: { damping: 8, stiffness: 400 } });
  const surpriseScale = interpolate(surpriseSpring, [0, 1], [0.5, 1]);
  const surpriseFade = frame > fps * 2.5 ? Math.max(0, 1 - (frame - fps * 2.5) / (fps * 0.3)) : 1;

  // "文斗系统" — slams in when speaker says it (~4.3s after scene start)
  const wdStart = fps * 4.3;
  const wdFrame = Math.max(0, frame - wdStart);
  const wdSpring = spring({ frame: wdFrame, fps, config: { damping: 10, stiffness: 250 } });
  const wdY = interpolate(wdSpring, [0, 1], [height * 0.15, 0]);
  const wdScale = interpolate(wdSpring, [0, 1], [0.5, 1.05]);
  const wdOpacity = Math.min(1, wdFrame / (fps * 0.08));

  // Warm glow pulse
  const glow = wdFrame > fps * 0.3 && wdFrame < fps * 0.8
    ? (1 - (wdFrame - fps * 0.3) / (fps * 0.5)) * 20
    : 0;

  // Shake on impact
  const impFrame = Math.max(0, frame - (wdStart + fps * 0.35));
  const shake = impFrame < fps * 0.15 ? Math.sin(impFrame * 3) * 4 * (1 - impFrame / (fps * 0.15)) : 0;

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      {/* "出乎意料！" */}
      <div style={{
        position: 'absolute', top: height * 0.28, left: width / 2,
        transform: `translate(-50%, -50%) scale(${surpriseScale})`,
        opacity: surpriseFade, zIndex: 10,
      }}>
        <span style={{
          fontFamily: '"Heiti SC", sans-serif', fontWeight: 700, fontSize: 64,
          color: '#FF6B35',
          textShadow: '0 0 12px rgba(255,107,53,0.3), 0 2px 8px rgba(0,0,0,0.6)',
        }}>
          出乎意料！
        </span>
      </div>

      {/* "文斗系统" — heavy impact */}
      <div style={{
        position: 'absolute', top: height * 0.48 + wdY + shake, left: width / 2 + shake,
        transform: `translate(-50%, -50%) scale(${wdScale})`,
        opacity: wdOpacity, zIndex: 10,
        filter: glow > 0 ? `drop-shadow(0 0 ${glow}px rgba(255,107,53,0.5))` : 'none',
      }}>
        <span style={{
          fontFamily: '"Songti SC", serif', fontWeight: 900, fontSize: 120,
          color: '#FFFFFF',
          textShadow: '0 0 24px rgba(255,107,53,0.4), 0 4px 16px rgba(0,0,0,0.8)',
        }}>
          文斗系统
        </span>
      </div>
    </div>
  );
};
