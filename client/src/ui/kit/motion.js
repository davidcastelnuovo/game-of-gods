// ── זמני התנועה נקראים מ-tokens.css, כדי שיהיה להם מקור אחד ──
export function tokenMs(name) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000 || 0;
}

export const wait = (ms) => new Promise(r => setTimeout(r, ms));
