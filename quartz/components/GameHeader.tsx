import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import {
  formatStars,
  getRating,
  renderGamePlatform,
  statusClass,
} from "./gameUtils";

function formatDate(raw: unknown): string | null {
  if (!raw) return null;
  const s = String(raw);
  // Дата без времени (YYYY-MM-DD) — считаем локальной, чтобы не сдвигалась в отрицательных TZ
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatGenre(raw: unknown): string {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean).join(", ");
  return String(raw ?? "").trim();
}

function formatPlaytime(raw: unknown): string | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  const value = Number.isFinite(n) ? n.toLocaleString("ru-RU") : String(raw);
  return `${value} ч.`;
}

const GameHeader: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? "";
  const fm = fileData.frontmatter ?? {};
  if (fm.type !== "Game" || !slug.startsWith("games/")) return null;

  const title = String(fm.title ?? "");
  const cover = fm.cover ? String(fm.cover) : "";
  const genre = formatGenre(fm.genre);
  const rating = getRating(fm.rating);
  const stars = formatStars(fm.rating);
  const positive = Number(fm.positive) || 0;
  const negative = Number(fm.negative) || 0;
  const releaseDate = formatDate(fm.release_date);
  const lastPlay = formatDate(fm.last_played);
  const playTime = formatPlaytime(fm.playtime);
  const status = String(fm.game_status ?? "");

  const hasFacts =
    Boolean(releaseDate) ||
    Boolean(genre) ||
    positive > 0 ||
    negative > 0 ||
    Boolean(lastPlay) ||
    Boolean(playTime) ||
    rating > 0;

  if (!cover && !hasFacts && !status) return null;

  return (
    <div class="media-summary">
      {cover && (
        <div class="media-summary-cover">
          <img src={cover} alt="" loading="lazy" />
        </div>
      )}
      <div class="media-summary-info">
        {status && (
          <span class={`status-badge-inline ${statusClass(status)}`}>
            {status}
          </span>
        )}
        {hasFacts && (
          <dl class="media-summary-facts">
            {releaseDate && (
              <>
                <dt>Дата выхода</dt>
                <dd>{releaseDate}</dd>
              </>
            )}
            {genre && (
              <>
                <dt>Жанр</dt>
                <dd>{genre}</dd>
              </>
            )}
            {(positive > 0 || negative > 0) && (
              <>
                <dt>Отзывы Steam</dt>
                <dd>
                  <span class="review-positive">
                    {positive.toLocaleString("ru-RU")}
                  </span>
                  <span class="review-sep">/</span>
                  <span class="review-negative">
                    {negative.toLocaleString("ru-RU")}
                  </span>
                </dd>
              </>
            )}
            {lastPlay && (
              <>
                <dt>Последний запуск</dt>
                <dd>{lastPlay}</dd>
              </>
            )}
            {playTime && (
              <>
                <dt>Общее время</dt>
                <dd>{playTime}</dd>
              </>
            )}
            {rating > 0 && (
              <>
                <dt>Оценка</dt>
                <dd>
                  <span>{stars}</span>
                  <span class="media-summary-rating-num"> ({rating}/10)</span>
                </dd>
              </>
            )}
          </dl>
        )}
        {renderGamePlatform(fm.platform)}
      </div>
    </div>
  );
};

export default (() => GameHeader) satisfies QuartzComponentConstructor;
