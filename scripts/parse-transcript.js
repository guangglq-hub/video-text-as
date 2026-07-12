#!/usr/bin/env node
/**
 * parse-transcript.js
 * 解析带时间戳的转录文本 → JSON segments
 *
 * 输入格式：
 *   [00:00.000 --> 00:05.000] 大家好今天...
 *
 * 输出：
 *   [{ start, end, text }, ...]
 */

import { readFileSync } from 'node:fs';

// [00:00.000 --> 00:05.000] text
const SEGMENT_RE = /^\[\s*(\d+:\d+[.:]\d+)\s*-->\s*(\d+:\d+[.:]\d+)\s*\]\s*(.+)/;

/**
 * 把 SRT/WebVTT 风格时间转成秒数
 * "00:00.000" / "00:00:00.000" → 0.0
 * "01:23.456" → 83.456
 */
export function parseTime(ts) {
  const parts = ts.split(/[:.]/);
  if (parts.length === 3) {
    // MM:SS.mmm
    return parseInt(parts[0]) * 60 + parseFloat(`${parts[1]}.${parts[2]}`);
  }
  if (parts.length === 4) {
    // HH:MM:SS.mmm
    return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseFloat(`${parts[2]}.${parts[3]}`);
  }
  return parseFloat(parts[0]);
}

/**
 * 解析转录文件 → 结构化 segments
 */
export function parseTranscript(text) {
  const segments = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const m = trimmed.match(SEGMENT_RE);
    if (m) {
      segments.push({
        start: parseTime(m[1]),
        end: parseTime(m[2]),
        text: m[3],
      });
    }
  }
  return segments;
}

/**
 * 拆分过长的字幕段 — 单句不超过 maxChars 字，避免换行
 * 在自然断点（标点符号）处拆分，时间按比例分配
 */
export function splitLongSegments(segments, maxChars = 18, minChunkDur = 0.9) {
  const result = [];
  for (const seg of segments) {
    const text = seg.text.replace(/\s+/g, ' ').trim();
    const dur = seg.end - seg.start;
    if (text.length <= maxChars || dur <= minChunkDur * 1.35) {
      result.push({ ...seg, text });
      continue;
    }

    const chunks = splitText(text, maxChars);
    if (chunks.length <= 1) {
      result.push({ ...seg, text });
      continue;
    }

    // 用字数权重分配时长
    const weights = chunks.map(c => Math.max(c.length, 2));
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const unitDur = chunks.map((c, i) => ({
      text: c,
      dur: (weights[i] / weightSum) * dur,
    }));

    // 合并过短片段，减少“闪一下就没了”的廉价感
    const merged = [];
    for (let i = 0; i < unitDur.length; i++) {
      const cur = unitDur[i];
      if (cur.dur < minChunkDur && i < unitDur.length - 1) {
        unitDur[i + 1].text = joinChunks(cur.text, unitDur[i + 1].text);
        unitDur[i + 1].dur += cur.dur;
        continue;
      }
      merged.push(cur);
    }
    if (merged.length > 1 && merged[merged.length - 1].dur < minChunkDur) {
      merged[merged.length - 2].text = joinChunks(merged[merged.length - 2].text, merged[merged.length - 1].text);
      merged[merged.length - 2].dur += merged[merged.length - 1].dur;
      merged.pop();
    }

    let timeOffset = seg.start;
    for (const chunk of merged) {
      result.push({
        start: timeOffset,
        end: timeOffset + chunk.dur,
        text: chunk.text,
      });
      timeOffset += chunk.dur;
    }
  }
  return result;
}

/** 把长文本按 maxChars 拆分，优先在标点处断 */
function splitText(text, maxChars) {
  const chunks = [];
  let remaining = text;
  while (remaining.length > maxChars) {
    // 在 maxChars 范围内找最后一个标点
    const slice = remaining.slice(0, maxChars);
    const punctIdx = findPreferredBreak(slice);
    let cutAt = punctIdx > maxChars / 2 ? punctIdx + 1 : maxChars;
    if (cutAt === maxChars) {
      cutAt = avoidMidWordCut(remaining, cutAt, maxChars);
    }
    chunks.push(remaining.slice(0, cutAt).trim());
    remaining = remaining.slice(cutAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

const WORD_CHAR_RE = /[A-Za-z0-9]/;

function isWordChar(ch) {
  return !!ch && WORD_CHAR_RE.test(ch);
}

function shouldInsertSpace(left, right) {
  const l = left.trimEnd().slice(-1);
  const r = right.trimStart().slice(0, 1);
  return isWordChar(l) && isWordChar(r);
}

function joinChunks(left, right) {
  if (!left) return right || '';
  if (!right) return left || '';
  if (shouldInsertSpace(left, right)) return `${left} ${right}`;
  return `${left}${right}`;
}

function avoidMidWordCut(text, cutAt, maxChars) {
  if (cutAt <= 0 || cutAt >= text.length) return cutAt;
  const left = text[cutAt - 1];
  const right = text[cutAt];
  if (!(isWordChar(left) && isWordChar(right))) return cutAt;

  // Backtrack to previous non-word boundary to avoid "Clau" / "de Code" style split.
  let idx = cutAt - 1;
  while (idx > 0 && isWordChar(text[idx - 1])) idx--;
  if (idx >= Math.floor(maxChars * 0.55)) return idx;
  return cutAt;
}

function findPreferredBreak(slice) {
  const punct = [
    '，', '。', '、', '？', '！', '；', '：',
    ',', '.', '?', '!', ';', ':',
  ];
  let idx = -1;
  for (const p of punct) idx = Math.max(idx, slice.lastIndexOf(p));
  idx = Math.max(idx, findSafeSpaceBreak(slice));
  return idx;
}

function findSafeSpaceBreak(slice) {
  for (let i = slice.length - 1; i >= 1; i--) {
    if (slice[i] !== ' ') continue;
    const left = slice[i - 1];
    const right = slice[i + 1];
    // Keep English phrases together, e.g. "Claude Code".
    if (isWordChar(left) && isWordChar(right)) continue;
    return i;
  }
  return -1;
}

// ── CLI ──
function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('用法: node parse-transcript.js <转录文件.txt>');
    process.exit(1);
  }

  const text = readFileSync(filePath, 'utf-8');
  const segments = parseTranscript(text);

  console.log(JSON.stringify(segments, null, 2));
}

if (process.argv[1] === import.meta.filename) {
  main();
}
