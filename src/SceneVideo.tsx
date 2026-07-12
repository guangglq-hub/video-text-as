// Full scene-based video — scenes play in sequence over background video + subtitles
import { useCurrentFrame, useVideoConfig, Sequence, OffthreadVideo, staticFile } from 'remotion';
import type { VideoProps } from './lib/types';
import { Scene00_NotTech } from './scenes/Scene00_NotTech';
import { Scene01_AskVsDig } from './scenes/Scene01_AskVsDig';
import { Scene02_AICoach } from './scenes/Scene02_AICoach';
import { Scene03_WenDou } from './scenes/Scene03_WenDou';
import { Scene04_SEAsia } from './scenes/Scene04_SEAsia';
import { Scene05_OneClick } from './scenes/Scene05_OneClick';
import { Scene06_Screenshot } from './scenes/Scene06_Screenshot';
import { Scene07_Communicate } from './scenes/Scene07_Communicate';
import { Scene08_Iceberg } from './scenes/Scene08_Iceberg';
import { Scene09_JoinGroup } from './scenes/Scene09_JoinGroup';
import { ThesisCard } from './components/ThesisCard';
import { Subtitle } from './components/Subtitle';
import { toFrame } from './lib/timing';
import type { Keyword } from './lib/types';
import { SFXGroup } from './components/SFX';

export const SceneVideo: React.FC<VideoProps> = ({ segments = [], bgVideo }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const activeSeg = segments.find(s => {
    const sf = toFrame(s.start, fps);
    const ef = toFrame(s.end, fps);
    return frame >= sf && frame <= ef;
  });

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden' }}>
      {/* Background video */}
      {bgVideo ? (
        <OffthreadVideo muted src={staticFile(bgVideo)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #08080d 0%, #0f0f19 45%, #0a0a14 100%)' }} />
      )}

      {/* Thesis card — full duration */}
      {(() => {
        const thesisKw: Keyword = { text: '核心论点：用户需求是挖掘出来的', start: 0, end: 84, visualHint: 'thesis-card' };
        return <ThesisCard kw={thesisKw} />;
      })()}

      {/* Subtitles */}
      {activeSeg && <Subtitle segment={activeSeg} />}

      {/* Scenes — each starts when the speaker says the key word */}
      <Sequence from={toFrame(5.0, fps)} durationInFrames={toFrame(4, fps)}>    <Scene00_NotTech /></Sequence>
      <Sequence from={toFrame(8.4, fps)} durationInFrames={toFrame(6.2, fps)}>  <Scene01_AskVsDig /></Sequence>
      <Sequence from={toFrame(19.5, fps)} durationInFrames={toFrame(5, fps)}>   <Scene02_AICoach /></Sequence>
      <Sequence from={toFrame(26.5, fps)} durationInFrames={toFrame(7, fps)}>   <Scene03_WenDou /></Sequence>
      <Sequence from={toFrame(32.5, fps)} durationInFrames={toFrame(4, fps)}>   <Scene04_SEAsia /></Sequence>
      <Sequence from={toFrame(38.5, fps)} durationInFrames={toFrame(5, fps)}>   <Scene05_OneClick /></Sequence>
      <Sequence from={toFrame(43.0, fps)} durationInFrames={toFrame(6, fps)}>   <Scene06_Screenshot /></Sequence>
      <Sequence from={toFrame(49.5, fps)} durationInFrames={toFrame(13, fps)}>  <Scene07_Communicate /></Sequence>
      <Sequence from={toFrame(62.0, fps)} durationInFrames={toFrame(16, fps)}>  <Scene08_Iceberg /></Sequence>
      <Sequence from={toFrame(77.8, fps)} durationInFrames={toFrame(6, fps)}>   <Scene09_JoinGroup /></Sequence>

      {/* ── Sound Effects ── */}
      <SFXGroup sounds={[
        { name: 'swoosh', frame: toFrame(5.3, fps) },            // S00: 不是技术
        { name: 'ding',   frame: toFrame(7.5, fps) },            // S00: 用户需求 pop
        { name: 'impact', frame: toFrame(12.1, fps), volume: 0.3 }, // S01: 挖掘 slam
        { name: 'type',   frame: toFrame(21.3, fps) },           // S02: AI教练 typewriter
        { name: 'type',   frame: toFrame(21.45, fps) },
        { name: 'type',   frame: toFrame(21.6, fps) },
        { name: 'type',   frame: toFrame(21.75, fps) },
        { name: 'pop',    frame: toFrame(27.0, fps) },           // S03: 出乎意料
        { name: 'impact', frame: toFrame(30.8, fps), volume: 0.35 }, // S03: 文斗系统
        { name: 'pop',    frame: toFrame(32.8, fps) },           // S04: 东南亚
        { name: 'whoosh', frame: toFrame(34.2, fps) },           // S04: 激情开麦
        { name: 'swoosh', frame: toFrame(39.0, fps) },           // S05: 语音翻译
        { name: 'click',  frame: toFrame(39.8, fps) },           // S05: 一键文斗 button
        { name: 'whoosh', frame: toFrame(44.4, fps) },           // S06: arrows
        { name: 'ding',   frame: toFrame(45.6, fps) },           // S06: 截图翻译
        { name: 'whoosh', frame: toFrame(52.5, fps) },           // S07: 沟通工具 expand
        { name: 'ding',   frame: toFrame(74.4, fps) },           // S08: 真实需求
        { name: 'pop',    frame: toFrame(78.0, fps) },           // S09: CTA
      ]} />
    </div>
  );
};
