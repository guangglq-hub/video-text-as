#!/usr/bin/env node
/**
 * build.js — Remotion 渲染管线
 *
 * 流程:
 *   1. parse-transcript.js  解析时间戳
 *   2. Claude 读稿 → kw.json (--keywords 必填)
 *   3. Remotion CLI 渲染
 *
 * 用法:
 *   node scripts/build.js input/稿子.txt --keywords output/kw.json
 *   node scripts/build.js input/稿子.txt --keywords output/kw.json --bg-video video.MOV -o out.mp4
 */

import { readFileSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { parseTranscript, splitLongSegments } from './parse-transcript.js';
import { autoFixKeywords, auditKeywords } from './kw-selfcheck.js';
import { normalizeKeywords, normalizeSegments } from './term-normalize.js';

async function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit' });
    child.on('close', code => {
      code ? reject(new Error(`${cmd} exit ${code}`)) : resolve();
    });
    child.on('error', reject);
  });
}

async function main() {
  const args = process.argv.slice(2);
  const inputIdx = args.findIndex(a => !a.startsWith('-'));
  const outputIdx = args.indexOf('-o') + 1 || args.indexOf('--output') + 1;
  const kwFileIdx = args.indexOf('--keywords') + 1;
  const bgVideoIdx = args.indexOf('--bg-video') + 1;
  const modeIdx = args.indexOf('--mode') + 1;

  const inputPath = args[inputIdx];
  const outputPath = outputIdx > 0 ? args[outputIdx] : 'output/final.mp4';
  const kwFile = kwFileIdx > 0 ? args[kwFileIdx] : null;
  const bgVideo = bgVideoIdx > 0 ? args[bgVideoIdx] : null;
  const mode = modeIdx > 0 ? args[modeIdx] : 'keyword';
  const compositionId = mode === 'keyword' ? 'KeywordMotionVideo' : mode === 'poster' ? 'PosterMotionVideo' : 'SceneVideo';

  if (!inputPath) {
    console.error(`用法: node scripts/build.js <转录文件.txt> [选项]

  选项:
    -o <file>         输出 MP4 路径 (默认 output/final.mp4)
    --keywords <json> Claude 提取的关键词文件 (必填)
    --bg-video <mp4>  背景视频 (合成用)
    --mode <type>     scene | keyword (默认 keyword)

  流程:
    1. 把稿子发给 Claude，让大模型分析 → 输出 kw.json
    2. node scripts/build.js input/稿子.txt --keywords output/kw.json --bg-video video.MOV
`);
    process.exit(1);
  }

  if (!kwFile) {
    console.error('错误: --keywords 必填。先让 Claude 读稿分析生成 kw.json。');
    process.exit(1);
  }

  if (mode !== 'scene' && mode !== 'keyword' && mode !== 'poster') {
    console.error('错误: --mode 只支持 scene、keyword 或 poster');
    process.exit(1);
  }

  // 1. Parse transcript — auto-split long subtitles (balanced readability)
  const text = readFileSync(inputPath, 'utf-8');
  // 单行字幕策略：限制每段字数，交给时间轴顺排显示，避免双行字幕
  const segments = normalizeSegments(splitLongSegments(parseTranscript(text), 14, 0.9));

  // 2. Load & auto-fix keywords
  const rawKeywords = normalizeKeywords(JSON.parse(readFileSync(kwFile, 'utf-8')));
  const { keywords, fixes } = autoFixKeywords({ segments, keywords: rawKeywords });
  const audit = auditKeywords({ keywords });
  console.error(`段落: ${segments.length}  关键词: ${rawKeywords.length} -> 修正后 ${keywords.length}`);
  if (fixes.length) console.error(`KW 自动修复: ${fixes.length} 项`);
  if (!audit.ok) {
    console.error('KW 自动修复后仍有问题，已中止渲染：');
    for (const i of audit.issues) console.error(`  - ${i}`);
    process.exit(1);
  }

  // 3. Prepare bg video (copy to public/)
  let bgVideoProp = null;
  if (bgVideo) {
    mkdirSync('public', { recursive: true });
    copyFileSync(bgVideo, 'public/bg-video.mp4');
    bgVideoProp = 'bg-video.mp4';
    console.error('背景视频: public/bg-video.mp4');
  }

  // 4. Write props file
  mkdirSync('output', { recursive: true });
  const propsPath = 'output/.props.json';
  writeFileSync(propsPath, JSON.stringify({ segments, keywords, bgVideo: bgVideoProp }));
  // Persist normalized keywords for traceability
  writeFileSync('output/.kw.fixed.json', JSON.stringify(keywords, null, 2));

  // 5. Render with Remotion (video only, no audio)
  const outputDir = outputPath.substring(0, outputPath.lastIndexOf('/'));
  if (outputDir) mkdirSync(outputDir, { recursive: true });

  const videoOnly = outputPath.replace(/\.mp4$/, '') + '_video.mp4';
  console.error('Remotion 渲染中...');
  await run('npx', [
    'remotion', 'render',
    'src/index.ts',
    compositionId,
    videoOnly,
    `--props=${propsPath}`,
  ]);

  // 6. Merge audio: Remotion SFX + original video audio
  if (bgVideo) {
    console.error('合并音频...');
    // Mix both audio tracks: Remotion output (SFX) + original video (voice)
    await run('ffmpeg', [
      '-i', videoOnly,
      '-i', bgVideo,
      '-c:v', 'copy',
      // No ducking: keep original voice continuous, only blend SFX on top.
      '-filter_complex', '[0:a:0]volume=2.35[sfx];[1:a:0]volume=1.0[bed];[bed][sfx]amix=inputs=2:weights=1.0 1.8:normalize=0:duration=shortest[mix];[mix]alimiter=limit=0.95[outa]',
      '-map', '0:v:0',
      '-map', '[outa]',
      '-c:a', 'aac',
      '-shortest',
      '-y', outputPath,
    ]);
    rmSync(videoOnly, { force: true });
  } else {
    // No bg video, just rename
    copyFileSync(videoOnly, outputPath);
    rmSync(videoOnly, { force: true });
  }

  // 7. Cleanup
  rmSync(propsPath, { force: true });
  console.error(`完成: ${outputPath}`);
}

main().catch(err => { console.error('失败:', err.message); process.exit(1); });
