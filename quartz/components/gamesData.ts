/* Агрегаты по играм: общие для витрины, срезов и инфографики. */

import { QuartzPluginData } from "../plugins/vfile";
import { getRating } from "./gameUtils";
import { lerpHex } from "../util/color";

export type GameFile = QuartzPluginData;

export function isGameFile(f: GameFile): boolean {
  return (
    f.frontmatter?.type === "Game" &&
    Boolean(f.slug?.startsWith("games/")) &&
    f.slug !== "games/index"
  );
}

export function collectGames(allFiles: GameFile[]): GameFile[] {
  return allFiles.filter(isGameFile);
}

function lastPlayedValue(f: GameFile): number {
  const raw = f.frontmatter?.last_played;
  if (!raw) return -Infinity;
  const s = String(raw);
  const d = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s);
  return Number.isNaN(d) ? -Infinity : d;
}

/** Сортировка по дате последнего запуска (по умолчанию — свежие сверху). */
export function sortByLastPlayed(games: GameFile[], desc = true): GameFile[] {
  const sign = desc ? -1 : 1;
  return [...games].sort(
    (a, b) => sign * (lastPlayedValue(a) - lastPlayedValue(b)),
  );
}

export function latestGames(games: GameFile[], limit = 10): GameFile[] {
  return sortByLastPlayed(games).slice(0, limit);
}

export function gamesWithStatus(games: GameFile[], status: string): GameFile[] {
  return games.filter(
    (g) => String(g.frontmatter?.game_status ?? "") === status,
  );
}

function createdValue(f: GameFile): number {
  const raw = f.frontmatter?.created;
  if (!raw) return -Infinity;
  const s = String(raw);
  const d = Date.parse(/^\d{4}-\d{2}-\d{2}/.test(s) ? s.replace(" ", "T") : s);
  return Number.isNaN(d) ? -Infinity : d;
}

/** Сортировка по дате создания заметки (по умолчанию — новые сверху). */
export function sortByCreated(games: GameFile[], desc = true): GameFile[] {
  const sign = desc ? -1 : 1;
  return [...games].sort((a, b) => sign * (createdValue(a) - createdValue(b)));
}

export type GameSummary = {
  total: number;
  completed: number;
  dropped: number;
  playing: number;
  awaiting: number;
  noStatus: number;
  plans: number;
  rated: number;
  hours: number;
  averageRating: number;
};

export function summarizeGames(games: GameFile[]): GameSummary {
  const summary: GameSummary = {
    total: games.length,
    completed: 0,
    dropped: 0,
    playing: 0,
    awaiting: 0,
    noStatus: 0,
    plans: 0,
    rated: 0,
    hours: 0,
    averageRating: 0,
  };
  let ratingSum = 0;
  for (const g of games) {
    const status = String(g.frontmatter?.game_status ?? "");
    if (status === "Пройдено") summary.completed++;
    else if (status === "Брошено") summary.dropped++;
    else if (status === "Играю") summary.playing++;
    else if (status === "Ожидает") summary.awaiting++;
    else summary.noStatus++;

    const playtime = Number(g.frontmatter?.playtime ?? 0);
    if (Number.isFinite(playtime)) summary.hours += playtime;

    const rating = getRating(g.frontmatter?.rating);
    if (rating > 0) {
      summary.rated++;
      ratingSum += rating;
    }
  }
  summary.plans = summary.playing + summary.awaiting;
  summary.averageRating = summary.rated > 0 ? ratingSum / summary.rated : 0;
  return summary;
}

export type RatingBucket = {
  rating: number;
  games: GameFile[];
  completed: number;
  dropped: number;
};

/** Группы по оценке (по убыванию) + отдельно игры без оценки. */
export function groupByRating(games: GameFile[]): {
  rated: RatingBucket[];
  unrated: GameFile[];
} {
  const buckets = new Map<number, RatingBucket>();
  const unrated: GameFile[] = [];
  for (const g of games) {
    const rating = getRating(g.frontmatter?.rating);
    if (rating <= 0) {
      unrated.push(g);
      continue;
    }
    let bucket = buckets.get(rating);
    if (!bucket) {
      bucket = { rating, games: [], completed: 0, dropped: 0 };
      buckets.set(rating, bucket);
    }
    bucket.games.push(g);
    const status = String(g.frontmatter?.game_status ?? "");
    if (status === "Пройдено") bucket.completed++;
    else if (status === "Брошено") bucket.dropped++;
  }
  const rated = [...buckets.values()].sort((a, b) => b.rating - a.rating);
  return { rated, unrated };
}

export type TagStat = {
  tag: string;
  total: number;
  completed: number;
  dropped: number;
};

export function collectTagStats(games: GameFile[]): TagStat[] {
  const map = new Map<string, TagStat>();
  for (const g of games) {
    const rawTags = g.frontmatter?.tags;
    const tags = Array.isArray(rawTags) ? rawTags.map(String) : [];
    const status = String(g.frontmatter?.game_status ?? "");
    for (const tag of new Set(tags)) {
      let stat = map.get(tag);
      if (!stat) {
        stat = { tag, total: 0, completed: 0, dropped: 0 };
        map.set(tag, stat);
      }
      stat.total++;
      if (status === "Пройдено") stat.completed++;
      else if (status === "Брошено") stat.dropped++;
    }
  }
  return [...map.values()].sort(
    (a, b) => b.total - a.total || a.tag.localeCompare(b.tag),
  );
}

export function topTags(
  games: GameFile[],
  limit = 24,
): { tags: TagStat[]; totalTags: number } {
  const all = collectTagStats(games);
  return { tags: all.slice(0, limit), totalTags: all.length };
}

/** Цвет оценки: вся палитра Aurora — по цвету на пару оценок. */
const AURORA_RATING = [
  "#A3BE8C", // 10–9 aurora-green
  "#EBCB8B", // 8–7 aurora-yellow
  "#D08770", // 6–5 aurora-orange
  "#BF616A", // 4–3 aurora-red
  "#B48EAD", // 2–1 aurora-purple
];

export function ratingColor(rating: number): string {
  const clamped = Math.max(1, Math.min(10, Math.round(rating)));
  const band = Math.min(4, Math.floor((10 - clamped) / 2));
  return AURORA_RATING[band];
}

export function formatNumber(n: number): string {
  return Math.round(n)
    .toLocaleString("ru-RU")
    .replace(/\u00A0/g, " ");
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
