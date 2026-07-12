/**
 * kw-selfcheck.js
 * Auto-fix first, then audit. No chapter-tag, no line breaks, reduced overlap/repetition risk.
 */

const LEFT_HINTS = new Set(['quote-box', 'grid-list', 'split-compare']);
const TOP_HINTS = new Set(['thesis-card']);
const CENTER_HINTS = new Set(['state-shift', 'dramatic-pop', 'center-reveal', 'warning-flash']);

const KW_MAX_UNITS = {
  'thesis-card': 16,
  'quote-box': 14,
  'grid-list': 14,
  'split-compare': 14,
  'state-shift': 12,
  'dramatic-pop': 10,
  'center-reveal': 12,
  'warning-flash': 12,
};

const ITEM_LABEL_MAX_UNITS = 8;
const ITEM_VALUE_MAX_UNITS = 12;
const MIN_EFFECT_GAP = 0.12;
const MIN_DURATION_BY_HINT = {
  'thesis-card': 2.0,
  'quote-box': 1.2,
  'grid-list': 2.6,
  'split-compare': 2.0,
  'state-shift': 1.6,
  'dramatic-pop': 1.2,
  'center-reveal': 1.2,
  'warning-flash': 1.1,
};

function weightedUnits(text) {
  let total = 0;
  for (const ch of text) {
    if (/[\u4E00-\u9FFF]/.test(ch)) total += 1;
    else if (/[A-Za-z0-9]/.test(ch)) total += 0.56;
    else if (/\s/.test(ch)) total += 0.3;
    else total += 0.72;
  }
  return total;
}

function normText(text) {
  return String(text || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function trimToUnits(input, maxUnits) {
  const text = normText(input);
  if (!text) return text;
  if (weightedUnits(text) <= maxUnits) return text;
  let out = '';
  for (const ch of text) {
    const next = out + ch;
    if (weightedUnits(next) > maxUnits) break;
    out = next;
  }
  out = out.trim();
  return out || text.slice(0, 1);
}

function overlapTime(a, b) {
  return a.start < b.end && b.start < a.end;
}

function overlapRatio(a, b) {
  const l = Math.max(a.start, b.start);
  const r = Math.min(a.end, b.end);
  if (r <= l) return 0;
  const inter = r - l;
  const base = Math.min(a.end - a.start, b.end - b.start);
  return base > 0 ? inter / base : 0;
}

function clampKwTime(kw) {
  const start = Number.isFinite(kw.start) ? kw.start : 0;
  const end = Number.isFinite(kw.end) ? kw.end : start + 1;
  kw.start = Math.max(0, start);
  const minDur = MIN_DURATION_BY_HINT[kw.visualHint] ?? 1.2;
  kw.end = Math.max(kw.start + minDur, end);
}

function fixItems(kw, fixes) {
  if (!Array.isArray(kw.items) || kw.items.length === 0) return;
  kw.items = kw.items.map((item) => {
    const fixed = { ...item };
    const oldLabel = fixed.label;
    const oldValue = fixed.value;
    fixed.label = trimToUnits(normText(fixed.label), ITEM_LABEL_MAX_UNITS);
    fixed.value = trimToUnits(normText(fixed.value), ITEM_VALUE_MAX_UNITS);
    if (fixed.label !== oldLabel || fixed.value !== oldValue) {
      fixes.push(`item 文本压缩: "${kw.text}"`);
    }
    return fixed;
  });

  let prevStart = kw.start + 0.18;
  for (let i = 0; i < kw.items.length; i++) {
    const item = kw.items[i];
    let s = Number.isFinite(item.start) ? Number(item.start) : kw.start + 0.22 + i * 0.24;
    s = Math.max(s, prevStart);
    if (item.start !== s) fixes.push(`item 时机修正: "${kw.text}" 第${i + 1}条`);
    item.start = s;
    prevStart = s + 0.18;
  }

  // Keep list/card visible until all logical points are spoken, plus hold time.
  const lastItemStart = kw.items.reduce((m, it) => Math.max(m, Number(it.start) || kw.start), kw.start);
  const hold = kw.visualHint === 'grid-list' ? 1.35 : 1.0;
  const needEnd = lastItemStart + hold;
  if (kw.end < needEnd) {
    kw.end = needEnd;
    fixes.push(`延长展示时长: "${kw.text}"`);
  }
}

function removeNearDuplicates(keywords, fixes) {
  const out = [];
  for (const kw of keywords) {
    const dup = out.find((x) => x.visualHint === kw.visualHint && x.text === kw.text && overlapRatio(x, kw) >= 0.6);
    if (dup) {
      dup.start = Math.min(dup.start, kw.start);
      dup.end = Math.max(dup.end, kw.end);
      fixes.push(`合并重复关键词: "${kw.text}"`);
      continue;
    }
    out.push(kw);
  }
  return out;
}

function shiftNoOverlap(group, fixes, label) {
  group.sort((a, b) => a.start - b.start);
  let busyUntil = -Infinity;
  for (const kw of group) {
    const dur = kw.end - kw.start;
    const minStart = busyUntil + MIN_EFFECT_GAP;
    if (kw.start < minStart) {
      kw.start = minStart;
      kw.end = kw.start + dur;
      fixes.push(`${label} 防重叠时移: "${kw.text}"`);
    }
    busyUntil = Math.max(busyUntil, kw.end);
  }
}

function limitLeftConcurrency(group, fixes) {
  group.sort((a, b) => a.start - b.start);
  const active = [];
  for (const kw of group) {
    active.sort((a, b) => a.end - b.end);
    while (active.length && active[0].end <= kw.start) active.shift();
    if (active.length < 3) {
      active.push(kw);
      continue;
    }
    const earliestEnd = active[0].end;
    const dur = kw.end - kw.start;
    kw.start = earliestEnd + 0.06;
    kw.end = kw.start + dur;
    fixes.push(`左侧并发压缩时移: "${kw.text}"`);
    while (active.length && active[0].end <= kw.start) active.shift();
    active.push(kw);
  }
}

export function autoFixKeywords({ keywords = [], segments = [] }) {
  const fixes = [];
  const timelineEnd = segments.length ? segments[segments.length - 1].end : 0;

  const cleaned = [];
  for (const raw of keywords) {
    if (!raw || typeof raw !== 'object') continue;
    if (raw.visualHint === 'chapter-tag') {
      fixes.push(`移除 chapter-tag: "${normText(raw.text)}"`);
      continue;
    }

    const kw = {
      ...raw,
      text: normText(raw.text),
    };
    clampKwTime(kw);

    const maxUnits = KW_MAX_UNITS[kw.visualHint] ?? 14;
    const clipped = trimToUnits(kw.text, maxUnits);
    if (clipped !== kw.text) {
      fixes.push(`关键词压缩: "${kw.text}" -> "${clipped}"`);
      kw.text = clipped;
    }

    fixItems(kw, fixes);
    cleaned.push(kw);
  }

  let fixed = removeNearDuplicates(cleaned, fixes);

  const top = fixed.filter((k) => TOP_HINTS.has(k.visualHint));
  const center = fixed.filter((k) => CENTER_HINTS.has(k.visualHint));
  const left = fixed.filter((k) => LEFT_HINTS.has(k.visualHint));
  const other = fixed.filter((k) => !TOP_HINTS.has(k.visualHint) && !CENTER_HINTS.has(k.visualHint) && !LEFT_HINTS.has(k.visualHint));

  shiftNoOverlap(top, fixes, '顶部');
  shiftNoOverlap(center, fixes, '中层');
  limitLeftConcurrency(left, fixes);

  // Keep main thesis visible for the whole video if present.
  const thesis = top.find((k) => k.visualHint === 'thesis-card');
  if (thesis && timelineEnd > 0) {
    const oldStart = thesis.start;
    const oldEnd = thesis.end;
    thesis.start = 0;
    thesis.end = Math.max(thesis.end, timelineEnd + 0.12);
    if (thesis.start !== oldStart || thesis.end !== oldEnd) {
      fixes.push(`主标题全程驻留: "${thesis.text}"`);
    }
  }

  fixed = [...top, ...center, ...left, ...other].sort((a, b) => a.start - b.start);
  return { keywords: fixed, fixes };
}

export function auditKeywords({ keywords = [] }) {
  const issues = [];
  for (const kw of keywords) {
    if (!kw.text || /[\r\n]/.test(kw.text)) issues.push(`关键词仍有换行/空文本: "${kw.text || ''}"`);
    const maxUnits = KW_MAX_UNITS[kw.visualHint] ?? 14;
    if (weightedUnits(kw.text) > maxUnits + 0.6) issues.push(`关键词偏长: "${kw.text}"`);
    if (kw.visualHint === 'chapter-tag') issues.push(`仍存在 chapter-tag: "${kw.text}"`);
  }
  return { ok: issues.length === 0, issues };
}
