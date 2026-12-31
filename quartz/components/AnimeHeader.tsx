import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { formatStars, getRating, statusClass } from "./gameUtils";
import {
  formatDate,
  formatList,
  formatMinutes,
  formatScore,
  formatVotes,
  plural,
} from "./mediaUtils";

const AnimeHeader: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? "";
  const fm = fileData.frontmatter ?? {};
  if (fm.type !== "Anime" || !slug.startsWith("anime/")) return null;

  const cover = fm.cover ? String(fm.cover) : "";
  const status = String(fm.anime_status ?? "");
  const releaseDate = formatDate(fm.release_date);
  const format = String(fm.format ?? "").trim();
  const finalStatus = String(fm.final_status ?? "").trim();
  const episodes = Number(fm.episodes_count) || 0;
  const episodeLength = formatMinutes(fm.episode_length);
  const studios = formatList(fm.studios);
  const genre = formatList(fm.genre);
  const anilist = formatScore(fm.rating_anilist);
  const kp = formatScore(fm.rating_kp);
  const kpVotes = formatVotes(fm.rating_kp_votes);
  const personal = getRating(fm.rating);
  const stars = formatStars(fm.rating);

  const hasFacts =
    Boolean(releaseDate) ||
    Boolean(format) ||
    Boolean(finalStatus) ||
    episodes > 0 ||
    Boolean(episodeLength) ||
    Boolean(studios) ||
    Boolean(genre) ||
    Boolean(anilist) ||
    Boolean(kp) ||
    personal > 0;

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
            {format && (
              <>
                <dt>Формат</dt>
                <dd>{format}</dd>
              </>
            )}
            {finalStatus && (
              <>
                <dt>Статус показа</dt>
                <dd>{finalStatus}</dd>
              </>
            )}
            {episodes > 0 && (
              <>
                <dt>Серии</dt>
                <dd>
                  {episodes} {plural(episodes, "серия", "серии", "серий")}
                </dd>
              </>
            )}
            {episodeLength && (
              <>
                <dt>Длительность серии</dt>
                <dd>{episodeLength}</dd>
              </>
            )}
            {studios && (
              <>
                <dt>Студия</dt>
                <dd>{studios}</dd>
              </>
            )}
            {genre && (
              <>
                <dt>Жанр</dt>
                <dd>{genre}</dd>
              </>
            )}
            {anilist && (
              <>
                <dt>AniList</dt>
                <dd>
                  <span>{anilist}</span>
                </dd>
              </>
            )}
            {kp && (
              <>
                <dt>Кинопоиск</dt>
                <dd>
                  <span>{kp}</span>
                  {kpVotes && (
                    <span class="media-summary-rating-num"> ({kpVotes})</span>
                  )}
                </dd>
              </>
            )}
            {personal > 0 && (
              <>
                <dt>Оценка</dt>
                <dd>
                  <span>{stars}</span>
                  <span class="media-summary-rating-num"> ({personal}/10)</span>
                </dd>
              </>
            )}
          </dl>
        )}
      </div>
    </div>
  );
};

export default (() => AnimeHeader) satisfies QuartzComponentConstructor;
