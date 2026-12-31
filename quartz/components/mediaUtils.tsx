/* Общие форматтеры для саммари фильмов, сериалов и аниме. */

export function formatDate(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  const s = String(raw).trim();
  if (!s) return null;
  // Только год (у кино release_date часто = год) — не разворачиваем в «1 января»
  if (/^\d{4}$/.test(s)) return s;
  // Дата без времени (YYYY-MM-DD) — локальная, чтобы не сдвигалась в отрицательных TZ
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatList(raw: unknown): string {
  if (Array.isArray(raw)) {
    return raw
      .map((x) => String(x).trim())
      .filter(Boolean)
      .join(", ");
  }
  return String(raw ?? "").trim();
}

export function formatMinutes(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return `${Math.round(n)} мин`;
}

export function formatScore(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n.toLocaleString("ru-RU", { maximumFractionDigits: 1 });
}

export function formatVotes(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n.toLocaleString("ru-RU").replace(/\u00A0/g, " ");
}

export function plural(
  n: number,
  one: string,
  few: string,
  many: string,
): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}
