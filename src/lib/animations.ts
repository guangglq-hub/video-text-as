import { spring, interpolate } from 'remotion';
import type { SpringConfig } from 'remotion';
import type { AnimVariant } from './animationRegistry';

// ── Apple-style spring presets ──
// Key principle: nearly invisible motion. No attention-grabbing bounce.
// Everything feels like it was always there, just coming into focus.

export const AppleSpring = {
  // Smooth settle — no bounce, used for most entrances
  smooth: { damping: 200, stiffness: 300 } as SpringConfig,
  // Quick response — minimal settle time, for fast transitions
  snappy: { damping: 120, stiffness: 400 } as SpringConfig,
  // Weighty, deliberate — for large/heavy elements
  gentle: { damping: 200, stiffness: 200 } as SpringConfig,
  // Subtle bounce — for emphasis only (dramatic-pop, key reveals)
  bouncy: { damping: 8, stiffness: 250 } as SpringConfig,
  // Very subtle — for minor movements like underline extend
  subtle: { damping: 200, stiffness: 150 } as SpringConfig,
};

// Apple-style entrance: scale 0.92→1 + opacity 0→1, simultaneous
export function appleEntrance(frame: number, fps: number, config: SpringConfig = AppleSpring.smooth) {
  const s = spring({ frame, fps, config });
  return {
    scale: interpolate(s, [0, 1], [0.92, 1]),
    opacity: s,
  };
}

// Apple-style exit: scale 1→0.98 + opacity 1→0
export function appleExit(frame: number, fps: number, config: SpringConfig = AppleSpring.snappy) {
  const s = spring({ frame, fps, config });
  return {
    scale: interpolate(s, [0, 1], [1, 0.98]),
    opacity: 1 - s,
  };
}

// Smooth drift entrance — slides up N px while fading in
export function appleDriftUp(frame: number, fps: number, distance = 6, config: SpringConfig = AppleSpring.smooth) {
  const s = spring({ frame, fps, config });
  return {
    y: interpolate(s, [0, 1], [distance, 0]),
    opacity: s,
  };
}

// Sequential stagger helper — returns delay in frames for item index
export function staggerFrames(index: number, baseDelay = 8, fps = 30) {
  return index * baseDelay;
}

// Unified entrance helper — returns { scale, opacity, driftY, driftX } from registry variant
export function useEntrance(frame: number, fps: number, variant: AnimVariant) {
  if (variant.entranceSec <= 0) return { scale: 1, opacity: 1, driftY: 0, driftX: 0 };
  const s = spring({ frame, fps, config: variant.spring });
  return {
    scale: interpolate(s, [0, 1], [variant.scaleFrom, 1]),
    opacity: s,
    driftY: interpolate(s, [0, 1], [variant.driftY, 0]),
    driftX: interpolate(s, [0, 1], [variant.driftX, 0]),
  };
}

// Unified exit helper — returns { opacity, scale, driftY }
export function useExit(frame: number, fps: number, variant: AnimVariant, kwEnd: number, exitSec?: number) {
  const sec = exitSec || variant.exitSec;
  if (sec <= 0) return { scale: 1, opacity: 1, driftY: 0 };
  const endFrame = fps * kwEnd;
  const exitStartFrame = Math.max(0, endFrame - fps * sec);
  const exitFrame = Math.max(0, frame - exitStartFrame);
  const s = Math.max(0, Math.min(1, exitFrame / Math.max(1, fps * sec)));
  return {
    scale: interpolate(s, [0, 1], [1, variant.exitScaleTo]),
    opacity: 1 - s,
    driftY: interpolate(s, [0, 1], [0, variant.exitDriftY]),
  };
}
