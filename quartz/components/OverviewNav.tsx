import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { collectGames, groupByRating } from "./gamesData";
import tocStyle from "./styles/toc.scss";

const OverviewNav: QuartzComponent = ({
  allFiles,
  fileData,
}: QuartzComponentProps) => {
  if (fileData.slug !== "games/index") return null;
  const games = collectGames(allFiles);
  if (games.length === 0) return null;

  const { rated, unrated } = groupByRating(games);
  const contentId = "overview-nav-content";

  return (
    <div class="toc overview-nav">
      <button
        type="button"
        class="toc-header"
        aria-controls={contentId}
        aria-expanded="true"
      >
        <h3>Оглавление</h3>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="fold"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      <ul class="toc-content overflow" id={contentId}>
        <li class="depth-0">
          <a href="#ov-ratings" data-for="ov-ratings">
            По оценкам
          </a>
        </li>
        <li class="depth-0">
          <a href="#ov-tags" data-for="ov-tags">
            Топ по тегам
          </a>
        </li>
        <li class="depth-0">
          <a href="#ov-latest" data-for="ov-latest">
            Последние 10 игр
          </a>
        </li>
        <li class="depth-0">
          <a href="#ov-awaiting" data-for="ov-awaiting">
            Ожидают
          </a>
        </li>
        <li class="depth-0">
          <a href="#ov-all" data-for="ov-all">
            Все игры
          </a>
        </li>
        {rated.map((b) => (
          <li class="depth-1">
            <a href={`#rating-${b.rating}`} data-for={`rating-${b.rating}`}>
              Оценка {b.rating}
              <span class="ovn-count">{b.games.length}</span>
            </a>
          </li>
        ))}
        {unrated.length > 0 && (
          <li class="depth-1">
            <a href="#rating-none" data-for="rating-none">
              Без оценки
              <span class="ovn-count">{unrated.length}</span>
            </a>
          </li>
        )}
        <li class="overflow-end" />
      </ul>
    </div>
  );
};

// Дизайн и поведение — штатные (toc.scss + toc.inline), как у TableOfContents
OverviewNav.css = tocStyle;

export default (() => OverviewNav) satisfies QuartzComponentConstructor;
