import type {CSSProperties, ReactNode} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;

export const AI_EDUCATION_PPT_DURATION = 63;

type SlideData = {
  start: number;
  end: number;
  kicker: string;
  title: string;
  note: string;
  theme: 'intro' | 'exchange' | 'theme' | 'question' | 'why' | 'method' | 'challenge' | 'target';
};

const SLIDES: SlideData[] = [
  {
    start: 0,
    end: 5,
    kicker: '人工智能素养培训',
    title: '欢迎来到本讲课程',
    note: '第一讲从教育问题出发，理解人工智能为什么值得学习。',
    theme: 'intro',
  },
  {
    start: 5,
    end: 12,
    kicker: '交流主题',
    title: '人工智能与教育发展',
    note: '把技术放回教育现场，讨论它如何服务教师、学生与学校改进。',
    theme: 'exchange',
  },
  {
    start: 12,
    end: 17,
    kicker: '培训主题',
    title: '人工智能素养',
    note: '素养不只是会用工具，更是理解问题、判断场景、负责地使用技术。',
    theme: 'theme',
  },
  {
    start: 17,
    end: 26,
    kicker: '常见期待',
    title: '是不是应该直接学 AI 工具？',
    note: '改作业、出卷子、写材料，这些需求都真实存在，但不是学习的全部。',
    theme: 'question',
  },
  {
    start: 26,
    end: 30,
    kicker: '课程设计',
    title: '为什么先聊教育挑战？',
    note: '先看问题，才能判断技术应该用在哪里。',
    theme: 'why',
  },
  {
    start: 30,
    end: 38,
    kicker: '核心理解',
    title: '人工智能不是空中楼阁',
    note: '它不是为了展示新奇，而是为了帮助我们解决真实问题。',
    theme: 'method',
  },
  {
    start: 38,
    end: 51,
    kicker: '问题意识',
    title: '基础教育面临哪些真实难题？',
    note: '如果不清楚难题，学再多工具也可能只是为了用而用。',
    theme: 'challenge',
  },
  {
    start: 51,
    end: 63,
    kicker: '本讲目标',
    title: '挑战，就是提升 AI 素养的靶子',
    note: '从当前基础教育挑战出发，建立技术学习的方向感。',
    theme: 'target',
  },
];

const colors = {
  navy: '#12315d',
  navy2: '#1f4a7a',
  blue: '#2e73b8',
  cyan: '#5bb7d4',
  gold: '#d9a441',
  green: '#4b9f79',
  ink: '#1c2533',
  muted: '#5d6b7c',
  line: '#d8e2ee',
  paper: '#f7f9fc',
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);

const secToFrame = (seconds: number) => Math.round(seconds * FPS);

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

const progress = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

const fade = (frame: number, duration: number) => {
  const enter = progress(frame, 0, 18);
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  return enter * exit;
};

const slideStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: colors.paper,
  overflow: 'hidden',
  fontFamily: '"Heiti SC", "PingFang SC", "Microsoft YaHei", sans-serif',
};

const Background: React.FC<{accent?: string}> = ({accent = colors.blue}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 180], [-24, 24], {
    extrapolateLeft: 'extend',
    extrapolateRight: 'extend',
  });

  return (
    <AbsoluteFill style={{background: 'linear-gradient(135deg, #f8fbff 0%, #eef5fb 56%, #f8fafc 100%)'}}>
      <div
        style={{
          position: 'absolute',
          left: -180,
          top: 120,
          width: WIDTH + 360,
          height: 170,
          transform: `translateX(${drift}px) rotate(-5deg)`,
          background: `linear-gradient(90deg, ${accent}26, rgba(255,255,255,0.42), #d9a44124)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -180,
          bottom: 192,
          width: 860,
          height: 118,
          transform: `translateX(${-drift * 0.65}px) rotate(5deg)`,
          background: 'linear-gradient(90deg, rgba(217,164,65,0.12), rgba(91,183,212,0.08), rgba(255,255,255,0))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 78,
          top: 202,
          width: 520,
          height: 628,
          border: `1px solid ${colors.line}`,
          opacity: 0.48,
          transform: 'rotate(-5deg)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(18,49,93,0.055) 1px, transparent 1px), linear-gradient(180deg, rgba(18,49,93,0.045) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

const Header: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: WIDTH,
        height: 104,
        background: colors.navy,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 74,
        top: 29,
        color: '#fff',
        fontSize: 28,
        fontWeight: 700,
        letterSpacing: 0,
      }}
    >
      AI 素养与教育发展
    </div>
    <div
      style={{
        position: 'absolute',
        right: 74,
        top: 32,
        color: 'rgba(255,255,255,0.82)',
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 0,
      }}
    >
      第一讲 · {String(index + 1).padStart(2, '0')}/{String(SLIDES.length).padStart(2, '0')}
    </div>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 104,
        height: 7,
        width: `${((index + 1) / SLIDES.length) * 100}%`,
        background: `linear-gradient(90deg, ${colors.gold}, ${colors.cyan})`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 74,
        top: 142,
        color: colors.blue,
        fontSize: 25,
        fontWeight: 800,
      }}
    >
      {slide.kicker}
    </div>
  </>
);

const Footer: React.FC<{note: string}> = ({note}) => (
  <div
    style={{
      position: 'absolute',
      left: 74,
      right: 74,
      bottom: 42,
      height: 58,
      borderTop: `1px solid ${colors.line}`,
      color: colors.muted,
      fontSize: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <span>{note}</span>
    <span style={{fontWeight: 700, color: colors.navy}}>2026 · 教师培训课程</span>
  </div>
);

const SlideShell: React.FC<{
  slide: SlideData;
  index: number;
  children: ReactNode;
  accent?: string;
}> = ({slide, index, children, accent}) => {
  const frame = useCurrentFrame();
  const duration = secToFrame(slide.end - slide.start);
  const opacity = fade(frame, duration);
  const y = interpolate(opacity, [0, 1], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{...slideStyle, opacity}}>
      <Background accent={accent} />
      <div style={{transform: `translateY(${y}px)`}}>
        <Header slide={slide} index={index} />
        <TitleBlock title={slide.title} />
        {children}
        <Footer note={slide.note} />
      </div>
    </AbsoluteFill>
  );
};

const TitleBlock: React.FC<{title: string}> = ({title}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 4, 28);
  return (
    <div
      style={{
        position: 'absolute',
        left: 74,
        top: 182,
        width: 1120,
        transform: `translateX(${interpolate(p, [0, 1], [-28, 0])}px)`,
        opacity: p,
      }}
    >
      <div
        style={{
          color: colors.ink,
          fontFamily: '"Songti SC", "STSong", serif',
          fontSize: 70,
          fontWeight: 900,
          lineHeight: 1.16,
          letterSpacing: 0,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 24,
          width: 260,
          height: 6,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${colors.gold}, ${colors.cyan})`,
          transform: `scaleX(${p})`,
          transformOrigin: '0 50%',
        }}
      />
    </div>
  );
};

const Card: React.FC<{
  title: string;
  body?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: string;
  delay?: number;
}> = ({title, body, x, y, w, h, accent = colors.blue, delay = 0}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 16 + delay, 38 + delay);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 8,
        background: 'rgba(255,255,255,0.88)',
        border: `1px solid ${colors.line}`,
        boxShadow: '0 24px 70px rgba(42, 75, 110, 0.11)',
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
        padding: 28,
      }}
    >
      <div style={{width: 52, height: 5, borderRadius: 5, background: accent, marginBottom: 18}} />
      <div style={{color: colors.ink, fontSize: 34, fontWeight: 800, lineHeight: 1.18}}>{title}</div>
      {body ? (
        <div style={{color: colors.muted, fontSize: 23, lineHeight: 1.48, marginTop: 14}}>{body}</div>
      ) : null}
    </div>
  );
};

const Pill: React.FC<{children: ReactNode; x: number; y: number; color?: string; delay?: number}> = ({
  children,
  x,
  y,
  color = colors.navy,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 20 + delay, 38 + delay);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        height: 58,
        padding: '0 30px',
        borderRadius: 6,
        background: color,
        color: '#fff',
        fontSize: 26,
        fontWeight: 800,
        display: 'flex',
        alignItems: 'center',
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

const SlideIntro: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 16, 44);
  return (
    <SlideShell slide={slide} index={index} accent={colors.blue}>
      <div
        style={{
          position: 'absolute',
          left: 76,
          top: 430,
          width: 760,
          color: colors.muted,
          fontSize: 33,
          lineHeight: 1.55,
          opacity: p,
        }}
      >
        从“会用一个工具”走向“理解教育问题、选择合适方法、形成负责判断”。
      </div>
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: 228,
          width: 590,
          height: 590,
          borderRadius: '50%',
          border: `2px solid ${colors.line}`,
          background: 'rgba(255,255,255,0.68)',
          boxShadow: '0 32px 90px rgba(18,49,93,0.12)',
          opacity: p,
          transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 154,
            top: 132,
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: colors.navy,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 86,
            fontWeight: 900,
          }}
        >
          AI
        </div>
        <Pill x={58} y={438} color={colors.blue} delay={8}>问题导向</Pill>
        <Pill x={266} y={438} color={colors.green} delay={14}>教育改进</Pill>
      </div>
    </SlideShell>
  );
};

const SlideExchange: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => (
  <SlideShell slide={slide} index={index} accent={colors.cyan}>
    <Card title="技术变革" body="生成式 AI 正在改变知识获取、表达与评价方式。" x={120} y={430} w={430} h={230} accent={colors.blue} />
    <Card title="教育现场" body="学校面对的是学生发展、教学质量和育人目标。" x={590} y={430} w={430} h={230} accent={colors.green} delay={6} />
    <Card title="教师实践" body="工具进入课堂之前，需要转换为可操作的教育任务。" x={1060} y={430} w={430} h={230} accent={colors.gold} delay={12} />
    <Card title="共同议题" body="人工智能与教育发展不是两条线，而是一个问题场。" x={1530} y={430} w={300} h={230} accent={colors.cyan} delay={18} />
  </SlideShell>
);

const SlideTheme: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 12, 34);
  return (
    <SlideShell slide={slide} index={index} accent={colors.green}>
      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 440,
          width: 560,
          height: 270,
          borderRadius: 8,
          background: colors.navy,
          color: '#fff',
          padding: 42,
          boxShadow: '0 30px 80px rgba(18,49,93,0.18)',
          opacity: p,
        }}
      >
        <div style={{fontSize: 30, opacity: 0.82, marginBottom: 18}}>关键词</div>
        <div style={{fontFamily: '"Songti SC", serif', fontSize: 78, fontWeight: 900, lineHeight: 1.08}}>素养</div>
      </div>
      <Card title="识别问题" body="知道教育现场真正需要解决什么。" x={760} y={424} w={330} h={250} accent={colors.blue} delay={4} />
      <Card title="理解工具" body="理解 AI 的能力、边界与适用条件。" x={1128} y={424} w={330} h={250} accent={colors.cyan} delay={10} />
      <Card title="负责使用" body="在教学中作出有依据、有伦理意识的选择。" x={1496} y={424} w={330} h={250} accent={colors.gold} delay={16} />
    </SlideShell>
  );
};

const SlideQuestion: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => (
  <SlideShell slide={slide} index={index} accent={colors.gold}>
    <Card title="AI 改作业" body="自动批改、反馈生成、错因归纳" x={130} y={414} w={410} h={220} accent={colors.blue} />
    <Card title="AI 出卷子" body="题目生成、难度控制、知识点覆盖" x={590} y={414} w={410} h={220} accent={colors.cyan} delay={5} />
    <Card title="AI 写材料" body="教案、总结、通知、课堂文本" x={1050} y={414} w={410} h={220} accent={colors.green} delay={10} />
    <div
      style={{
        position: 'absolute',
        right: 128,
        top: 364,
        width: 270,
        height: 270,
        borderRadius: '50%',
        background: colors.navy,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 160,
        fontWeight: 900,
        boxShadow: '0 32px 90px rgba(18,49,93,0.18)',
      }}
    >
      ?
    </div>
    <Pill x={550} y={730} color={colors.navy2} delay={18}>工具需求真实存在，但课程不能止步于工具清单</Pill>
  </SlideShell>
);

const SlideWhy: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => (
  <SlideShell slide={slide} index={index} accent={colors.blue}>
    <FlowDiagram
      nodes={[
        ['教育挑战', '先确认真实问题'],
        ['任务场景', '再定义可改进环节'],
        ['AI 方法', '最后选择合适工具'],
      ]}
    />
  </SlideShell>
);

const FlowDiagram: React.FC<{nodes: [string, string][]}> = ({nodes}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 166, top: 438, width: 1588, height: 260}}>
      {nodes.map(([title, body], index) => {
        const p = progress(frame, 18 + index * 8, 38 + index * 8);
        const x = index * 536;
        return (
          <div key={title}>
            <div
              style={{
                position: 'absolute',
                left: x,
                top: 0,
                width: 418,
                height: 210,
                borderRadius: 8,
                background: '#fff',
                border: `1px solid ${colors.line}`,
                boxShadow: '0 24px 70px rgba(42,75,110,0.12)',
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
                padding: 32,
              }}
            >
              <div style={{fontSize: 40, fontWeight: 900, color: colors.ink, marginBottom: 18}}>{title}</div>
              <div style={{fontSize: 25, color: colors.muted, lineHeight: 1.4}}>{body}</div>
            </div>
            {index < nodes.length - 1 ? (
              <div
                style={{
                  position: 'absolute',
                  left: x + 438,
                  top: 92,
                  width: 76,
                  height: 4,
                  background: `linear-gradient(90deg, ${colors.gold}, ${colors.cyan})`,
                  opacity: p,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const SlideMethod: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 14, 34);
  return (
    <SlideShell slide={slide} index={index} accent={colors.cyan}>
      <div
        style={{
          position: 'absolute',
          left: 130,
          top: 410,
          width: 660,
          fontFamily: '"Songti SC", serif',
          fontSize: 56,
          fontWeight: 900,
          color: colors.navy,
          lineHeight: 1.26,
          opacity: p,
        }}
      >
        技术的价值，来自它能否进入真实问题。
      </div>
      <FlowDiagram
        nodes={[
          ['真实问题', '课堂、评价、作业、管理'],
          ['AI 能力', '生成、分析、反馈、辅助决策'],
          ['教育改进', '减负、增效、促进发展'],
        ]}
      />
    </SlideShell>
  );
};

const SlideChallenge: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  const challenges = [
    ['学生差异', '学习基础、节奏与表达方式不同'],
    ['评价压力', '考试、作业与过程性评价需要兼顾'],
    ['教师负担', '重复性事务占用专业判断时间'],
    ['资源不均', '学校、班级与家庭支持条件不同'],
  ];
  return (
    <SlideShell slide={slide} index={index} accent={colors.green}>
      {challenges.map(([title, body], index) => (
        <Card
          key={title}
          title={title}
          body={body}
          x={170 + (index % 2) * 790}
          y={392 + Math.floor(index / 2) * 214}
          w={700}
          h={160}
          accent={[colors.blue, colors.gold, colors.green, colors.cyan][index]}
          delay={index * 5}
        />
      ))}
      <Pill x={628} y={770} color={colors.navy} delay={22}>不清楚难题，工具就容易变成“为了用而用”</Pill>
    </SlideShell>
  );
};

const SlideTarget: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, 10, 38);
  const ring = (size: number, color: string, delay: number) => {
    const rp = progress(frame, 12 + delay, 36 + delay);
    return (
      <div
        style={{
          position: 'absolute',
          left: (520 - size) / 2,
          top: (520 - size) / 2,
          width: size,
          height: size,
          borderRadius: '50%',
          border: `24px solid ${color}`,
          opacity: rp,
          transform: `scale(${interpolate(rp, [0, 1], [0.9, 1])})`,
        }}
      />
    );
  };
  return (
    <SlideShell slide={slide} index={index} accent={colors.gold}>
      <div style={{position: 'absolute', left: 130, top: 360, width: 520, height: 520, opacity: p}}>
        {ring(500, '#dbe8f6', 0)}
        {ring(360, '#aacbe7', 8)}
        {ring(220, '#5bb7d4', 16)}
        <div
          style={{
            position: 'absolute',
            left: 210,
            top: 210,
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: colors.gold,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 760,
          top: 414,
          width: 910,
          color: colors.ink,
          fontSize: 42,
          fontWeight: 800,
          lineHeight: 1.5,
          opacity: p,
        }}
      >
        第一讲的任务，是先把当前基础教育的挑战梳理清楚。它们不是背景知识，而是后续学习 AI 工具、判断应用价值的方向标。
      </div>
      <Pill x={760} y={720} color={colors.navy2} delay={18}>挑战清楚，AI 素养才有靶心</Pill>
    </SlideShell>
  );
};

const SlideRenderer: React.FC<{slide: SlideData; index: number}> = ({slide, index}) => {
  if (slide.theme === 'intro') return <SlideIntro slide={slide} index={index} />;
  if (slide.theme === 'exchange') return <SlideExchange slide={slide} index={index} />;
  if (slide.theme === 'theme') return <SlideTheme slide={slide} index={index} />;
  if (slide.theme === 'question') return <SlideQuestion slide={slide} index={index} />;
  if (slide.theme === 'why') return <SlideWhy slide={slide} index={index} />;
  if (slide.theme === 'method') return <SlideMethod slide={slide} index={index} />;
  if (slide.theme === 'challenge') return <SlideChallenge slide={slide} index={index} />;
  return <SlideTarget slide={slide} index={index} />;
};

export const AiEducationPptVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: colors.paper}}>
      <Audio src={staticFile('ai-education-ppt/narration.m4a')} />
      {SLIDES.map((slide, index) => (
        <Sequence
          key={slide.title}
          from={secToFrame(slide.start)}
          durationInFrames={secToFrame(slide.end - slide.start)}
        >
          <SlideRenderer slide={slide} index={index} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
