import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TIMINGS_PATH = path.join(ROOT, 'output/graduation-timing/graduation-timings.json');
const OUT_DIR = path.join(ROOT, 'public/graduation-flyin-wide');
const DATA_PATH = path.join(ROOT, 'src/graduationClipData.ts');
const FPS = 30;

const run = (command, args) => {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  }
  return result;
};

const probeFrames = (file) => {
  const result = run('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'v:0',
    '-count_frames',
    '-show_entries',
    'stream=nb_read_frames',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    file,
  ]);
  return Number(result.stdout.trim());
};

const timings = JSON.parse(readFileSync(TIMINGS_PATH, 'utf8'));
mkdirSync(OUT_DIR, { recursive: true });

const built = [];

for (const timing of timings) {
  const out = path.join(OUT_DIR, `${timing.id}.mp4`);
  const duration = timing.trimEnd - timing.trimStart;

  run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    timing.input,
    '-ss',
    String(timing.trimStart),
    '-t',
    String(duration),
    '-vf',
    'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps=30,format=yuv420p',
    '-af',
    'aresample=48000',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    out,
  ]);

  const durationFrames = probeFrames(out);
  const speechEndFrames = Math.max(
    1,
    Math.min(durationFrames, Math.ceil((timing.speechEnd - timing.trimStart) * FPS)),
  );

  built.push({
    id: timing.id,
    name: timing.name,
    src: `graduation-flyin-wide/${timing.id}.mp4`,
    durationFrames,
    speechEndFrames,
    group: Boolean(timing.group),
  });

  console.log(
    `${timing.id} ${timing.name} -> ${durationFrames} frames, speechEnd=${speechEndFrames}`,
  );
}

const personal = built.filter((clip) => !clip.group);
const group = built.find((clip) => clip.group);

const data = `export const GRADUATION_PERSONAL_CLIPS = ${JSON.stringify(personal, null, 2)} as const;

export const GRADUATION_GROUP_CLIP = ${JSON.stringify(group, null, 2)} as const;
`;

writeFileSync(DATA_PATH, data);
console.log(`Wrote ${DATA_PATH}`);
