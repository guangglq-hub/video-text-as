---
name: video-text-as
description: Create, transcribe, design, and render Chinese vertical talking-head videos with timed subtitles, semantic keyword motion, poster-style typography, transparent information windows, and Remotion-based audio/video compositing. Use when the user asks to turn a local video into a timestamped transcript, design video text effects, revise subtitle timing, render a draft, or clean up confirmed old renders.
---

# video-text-as — Remotion 竖屏视频文字动效 Skill

把竖屏当成 H5 页面。原视频是背景，动效是页面上的 UI/UX 微交互。

## 核心理念

**不是「关键词 + 模板动效」。是「语义时刻 + 微型场景」。**

每个时刻讲一个微型故事。文字怎么出现、变化、消失，都在传达情绪和信息结构。

## 分析流程

### 第一步：读稿，找出语义时刻

通读转录稿，找出每个信息转折点：

1. **反差时刻** — A 不是 X，是 Y
2. **否定时刻** — 推翻一个观点
3. **揭示时刻** — 发现真相
4. **强调时刻** — 核心结论
5. **情绪时刻** — 惊讶、兴奋、感慨

每个时刻 = 一个场景。

### 第二步：逐个时刻设计微型场景

问三个问题：
1. 这个时刻的情绪是什么？
2. 有没有对比/反差？
3. 用什么视觉隐喻？（划掉、破土、包裹、冰山、箭头对撞、气泡抖动）

### 第三步：写出场景分镜表

每个场景必须写明：时间段、触发词（精确到秒）、场景概念、元素列表。例如：

```
00:05.3–08.5s | "不是技术" → "用户需求" | 反差出场
  - "不是技术"白色出现 → 1.8s后红色斜线划过
  - "用户需求"金色大字弹出
```

**时间戳必须对齐口播。** 关键词在说话人讲到该词的同一秒或稍后出现，绝不提前泄露。

### 第四步：翻译成代码

每个场景一个文件：`src/scenes/SceneXX_Name.tsx`

```tsx
export const SceneXX_Name: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  // 用 spring() / interpolate() 驱动所有运动
  // 场景通过 <Sequence from={...}> 嵌入时间轴
};
```

场景编排在 `src/SceneVideo.tsx` — 所有场景用 `<Sequence>` 串起来，叠加在背景视频 + 字幕之上。

---

## 关键词提取铁律（先提词，再选模板）

**目标不是“提名词”，而是提“有情绪、有立场、有反差”的句子。**

每个候选句按 4 维打分（0-2）：
1. 情绪强度：惊讶、吐槽、肯定、否定
2. 立场变化：从 A 到 B、观点反转
3. 行动价值：包含可执行动作或结论
4. 画面潜力：能否做成对比/列表/警示/冲击

只保留总分 `>=5` 的句子进 `kw`。平铺直叙句只放底部字幕，不做中层大动效。

### 提词类型配比（60-90 秒视频）

- 冲击词（dramatic-pop / center-reveal）：`4-6` 条
- 逻辑词（split-compare / state-shift）：`4-6` 条
- 证据词（grid-list / quote-box）：`5-8` 条
- 警示词（warning-flash）：`1-2` 条
- CTA：`1-2` 条

---

## 配色与层级（允许变化，但要克制）

核心原则：**可读性第一，风格第二。**

- 主体文字以白色/高亮色为主，始终保留阴影或描边
- 可使用蓝、红、金、绿作为“语义色”，但同屏不超过 2 个强调色
- 允许大小差异、底板差异、边框差异，用来表达“语义权重差异”

推荐语义色：
- 结论：`#FFD700`
- 信息：`#63B3ED`
- 警示：`#FF6B35`
- 增长/正向：`#34D399`
- 对立/问题：`#F43F5E`

禁止项：
- 用低透明度浅灰字承载关键信息
- 同一屏出现 3 种以上强调色
- 无阴影的浅色细字直接压在复杂背景上

---

## 模板多样性规则（避免全片一个样）

可用模板：`thesis-card`, `quote-box`, `grid-list`, `split-compare`, `state-shift`, `dramatic-pop`, `center-reveal`, `warning-flash`

**硬规则：**
- 同一个 `visualHint` 不能连续出现超过 2 次
- 相邻 2 个关键词尽量不同模板（至少隔 1 个切换）
- 60 秒以上视频至少使用 5 种 `visualHint`
- 至少使用 4 种 `entrance`（如 `apple`, `bouncy`, `blurIn`, `puffIn`）

**模板与语义绑定：**
- `dramatic-pop`：情绪峰值、单词冲击
- `split-compare`：A/B 对比或“用户说 vs 真需求”
- `grid-list`：3 点证据、步骤、演进关系
- `warning-flash`：风险、误区、否定句
- `quote-box`：金句和短结论
- `center-reveal`：揭示、顿悟、CTA

---

## 时序铁律（你说的“出现时机好”来自这里）

- **绝不提前泄露**：关键词出现时间 `>=` 口播提到该词的时间
- 默认延迟窗口：`0.00s ~ +0.25s`（用于踩语音重音）
- 冲击词停留：`1.2s ~ 2.2s`
- 列表词停留：`2.2s ~ 4.0s`
- 警示词停留：`0.8s ~ 1.6s`
- 相邻两个大动效最小间隔：`0.6s`

### 时间戳要求

写 kw 时必须按转录时间戳定位到 0.1s：

```
正确: “文斗系统” 在 [00:30.840 --> 00:32.800] -> start 30.8~31.0
错误: 为了好看把“文斗系统”提前到 29s
```

---

## 出片检查清单（渲染前）

- [ ] `kw` 里每条都有明确语义目的，不是凑数量
- [ ] 至少 5 种 `visualHint`，至少 4 种 `entrance`
- [ ] 没有连续 3 条同模板
- [ ] 情绪峰值点（反转/顿悟/警示）都有独立强调层
- [ ] 字幕与中层动效不打架（底部字幕始终可读）
- [ ] 时间戳全部不提前，且关键字落点在语音重音附近

---

## 最新硬规范（2026-05-23）

### 1) 原始字幕（底部）

- 只允许：`白字 + 黑色阴影`
- 禁止：字幕边框、字幕底板、字幕下划线
- 强制单行：不出现换行字幕；通过切分控制每段字数
- 字幕仅承担“逐句可读”，不承担花哨动效
- 字幕位置固定在画面自下而上约 `1/4`（`bottom: 25%`），避免被平台详情遮挡
- 断句不能切坏英文词或专有名词（如 `Clau` / `de Code` 这种切法禁止）
- 断句优先级：标点 > 语义停顿 > 安全空格；若会切坏英文词，则回退到更早边界

### 2) 关键词与中层信息

- 关键词必须来自“有情绪/有反差/有观点”的短句，不是随便抽名词
- 关键词不换行（`white-space: nowrap`），超长改短句重写
- 关键词过长时优先“缩字”，仍放不下再改短句；禁止直接换行
- 左侧列表必须“逐条出现”，不能同一时刻 2-3 条同时弹出
- 若口播说到某句最后几个字才是爆点，关键词应放在该句末尾 `0.3s~0.5s` 才出现

### 3) 视觉语言

- 底板统一“透明玻璃”，不使用花哨色块
- 同一阶段主色统一（例如本段橙色），仅用对比色做重点（例如蓝色）
- 冲击词（爆点词）允许“无底板”，用红/白/橙字 + 阴影 + 弹撞来做冲击
- 标题与子项保持足够间距，避免贴太近

### 4) 动效不死板（状态转化必须可见）

- 不能只做“进场/出场”，要做“状态变化”
- 推荐模式：
  - `A → B`：A 先出现，讲到 B 时 A 变色或打斜杠，再转为 B
  - 疑问词场景：问号抖动、轻微摇摆
  - 否定场景：划线、压暗、再揭示新结论
- 每段至少有 1 处“结构型变化”而非纯排版变化

### 5) 音效标准

- 所有关键动效（弹出、划线、切换、冲击）都必须有对应 SFX
- SFX 必须“听得见”，不能被 BGM 完全盖住
- 混音优先级：语音清晰 > 关键 SFX 可感知 > 背景音乐
- 输出前必须抽查 3 个峰值时刻（爆点、转折、列表出现）确认音效存在且清晰

### 6) KW 产出后强制自检

- `scripts/build.js` 内置 KW 自检+自动修复，默认每次构建都会执行
- 自检项：
  - 关键词/条目是否包含换行
  - 关键词是否过长（高风险换行或溢出）
  - 字幕切分是否疑似切坏英文词
  - 左侧模板是否存在重叠风险
- 默认行为：先自动修复，再渲染；修不动则直接中止

---

## 工作流

```
素材输入(口播/录屏)
   │
   ├─ 1) 转录与切段
   │     transcribe.js / parse-transcript.js
   │     -> input/*.md (带时间戳)
   │     -> splitLongSegments(单行字幕约束)
   │
   ├─ 2) 语义分析 + 关键词设计
   │     读稿 -> 找反差/否定/揭示/情绪峰值
   │     -> 产出 kw.json (start/end/visualHint/items/theme)
   │     -> 规则: 不提前、不凑词、爆点晚出
   │
   ├─ 2.5) KW 自检
   │     line-break / 过长文本 / 英文断词 / 左侧重叠风险
   │     -> 自动修复后继续；修复失败直接拦截
   │
   ├─ 3) 动效编排（KeywordMotionVideo）
   │     上层: thesis/reveal
   │     左侧: grid/split 逐条出现
   │     中层: dramatic/state-shift/warning
   │     底部: Subtitle(白字黑影, 无框无下划线)
   │
   ├─ 4) 音效映射
   │     根据 visualHint 绑定 pop/click/whoosh/impact/ding/swoosh
   │     关键帧对齐口播重音
   │
   ├─ 5) Remotion 渲染
   │     npx remotion render -> *_video.mp4
   │
   ├─ 6) ffmpeg 合成音频
   │     SFX 轨叠加 + 无 ducking + limiter
   │     -> output/*.mp4
   │
   └─ 7) 质检回看
         时机/配色一致性/列表逐条/音效可听度
         -> 下一版迭代
```

### 渲染命令

```bash
# 只做 KW 自检+自动修复（不渲染）
node scripts/check-kw.js input/稿子.md output/kw-xxx.json --out output/kw-xxx.fixed.json

# 关键词动效版（本 skill 推荐）
node scripts/build.js input/稿子.md --keywords output/kw-xxx.json --bg-video video.MOV --mode keyword -o output.mp4


# 场景版（固定场景编排）
node scripts/build.js input/稿子.md --keywords output/kw-xxx.json --bg-video video.MOV -o output.mp4
```

### 预览

```bash
npm run studio          # 打开 Studio，左侧选场景预览
npm run studio:sync     # 同步最新数据到 Studio
```

---

## 音效系统

Remotion 的 `<Audio>` 组件支持在任意帧触发短音效。项目内置了 7 个程序化生成的音效（`public/sfx/`）：

| 文件 | 时长 | 用途 | 默认音量 |
|---|---|---|---|
| `pop.wav` | 50ms | 文字弹出、气泡出现 | 0.25 |
| `click.wav` | 10ms | 按钮按下、轻触 | 0.2 |
| `whoosh.wav` | 150ms | 滑入、展开、过渡 | 0.3 |
| `impact.wav` | 100ms | 重击、砸落（dramatic-pop） | 0.35 |
| `type.wav` | 15ms | 打字机逐字（typewriter） | 0.15 |
| `ding.wav` | 200ms | 强调揭示、结论弹出 | 0.3 |
| `swoosh.wav` | 80ms | 快速滑动、划线 | 0.25 |

外部音效素材可通过 `scripts/pull-mixkit-sfx.js` 拉取并统一转码到 `public/sfx/`。

### 混音基线（当前）

`scripts/build.js` 当前使用：

- `SFX gain`: `volume=2.35`
- `amix weights`: `1.0 1.8`（保持人声连续，SFX 仍可感知）
- `ducking`: `禁用`（不压低原语音）
- `alimiter`: `limit=0.95`（防止爆音）

### 在场景中使用

```tsx
import { SFX, SFXGroup } from '../components/SFX';
import { toFrame } from '../lib/timing';

// 单个音效
<SFX name="impact" frame={toFrame(12.1, fps)} volume={0.3} />

// 批量音效（对齐口播时间戳）
<SFXGroup sounds={[
  { name: 'ding',   frame: toFrame(7.5, fps) },
  { name: 'impact', frame: toFrame(12.1, fps), volume: 0.3 },
  { name: 'whoosh', frame: toFrame(34.2, fps) },
]} />
```

### 添加新音效

把 `.wav`/`.mp3` 文件放到 `public/sfx/`，在 `SFX.tsx` 的 `SfxName` 类型里加一行即可。也可用 `scripts/generate-sfx.js` 程序化生成。

## 成片确认与输出清理

“OK”可能只是用户的口头禅，不是清理授权，不能触发文件删除。

每次完成一版渲染后，必须先向用户确认：`这版可以吗？是否要删除之前的废片？`

只有用户明确同意删除时，才执行清理：

- 保留当前确认的最终成片。
- 删除同一视频的旧版本、预览片、`_video.mp4` 中间文件和 `*-check` 检查目录。
- 同一视频存在 `v1` 到 `vN` 时，只保留用户明确确认的最终版本。
- 不删除其他项目的独立成片、逐字稿、关键词 JSON 或用户明确要保留的素材。
- 清理后重新检查 `output/`，确认最终成片仍然存在，再向用户交付。

---

## 当前路线

只走 Remotion 渲染链路。项目不使用 hyper frames 或其他旧的帧渲染方案。

- `KeywordMotionVideo`：通用关键词动态编排。
- `PosterMotionVideo`：海报式排版、透视大字、透明信息窗口。
- `SceneVideo`：固定语义场景编排。
- `scripts/build.js`：统一执行转录解析、关键词自检、Remotion 渲染和音频合成。

Skill 入口是本文件；可执行资源在 `scripts/`，Remotion 组件在 `src/`，字体和媒体资源在 `public/`，用户稿件在 `input/`，成片和关键词数据在 `output/`。
