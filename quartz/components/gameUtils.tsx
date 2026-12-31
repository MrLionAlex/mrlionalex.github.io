import { JSX } from "preact";
import { QuartzPluginData } from "../plugins/vfile";
import { FullSlug, resolveRelative } from "../util/path";

export const ICON_KEYS: Record<string, string> = {
  fullpc: "ПК + монитор",
  pc: "ПК",
  kb: "клавиатура",
  mouse: "мышь",
  controller: "контроллер",
  switch: "Nintendo Switch",
  pad: "консоль",
  twitch: "на стриме",
  tv: "телевизор",
  coop: "кооператив",
};

// Цветовые классы для бейджа статуса
export const GAME_STATUS_CLASS: Record<string, string> = {
  Пройдено: "game-status-completed",
  Играю: "game-status-playing",
  Брошено: "game-status-dropped",
  Ожидает: "game-status-await",
  // Кино / сериалы / аниме
  Просмотрено: "game-status-completed",
  Смотрю: "game-status-playing",
  "В планах": "game-status-await",
};

export function statusClass(status: unknown): string {
  return GAME_STATUS_CLASS[String(status ?? "")] ?? "game-status-unknown";
}

export function getRating(raw: unknown): number {
  const r = Number(raw);
  return Number.isFinite(r) && r > 0 ? Math.min(10, Math.floor(r)) : 0;
}

export function formatStars(raw: unknown): string {
  const rating = getRating(raw);
  return rating > 0 ? "★".repeat(rating) : "";
}

export function renderGamePlatform(raw: unknown): JSX.Element | null {
  if (!raw) return null;
  const tokens: string[] = (
    Array.isArray(raw) ? raw.map(String) : String(raw).split(/\s+/)
  )
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;
  return (
    <div class="game-platform">
      {tokens.map((t) => {
        const key = t.toLowerCase();
        const label = ICON_KEYS[key];
        return (
          <span
            class={`badge badge-${key}`}
            title={label}
            aria-label={label}
            role={label ? "img" : undefined}
          />
        );
      })}
    </div>
  );
}

// Карточка игры — общая для витрины (/games/) и каруселей на главной
export function renderGameCard(
  g: QuartzPluginData,
  currentSlug: FullSlug,
): JSX.Element {
  const fm = g.frontmatter ?? {};
  const title = String(fm.title ?? "");
  const cover = fm.cover ? String(fm.cover) : "";
  const status = String(fm.game_status ?? "");
  const stars = formatStars(fm.rating);

  return (
    <a
      class="game-card"
      href={resolveRelative(currentSlug, g.slug as FullSlug)}
    >
      <div class="game-cover">
        {cover && <img src={cover} alt="" loading="lazy" />}
        {status && (
          <span class={`game-status ${statusClass(status)}`}>{status}</span>
        )}
        {stars && <span class="rating">{stars}</span>}
      </div>
      <div class="game-card-body">
        <h3>{title}</h3>
        {renderGamePlatform(fm.platform)}
      </div>
    </a>
  );
}
