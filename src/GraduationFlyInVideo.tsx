import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { GRADUATION_GROUP_CLIP, GRADUATION_PERSONAL_CLIPS } from './graduationClipData';

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const ENTRY_FRAMES = 10;
const EXIT_FRAMES = 15;
const TILE_W = 480;
const TILE_H = 270;
const GRID_TOP = 135;
const ACTIVE_W = 1632;
const ACTIVE_H = 918;
const ACTIVE_BASE_LEFT = (WIDTH - ACTIVE_W) / 2;
const ACTIVE_BASE_TOP = (HEIGHT - ACTIVE_H) / 2;
const ACTIVE_START_SCALE = 120 / 85;
const MOSAIC_HOLD_FRAMES = 20;
const AUDIO_OVERLAP_FRAMES = 6;

type GridPosition = {
  col: number;
  row: number;
};

type ActiveMotion = {
  x: number;
  y: number;
  entryX: number;
  entryY: number;
};

type SourceClip = (typeof GRADUATION_PERSONAL_CLIPS)[number];

type Clip = SourceClip & {
  position: GridPosition;
  active: ActiveMotion;
};

const GRID_POSITIONS: GridPosition[] = [
  { col: 0, row: 0 },
  { col: 3, row: 2 },
  { col: 3, row: 0 },
  { col: 0, row: 2 },
  { col: 0, row: 1 },
  { col: 3, row: 1 },
  { col: 1, row: 0 },
  { col: 2, row: 2 },
  { col: 2, row: 0 },
  { col: 1, row: 2 },
  { col: 1, row: 1 },
  { col: 2, row: 1 },
];

const ACTIVE_MOTIONS: ActiveMotion[] = [
  { x: -92, y: -42, entryX: 120, entryY: -70 },
  { x: 76, y: 24, entryX: -140, entryY: 84 },
  { x: 18, y: -66, entryX: 92, entryY: 104 },
  { x: -54, y: 58, entryX: -110, entryY: -78 },
  { x: 94, y: -22, entryX: 136, entryY: 44 },
  { x: -104, y: 18, entryX: -128, entryY: 72 },
  { x: 40, y: 44, entryX: 82, entryY: -96 },
  { x: -24, y: -52, entryX: -92, entryY: 94 },
  { x: 112, y: 54, entryX: 132, entryY: -64 },
  { x: -82, y: -18, entryX: -118, entryY: -58 },
  { x: 20, y: 68, entryX: 78, entryY: 86 },
  { x: 68, y: -44, entryX: -126, entryY: 52 },
];

const CLIPS: Clip[] = GRADUATION_PERSONAL_CLIPS.map((clip, index) => ({
  ...clip,
  position: GRID_POSITIONS[index],
  active: ACTIVE_MOTIONS[index],
}));

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const getAudioOverlapFrames = (_clip: SourceClip) => AUDIO_OVERLAP_FRAMES;

const getShrinkStart = (clip: SourceClip) =>
  Math.min(
    clip.durationFrames,
    Math.max(ENTRY_FRAMES + 10, clip.speechEndFrames, clip.durationFrames - getAudioOverlapFrames(clip)),
  );

const getClipStart = (index: number) =>
  CLIPS.slice(0, index).reduce(
    (sum, clip) => sum + clip.durationFrames - getAudioOverlapFrames(clip),
    0,
  );

const getSettledAt = (clip: Clip, index: number) => getClipStart(index) + getShrinkStart(clip) + EXIT_FRAMES;

const LAST_SETTLED_FRAME = CLIPS.reduce(
  (max, clip, index) => Math.max(max, getSettledAt(clip, index)),
  0,
);

const LAST_AUDIO_FRAME = CLIPS.reduce(
  (max, clip, index) => Math.max(max, getClipStart(index) + clip.durationFrames),
  0,
);

const GROUP_START = Math.max(LAST_SETTLED_FRAME, LAST_AUDIO_FRAME) + MOSAIC_HOLD_FRAMES;

export const GRADUATION_FLYIN_DURATION = (GROUP_START + GRADUATION_GROUP_CLIP.durationFrames) / FPS;

const getTarget = (position: GridPosition) => ({
  left: position.col * TILE_W,
  top: GRID_TOP + position.row * TILE_H,
});

const getActiveRect = (active: ActiveMotion) => ({
  left: clamp(ACTIVE_BASE_LEFT + active.x, 0, WIDTH - ACTIVE_W),
  top: clamp(ACTIVE_BASE_TOP + active.y, 0, HEIGHT - ACTIVE_H),
  width: ACTIVE_W,
  height: ACTIVE_H,
});

const FrozenVideo: React.FC<{
  clip: Clip;
  freezeFrame: number;
  style?: React.CSSProperties;
}> = ({ clip, freezeFrame, style }) => (
  <Freeze frame={Math.max(freezeFrame, 0)}>
    <OffthreadVideo
      muted
      src={staticFile(clip.src)}
      style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }}
    />
  </Freeze>
);

const SettledTile: React.FC<{ clip: Clip }> = ({ clip }) => {
  const target = getTarget(clip.position);
  const freezeFrame = getShrinkStart(clip) - 1;

  return (
    <AbsoluteFill
      style={{
        left: target.left,
        top: target.top,
        width: TILE_W,
        height: TILE_H,
        right: 'auto',
        bottom: 'auto',
        overflow: 'hidden',
        zIndex: 30,
      }}
    >
      <FrozenVideo clip={clip} freezeFrame={freezeFrame} />
    </AbsoluteFill>
  );
};

const FlyingTile: React.FC<{ clip: Clip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const target = getTarget(clip.position);
  const active = getActiveRect(clip.active);
  const targetCenterX = target.left + TILE_W / 2;
  const targetCenterY = target.top + TILE_H / 2;
  const startCenterX = active.left + active.width / 2;
  const startCenterY = active.top + active.height / 2;
  const progress = interpolate(frame, [0, EXIT_FRAMES], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(progress, [0, 1], [active.width / TILE_W, 1]);
  const x = interpolate(progress, [0, 1], [startCenterX - targetCenterX, 0]);
  const y = interpolate(progress, [0, 1], [startCenterY - targetCenterY, 0]);

  return (
    <AbsoluteFill
      style={{
        left: target.left,
        top: target.top,
        width: TILE_W,
        height: TILE_H,
        right: 'auto',
        bottom: 'auto',
        overflow: 'hidden',
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        transformOrigin: '50% 50%',
        zIndex: 60,
      }}
    >
      <FrozenVideo clip={clip} freezeFrame={getShrinkStart(clip) - 1} />
    </AbsoluteFill>
  );
};

const ActiveVisual: React.FC<{ clip: Clip; index: number }> = ({ clip, index }) => {
  const frame = useCurrentFrame();
  const active = getActiveRect(clip.active);
  const progress = interpolate(frame, [0, ENTRY_FRAMES], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(progress, [0, 1], [ACTIVE_START_SCALE, 1]);
  const x = interpolate(progress, [0, 1], [clip.active.entryX, 0]);
  const y = interpolate(progress, [0, 1], [clip.active.entryY, 0]);

  return (
    <AbsoluteFill
      style={{
        left: active.left,
        top: active.top,
        width: active.width,
        height: active.height,
        right: 'auto',
        bottom: 'auto',
        overflow: 'hidden',
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        transformOrigin: '50% 50%',
        zIndex: 100 + index,
      }}
    >
      <OffthreadVideo
        muted
        src={staticFile(clip.src)}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </AbsoluteFill>
  );
};

export const GraduationFlyInVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      {CLIPS.map((clip, index) => (
        <Sequence key={`${clip.id}-audio`} from={getClipStart(index)} durationInFrames={clip.durationFrames}>
          <Audio src={staticFile(clip.src)} />
        </Sequence>
      ))}

      {CLIPS.map((clip, index) => (
        <Sequence key={`${clip.id}-settled`} from={getSettledAt(clip, index)}>
          <SettledTile clip={clip} />
        </Sequence>
      ))}

      {CLIPS.map((clip, index) => (
        <Sequence
          key={`${clip.id}-fly-out`}
          from={getClipStart(index) + getShrinkStart(clip)}
          durationInFrames={EXIT_FRAMES}
        >
          <FlyingTile clip={clip} />
        </Sequence>
      ))}

      {CLIPS.map((clip, index) => (
        <Sequence
          key={`${clip.id}-active`}
          from={getClipStart(index)}
          durationInFrames={getShrinkStart(clip)}
        >
          <ActiveVisual clip={clip} index={index} />
        </Sequence>
      ))}

      <Sequence from={GROUP_START} durationInFrames={GRADUATION_GROUP_CLIP.durationFrames}>
        <AbsoluteFill style={{ zIndex: 300 }}>
          <OffthreadVideo
            src={staticFile(GRADUATION_GROUP_CLIP.src)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
