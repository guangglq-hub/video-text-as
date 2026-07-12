#!/usr/bin/env node
/**
 * transcribe.js — 视频 → 转录稿 (whisper.cpp + ffmpeg)
 *
 * 提取视频音频，用本地 whisper.cpp 转录为带时间戳的文本。
 * 输出 .md 文件到 input/ 目录，供用户审核修改后留档。
 *
 * 用法:
 *   node scripts/transcribe.js video.mp4
 *   node scripts/transcribe.js video.mp4 -o input/my-script.md
 *   node scripts/transcribe.js video.mp4 --lang zh
 */

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync, existsSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { tmpdir } from 'node:os';

// ── 配置 ──

const WHISPER_BIN = '/Users/laoaoaogao/dotask/resources/whisper/whisper-macos';
const WHISPER_MODEL = '/Users/laoaoaogao/Library/Application Support/dotask/models/ggml-medium-q8_0.bin';

// ── 工具 ──

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; process.stderr.write(d); });
    child.stderr.on('data', d => { err += d; });
    child.on('close', code => {
      if (code !== 0) reject(new Error(`${cmd} exit ${code}: ${err.slice(-300)}`));
      else resolve(out);
    });
  });
}

function now() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

// ── 主流程 ──

async function transcribe(videoPath, outputPath, lang = 'zh') {
  // 0. 检查
  if (!existsSync(videoPath)) throw new Error(`视频文件不存在: ${videoPath}`);
  if (!existsSync(WHISPER_BIN)) throw new Error(`whisper 执行文件不存在: ${WHISPER_BIN}`);
  if (!existsSync(WHISPER_MODEL)) throw new Error(`模型文件不存在: ${WHISPER_MODEL}`);

  const videoName = basename(videoPath, extname(videoPath));
  const outFile = outputPath || join('input', `${videoName}.md`);

  // 确保目录
  const outDir = outFile.substring(0, outFile.lastIndexOf('/'));
  if (outDir) mkdirSync(outDir, { recursive: true });

  // 1. 提取音频
  const audioPath = join(tmpdir(), `_whisper_audio_${Date.now()}.wav`);
  const jsonPrefix = join(tmpdir(), `_whisper_out_${Date.now()}`);
  console.error(`提取音频: ${videoPath} → ${audioPath}`);
  await run('ffmpeg', [
    '-i', videoPath,
    '-ar', '16000',   // 16kHz
    '-ac', '1',       // mono
    '-c:a', 'pcm_s16le',
    '-y',
    audioPath,
  ]);

  // 2. whisper.cpp 转录
  console.error(`转录中 (模型: ${basename(WHISPER_MODEL)})...`);
  await run(WHISPER_BIN, [
    '-m', WHISPER_MODEL,
    '-f', audioPath,
    '-oj',                     // JSON 输出
    '-of', jsonPrefix,
    '-l', lang,
    '--print-progress',
  ]);

  // 3. 解析 JSON
  const jsonPath = jsonPrefix + '.json';
  if (!existsSync(jsonPath)) throw new Error('whisper 未生成 JSON 输出');

  const raw = JSON.parse(readFileSync(jsonPath, 'utf-8'));
  const segments = raw.transcription || [];

  // 4. 格式化输出
  let md = `# 视频转录稿 — ${now()}\n\n`;
  md += `> 来源: ${basename(videoPath)}\n`;
  md += `> 模型: ${basename(WHISPER_MODEL)}\n`;
  md += `> 语言: ${lang}\n\n`;

  for (const seg of segments) {
    // whisper.cpp "HH:MM:SS,mmm" → "MM:SS.mmm" (去小时，逗号换点)
    const fmt = (ts) => {
      const t = ts.replace(',', '.');
      const parts = t.split(':');
      if (parts.length === 3) parts.shift(); // 去掉小时
      return parts.join(':');
    };
    const start = fmt(seg.timestamps.from);
    const end = fmt(seg.timestamps.to);
    const text = seg.text.trim();
    if (text) {
      md += `[${start} --> ${end}] ${text}\n`;
    }
  }

  writeFileSync(outFile, md, 'utf-8');
  console.error(`\n输出: ${outFile}`);
  console.error(`共 ${segments.length} 段，请打开文件审核修改。`);

  // 5. 清理
  try { unlinkSync(audioPath); } catch {}
  try { unlinkSync(jsonPath); } catch {}
}

// ── CLI ──

async function main() {
  const args = process.argv.slice(2);
  const inIdx = args.findIndex(a => !a.startsWith('-'));
  const outIdx = args.indexOf('-o') + 1 || args.indexOf('--output') + 1;
  const langIdx = args.indexOf('--lang') + 1;

  const videoPath = args[inIdx];
  const outputPath = outIdx > 0 ? args[outIdx] : null;
  const lang = langIdx > 0 ? args[langIdx] : 'zh';

  if (!videoPath) {
    console.error(`用法: node scripts/transcribe.js <视频文件> [-o 输出.md] [--lang zh]

  用本地 whisper.cpp 转录视频为带时间戳的文稿。
  输出到 input/ 目录，手动审核修改后即可留档使用。
`);
    process.exit(1);
  }

  try {
    await transcribe(videoPath, outputPath, lang);
  } catch (err) {
    console.error('错误:', err.message);
    process.exit(1);
  }
}

main();
