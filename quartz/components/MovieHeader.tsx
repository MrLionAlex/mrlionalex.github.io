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
} from "./mediaUtils";

const MovieHeader: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = fileData.slug ?? "";
  const fm = fileData.frontmatter ?? {};
  if (fm.type !== "Movie" || !slug.startsWith("movies/")) return null;

  const cover = fm.cover ? String(fm.cover) : "";
  const status = String(fm.movie_status ?? "");
  const releaseDate = formatDate(fm.release_date);
  const genre = formatList(fm.genre);
  const country = formatList(fm.country);
  const director = formatList(fm.director);
  const runtime = formatMinutes(fm.runtime);
  const kp = formatScore(fm.rating_kp);
  const kpVotes = formatVotes(fm.rating_kp_votes);
  const imdb = formatScore(fm.rating_imdb);
  const imdbVotes = formatVotes(fm.rating_imdb_votes);
  const personal = getRating(fm.rating);
  const stars = formatStars(fm.rating);

  const hasFacts =
    Boolean(releaseDate) ||
    Boolean(genre) ||
    Boolean(country) ||
    Boolean(director) ||
    Boolean(runtime) ||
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
            {director && (
              <>
                <dt>Режиссёр</dt>
                <dd>{director}</dd>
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
            {runtime && (
              <>
                <dt>Длительность</dt>
                <dd>{runtime}</dd>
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

export default (() => MovieHeader) satisfies QuartzComponentConstructor;
