import type {CSSProperties} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const GROUP_FRAMES = 132;
const GROUP_SPACING = 114;
const PHOTO_W = 600;
const PHOTO_H = 720;
const PHOTO_TOP = 142;
const LEFT_X = 286;
const RIGHT_X = WIDTH - LEFT_X - PHOTO_W;

type CompareItem = {
  name: string;
  childSrc: string;
  doctorSrc: string;
  accent: string;
  accent2: string;
};

type MotionVariant = 'slide' | 'lift' | 'spotlight';

const ITEMS: CompareItem[] = [
  {
    name: '仲奕',
    childSrc: 'doctor-compare/full/01-child.jpg',
    doctorSrc: 'doctor-compare/full/01-doctor.jpg',
    accent: '#e0b15c',
    accent2: '#64c6a5',
  },
  {
    name: '储欣彤',
    childSrc: 'doctor-compare/full/02-child.jpg',
    doctorSrc: 'doctor-compare/full/02-doctor.jpg',
    accent: '#d98f72',
    accent2: '#7dc6d8',
  },
  {
    name: '刘媛悦',
    childSrc: 'doctor-compare/full/03-child.jpg',
    doctorSrc: 'doctor-compare/full/03-doctor.jpg',
    accent: '#d9b15f',
    accent2: '#8ebf72',
  },
  {
    name: '刘宸恺',
    childSrc: 'doctor-compare/full/04-child.jpg',
    doctorSrc: 'doctor-compare/full/04-doctor.jpg',
    accent: '#c9899b',
    accent2: '#6cc1bd',
  },
  {
    name: '刘鸿铭',
    childSrc: 'doctor-compare/full/05-child.jpg',
    doctorSrc: 'doctor-compare/full/05-doctor.jpg',
    accent: '#e0a35a',
    accent2: '#74b6df',
  },
  {
    name: '吴乐天',
    childSrc: 'doctor-compare/full/06-child.jpg',
    doctorSrc: 'doctor-compare/full/06-doctor.jpg',
    accent: '#9fa9e8',
    accent2: '#efaa76',
  },
  {
    name: '吴优',
    childSrc: 'doctor-compare/full/07-child.jpg',
    doctorSrc: 'doctor-compare/full/07-doctor.jpg',
    accent: '#77b7d8',
    accent2: '#dba2c7',
  },
  {
    name: '吴欣恬',
    childSrc: 'doctor-compare/full/08-child.jpg',
    doctorSrc: 'doctor-compare/full/08-doctor.jpg',
    accent: '#a8bd68',
    accent2: '#e89b87',
  },
  {
    name: '周根同',
    childSrc: 'doctor-compare/full/09-child.jpg',
    doctorSrc: 'doctor-compare/full/09-doctor.jpg',
    accent: '#e0b15c',
    accent2: '#64c6a5',
  },
  {
    name: '奚羽晗',
    childSrc: 'doctor-compare/full/10-child.jpg',
    doctorSrc: 'doctor-compare/full/10-doctor.jpg',
    accent: '#d98f72',
    accent2: '#7dc6d8',
  },
  {
    name: '孔俊卿',
    childSrc: 'doctor-compare/full/11-child.jpg',
    doctorSrc: 'doctor-compare/full/11-doctor.jpg',
    accent: '#d9b15f',
    accent2: '#8ebf72',
  },
  {
    name: '宗梓熙',
    childSrc: 'doctor-compare/full/12-child.jpg',
    doctorSrc: 'doctor-compare/full/12-doctor.jpg',
    accent: '#c9899b',
    accent2: '#6cc1bd',
  },
  {
    name: '张淏景',
    childSrc: 'doctor-compare/full/13-child.jpg',
    doctorSrc: 'doctor-compare/full/13-doctor.jpg',
    accent: '#e0a35a',
    accent2: '#74b6df',
  },
  {
    name: '张耘逍',
    childSrc: 'doctor-compare/full/14-child.jpg',
    doctorSrc: 'doctor-compare/full/14-doctor.jpg',
    accent: '#9fa9e8',
    accent2: '#efaa76',
  },
  {
    name: '张钧宁',
    childSrc: 'doctor-compare/full/15-child.jpg',
    doctorSrc: 'doctor-compare/full/15-doctor.jpg',
    accent: '#77b7d8',
    accent2: '#dba2c7',
  },
  {
    name: '徐秦朗',
    childSrc: 'doctor-compare/full/16-child.jpg',
    doctorSrc: 'doctor-compare/full/16-doctor.jpg',
    accent: '#a8bd68',
    accent2: '#e89b87',
  },
  {
    name: '恽骐嘉',
    childSrc: 'doctor-compare/full/17-child.jpg',
    doctorSrc: 'doctor-compare/full/17-doctor.jpg',
    accent: '#e0b15c',
    accent2: '#64c6a5',
  },
  {
    name: '朱慈欣',
    childSrc: 'doctor-compare/full/18-child.jpg',
    doctorSrc: 'doctor-compare/full/18-doctor.jpg',
    accent: '#d98f72',
    accent2: '#7dc6d8',
  },
  {
    name: '朱浩筠',
    childSrc: 'doctor-compare/full/19-child.jpg',
    doctorSrc: 'doctor-compare/full/19-doctor.jpg',
    accent: '#d9b15f',
    accent2: '#8ebf72',
  },
  {
    name: '朱颜祺',
    childSrc: 'doctor-compare/full/20-child.jpg',
    doctorSrc: 'doctor-compare/full/20-doctor.jpg',
    accent: '#c9899b',
    accent2: '#6cc1bd',
  },
  {
    name: '杨皙悦',
    childSrc: 'doctor-compare/full/21-child.jpg',
    doctorSrc: 'doctor-compare/full/21-doctor.jpg',
    accent: '#e0a35a',
    accent2: '#74b6df',
  },
  {
    name: '杨皙暖',
    childSrc: 'doctor-compare/full/22-child.jpg',
    doctorSrc: 'doctor-compare/full/22-doctor.jpg',
    accent: '#9fa9e8',
    accent2: '#efaa76',
  },
  {
    name: '沈佑泽',
    childSrc: 'doctor-compare/full/23-child.jpg',
    doctorSrc: 'doctor-compare/full/23-doctor.jpg',
    accent: '#77b7d8',
    accent2: '#dba2c7',
  },
  {
    name: '王彦恒',
    childSrc: 'doctor-compare/full/24-child.jpg',
    doctorSrc: 'doctor-compare/full/24-doctor.jpg',
    accent: '#a8bd68',
    accent2: '#e89b87',
  },
  {
    name: '王炳乾',
    childSrc: 'doctor-compare/full/25-child.jpg',
    doctorSrc: 'doctor-compare/full/25-doctor.jpg',
    accent: '#e0b15c',
    accent2: '#64c6a5',
  },
  {
    name: '胡芃芃',
    childSrc: 'doctor-compare/full/26-child.jpg',
    doctorSrc: 'doctor-compare/full/26-doctor.jpg',
    accent: '#d98f72',
    accent2: '#7dc6d8',
  },
  {
    name: '虞乐言',
    childSrc: 'doctor-compare/full/27-child.jpg',
    doctorSrc: 'doctor-compare/full/27-doctor.jpg',
    accent: '#d9b15f',
    accent2: '#8ebf72',
  },
  {
    name: '陈嘉一',
    childSrc: 'doctor-compare/full/28-child.jpg',
    doctorSrc: 'doctor-compare/full/28-doctor.jpg',
    accent: '#c9899b',
    accent2: '#6cc1bd',
  },
  {
    name: '陈尚闻',
    childSrc: 'doctor-compare/full/29-child.jpg',
    doctorSrc: 'doctor-compare/full/29-doctor.jpg',
    accent: '#e0a35a',
    accent2: '#74b6df',
  },
];

const MOTION_VARIANTS: MotionVariant[] = ['slide', 'lift', 'spotlight'];

const getMotionVariant = (index: number) =>
  MOTION_VARIANTS[Math.floor(index / 2) % MOTION_VARIANTS.length];

export const DOCTOR_COMPARE_PREVIEW_FRAMES =
  (ITEMS.length - 1) * GROUP_SPACING + GROUP_FRAMES;

export const DOCTOR_COMPARE_PREVIEW_DURATION = DOCTOR_COMPARE_PREVIEW_FRAMES / FPS;

const ease = Easing.bezier(0.16, 1, 0.3, 1);

const clampProgress = (value: number) => Math.min(1, Math.max(0, value));

const smooth = (frame: number, input: [number, number]) =>
  interpolate(frame, input, [0, 1], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const fadeForScene = (frame: number) => {
  const enter = smooth(frame, [0, 24]);
  const exit = interpolate(frame, [GROUP_FRAMES - 22, GROUP_FRAMES - 4], [1, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return enter * exit;
};

const labelStyle: CSSProperties = {
  position: 'absolute',
  top: -54,
  left: 0,
  width: '100%',
  textAlign: 'center',
  color: '#314156',
  fontFamily: '"Heiti SC", "PingFang SC", sans-serif',
  fontSize: 32,
  fontWeight: 700,
  letterSpacing: 0,
  textShadow: '0 2px 12px rgba(255, 255, 255, 0.86)',
};

const PhotoFrame: React.FC<{
  src: string;
  label: string;
  item: CompareItem;
  side: 'left' | 'right';
  delay: number;
  variant: MotionVariant;
}> = ({src, label, item, side, delay, variant}) => {
  const frame = useCurrentFrame();
  const enter = smooth(frame - delay, [0, 24]);
  const exit = interpolate(frame, [GROUP_FRAMES - 24, GROUP_FRAMES - 2], [1, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = enter * exit;
  const direction = side === 'left' ? -1 : 1;
  const slideStart = variant === 'slide' ? 92 : variant === 'lift' ? 34 : 62;
  const liftStart = variant === 'slide' ? 24 : variant === 'lift' ? 92 : -18;
  const scaleStart = variant === 'slide' ? 0.965 : variant === 'lift' ? 0.91 : 1.055;
  const rotateStart = variant === 'spotlight' ? direction * 2.4 : variant === 'lift' ? direction * -1.2 : 0;
  const slide = interpolate(enter, [0, 1], [direction * slideStart, 0]);
  const leave = interpolate(frame, [GROUP_FRAMES - 26, GROUP_FRAMES], [0, direction * 42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lift = interpolate(enter, [0, 1], [liftStart, 0]);
  const scale = interpolate(enter, [0, 1], [scaleStart, 1]);
  const rotate = interpolate(enter, [0, 1], [rotateStart, 0]);
  const imageScaleEnd = variant === 'lift' ? 1.07 : variant === 'spotlight' ? 1.035 : 1.045;
  const imageScale = interpolate(frame, [0, GROUP_FRAMES], [1.006, imageScaleEnd], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: side === 'left' ? LEFT_X : RIGHT_X,
        top: PHOTO_TOP,
        width: PHOTO_W,
        height: PHOTO_H,
        opacity,
        transform: `translate3d(${slide + leave}px, ${lift}px, 0) scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: '50% 50%',
      }}
    >
      <div style={labelStyle}>{label}</div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          borderRadius: 8,
          border: '2px solid rgba(255, 255, 255, 0.92)',
          background: 'rgba(255, 255, 255, 0.52)',
          boxShadow:
            '0 30px 80px rgba(61, 91, 136, 0.2), 0 10px 28px rgba(233, 132, 111, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.72)',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: 'absolute',
            inset: -24,
            width: PHOTO_W + 48,
            height: PHOTO_H + 48,
            objectFit: 'cover',
            filter: 'blur(24px) saturate(1.12) brightness(1.08)',
            opacity: 0.48,
            transform: `scale(${imageScale + 0.025})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.56))',
          }}
        />
        <Img
          src={staticFile(src)}
          style={{
            position: 'absolute',
            left: 18,
            top: 18,
            width: PHOTO_W - 36,
            height: PHOTO_H - 36,
            objectFit: 'contain',
            transform: `scale(${imageScale})`,
            filter: 'drop-shadow(0 16px 26px rgba(54, 76, 108, 0.24))',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            bottom: 18,
            height: 4,
            borderRadius: 4,
            background: `linear-gradient(90deg, ${item.accent}, rgba(255,255,255,0.75), ${item.accent2})`,
            opacity: 0.92,
          }}
        />
      </div>
    </div>
  );
};

const Connector: React.FC<{item: CompareItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const sceneFade = fadeForScene(frame);
  const line = smooth(frame, [18, 42]);
  const pulse = interpolate(frame, [42, 76, 110], [0.76, 1, 0.76], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: LEFT_X + PHOTO_W,
        top: PHOTO_TOP + PHOTO_H / 2 - 1,
        width: RIGHT_X - LEFT_X - PHOTO_W,
        height: 2,
        opacity: sceneFade * pulse,
        transform: `scaleX(${line})`,
        transformOrigin: '50% 50%',
        background: `linear-gradient(90deg, ${item.accent}, rgba(255, 255, 255, 0.96), ${item.accent2})`,
      }}
    />
  );
};

const NamePlate: React.FC<{item: CompareItem; variant: MotionVariant}> = ({item, variant}) => {
  const frame = useCurrentFrame();
  const enter = smooth(frame, [24, 50]);
  const exit = interpolate(frame, [GROUP_FRAMES - 24, GROUP_FRAMES - 4], [1, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = enter * exit;
  const yStart = variant === 'lift' ? 48 : variant === 'spotlight' ? -22 : 28;
  const scaleStart = variant === 'spotlight' ? 1.08 : variant === 'lift' ? 0.88 : 1;
  const y = interpolate(enter, [0, 1], [yStart, 0]);
  const scale = interpolate(enter, [0, 1], [scaleStart, 1]);
  const underline = smooth(frame, [38, 62]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 884,
        textAlign: 'center',
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          color: '#2b2637',
          fontFamily: '"Songti SC", "STSong", serif',
          fontSize: 84,
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: 0,
          textShadow:
            '0 4px 0 rgba(255, 255, 255, 0.82), 0 18px 34px rgba(83, 103, 139, 0.18)',
        }}
      >
        {item.name}
      </div>
      <div
        style={{
          width: 268,
          height: 5,
          margin: '24px auto 0',
          borderRadius: 5,
          transform: `scaleX(${underline})`,
          transformOrigin: '50% 50%',
          background: `linear-gradient(90deg, transparent, ${item.accent}, #ffffff, ${item.accent2}, transparent)`,
        }}
      />
    </div>
  );
};

const Background: React.FC<{item: CompareItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const opacity = fadeForScene(frame);
  const drift = interpolate(frame, [0, GROUP_FRAMES], [-26, 26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundColor: '#fbfdff',
        background:
          'linear-gradient(115deg, #fff2c7 0%, #fbfdff 26%, #dff8ff 51%, #f4e8ff 76%, #fff0e6 100%)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -260,
          top: 92,
          width: WIDTH + 520,
          height: 210,
          transform: `translateX(${drift}px) rotate(-7deg)`,
          background:
            'linear-gradient(90deg, rgba(255, 207, 109, 0.55), rgba(255, 143, 163, 0.46), rgba(119, 212, 232, 0.52))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -240,
          top: 708,
          width: WIDTH + 480,
          height: 190,
          transform: `translateX(${-drift}px) rotate(6deg)`,
          background:
            'linear-gradient(90deg, rgba(129, 230, 191, 0.42), rgba(255, 236, 120, 0.48), rgba(178, 152, 255, 0.38))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -180,
          top: 356,
          width: WIDTH + 360,
          height: 150,
          transform: `translateX(${drift * 0.45}px) rotate(-3deg)`,
          background:
            `linear-gradient(90deg, ${item.accent}33, rgba(255, 255, 255, 0.5), ${item.accent2}38)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.22) 0px, rgba(255, 255, 255, 0.22) 2px, transparent 2px, transparent 86px)',
          opacity: 0.5,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.12) 52%, rgba(255, 255, 255, 0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const SfxLayer: React.FC<{variant: MotionVariant}> = ({variant}) => {
  const entranceSfx =
    variant === 'slide' ? 'sfx/whoosh.wav' : variant === 'lift' ? 'sfx/swoosh.wav' : 'sfx/whoosh_alt2.wav';

  return (
    <Sequence from={1} durationInFrames={30}>
      <Audio src={staticFile(entranceSfx)} volume={0.14} />
    </Sequence>
  );
};

const CompareScene: React.FC<{item: CompareItem; variant: MotionVariant}> = ({item, variant}) => {
  const frame = useCurrentFrame();
  const vignette = clampProgress(interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }));

  return (
    <AbsoluteFill>
      <Background item={item} />
      <AbsoluteFill
        style={{
          boxShadow: `inset 0 0 ${80 * vignette}px rgba(255, 255, 255, 0.44)`,
        }}
      />
      <Connector item={item} />
      <PhotoFrame src={item.childSrc} label="小时候" item={item} side="left" delay={0} variant={variant} />
      <PhotoFrame src={item.doctorSrc} label="现在" item={item} side="right" delay={6} variant={variant} />
      <NamePlate item={item} variant={variant} />
      <SfxLayer variant={variant} />
    </AbsoluteFill>
  );
};

export const DoctorComparePreview: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: WIDTH,
        height: HEIGHT,
        overflow: 'hidden',
        backgroundColor: '#fbfdff',
      }}
    >
      {ITEMS.map((item, index) => (
        <Sequence
          key={item.name}
          from={index * GROUP_SPACING}
          durationInFrames={GROUP_FRAMES}
          style={{zIndex: index + 1}}
        >
          <CompareScene item={item} variant={getMotionVariant(index)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
