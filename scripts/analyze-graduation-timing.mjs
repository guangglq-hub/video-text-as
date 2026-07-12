import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_DIR = '/Users/laoaoaogao/Desktop/祝福';
const OUT_DIR = path.join(ROOT, 'output/graduation-timing');
const WHISPER_BIN = '/Users/laoaoaogao/dotask/resources/whisper/whisper-macos';
const MODEL = '/Users/laoaoaogao/Library/Application Support/dotask/models/ggml-medium-q8_0.bin';
const PROMPT = '毕业快乐 祝小朋友毕业快乐 老师祝小朋友毕业快乐';

const CLIPS = [
  { id: 'clip01', name: 'ttt.mp4' },
  { id: 'clip02', name: 'rrr.mp4' },
  { id: 'clip03', name: 'ww.mp4' },
  { id: 'clip04', name: 'qq.mp4' },
  { id: 'clip05', name: '我问问.mp4' },
  { id: 'clip06', name: '44.mp4' },
  { id: 'clip07', name: '33.mp4' },
  { id: 'clip08', name: '22.mp4' },
  { id: 'clip09', name: 'c081b22df67ec9b6625cbce94821b992.mp4' },
  { id: 'clip10', name: 'bjll.mp4' },
  { id: 'clip11', name: 'byy.mp4' },
  { id: 'clip12', name: '啊啊啊.mp4' },
  { id: 'clip13', name: '集体.mp4', group: true },
];

const CLIP_OVERRIDES = {
  // Whisper can hallucinate an early "毕" on this one; the actual voice starts after
  // the opening pause, so keep only a tiny lead-in.
  clip03: { trimStart: 1.0 },
  // This source starts immediately. Do not trim the head at all.
  clip06: { trimStart: 0 },
  // The last syllable is held too long by Whisper; cut the visual/audio tail tighter.
  clip07: { trimEnd: 2.2 },
  // This one has a long quiet lead-in before the real "毕".
  clip08: { trimStart: 0.86 },
};

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    stdio: options.stdio ?? ['ignore', 'pipe', 'pipe'],
    ...options,
  });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')}\n${result.stdout ?? ''}\n${result.stderr ?? ''}`,
    );
  }
  return result;
};

const getDuration = (file) => {
  const result = run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    file,
  ]);
  return Number(result.stdout.trim());
};

const tokenTextUsable = (text) => {
  if (!text) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('[_') && trimmed.endsWith(']')) return false;
  return true;
};

const parseWhisperJson = (file) => {
  const json = JSON.parse(readFileSync(file, 'utf8'));
  const transcription = Array.isArray(json.transcription) ? json.transcription : [];
  const text = transcription.map((segment) => segment.text ?? '').join('').trim();
  const tokens = transcription.flatMap((segment) =>
    Array.isArray(segment.tokens) ? segment.tokens : [],
  );
  const usableTokens = tokens
    .filter((token) => tokenTextUsable(token.text))
    .filter((token) => token.offsets && Number.isFinite(token.offsets.from) && Number.isFinite(token.offsets.to));

  const segmentOffsets = transcription
    .map((segment) => segment.offsets)
    .filter((offsets) => offsets && Number.isFinite(offsets.from) && Number.isFinite(offsets.to));

  if (usableTokens.length > 0) {
    const sortedTokens = [...usableTokens].sort((a, b) => a.offsets.from - b.offsets.from);
    return {
      text,
      speechStart: Math.min(...usableTokens.map((token) => token.offsets.from)) / 1000,
      speechEnd: Math.max(...usableTokens.map((token) => token.offsets.to)) / 1000,
      source: 'tokens',
      tokenCount: usableTokens.length,
      tokens: sortedTokens.map((token) => ({
        text: token.text,
        from: token.offsets.from / 1000,
        to: token.offsets.to / 1000,
      })),
    };
  }

  if (segmentOffsets.length > 0) {
    return {
      text,
      speechStart: Math.min(...segmentOffsets.map((offsets) => offsets.from)) / 1000,
      speechEnd: Math.max(...segmentOffsets.map((offsets) => offsets.to)) / 1000,
    source: 'segments',
    tokenCount: 0,
    tokens: [],
  };
  }

  return {
    text,
    speechStart: 0,
    speechEnd: 0,
    source: 'none',
    tokenCount: 0,
    tokens: [],
  };
};

const getSilences = (wav) => {
  const result = run('ffmpeg', [
    '-hide_banner',
    '-i',
    wav,
    '-af',
    'silencedetect=noise=-35dB:d=0.08',
    '-f',
    'null',
    '-',
  ]);
  const lines = `${result.stdout}\n${result.stderr}`.split('\n');
  const silences = [];
  let pendingStart = null;

  for (const line of lines) {
    const startMatch = line.match(/silence_start: ([0-9.]+)/);
    if (startMatch) {
      pendingStart = Number(startMatch[1]);
      continue;
    }

    const endMatch = line.match(/silence_end: ([0-9.]+) \| silence_duration: ([0-9.]+)/);
    if (endMatch && pendingStart !== null) {
      silences.push({
        start: pendingStart,
        end: Number(endMatch[1]),
        duration: Number(endMatch[2]),
      });
      pendingStart = null;
    }
  }

  return silences;
};

const refineSpeechEnd = (speech, silences) => {
  if (!speech.tokens || speech.tokens.length < 2) {
    return speech.speechEnd;
  }

  const tokens = speech.tokens;
  const lastToken = tokens[tokens.length - 1];
  const prevToken = tokens[tokens.length - 2];
  const lastDuration = lastToken.to - lastToken.from;

  if (lastDuration < 0.75) {
    return speech.speechEnd;
  }

  const trailingSilence = silences.find(
    (silence) =>
      silence.start >= prevToken.to &&
      silence.start > speech.speechStart + 0.8 &&
      silence.start < speech.speechEnd - 0.05 &&
      silence.duration >= 0.2,
  );

  return trailingSilence ? trailingSilence.start : speech.speechEnd;
};

mkdirSync(OUT_DIR, { recursive: true });

const timings = [];

for (const clip of CLIPS) {
  const input = path.join(SOURCE_DIR, clip.name);
  const wav = path.join(OUT_DIR, `${clip.id}.wav`);
  const whisperBase = path.join(OUT_DIR, `${clip.id}-whisper`);
  const whisperJson = `${whisperBase}.json`;
  const duration = getDuration(input);

  run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    input,
    '-vn',
    '-ac',
    '1',
    '-ar',
    '16000',
    wav,
  ]);

  run(WHISPER_BIN, [
    '-m',
    MODEL,
    '-l',
    'zh',
    '-t',
    '4',
    '-ojf',
    '-np',
    '--prompt',
    PROMPT,
    '-of',
    whisperBase,
    '-f',
    wav,
  ]);

  const speech = parseWhisperJson(whisperJson);
  const silences = getSilences(wav);
  const refinedSpeechEnd = refineSpeechEnd(speech, silences);
  const headPad = clip.group ? 0.18 : 0.25;
  const tailPad = clip.group ? 0.18 : 0.15;
  const override = CLIP_OVERRIDES[clip.id];
  const trimStart = override?.trimStart ?? Math.max(0, speech.speechStart - headPad);
  const trimEnd = override?.trimEnd ?? Math.min(duration, Math.max(refinedSpeechEnd + tailPad, trimStart + 0.8));

  timings.push({
    ...clip,
    input,
    duration: Number(duration.toFixed(3)),
    text: speech.text,
    timestampSource: speech.source,
    tokenCount: speech.tokenCount,
    speechStart: Number(speech.speechStart.toFixed(3)),
    speechEnd: Number(refinedSpeechEnd.toFixed(3)),
    whisperSpeechEnd: Number(speech.speechEnd.toFixed(3)),
    trimStart: Number(trimStart.toFixed(3)),
    trimEnd: Number(trimEnd.toFixed(3)),
    trimDuration: Number((trimEnd - trimStart).toFixed(3)),
  });
}

const jsonPath = path.join(OUT_DIR, 'graduation-timings.json');
writeFileSync(jsonPath, `${JSON.stringify(timings, null, 2)}\n`);

console.log(`Wrote ${jsonPath}`);
for (const timing of timings) {
  console.log(
    [
      timing.id.padEnd(6),
      timing.name.padEnd(40),
      `text="${timing.text}"`,
      `speech=${timing.speechStart.toFixed(3)}-${timing.speechEnd.toFixed(3)}`,
      `trim=${timing.trimStart.toFixed(3)}-${timing.trimEnd.toFixed(3)}`,
      `dur=${timing.trimDuration.toFixed(3)}`,
    ].join('  '),
  );
}
