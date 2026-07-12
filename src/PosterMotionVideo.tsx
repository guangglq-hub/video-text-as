import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from 'remotion';
import type { VideoProps, Keyword } from './lib/types';
import { BackgroundVideo } from './components/BackgroundVideo';
import { Subtitle } from './components/Subtitle';
import { SFXGroup } from './components/SFX';
import type { SfxProps } from './components/SFX';
import { toFrame } from './lib/timing';

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function activeAt(frame: number, fps: number, item: Keyword) {
  return frame >= toFrame(item.start, fps) && frame <= toFrame(item.end, fps);
}

function alphaFor(frame: number, fps: number, item: Keyword) {
  const start = toFrame(item.start, fps);
  const end = toFrame(item.end, fps);
  const enter = clamp((frame - start) / Math.max(1, toFrame(0.34, fps)));
  const exit = clamp((end - frame) / Math.max(1, toFrame(0.28, fps)));
  return Math.min(1, enter) * Math.min(1, exit);
}

const palette = ['#F4F0E8', '#FF5A36', '#D7FF38', '#6DE4FF'];
const shadowPalette = ['#6E2D22', '#173D59', '#5A4216', '#3A255A'];

function MainTitle() {
  return (
    <div style={{
      position: 'absolute',
      top: '4.5%',
      left: '9%',
      width: '82%',
      padding: '16px 22px 14px',
      boxSizing: 'border-box',
      background: '#FFD72E',
      border: '5px solid #111111',
      boxShadow: '8px 8px 0 #111111',
      transform: 'rotate(-1.2deg) skewX(-2deg)',
      zIndex: 10,
      color: '#111111',
      fontFamily: 'Heiti SC, sans-serif',
      fontSize: 39,
      fontWeight: 900,
      lineHeight: 1.05,
      textAlign: 'center',
      whiteSpace: 'nowrap',
      letterSpacing: 0,
    }}>
      为什么 AI 助手要变成 AI 陪玩？
    </div>
  );
}

function PosterInfoWindow({ frame, fps, kw, index }: {
  frame: number;
  fps: number;
  kw: Keyword;
  index: number;
}) {
  const poster = (kw as any).poster || {};
  const window = poster.window || {};
  const start = kw.start;
  const end = kw.end;
  const title = window.title || kw.text;
  const lines = window.lines || [];
  const rotate = poster.rotate ?? 0;
  const startFrame = toFrame(start, fps);
  const endFrame = toFrame(end, fps);
  const p = spring({ frame: frame - startFrame, fps, config: { damping: 18, stiffness: 110, mass: 0.8 } });
  const x = interpolate(p, [0, 1], [-130, 0]);
  const y = interpolate(p, [0, 1], [24, 0]);
  const exit = clamp((endFrame - frame) / Math.max(1, toFrame(0.28, fps)));
  const opacity = Math.min(interpolate(p, [0, 1], [0, 0.94]), exit);
  const accent = poster.accent || palette[(index + 1) % palette.length];

  if (frame < startFrame || frame > endFrame) return null;

  return (
    <div style={{
      position: 'absolute',
      left: `${poster.left ?? 5}%`,
      top: `${poster.top ?? (54 + index * 8)}%`,
      width: poster.width ?? 360,
      minHeight: poster.height ?? 170,
      opacity,
      transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
      transformOrigin: 'center',
      border: '2px solid rgba(245,242,232,0.84)',
      background: `linear-gradient(135deg, rgba(20,24,28,0.10), ${accent}16, rgba(8,10,14,0.28))`,
      boxShadow: '0 16px 45px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.16)',
      backdropFilter: 'blur(2px)',
      zIndex: 2,
    } as React.CSSProperties}>
      <div style={{ position: 'absolute', inset: 8, border: '1px solid rgba(255,255,255,0.24)' }} />
      <div style={{ position: 'absolute', top: 12, right: 14, color: accent, fontSize: 34, fontFamily: 'Arial Black, sans-serif', lineHeight: 0.8 }}>×</div>
      <div style={{ position: 'absolute', left: 18, top: 18, width: 42, height: 3, background: accent }} />
      <div style={{ position: 'relative', padding: '44px 22px 22px', color: '#F4F0E8', fontFamily: 'Heiti SC, sans-serif' }}>
        <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 1, marginBottom: 16 }}>{title}</div>
        {lines.map((line) => {
          const lineFrame = toFrame(line.start, fps);
          const lineP = spring({ frame: frame - lineFrame, fps, config: { damping: 19, stiffness: 130, mass: 0.7 } });
          const lineAlpha = frame < lineFrame ? 0 : lineP;
          const lineX = interpolate(lineP, [0, 1], [-18, 0]);
          return <div key={line.text} style={{ fontSize: 22, lineHeight: 1.5, color: 'rgba(244,240,232,0.88)', opacity: lineAlpha, transform: `translateX(${lineX}px)` }}>{line.text}</div>;
        })}
      </div>
    </div>
  );
}

function PosterTitle({ kw, frame, fps, index }: { kw: Keyword; frame: number; fps: number; index: number }) {
  const poster = (kw as any).poster || {};
  const p = spring({ frame: frame - toFrame(kw.start, fps), fps, config: { damping: 16, stiffness: 120, mass: 0.72 } });
  const exit = clamp((toFrame(kw.end, fps) - frame) / Math.max(1, toFrame(0.24, fps)));
  const alpha = Math.min(p, exit);
  const enterX = interpolate(p, [0, 1], [poster.from === 'right' ? 180 : -180, 0]);
  const skew = poster.skew ?? (index % 2 === 0 ? -7 : 5);
  const rotate = poster.rotate ?? (index % 2 === 0 ? -3 : 2);
  const scale = interpolate(p, [0, 1], [0.92, 1]);
  const accent = poster.accent || palette[index % palette.length];
  const fontSize = poster.fontSize || (kw.text.length > 11 ? 92 : 124);
  const textColor = poster.color || (index % 3 === 0 ? '#F4F0E8' : accent);
  const shadowColor = poster.shadow || shadowPalette[index % shadowPalette.length];

  return (
    <div style={{
      position: 'absolute',
      left: `${poster.left ?? (index % 2 === 0 ? 7 : 12)}%`,
      top: `${poster.top ?? (20 + (index % 3) * 12)}%`,
      width: poster.width ?? '88%',
      opacity: alpha,
      transform: `translateX(${enterX}px) scale(${scale}) rotate(${rotate}deg) skewX(${skew}deg)`,
      transformOrigin: poster.origin || (index % 2 === 0 ? 'left center' : 'right center'),
      zIndex: 4,
      pointerEvents: 'none',
    }}>
      <div style={{
        display: 'inline-block',
        color: textColor,
        fontFamily: 'Arial Black, Heiti SC, sans-serif',
        fontWeight: 900,
        fontSize,
        lineHeight: 0.86,
        letterSpacing: -2,
        textTransform: 'uppercase',
        textShadow: `10px 10px 0 ${shadowColor}, 0 4px 13px rgba(0,0,0,0.26)`,
        WebkitTextStroke: textColor === '#F4F0E8' ? '1px rgba(0,0,0,0.22)' : '0px transparent',
      }}>{kw.text}</div>
      <div style={{ marginTop: 14, width: poster.ruleWidth ?? (145 + index * 25), height: 5, background: accent, opacity: 0.9 }} />
    </div>
  );
}

export const PosterMotionVideo: React.FC<VideoProps> = ({ segments = [], keywords = [], bgVideo }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const activeSeg = segments.find((s) => frame >= toFrame(s.start, fps) && frame <= toFrame(s.end, fps));
  const active = keywords.filter((kw) => activeAt(frame, fps, kw));
  const titleKws = active.filter((kw) => (kw as any).poster?.showTitle !== false).slice(0, 3);
  const windowKws = active.filter((kw) => (kw as any).poster?.window).slice(0, 1);
  const sfxSounds: SfxProps[] = keywords.map((kw) => ({ name: 'swoosh', frame: toFrame(kw.start, fps), volume: 0.48 }));

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', background: '#101215' }}>
      <BackgroundVideo src={bgVideo} style={{ filter: 'saturate(0.86) contrast(1.05)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,10,12,0.18), transparent 35%, transparent 70%, rgba(8,10,12,0.2))', zIndex: 1 }} />
      <MainTitle />
      {windowKws.map((kw, index) => <PosterInfoWindow key={`window-${kw.text}-${kw.start}`} frame={frame} fps={fps} kw={kw} index={index} />)}
      {titleKws.map((kw, index) => <PosterTitle key={`${kw.text}-${kw.start}`} kw={kw} frame={frame} fps={fps} index={index} />)}
      {activeSeg && <Subtitle segment={activeSeg} />}
      <SFXGroup sounds={sfxSounds} />
    </div>
  );
};
