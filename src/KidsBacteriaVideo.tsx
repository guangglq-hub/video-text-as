import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SFXGroup, type SfxProps } from './components/SFX';

export const KIDS_BACTERIA_DURATION = 63;

type Scene = {
  start: number;
  end: number;
  image: string;
  eyebrow: string;
  title: string;
  lines: string[];
  sticker: string;
  accent: string;
};

type Caption = { start: number; end: number; text: string };

const scenes: Scene[] = [
  {
    start: 0,
    end: 12,
    image: 'kids-bacteria/intro.png',
    eyebrow: '看不见的小世界',
    title: '细菌都是坏蛋吗？',
    lines: ['有些会让人生病', '很多也是小帮手'],
    sticker: '细菌小到要用显微镜才能看见',
    accent: '#58c7d8',
  },
  {
    start: 12,
    end: 24,
    image: 'kids-bacteria/yogurt.png',
    eyebrow: '生活中的用处 1',
    title: '牛奶变酸奶',
    lines: ['细菌改变牛奶里的糖', '做出香香的酸奶'],
    sticker: '酸奶里的小帮手：乳酸菌',
    accent: '#ff9bad',
  },
  {
    start: 24,
    end: 37,
    image: 'kids-bacteria/fermentation.png',
    eyebrow: '生活中的用处 2',
    title: '发酵让食物变化',
    lines: ['帮助制作泡菜和奶酪', '食物要由大人安全制作'],
    sticker: '不要自己尝试不认识的细菌',
    accent: '#f5b942',
  },
  {
    start: 37,
    end: 48,
    image: 'kids-bacteria/gut.png',
    eyebrow: '生活中的用处 3',
    title: '肚子里的小园丁',
    lines: ['许多好细菌住在肠道里', '帮助身体保持平衡'],
    sticker: '它们是身体里的微小邻居',
    accent: '#68cf8c',
  },
  {
    start: 48,
    end: 63,
    image: 'kids-bacteria/wash.png',
    eyebrow: '今天的小任务',
    title: '认真洗手',
    lines: ['饭前洗手', '上厕所后洗手', '用肥皂搓一搓'],
    sticker: '有些细菌能帮忙，洗手也很重要',
    accent: '#65b9ff',
  },
];

const captions: Caption[] = [
  { start: 0, end: 4, text: '我们的身边，住着许多看不见的细菌。' },
  { start: 4, end: 8, text: '有些细菌可能让我们生病。' },
  { start: 8, end: 12, text: '可是，很多细菌也是勤劳的小帮手。' },
  { start: 12, end: 16, text: '第一位小帮手住在酸奶工厂。' },
  { start: 16, end: 20.5, text: '它们把牛奶里的糖慢慢变一变。' },
  { start: 20.5, end: 24, text: '牛奶就变成了香香的酸奶。' },
  { start: 24, end: 28, text: '小帮手也会帮助制作泡菜和奶酪。' },
  { start: 28, end: 31.5, text: '这个过程叫发酵。' },
  { start: 31.5, end: 37, text: '食物要由大人安全制作，不能自己乱试。' },
  { start: 37, end: 41.5, text: '还有很多好细菌住在我们的肚子里。' },
  { start: 41.5, end: 48, text: '它们像小园丁，帮助身体保持平衡。' },
  { start: 48, end: 52, text: '细菌有好朋友，也有可能让人生病的家伙。' },
  { start: 52, end: 56.5, text: '吃饭前、上厕所后，要用肥皂认真洗手。' },
  { start: 56.5, end: 60, text: '细菌很小，有些细菌能帮忙。' },
  { start: 60, end: 63, text: '认真洗手，就能更好地保护我们！' },
];

const sfx: SfxProps[] = [
  { name: 'ding', frame: 5, volume: 0.22 },
  { name: 'whoosh', frame: 12 * 30, volume: 0.18 },
  { name: 'pop', frame: 20 * 30, volume: 0.2 },
  { name: 'whoosh', frame: 24 * 30, volume: 0.18 },
  { name: 'ding', frame: 28 * 30, volume: 0.18 },
  { name: 'swoosh', frame: 37 * 30, volume: 0.18 },
  { name: 'pop', frame: 42 * 30, volume: 0.18 },
  { name: 'whoosh', frame: 48 * 30, volume: 0.2 },
  { name: 'ding', frame: 60 * 30, volume: 0.22 },
];

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const getActive = <T extends { start: number; end: number }>(items: T[], second: number) =>
  items.find((item) => second >= item.start && second < item.end) ?? items[items.length - 1];

const SceneImage: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const second = frame / fps;
  const local = Math.max(0, second - scene.start);
  const opacity =
    interpolate(second, [scene.start, scene.start + 0.5], [0, 1], clamp) *
    interpolate(second, [scene.end - 0.5, scene.end], [1, 0], clamp);
  const scale = interpolate(local, [0, scene.end - scene.start], [1.02, 1.09], clamp);

  return (
    <AbsoluteFill style={{ opacity, zIndex: index }}>
      <Img
        src={staticFile(scene.image)}
        style={{ width, height, objectFit: 'cover', transform: `scale(${scale})`, filter: 'saturate(1.06) contrast(1.02)' }}
      />
    </AbsoluteFill>
  );
};

const InfoPanel: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const enter = spring({ frame: frame - scene.start * fps, fps, config: { damping: 16, stiffness: 105, mass: 0.8 } });
  const fade = interpolate(second, [scene.start, scene.start + 0.45, scene.end - 0.35, scene.end], [0, 1, 1, 0], clamp);

  return (
    <div
      style={{
        position: 'absolute',
        left: 76,
        top: 66,
        width: 720,
        zIndex: 20,
        opacity: fade,
        transform: `translateY(${interpolate(enter, [0, 1], [26, 0], clamp)}px)`,
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
        color: 'white',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          padding: '10px 18px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.92)',
          color: '#183047',
          fontSize: 27,
          fontWeight: 800,
          boxShadow: '0 10px 28px rgba(0,0,0,0.18)',
        }}
      >
        {scene.eyebrow}
      </div>
      <div
        style={{
          marginTop: 22,
          maxWidth: 710,
          fontSize: scene.title.length > 10 ? 66 : 76,
          lineHeight: 1.05,
          fontWeight: 900,
          color: '#fff9df',
          textShadow: '0 5px 0 rgba(0,0,0,0.17), 0 14px 34px rgba(0,0,0,0.38)',
        }}
      >
        {scene.title}
      </div>
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
        {scene.lines.map((line, index) => {
          const p = spring({ frame: frame - scene.start * fps - 16 - index * 9, fps, config: { damping: 15, stiffness: 120 } });
          return (
            <div
              key={line}
              style={{
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [-24, 0], clamp)}px)`,
                padding: '12px 19px',
                borderRadius: 18,
                border: `3px solid ${index === 0 ? scene.accent : 'rgba(255,255,255,0.62)'}`,
                background: 'rgba(12,35,47,0.58)',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                fontSize: 33,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                textShadow: '0 3px 8px rgba(0,0,0,0.42)',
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
  const opacity = interpolate(second, [scene.start + 1.2, scene.start + 1.8, scene.end - 0.45, scene.end], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        right: 90,
        bottom: 142,
        zIndex: 22,
        maxWidth: 610,
        opacity,
        transform: `rotate(${Math.sin(frame / 17) * 1.6}deg)`,
        padding: '16px 22px',
        borderRadius: 24,
        background: `linear-gradient(135deg, ${scene.accent}, rgba(255,255,255,0.94))`,
        color: '#173047',
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
        fontSize: 29,
        fontWeight: 900,
        boxShadow: '0 16px 38px rgba(0,0,0,0.22)',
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
        left: 70,
        right: 70,
        bottom: 42,
        zIndex: 30,
        opacity,
        color: 'white',
        textAlign: 'center',
        fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
        fontSize: caption.text.length > 22 ? 36 : 42,
        lineHeight: 1.2,
        fontWeight: 800,
        whiteSpace: 'nowrap',
        textShadow: '0 4px 0 rgba(0,0,0,0.42), 0 8px 22px rgba(0,0,0,0.72)',
      }}
    >
      {caption.text}
    </div>
  );
};

const Bubbles: React.FC = () => {
  const frame = useCurrentFrame();
  const bubbles = Array.from({ length: 16 }, (_, i) => {
    const x = 90 + ((i * 233) % 1740);
    const y = 80 + ((i * 137 + frame * (0.18 + (i % 3) * 0.05)) % 850);
    const size = 7 + (i % 4) * 4;
    return { x, y, size, opacity: 0.15 + (i % 4) * 0.08 };
  });
  return (
    <AbsoluteFill style={{ zIndex: 13, pointerEvents: 'none' }}>
      {bubbles.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x,
            top: b.y,
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.72)',
            opacity: b.opacity,
            boxShadow: '0 0 12px rgba(255,255,255,0.45)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const KidsBacteriaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const second = frame / fps;
  const activeScene = getActive(scenes, second);
  const activeCaption = getActive(captions, second);
  const fade = interpolate(second, [0, 0.9, KIDS_BACTERIA_DURATION - 0.8, KIDS_BACTERIA_DURATION], [1, 0, 0, 1], {
    ...clamp,
    easing: Easing.ease,
  });

  return (
    <AbsoluteFill style={{ background: '#fff4d7' }}>
      {scenes.map((scene, index) => <SceneImage key={scene.title} scene={scene} index={index} />)}
      <AbsoluteFill style={{ zIndex: 10, background: 'linear-gradient(90deg, rgba(10,31,45,0.70), rgba(10,31,45,0.24) 47%, rgba(10,31,45,0.02) 75%)' }} />
      <AbsoluteFill style={{ zIndex: 11, background: 'linear-gradient(0deg, rgba(4,14,22,0.56), rgba(4,14,22,0) 29%)' }} />
      <Bubbles />
      <InfoPanel scene={activeScene} />
      <Sticker scene={activeScene} />
      <CaptionLine caption={activeCaption} />
      <Audio src={staticFile('kids-bacteria/narration.wav')} volume={1} />
      <SFXGroup sounds={sfx} />
      <AbsoluteFill style={{ zIndex: 100, background: '#fff7df', opacity: fade }} />
      <Sequence from={Math.round((KIDS_BACTERIA_DURATION - 0.3) * fps)} durationInFrames={Math.round(0.3 * fps)}>
        <AbsoluteFill style={{ zIndex: 110, background: '#fff7df' }} />
      </Sequence>
    </AbsoluteFill>
  );
};
