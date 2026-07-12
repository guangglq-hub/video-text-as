#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseTranscript, splitLongSegments } from './parse-transcript.js';
import { autoFixKeywords, auditKeywords } from './kw-selfcheck.js';
import { normalizeKeywords, normalizeSegments } from './term-normalize.js';

function usage() {
  console.error(`用法: node scripts/check-kw.js <input.md> <kw.json> [--out output/fixed-kw.json]

参数:
  <input.md>  带时间戳的转录稿
  <kw.json>   关键词文件
  --out       输出自动修复后的 kw 文件（可选）
`);
}

function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outPath = outIdx > -1 ? args[outIdx + 1] : null;
  const files = args.filter((a) => !a.startsWith('--'));
  const inputPath = files[0];
  const kwPath = files[1];
  if (!inputPath || !kwPath) {
    usage();
    process.exit(1);
  }

  const text = readFileSync(inputPath, 'utf-8');
  const segments = normalizeSegments(splitLongSegments(parseTranscript(text), 14, 0.9));
  const rawKeywords = normalizeKeywords(JSON.parse(readFileSync(kwPath, 'utf-8')));
  const { keywords, fixes } = autoFixKeywords({ segments, keywords: rawKeywords });
  const audit = auditKeywords({ keywords });
  if (outPath) writeFileSync(outPath, JSON.stringify(keywords, null, 2));

  console.error(`KW 自动修复: ${rawKeywords.length} -> ${keywords.length}, 修复 ${fixes.length} 项`);
  if (!audit.ok) {
    console.error('自动修复后仍有未收敛问题：');
    for (const i of audit.issues) console.error(`  - ${i}`);
    process.exit(1);
  }
  console.error('KW 自检 + 自动修复: 通过');
  process.exit(0);
}

main();
