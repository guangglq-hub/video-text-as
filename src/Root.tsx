import { Composition, Folder } from 'remotion';
import type { VideoProps, Keyword, Segment } from './lib/types';
import { totalDuration } from './lib/timing';
import { loadAllFonts } from './lib/fonts';
import { datasets } from './lib/studioData';
import { ENTRANCE_VARIANTS, DEFAULT_ENTRANCE } from './lib/animationRegistry';
import { SceneVideo } from './SceneVideo';
import { KeywordMotionVideo } from './KeywordMotionVideo';
import { PosterMotionVideo } from './PosterMotionVideo';
import { KidsFutureTechVideo, KIDS_FUTURE_TECH_DURATION } from './KidsFutureTechVideo';
import { KidsBacteriaVideo, KIDS_BACTERIA_DURATION } from './KidsBacteriaVideo';
import { GraduationFlyInVideo, GRADUATION_FLYIN_DURATION } from './GraduationFlyInVideo';
import { DoctorComparePreview, DOCTOR_COMPARE_PREVIEW_DURATION } from './DoctorComparePreview';
import { AiEducationPptVideo, AI_EDUCATION_PPT_DURATION } from './AiEducationPptVideo';
import { AnimationShowcase } from './components/AnimationShowcase';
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

// ── Sample data for each animation type ──
const dummySeg: Segment[] = [{ start: 0, end: 4, text: '示例字幕' }];

const samples: { hint: string; text: string; items?: { label: string; value: string; start?: number }[] }[] = [
  { hint: 'thesis-card',    text: '核心论点：AI时代的深浅悖论' },
  { hint: 'chapter-tag',    text: '第一章：新功能发布' },
  { hint: 'quote-box',      text: '再也不用困惑别人到底在说什么' },
  { hint: 'grid-list',      text: '功能特性',
    items: [
      { label: '操作', value: 'ALT+T', start: 0.5 },
      { label: '步骤', value: '框选外文', start: 1.0 },
      { label: '结果', value: '翻译成中文', start: 1.5 },
    ]},
  { hint: 'split-compare',  text: '理想vs现实',
    items: [
      { label: '理想', value: '自动识别翻译' },
      { label: '现实', value: '手动框选截图' },
    ]},
  { hint: 'dramatic-pop',   text: '深浅悖论' },
  { hint: 'center-reveal',  text: 'Dotask更新' },
  { hint: 'warning-flash',  text: '护城河基本为零' },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* CLI 渲染入口 — 语义场景版 */}
      <Composition
        id="GraduationFlyIn"
        component={GraduationFlyInVideo}
        durationInFrames={Math.ceil(GRADUATION_FLYIN_DURATION * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />

      <Composition
        id="DoctorComparePreview"
        component={DoctorComparePreview}
        durationInFrames={Math.ceil(DOCTOR_COMPARE_PREVIEW_DURATION * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
        calculateMetadata={async () => {
          await loadAllFonts();
          return { durationInFrames: Math.ceil(DOCTOR_COMPARE_PREVIEW_DURATION * 30) };
        }}
      />

      <Composition
        id="AiEducationPpt"
        component={AiEducationPptVideo}
        durationInFrames={Math.ceil(AI_EDUCATION_PPT_DURATION * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
        calculateMetadata={async () => {
          await loadAllFonts();
          return { durationInFrames: Math.ceil(AI_EDUCATION_PPT_DURATION * 30) };
        }}
      />

      <Composition
        id="SceneVideo"
        component={SceneVideo as any}
        durationInFrames={30 * 10}
        fps={30} width={1080} height={1920}
        defaultProps={{ segments: [], keywords: [], bgVideo: null } as any}
        calculateMetadata={async ({ props }) => {
          await loadAllFonts();
          const p = props as unknown as VideoProps;
          const dur = totalDuration(p.segments);
          return { durationInFrames: Math.ceil(dur * 30) };
        }}
      />

      {/* CLI 渲染入口 — 关键词动效版 */}
      <Composition
        id="KeywordMotionVideo"
        component={KeywordMotionVideo as any}
        durationInFrames={30 * 10}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ segments: [], keywords: [], bgVideo: null } as any}
        calculateMetadata={async ({ props }) => {
          await loadAllFonts();
          const p = props as unknown as VideoProps;
          const dur = totalDuration(p.segments);
          return { durationInFrames: Math.ceil(dur * 30) };
        }}
      />

      <Composition
        id="PosterMotionVideo"
        component={PosterMotionVideo as any}
        durationInFrames={30 * 10}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ segments: [], keywords: [], bgVideo: null } as any}
        calculateMetadata={async ({ props }) => {
          await loadAllFonts();
          const p = props as unknown as VideoProps;
          const dur = totalDuration(p.segments);
          return { durationInFrames: Math.ceil(dur * 30) };
        }}
      />

      {/* 横屏幼儿科普视频 — 图片 + 文字 + 语音 */}
      <Composition
        id="KidsFutureTech"
        component={KidsFutureTechVideo}
        durationInFrames={Math.ceil(KIDS_FUTURE_TECH_DURATION * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
        calculateMetadata={async () => {
          await loadAllFonts();
          return { durationInFrames: Math.ceil(KIDS_FUTURE_TECH_DURATION * 30) };
        }}
      />

      {/* 横屏幼儿科普视频 - 细菌在生活中的用途 */}
      <Composition
        id="KidsBacteria"
        component={KidsBacteriaVideo}
        durationInFrames={Math.ceil(KIDS_BACTERIA_DURATION * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
        calculateMetadata={async () => {
          await loadAllFonts();
          return { durationInFrames: Math.ceil(KIDS_BACTERIA_DURATION * 30) };
        }}
      />

      {/* ═══ 语义场景 — Gemini 方案 ═══ */}
      <Folder name="语义场景">
        <Composition id="S00-不是技术" component={Scene00_NotTech as any} durationInFrames={30*5} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S01-问vs挖掘" component={Scene01_AskVsDig as any} durationInFrames={30*7} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S02-AI教练" component={Scene02_AICoach as any} durationInFrames={30*5} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S03-文斗系统" component={Scene03_WenDou as any} durationInFrames={30*7} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S04-东南亚" component={Scene04_SEAsia as any} durationInFrames={30*4} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S05-一键文斗" component={Scene05_OneClick as any} durationInFrames={30*5} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S06-截图翻译" component={Scene06_Screenshot as any} durationInFrames={30*6} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S07-沟通工具" component={Scene07_Communicate as any} durationInFrames={30*8} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S08-冰山" component={Scene08_Iceberg as any} durationInFrames={30*9} fps={30} width={1080} height={1920} defaultProps={{}} />
        <Composition id="S09-加群" component={Scene09_JoinGroup as any} durationInFrames={30*4} fps={30} width={1080} height={1920} defaultProps={{}} />
      </Folder>

      {/* ═══ 动效预览 — 每个动效单独看 ═══ */}
      <Folder name="动效预览">
        {samples.map((s) => {
          // For each visualHint, create one comp per entrance variant
          const defaultEntrance = DEFAULT_ENTRANCE[s.hint] || 'apple';
          const variants = [defaultEntrance, ...Object.keys(ENTRANCE_VARIANTS).filter(v => v !== defaultEntrance)];

          return (
            <Folder key={s.hint} name={s.hint}>
              {variants.map((entranceId) => {
                const v = ENTRANCE_VARIANTS[entranceId];
                if (!v) return null;
                const kw: Keyword = {
                  text: s.text,
                  start: 0.3,
                  end: 3.5,
                  visualHint: s.hint as any,
                  entrance: entranceId,
                  items: s.items ? s.items.map(i => ({ label: i.label, value: i.value, start: i.start })) : undefined,
                };
                const isDefault = entranceId === defaultEntrance;
                return (
                  <Composition
                    key={`${s.hint}-${entranceId}`}
                    id={`${s.hint}-${entranceId}`}
                    component={AnimationShowcase as any}
                    durationInFrames={30 * 4}
                    fps={30}
                    width={1080}
                    height={1920}
                    defaultProps={{ label: `${s.hint} · ${v.label}${isDefault ? ' (默认)' : ''}`, kw, segments: dummySeg }}
                    calculateMetadata={async () => {
                      await loadAllFonts();
                      return { durationInFrames: 30 * 4 };
                    }}
                  />
                );
              })}
            </Folder>
          );
        })}
      </Folder>

      {/* ═══ 完整视频（语义场景版） ═══ */}
      <Folder name="完整视频-语义场景">
        {datasets.map((ds) => (
          <Composition
            key={`scene-${ds.name}`}
            id={`场景-${ds.name}`}
            component={SceneVideo as any}
            durationInFrames={30 * 10}
            fps={30} width={1080} height={1920}
            defaultProps={{ segments: ds.segments, keywords: [], bgVideo: null } as any}
            calculateMetadata={async ({ props }) => {
              await loadAllFonts();
              const p = props as unknown as VideoProps;
              const dur = totalDuration(p.segments);
              return { durationInFrames: Math.ceil(dur * 30) };
            }}
          />
        ))}
      </Folder>

    </>
  );
};
