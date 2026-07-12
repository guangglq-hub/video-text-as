import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Keyword } from '../lib/types';
import { HINT_FONT, HINT_WEIGHT } from '../lib/fonts';
import { exitProgress } from '../lib/timing';
import { resolveTheme } from '../lib/theme';

interface Props {
  kw: Keyword;
}

const anchorPosition = (anchor: NonNullable<Keyword['visualInset']>['anchor'] = 'top-right') => {
  switch (anchor) {
    case 'top-left':
      return { left: 44, top: 230 };
    case 'mid-left':
      return { left: 44, top: 560 };
    case 'mid-right':
      return { right: 44, top: 570 };
    case 'lower-left':
      return { left: 44, bottom: 540 };
    case 'lower-right':
      return { right: 44, bottom: 520 };
    case 'top-right':
    default:
      return { right: 44, top: 226 };
  }
};

const Node: React.FC<{ label: string; x: number; y: number; color?: string; w?: number }> = ({
  label,
  x,
  y,
  color = '#63B3ED',
  w = 86,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: 34,
      borderRadius: 17,
      background: `${color}2E`,
      border: `1px solid ${color}99`,
      color: '#fff',
      fontFamily: HINT_FONT.subtitle,
      fontWeight: HINT_WEIGHT.subtitle,
      fontSize: 18,
      textAlign: 'center',
      lineHeight: '34px',
      textShadow: '0 1px 4px rgba(0,0,0,0.6)',
    }}
  >
    {label}
  </div>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string }> = ({
  x1,
  y1,
  x2,
  y2,
  color = 'rgba(255,255,255,0.58)',
}) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  return (
    <div style={{ position: 'absolute', left: x1, top: y1, width: len, height: 0, transform: `rotate(${angle}rad)`, transformOrigin: '0 0' }}>
      <div style={{ width: len, borderTop: `2px solid ${color}` }} />
      <div
        style={{
          position: 'absolute',
          right: -1,
          top: -5,
          width: 9,
          height: 9,
          borderTop: `2px solid ${color}`,
          borderRight: `2px solid ${color}`,
          transform: 'rotate(45deg)',
        }}
      />
    </div>
  );
};

const Paper = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <div
      style={{
        position: 'absolute',
        left: 36,
        top: 14,
        width: 188,
        height: 116,
        borderRadius: 10,
        background: 'rgba(255,255,255,0.88)',
        boxShadow: '0 14px 28px rgba(0,0,0,0.28)',
        transform: 'rotate(-5deg)',
      }}
    >
      <div style={{ margin: '20px 20px 10px', height: 8, borderRadius: 4, background: '#111827' }} />
      <div style={{ margin: '0 20px 8px', height: 6, borderRadius: 3, background: '#9CA3AF' }} />
      <div style={{ margin: '0 20px 8px', height: 6, borderRadius: 3, background: '#9CA3AF' }} />
      <div style={{ margin: '0 20px', height: 6, width: 96, borderRadius: 3, background: '#60A5FA' }} />
    </div>
    <div style={{ position: 'absolute', right: 22, top: 34, color: '#FFD700', fontSize: 44, fontWeight: 900 }}>AI</div>
  </div>
);

const Surgery = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <Node label="旧策略" x={18} y={52} color="#F43F5E" />
    <Node label="新版本" x={166} y={52} color="#34D399" />
    <Arrow x1={108} y1={69} x2={162} y2={69} color="rgba(255,215,0,0.82)" />
    <div
      style={{
        position: 'absolute',
        left: 108,
        top: 22,
        color: '#FFD700',
        fontFamily: HINT_FONT.subtitle,
        fontWeight: 900,
        fontSize: 25,
        transform: 'rotate(-12deg)',
        textShadow: '0 2px 8px rgba(0,0,0,0.5)',
      }}
    >
      surgery
    </div>
    <div style={{ position: 'absolute', left: 110, top: 88, width: 54, height: 2, background: '#FFD700', transform: 'rotate(-18deg)' }} />
  </div>
);

const BottomUp = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <div style={{ position: 'absolute', left: 42, bottom: 18, width: 190, height: 26, borderRadius: 8, background: 'rgba(99,179,237,0.32)', border: '1px solid rgba(99,179,237,0.7)' }} />
    <div style={{ position: 'absolute', left: 63, bottom: 54, width: 148, height: 26, borderRadius: 8, background: 'rgba(52,211,153,0.30)', border: '1px solid rgba(52,211,153,0.7)' }} />
    <div style={{ position: 'absolute', left: 86, bottom: 90, width: 104, height: 26, borderRadius: 8, background: 'rgba(255,215,0,0.26)', border: '1px solid rgba(255,215,0,0.72)' }} />
    <Arrow x1={136} y1={114} x2={136} y2={50} color="rgba(255,255,255,0.68)" />
    <div style={{ position: 'absolute', left: 99, top: 10, color: '#fff', fontSize: 20, fontWeight: 900, fontFamily: HINT_FONT.subtitle }}>自下而上</div>
  </div>
);

const ExecutionExplanation = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <div style={{ position: 'absolute', left: 18, top: 24, width: 106, height: 92, borderRadius: 14, border: '1px solid rgba(244,63,94,0.7)', background: 'rgba(244,63,94,0.18)' }}>
      <div style={{ color: '#FCA5A5', fontSize: 20, fontWeight: 900, margin: '14px 0 8px', textAlign: 'center', fontFamily: HINT_FONT.subtitle }}>执行层</div>
      <div style={{ color: '#fff', fontSize: 18, textAlign: 'center', fontFamily: HINT_FONT.subtitle }}>操作<br />对抗</div>
    </div>
    <div style={{ position: 'absolute', right: 18, top: 24, width: 106, height: 92, borderRadius: 14, border: '1px solid rgba(99,179,237,0.78)', background: 'rgba(99,179,237,0.18)' }}>
      <div style={{ color: '#93C5FD', fontSize: 20, fontWeight: 900, margin: '14px 0 8px', textAlign: 'center', fontFamily: HINT_FONT.subtitle }}>解释层</div>
      <div style={{ color: '#fff', fontSize: 18, textAlign: 'center', fontFamily: HINT_FONT.subtitle }}>机制<br />推理</div>
    </div>
  </div>
);

const ResultLoop = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <Node label="对战数据" x={18} y={22} color="#63B3ED" w={98} />
    <Node label="胜率" x={154} y={22} color="#FFD700" w={74} />
    <Node label="推荐" x={92} y={92} color="#34D399" w={78} />
    <Arrow x1={118} y1={39} x2={150} y2={39} />
    <Arrow x1={190} y1={58} x2={146} y2={91} />
    <Arrow x1={91} y1={108} x2={49} y2={61} />
  </div>
);

const MechanismGraph = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <Node label="控制" x={92} y={12} color="#F43F5E" w={76} />
    <Node label="驱散" x={22} y={78} color="#34D399" w={76} />
    <Node label="伤害" x={172} y={78} color="#FF8A3D" w={76} />
    <Node label="属性" x={96} y={86} color="#63B3ED" w={76} />
    <Arrow x1={130} y1={48} x2={72} y2={78} />
    <Arrow x1={146} y1={48} x2={190} y2={78} />
    <Arrow x1={98} y1={96} x2={172} y2={96} color="rgba(255,215,0,0.72)" />
  </div>
);

const CounterRelation = () => (
  <div style={{ position: 'relative', width: 270, height: 148 }}>
    <Node label="机制词条" x={22} y={28} color="#63B3ED" w={96} />
    <Node label="推论" x={102} y={84} color="#FFD700" w={72} />
    <Node label="克制关系" x={154} y={28} color="#34D399" w={96} />
    <Arrow x1={95} y1={63} x2={122} y2={84} />
    <Arrow x1={153} y1={84} x2={188} y2={63} />
    <div style={{ position: 'absolute', left: 125, top: 18, color: '#FFD700', fontSize: 34, fontWeight: 900 }}>→</div>
  </div>
);

function renderInset(kind: NonNullable<Keyword['visualInset']>['kind']) {
  switch (kind) {
    case 'paper':
      return <Paper />;
    case 'surgery':
      return <Surgery />;
    case 'bottom-up':
      return <BottomUp />;
    case 'execution-explanation':
      return <ExecutionExplanation />;
    case 'result-loop':
      return <ResultLoop />;
    case 'mechanism-graph':
      return <MechanismGraph />;
    case 'counter-relation':
      return <CounterRelation />;
    default:
      return null;
  }
}

export const VisualInset: React.FC<Props> = ({ kw }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inset = kw.visualInset;
  if (!inset) return null;

  const localFrame = frame - kw.start * fps;
  const s = spring({ frame: Math.max(0, localFrame), fps, config: { damping: 160, stiffness: 230 } });
  const exitP = exitProgress(frame, kw, fps, 0.32);
  const theme = resolveTheme(kw, 'blue');
  const opacity = (inset.opacity ?? 0.84) * s * exitP;
  if (opacity < 0.01) return null;

  const scale = interpolate(s, [0, 1], [0.92, 1]);
  const drift = interpolate(s, [0, 1], [18, 0]);
  const floatY = Math.sin((localFrame / fps) * 1.8) * 4;

  return (
    <div
      style={{
        position: 'absolute',
        width: 330,
        minHeight: 220,
        ...anchorPosition(inset.anchor),
        opacity,
        transform: `translateY(${drift + floatY}px) scale(${scale})`,
        transformOrigin: inset.anchor?.includes('right') ? 'right top' : 'left top',
        borderRadius: 22,
        padding: '18px 18px 16px',
        pointerEvents: 'none',
        background: 'rgba(8,12,20,0.34)',
        border: `1px solid ${theme.panelBorder}`,
        boxShadow: '0 18px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.12)',
        backdropFilter: 'blur(16px) saturate(125%)',
        WebkitBackdropFilter: 'blur(16px) saturate(125%)',
      }}
    >
      <div
        style={{
          height: 152,
          borderRadius: 16,
          background: 'linear-gradient(145deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))',
          border: '1px solid rgba(255,255,255,0.12)',
          overflow: 'hidden',
        }}
      >
        {renderInset(inset.kind)}
      </div>
      {inset.caption && (
        <div
          style={{
            marginTop: 12,
            color: '#FFFFFF',
            fontFamily: HINT_FONT.subtitle,
            fontWeight: HINT_WEIGHT.subtitle,
            fontSize: 24,
            lineHeight: 1.18,
            textAlign: 'center',
            textShadow: '0 2px 8px rgba(0,0,0,0.7)',
            whiteSpace: 'nowrap',
          }}
        >
          {inset.caption}
        </div>
      )}
    </div>
  );
};
