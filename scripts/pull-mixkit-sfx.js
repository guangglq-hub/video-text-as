#!/usr/bin/env node
/**
 * Pull curated SFX from Mixkit download endpoints and convert to WAV.
 * Usage: node scripts/pull-mixkit-sfx.js
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const TMP = path.join(ROOT, 'output', '.sfx-tmp');
const OUT = path.join(ROOT, 'public', 'sfx');

const PICKS = [
  { out: 'click', id: 3124, note: 'Sci fi click', trim: 0.20, fade: 0.05 },
  { out: 'pop', id: 2918, note: 'Explainer video pops whoosh light pop', trim: 0.36, fade: 0.08 },
  { out: 'whoosh', id: 166, note: 'Cinematic whoosh fast transition', trim: 0.52, fade: 0.10 },
  { out: 'swoosh', id: 1465, note: 'Transition windy swoosh', trim: 0.65, fade: 0.14 },
  { out: 'impact', id: 2198, note: 'Big cinematic impact', trim: 0.78, fade: 0.16 },
  { out: 'ding', id: 1108, note: 'Page forward single chime', trim: 0.86, fade: 0.22 },
  { out: 'type', id: 1107, note: 'Interface device click', trim: 0.20, fade: 0.05 },
];

mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const srcLines = [
  '# External SFX Sources',
  '',
  'These files were downloaded from Mixkit and converted to WAV for Remotion usage.',
  'License info is available at: https://mixkit.co/license/',
  '',
  '| local file | mixkit id | description |',
  '|---|---:|---|',
];

for (const pick of PICKS) {
  const modalUrl = `https://mixkit.co/free-sound-effects/download/${pick.id}/?context=item+grid`;
  const modalHtml = execSync(`curl -L -s "${modalUrl}"`, { encoding: 'utf-8' });
  const m = modalHtml.match(/data-download--modal-url-value="([^"]+\.(mp3|wav))"/);
  if (!m) {
    throw new Error(`Could not resolve mp3 url for id=${pick.id}`);
  }
  const mp3Url = m[1];
  const tmpMp3 = path.join(TMP, `${pick.out}-${pick.id}.mp3`);
  const outWav = path.join(OUT, `${pick.out}.wav`);
  const fadeStart = Math.max(0.01, pick.trim - pick.fade);
  const af = [
    `atrim=0:${pick.trim.toFixed(2)}`,
    `afade=t=out:st=${fadeStart.toFixed(2)}:d=${pick.fade.toFixed(2)}`,
    'highpass=f=45',
    'lowpass=f=14000',
    'loudnorm=I=-13:TP=-1.2:LRA=7',
    'acompressor=threshold=-22dB:ratio=3:attack=6:release=80',
  ].join(',');

  execSync(`curl -L -s "${mp3Url}" -o "${tmpMp3}"`, { stdio: 'inherit' });
  execSync(
    `ffmpeg -y -i "${tmpMp3}" -af "${af}" -ar 44100 -ac 1 "${outWav}"`,
    { stdio: 'inherit' },
  );

  srcLines.push(`| ${pick.out}.wav | ${pick.id} | ${pick.note} (trim ${pick.trim}s) |`);
  console.log(`Downloaded and converted: ${pick.out}.wav (${pick.id})`);
}

writeFileSync(path.join(OUT, 'SOURCES.md'), `${srcLines.join('\n')}\n`);
console.log('\nDone. Updated public/sfx/*.wav from Mixkit curated picks.');
