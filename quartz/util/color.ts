/* Цветовые утилиты для инфографики (палитра Nord). */

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

/** Линейная интерполяция между двумя hex-цветами, t ∈ [0, 1]. */
export function lerpHex(from: string, to: string, t: number): string {
  const a = parseHex(from);
  const b = parseHex(to);
  const k = Math.max(0, Math.min(1, t));
  const mix = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return "#" + mix.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** Цвет по доле пройденных: aurora-red (все брошены) → frost-10 (все пройдены). */
export function completionColor(completed: number, total: number): string {
  if (total <= 0) return "#4C566A";
  const share = Math.max(0, Math.min(1, completed / total));
  return lerpHex("#BF616A", "#5E81AC", share);
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Относительная яркость (WCAG). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Контраст двух цветов по WCAG (1..21). */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Выбор более контрастного цвета текста для подложки. */
export function pickTextColor(
  bg: string,
  light = "#FFFFFF",
  dark = "#2E3440",
): string {
  return contrastRatio(bg, dark) > contrastRatio(bg, light) ? dark : light;
}
