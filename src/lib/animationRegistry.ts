// Animation registry — 20 text/card entrance+exit variants.
// Sources: Animista, Animate.css, hand-tuned spring physics.
// All keep Apple glassmorphism style (backdrop-blur, light border, highlight).

import type { SpringConfig } from 'remotion';

// ── Animation variant ──
export interface AnimVariant {
  id: string;
  label: string;
  description: string;
  source: string;            // where the inspiration came from
  spring: SpringConfig;
  scaleFrom: number;
  driftY: number;
  driftX: number;            // horizontal drift (0 = none)
  entranceSec: number;
  exitScaleTo: number;
  exitDriftY: number;
  exitSec: number;
}

const sp = (damping: number, stiffness: number): SpringConfig => ({
  damping, stiffness, mass: 1, overshootClamping: false,
});

// ═══════════════════════════════════════════════════════════
//  20 种出现/消失动效
// ═══════════════════════════════════════════════════════════

export const ENTRANCE_VARIANTS: Record<string, AnimVariant> = {
  // ── 01–07: 原有 ──

  apple: {
    id: 'apple',
    label: '苹果浮现',
    description: 'scale 0.92→1 + 上漂4px，高阻尼无回弹',
    source: 'Apple HIG',
    spring: sp(200, 300),
    scaleFrom: 0.92, driftY: 4, driftX: 0, entranceSec: 0.25,
    exitScaleTo: 0.98, exitDriftY: -4, exitSec: 0.25,
  },
  bouncy: {
    id: 'bouncy',
    label: '弹性弹入',
    description: 'scale 0.7→1 带回弹，适合数字强调',
    source: 'Animate.css bounceIn',
    spring: sp(8, 250),
    scaleFrom: 0.70, driftY: 0, driftX: 0, entranceSec: 0.35,
    exitScaleTo: 0.90, exitDriftY: -6, exitSec: 0.25,
  },
  dramatic: {
    id: 'dramatic',
    label: '戏剧炸裂',
    description: 'scale 0.3→1 大跨度弹性',
    source: 'Animista scale-in-center',
    spring: sp(6, 300),
    scaleFrom: 0.30, driftY: 10, driftX: 0, entranceSec: 0.45,
    exitScaleTo: 0.85, exitDriftY: -10, exitSec: 0.30,
  },
  fadeOnly: {
    id: 'fadeOnly',
    label: '纯淡入',
    description: '只淡入不缩放，适合过渡文字',
    source: 'CSS transition',
    spring: sp(200, 300),
    scaleFrom: 1.0, driftY: 2, driftX: 0, entranceSec: 0.20,
    exitScaleTo: 1.0, exitDriftY: 0, exitSec: 0.20,
  },
  slideUp: {
    id: 'slideUp',
    label: '上滑浮现',
    description: '从下方8px滑入+淡入，适合列表逐条',
    source: 'Animate.css fadeInUp',
    spring: sp(200, 200),
    scaleFrom: 1.0, driftY: 8, driftX: 0, entranceSec: 0.22,
    exitScaleTo: 1.0, exitDriftY: -6, exitSec: 0.20,
  },
  slideLeft: {
    id: 'slideLeft',
    label: '左滑入',
    description: '从左侧滑入，适合侧边栏',
    source: 'Animate.css fadeInLeft',
    spring: sp(200, 250),
    scaleFrom: 1.0, driftY: 0, driftX: -20, entranceSec: 0.25,
    exitScaleTo: 1.0, exitDriftY: 0, exitSec: 0.25,
  },
  none: {
    id: 'none',
    label: '无动效',
    description: '直接显示',
    source: '—',
    spring: sp(200, 300),
    scaleFrom: 1.0, driftY: 0, driftX: 0, entranceSec: 0.0,
    exitScaleTo: 1.0, exitDriftY: 0, exitSec: 0.0,
  },

  // ── 08–20: 新增 ──

  popIn: {
    id: 'popIn',
    label: '气泡弹出',
    description: 'scale 0.8→1.05→1，快速弹出后回稳',
    source: 'Animista scale-in-center',
    spring: sp(10, 400),
    scaleFrom: 0.80, driftY: 2, driftX: 0, entranceSec: 0.30,
    exitScaleTo: 0.85, exitDriftY: -4, exitSec: 0.22,
  },
  zoomOut: {
    id: 'zoomOut',
    label: '镜头拉远',
    description: 'scale 1.08→1，像镜头后退对焦',
    source: 'Animista focus-in-expand',
    spring: sp(200, 150),
    scaleFrom: 1.08, driftY: 0, driftX: 0, entranceSec: 0.35,
    exitScaleTo: 1.05, exitDriftY: 0, exitSec: 0.30,
  },
  blurIn: {
    id: 'blurIn',
    label: '对焦显现',
    description: '从模糊到清晰，适合毛玻璃卡片',
    source: 'Animista focus-in-blur',
    spring: sp(200, 200),
    scaleFrom: 0.96, driftY: 3, driftX: 0, entranceSec: 0.30,
    exitScaleTo: 0.97, exitDriftY: -3, exitSec: 0.28,
  },
  softLanding: {
    id: 'softLanding',
    label: '轻柔着陆',
    description: '从上方坠落后轻柔停稳，无弹跳',
    source: 'Animista slide-in-bottom',
    spring: sp(200, 180),
    scaleFrom: 1.0, driftY: 20, driftX: 0, entranceSec: 0.35,
    exitScaleTo: 1.0, exitDriftY: -12, exitSec: 0.25,
  },
  swingIn: {
    id: 'swingIn',
    label: '钟摆荡入',
    description: '从侧上方摆荡到位，有旋转感',
    source: 'Animista swing-in-top-fwd',
    spring: sp(15, 200),
    scaleFrom: 0.95, driftY: 6, driftX: -12, entranceSec: 0.35,
    exitScaleTo: 0.95, exitDriftY: -6, exitSec: 0.25,
  },
  expandIn: {
    id: 'expandIn',
    label: '横向展开',
    description: 'scaleX 从窄到宽展开，适合标题',
    source: 'Animista scale-in-hor-center',
    spring: sp(20, 300),
    scaleFrom: 0.85, driftY: 0, driftX: 0, entranceSec: 0.28,
    exitScaleTo: 0.90, exitDriftY: 0, exitSec: 0.20,
  },
  puffIn: {
    id: 'puffIn',
    label: '气团膨胀',
    description: 'scale 0.5→1.1→1，像吹气膨胀',
    source: 'Animista puff-in-center',
    spring: sp(8, 300),
    scaleFrom: 0.50, driftY: 0, driftX: 0, entranceSec: 0.38,
    exitScaleTo: 0.80, exitDriftY: -8, exitSec: 0.25,
  },
  flickerIn: {
    id: 'flickerIn',
    label: '闪烁现身',
    description: '快速抖动缩放后稳定，有故障感',
    source: 'Animista flicker-in',
    spring: sp(6, 500),
    scaleFrom: 0.90, driftY: 2, driftX: 0, entranceSec: 0.25,
    exitScaleTo: 0.92, exitDriftY: -2, exitSec: 0.18,
  },
  trackingIn: {
    id: 'trackingIn',
    label: '推轨滑入',
    description: '从侧面缓慢滑入+展开，有电影感',
    source: 'Animista tracking-in-expand',
    spring: sp(200, 150),
    scaleFrom: 0.95, driftY: 0, driftX: -30, entranceSec: 0.40,
    exitScaleTo: 1.0, exitDriftY: 0, exitSec: 0.30,
  },
  rotateIn: {
    id: 'rotateIn',
    label: '旋转翻入',
    description: '带旋转感的斜角入场',
    source: 'Animista rotate-in-center',
    spring: sp(15, 250),
    scaleFrom: 0.90, driftY: 4, driftX: -8, entranceSec: 0.32,
    exitScaleTo: 0.92, exitDriftY: -4, exitSec: 0.22,
  },
  bounceInTop: {
    id: 'bounceInTop',
    label: '弹跳坠落',
    description: '从上方掉落+多次弹跳',
    source: 'Animate.css bounceInDown',
    spring: sp(6, 300),
    scaleFrom: 0.95, driftY: 30, driftX: 0, entranceSec: 0.45,
    exitScaleTo: 0.90, exitDriftY: -15, exitSec: 0.28,
  },
  flipDiagonal: {
    id: 'flipDiagonal',
    label: '对角翻入',
    description: '从左上角斜向翻入',
    source: 'Animista flip-diagonal-1-tr',
    spring: sp(12, 250),
    scaleFrom: 0.88, driftY: 8, driftX: -16, entranceSec: 0.35,
    exitScaleTo: 0.90, exitDriftY: -8, exitSec: 0.25,
  },
  kenBurns: {
    id: 'kenBurns',
    label: '缓慢推进',
    description: '极慢 scale 0.95→1，Ken Burns 纪录片风格',
    source: 'Ken Burns effect',
    spring: sp(200, 100),
    scaleFrom: 0.95, driftY: 2, driftX: 0, entranceSec: 0.60,
    exitScaleTo: 0.98, exitDriftY: 0, exitSec: 0.35,
  },
};

// ── Default entrance per visualHint ──
export const DEFAULT_ENTRANCE: Record<string, string> = {
  'thesis-card':    'kenBurns',
  'chapter-tag':    'softLanding',
  'quote-box':      'apple',
  'grid-list':      'slideUp',
  'split-compare':  'apple',
  'state-shift':    'fadeOnly',
  'dramatic-pop':   'bouncy',
  'center-reveal':  'blurIn',
  'warning-flash':  'puffIn',
};

// ── Helpers ──
export function getEntrance(name?: string): AnimVariant {
  const id = name || 'apple';
  return ENTRANCE_VARIANTS[id] || ENTRANCE_VARIANTS.apple;
}

export function getKeywordEntrance(kw: { entrance?: string; visualHint: string }): AnimVariant {
  if (kw.entrance && ENTRANCE_VARIANTS[kw.entrance]) {
    return ENTRANCE_VARIANTS[kw.entrance];
  }
  const def = DEFAULT_ENTRANCE[kw.visualHint] || 'apple';
  return ENTRANCE_VARIANTS[def];
}
