#!/usr/bin/env node
// Collect all input/*.md + output/kw-*.json pairs into one Studio data file
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { parseTranscript } from './parse-transcript.js';

const datasets = [];
const mdFiles = readdirSync('input').filter(f => f.endsWith('.md'));

for (const mdFile of mdFiles) {
  const name = mdFile.replace('.md', '');
  const kwPath = `output/kw-${name}.json`;
  try {
    const text = readFileSync(`input/${mdFile}`, 'utf-8');
    const segments = parseTranscript(text);
    const keywords = JSON.parse(readFileSync(kwPath, 'utf-8'));
    datasets.push({ name, segments, keywords });
  } catch (e) {
    // skip missing pairs
  }
}

if (datasets.length === 0) {
  console.error('没有可用的数据集');
  process.exit(1);
}

// Embed all data directly (no import from output/)
const out = `// Auto-generated — all available video datasets for Studio
import type { Segment, Keyword } from './types';

export interface DataSet {
  name: string;
  segments: Segment[];
  keywords: Keyword[];
}

export const datasets: DataSet[] = ${JSON.stringify(datasets)};
`;

writeFileSync('src/lib/studioData.ts', out);
console.error(`已同步 ${datasets.length} 个视频: ${datasets.map(d => d.name).join(', ')}`);
