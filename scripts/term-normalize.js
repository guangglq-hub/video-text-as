/**
 * Term normalization for domain-specific names.
 * Applied to both subtitles and keywords before rendering.
 */

const RULES = [
  { re: /\bClaude\s*Code\b/gi, to: 'Cloud Code' },
  { re: /\bCodeX\b/g, to: 'Codex' },
  { re: /\bCloudCode\b/gi, to: 'Cloud Code' },
];

export function normalizeTermsInText(text) {
  let out = String(text ?? '');
  for (const r of RULES) out = out.replace(r.re, r.to);
  return out;
}

export function normalizeSegments(segments) {
  return (segments || []).map((s) => ({
    ...s,
    text: normalizeTermsInText(s.text),
  }));
}

export function normalizeKeywords(keywords) {
  return (keywords || []).map((kw) => ({
    ...kw,
    text: normalizeTermsInText(kw.text),
    items: Array.isArray(kw.items)
      ? kw.items.map((it) => ({
          ...it,
          label: normalizeTermsInText(it.label),
          value: normalizeTermsInText(it.value),
        }))
      : kw.items,
  }));
}

