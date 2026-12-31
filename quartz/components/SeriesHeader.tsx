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

const SeriesHeader: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? "";
  const fm = fileData.frontmatter ?? {};
  if (fm.type !== "Series" || !slug.startsWith("series/")) return null;

  const cover = fm.cover ? String(fm.cover) : "";
  const status = String(fm.series_status ?? "");
  const releaseDate = formatDate(fm.release_date);
  const finalStatus = String(fm.final_status ?? "").trim();
  const genre = formatList(fm.genre);
  const country = formatList(fm.country);
  const seasons = Number(fm.seasons_count) || 0;
  const episodes = Number(fm.episodes_count) || 0;
  const episodeLength = formatMinutes(fm.episode_length);
  const kp = formatScore(fm.rating_kp);
  const kpVotes = formatVotes(fm.rating_kp_votes);
  const imdb = formatScore(fm.rating_imdb);
  const imdbVotes = formatVotes(fm.rating_imdb_votes);
  const personal = getRating(fm.rating);
  const stars = formatStars(fm.rating);

  const hasFacts =
    Boolean(releaseDate) ||
    Boolean(finalStatus) ||
    Boolean(genre) ||
    Boolean(country) ||
    seasons > 0 ||
    episodes > 0 ||
    Boolean(episodeLength) ||
    Boolean(kp) ||
    Boolean(imdb) ||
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
            {finalStatus && (
              <>
                <dt>Статус показа</dt>
                <dd>{finalStatus}</dd>
              </>
            )}
            {genre && (
              <>
                <dt>Жанр</dt>
                <dd>{genre}</dd>
              </>
            )}
            {country && (
              <>
                <dt>Страна</dt>
                <dd>{country}</dd>
              </>
            )}
            {seasons > 0 && (
              <>
                <dt>Сезоны</dt>
                <dd>
                  {seasons} {plural(seasons, "сезон", "сезона", "сезонов")}
                </dd>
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
            {imdb && (
              <>
                <dt>IMDb</dt>
                <dd>
                  <span>{imdb}</span>
                  {imdbVotes && (
                    <span class="media-summary-rating-num"> ({imdbVotes})</span>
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

export default (() => SeriesHeader) satisfies QuartzComponentConstructor;
