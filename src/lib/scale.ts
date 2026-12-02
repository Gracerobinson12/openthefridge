const VULGAR: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
const FRACTIONS: [number, string][] = [
  [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.375, '⅜'], [0.5, '½'], [0.625, '⅝'], [2 / 3, '⅔'], [0.75, '¾'], [0.875, '⅞'],
];

function parseAmount(token: string): number | null {
  const t = token.trim();
  let m = t.match(/^(\d+)\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (m) return Number(m[1]) + VULGAR[m[2]];
  m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = t.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  if (/^[¼½¾⅓⅔⅛⅜⅝⅞]$/.test(t)) return VULGAR[t];
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  return null;
}

function formatAmount(n: number): string {
  if (n <= 0) return '0';
  const whole = Math.floor(n);
  const frac = n - whole;
  if (frac > 0.03) {
    const best = FRACTIONS.find(([val]) => Math.abs(frac - val) < 0.04);
    if (best) return whole > 0 ? `${whole}${best[1]}` : best[1];
  }
  const rounded = Math.round(n * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(Math.round(rounded * 4) / 4); // fallback: nearest quarter
}

/** Scales the leading number in a free-text amount like "2 cups" or "1½ tsp" or "1-2 cloves".
 *  Leaves non-numeric amounts ("to taste", "a pinch", "") completely alone. */
export function scaleQty(qty: string, factor: number): string {
  if (!qty || factor === 1) return qty;
  const t = qty.trim();
  const range = t.match(/^(\S+(?:\s+\d+\/\d+)?)\s*(-|to)\s*(\S+(?:\s+\d+\/\d+)?)(.*)$/);
  if (range) {
    const a = parseAmount(range[1]);
    const b = parseAmount(range[3]);
    if (a != null && b != null) {
      return `${formatAmount(a * factor)}${range[2] === 'to' ? ' to ' : '-'}${formatAmount(b * factor)}${range[4]}`;
    }
  }
  const m = t.match(/^(\d+\s*[¼½¾⅓⅔⅛⅜⅝⅞]|\d+\s+\d+\/\d+|\d+\/\d+|[¼½¾⅓⅔⅛⅜⅝⅞]|\d+(?:\.\d+)?)(.*)$/);
  if (!m) return qty;
  const amount = parseAmount(m[1]);
  if (amount == null) return qty;
  return `${formatAmount(amount * factor)}${m[2]}`;
}

/** Pulls a usable whole number out of a free-text servings field like "6" or "Makes 24 bars". */
export function parseServingsNumber(servings: string): number | null {
  const m = servings.match(/\d+/);
  if (!m) return null;
  const n = Number(m[0]);
  return n > 0 ? n : null;
}