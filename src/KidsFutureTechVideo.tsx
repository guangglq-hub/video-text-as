import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SFXGroup, type SfxProps } from './components/SFX';

export const KIDS_FUTURE_TECH_DURATION = 72;

type Scene = {
  start: number;
  end: number;
  image: string;
  eyebrow: string;
  title: string;
  lines: string[];
  accent: string;
  sticker: string;
  align: 'left' | 'right';
};

type Caption = {
  start: number;
  end: number;
  text: string;
};

const scenes: Scene[] = [
  {
    start: 0,
    end: 8,
    image: 'kids-tech/intro.png',
    eyebrow: '未来小乐园',
    title: '三个温柔的新朋友',
    lines: ['脑机接口', '机械臂', 'VR 设备'],
    accent: '#ffb703',
    sticker: '像玩具一样安全地认识科技',
    align: 'left',
  },
  {
    start: 8,
    end: 25,
    image: 'kids-tech/bci.png',
    eyebrow: '第一个朋友',
    title: '脑机接口',
    lines: ['听见很小的脑信号', '把想法变成简单指令', '不是魔法，也不是读心术'],
    accent: '#5bc0eb',
    sticker: '想法 -> 小信号 -> 机器动作',
    align: 'left',
  },
  {
    start: 25,
    end: 41,
    image: 'kids-tech/robot-arm.png',
    eyebrow: '第二个朋友',
    title: '机械臂',
    lines: ['像一只很稳的手', '帮人拿东西、搭积木', '听指令，一步一步做'],
    accent: '#35c46f',
    sticker: '稳稳拿，轻轻放',
    align: 'left',
  },
  {
    start: 41,
    end: 58,
    image: 'kids-tech/vr.png',
    eyebrow: '第三个朋友',
    title: 'VR 设备',
    lines: ['眼睛看到假装的世界', '坐在教室里去旅行', '安全地学习新地方'],
    accent: '#9b5de5',
    sticker: '身体在教室，眼睛去旅行',
    align: 'left',
  },
  {
    start: 58,
    end: 72,
    image: 'kids-tech/intro.png',
    eyebrow: '小小复习',
    title: '科技可以很聪明，也很温柔',
    lines: ['脑机接口：帮想法说话', '机械臂：帮小手变强', 'VR：帮眼睛去旅行'],
    accent: '#ff6b6b',
    sticker: '长大也能发明好科技',
    align: 'right',
  },
];

const captions: Caption[] = [
  { start: 0, end: 4.2, text: '小朋友们，今天我们去未来小乐园，' },
  { start: 4.2, end: 8, text: '看三个很厉害，也很温柔的新朋友。' },
  { start: 8, end: 11, text: '第一个，叫脑机接口。' },
  { start: 11, end: 14.2, text: '它像一顶会听想法的小发带。' },
  { start: 14.2, end: 20.2, text: '大脑会发出很小很小的信号，机器学着听懂它。' },
  { start: 20.2, end: 25, text: '它不是魔法，只是把想法变成简单指令。' },
  { start: 25, end: 28, text: '第二个，是机械臂。' },
  { start: 28, end: 33.4, text: '它像一只很稳的手，可以帮人拿东西、搭积木。' },
  { start: 33.4, end: 41, text: '它会听工程师给的指令，一步一步慢慢做。' },
  { start: 41, end: 44, text: '第三个，是 VR 设备。' },
  { start: 44, end: 48.8, text: '戴上它，眼睛会看到一个假装的世界。' },
  { start: 48.8, end: 58, text: '我们可以去月亮、海底、博物馆，但身体还在教室里。' },
  { start: 58, end: 62.8, text: '脑机接口，帮想法说话。' },
  { start: 62.8, end: 66.6, text: '机械臂，帮小手变强。' },
  { start: 66.6, end: 70.4, text: 'VR，帮眼睛去旅行。' },
  { start: 70.4, end: 72, text: '你们也可以发明聪明又温柔的科技。' },
];

const sfx: SfxProps[] = [
  { name: 'ding', frame: 6, volume: 0.28 },
  { name: 'whoosh', frame: 8 * 30, volume: 0.2 },
  { name: 'pop', frame: 12 * 30, volume: 0.22 },
  { name: 'whoosh', frame: 25 * 30, volume: 0.2 },
  { name: 'pop', frame: 30 * 30, volume: 0.2 },
  { name: 'swoosh', frame: 41 * 30, volume: 0.2 },
  { name: 'ding', frame: 46 * 30, volume: 0.2 },
  { name: 'impact', frame: 58 * 30, volume: 0.18 },
  { name: 'ding', frame: 70 * 30, volume: 0.22 },
];

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const getActive = <T extends { start: number; end: number }>(items: T[], second: number) =>
  items.find((item) => second >= item.start && second < item.end) ?? items[items.length - 1];

const SceneImage: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const second = frame / fps;
  const local = Math.max(0, second - scene.start);
  const duration = scene.end - scene.start;
  const opacity =
    interpolate(second, [scene.start, scene.start + 0.55], [0, 1], clamp) *
    interpolate(second, [scene.end - 0.55, scene.end], [1, 0], clamp);
  const scale = interpolate(local, [0, duration], [1.035, 1.105], clamp);
  const pan = interpolate(local, [0, duration], scene.align === 'left' ? [-18, 12] : [16, -10], clamp);

  return (
    <AbsoluteFill style={{ opacity, zIndex: index }}>
      <Img
        src={staticFile(scene.image)}
        style={{
          width,
          height,
          objectFit: 'cover',
          transform: `scale(${scale}) translateX(${pan}px)`,
          filter: 'saturate(1.04) contrast(1.02)',
        }}
      />
    </AbsoluteFill>
  );
};

const TextPanel: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneStart = scene.start * fps;
  const enter = spring({
    frame: frame - sceneStart,
    fps,
    config: { damping: 18, stiffness: 95, mass: 0.8 },
  });
  const y = interpolate(enter, [0, 1], [32, 0], clamp);
  const second = frame / fps;
  const fade = interpolate(second, [scene.start, scene.start + 0.5, scene.end - 0.35, scene.end], [0, 1, 1, 0], clamp);
  const isRight = scene.align === 'right';

  return (
    <div
      style={{
        position: 'absolute',
        top: 72,
        left: isRight ? undefined : 86,
        right: isRight ? 86 : undefined,
        width: 690,
        opacity: fade,
        transform: `translateY(${y}px)`,
        zIndex: 20,
        color: 'white',
        textAlign: isRight ? 'right' : 'left',
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 18px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.88)',
          color: '#183047',
          boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: scene.accent,
            display: 'inline-block',
          }}
        />
        {scene.eyebrow}
      </div>

      <div
        style={{
          marginTop: 24,
          fontSize: scene.title.length > 12 ? 62 : 78,
          lineHeight: 1.06,
          fontWeight: 900,
          color: '#fff7df',
          textShadow: '0 5px 0 rgba(0,0,0,0.16), 0 14px 34px rgba(0,0,0,0.38)',
          letterSpacing: 0,
        }}
      >
        {scene.title}
      </div>

      <div
        style={{
          marginTop: 28,
          display: 'flex',
          flexDirection: 'column',
          gap: 13,
          alignItems: isRight ? 'flex-end' : 'flex-start',
        }}
      >
        {scene.lines.map((line, idx) => {
          const delay = idx * 9;
          const p = spring({
            frame: frame - sceneStart - 18 - delay,
            fps,
            config: { damping: 15, stiffness: 120, mass: 0.75 },
          });
          return (
            <div
              key={line}
              style={{
                transform: `translateX(${interpolate(p, [0, 1], [isRight ? 26 : -26, 0], clamp)}px)`,
                opacity: interpolate(p, [0, 0.5, 1], [0, 0.75, 1], clamp),
                background: 'rgba(10,27,42,0.58)',
                border: `3px solid ${idx === 0 ? scene.accent : 'rgba(255,255,255,0.55)'}`,
                borderRadius: 18,
                padding: '13px 20px',
                fontSize: 34,
                fontWeight: 800,
                color: 'white',
                boxShadow: '0 10px 26px rgba(0,0,0,0.22)',
                textShadow: '0 3px 8px rgba(0,0,0,0.45)',
                whiteSpace: 'nowrap',
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Sticker: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const opacity = interpolate(second, [scene.start + 1.4, scene.start + 2, scene.end - 0.5, scene.end], [0, 1, 1, 0], clamp);
  const wobble = Math.sin(frame / 16) * 2.4;

  return (
    <div
      style={{
        position: 'absolute',
        right: scene.align === 'right' ? 90 : 112,
        bottom: 150,
        maxWidth: 540,
        opacity,
        transform: `rotate(${wobble}deg)`,
        zIndex: 22,
        padding: '18px 24px',
        borderRadius: 26,
        background: `linear-gradient(135deg, ${scene.accent}, rgba(255,255,255,0.92))`,
        color: '#13283b',
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
        fontSize: 30,
        lineHeight: 1.22,
        fontWeight: 900,
        boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
      }}
    >
      {scene.sticker}
    </div>
  );
};

const CaptionLine: React.FC<{ caption: Caption }> = ({ caption }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const opacity = interpolate(second, [caption.start, caption.start + 0.12, caption.end - 0.12, caption.end], [0, 1, 1, 0], clamp);

  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        bottom: 48,
        zIndex: 30,
        opacity,
        textAlign: 'center',
        color: 'white',
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
        fontSize: caption.text.length > 24 ? 37 : 43,
        lineHeight: 1.22,
        fontWeight: 800,
        textShadow: '0 4px 0 rgba(0,0,0,0.42), 0 8px 22px rgba(0,0,0,0.72)',
        whiteSpace: 'nowrap',
      }}
    >
      {caption.text}
    </div>
  );
};

const Sparkles: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = Array.from({ length: 18 }, (_, i) => {
    const x = 130 + ((i * 179) % 1660);
    const y = 82 + ((i * 113) % 760);
    const delay = i * 5;
    const opacity = interpolate(Math.sin((frame + delay) / 17), [-1, 1], [0.12, 0.58], clamp);
    const scale = interpolate(Math.sin((frame + delay) / 23), [-1, 1], [0.72, 1.2], clamp);
    return { x, y, opacity, scale, color: i % 3 === 0 ? '#fff1a8' : i % 3 === 1 ? '#9ee7ff' : '#ffc2e2' };
  });

  return (
    <AbsoluteFill style={{ zIndex: 12, pointerEvents: 'none' }}>
      {dots.map((dot, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: dot.x,
            top: dot.y,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: dot.color,
            opacity: dot.opacity,
            transform: `scale(${dot.scale})`,
            boxShadow: `0 0 18px ${dot.color}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const KidsFutureTechVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const activeScene = getActive(scenes, second);
  const activeCaption = getActive(captions, second);
  const vignetteOpacity = interpolate(second, [0, 1.4, KIDS_FUTURE_TECH_DURATION - 1.1, KIDS_FUTURE_TECH_DURATION], [0.9, 0, 0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.ease,
  });

  return (
    <AbsoluteFill style={{ background: '#f6e6c8' }}>
      {scenes.map((scene, index) => (
        <SceneImage key={scene.title + scene.start} scene={scene} index={index} />
      ))}

      <AbsoluteFill
        style={{
          zIndex: 10,
          background:
            activeScene.align === 'right'
              ? 'linear-gradient(270deg, rgba(11,32,48,0.68) 0%, rgba(11,32,48,0.28) 41%, rgba(11,32,48,0.04) 73%)'
              : 'linear-gradient(90deg, rgba(11,32,48,0.68) 0%, rgba(11,32,48,0.26) 42%, rgba(11,32,48,0.04) 73%)',
        }}
      />
      <AbsoluteFill
        style={{
          zIndex: 11,
          background: 'linear-gradient(0deg, rgba(5,12,20,0.58) 0%, rgba(5,12,20,0) 27%, rgba(255,255,255,0.08) 100%)',
        }}
      />

      <Sparkles />
      <TextPanel scene={activeScene} />
      <Sticker scene={activeScene} />
      <CaptionLine caption={activeCaption} />

      <Audio src={staticFile('kids-tech/narration.wav')} volume={1} />
      <SFXGroup sounds={sfx} />

      <AbsoluteFill style={{ zIndex: 100, background: '#fff7df', opacity: vignetteOpacity }} />

      <Sequence from={Math.round((KIDS_FUTURE_TECH_DURATION - 0.35) * fps)} durationInFrames={Math.round(0.35 * fps)}>
        <AbsoluteFill style={{ background: '#fff7df', zIndex: 110 }} />
      </Sequence>
    </AbsoluteFill>
  );
};
