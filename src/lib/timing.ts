// Frame-level timing helpers for keyword/segment start→end mapping
import type { Keyword, Segment } from './types';

type Timed = { start: number; end: number };

export function toFrame(seconds: number, fps: number): number {
  return Math.round(seconds * fps);
}

export function enterProgress(frame: number, item: Timed, fps: number, enterDur = 0.15): number {
  const startFrame = toFrame(item.start, fps);
  const durFrames = Math.max(1, toFrame(enterDur, fps));
  return Math.max(0, Math.min(1, (frame - startFrame) / durFrames));
}

export function exitProgress(frame: number, item: Timed, fps: number, exitDur = 0.18): number {
  const endFrame = toFrame(item.end, fps);
  const durFrames = Math.max(1, toFrame(exitDur, fps));
  return Math.max(0, Math.min(1, (endFrame - frame) / durFrames));
}

export function keywordAlpha(frame: number, kw: Keyword, fps: number, enterDur = 0.15, exitDur = 0.25): number {
  return enterProgress(frame, kw, fps, enterDur) * exitProgress(frame, kw, fps, exitDur);
}

export function itemEnter(frame: number, itemIdx: number, kw: Keyword, fps: number, staggerDelay = 0.28, enterDur = 0.18): number {
  const startFrame = toFrame(kw.start, fps);
  const delayFrames = toFrame(staggerDelay * itemIdx, fps);
  const durFrames = Math.max(1, toFrame(enterDur, fps));
  return Math.max(0, Math.min(1, (frame - startFrame - delayFrames) / durFrames));
}

export function totalDuration(segments: Segment[]): number {
  return Math.max(...segments.map(s => s.end), 0) + 0.8;
}
