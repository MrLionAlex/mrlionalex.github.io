import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { FullSlug } from "../util/path";
import { renderGameCard } from "./gameUtils";
import {
  collectGames,
  formatNumber,
  gamesWithStatus,
  groupByRating,
  latestGames,
  plural,
  ratingColor,
  sortByCreated,
  sortByLastPlayed,
  summarizeGames,
  topTags,
} from "./gamesData";
import { Grid } from "./ui/Grid";
import { StatsRow } from "./ui/StatsRow";
import { Histogram } from "./ui/Histogram";
import { TagTreemap } from "./ui/TagTreemap";
import { GameCarousel } from "./ui/GameCarousel";

const TREEMAP_LIMIT = 24;
const LATEST_LIMIT = 10;
const AWAITING_LIMIT = 10;

const GamesOverview: QuartzComponent = ({
  allFiles,
  fileData,
}: QuartzComponentProps) => {
  if (fileData.slug !== "games/index") return null;

  const currentSlug = fileData.slug as FullSlug;
  const games = collectGames(allFiles);
  if (games.length === 0) return null;

  const summary = summarizeGames(games);
  const { rated, unrated } = groupByRating(games);
  const { tags, totalTags } = topTags(games, TREEMAP_LIMIT);
  const latest = latestGames(games, LATEST_LIMIT);
  const awaiting = sortByCreated(gamesWithStatus(games, "Ожидает")).slice(
    0,
    AWAITING_LIMIT,
  );

  // всегда 10 столбцов: оценки 10 → 1, в том числе с нулём игр
  const ratingCounts = new Map(rated.map((b) => [b.rating, b.games.length]));
  const bars = Array.from({ length: 10 }, (_, i) => 10 - i).map((rating) => ({
    label: String(rating),
    value: ratingCounts.get(rating) ?? 0,
    color: ratingColor(rating),
  }));

  return (
    <div class="games-overview">
      <StatsRow
        items={[
          {
            label: "игр в каталоге",
            value: summary.total,
            tone: "var(--frost-8)",
          },
          {
            label: "пройдено",
            value: summary.completed,
            tone: "var(--aurora-green)",
          },
          {
            label: "брошено",
            value: summary.dropped,
            tone: "var(--aurora-red)",
          },
          {
            label: "в планах",
            value: summary.plans,
            tone: "var(--aurora-orange)",
          },
          { label: "часов наиграно", value: formatNumber(summary.hours) },
        ]}
      />

      <h2 class="ov-sec" id="ov-ratings">
        По оценкам
      </h2>
      <div class="ov-sub">
        Распределение по оценке · оценено {summary.rated} из {summary.total} игр
      </div>
      <Histogram bars={bars} />

      <h2 class="ov-sec" id="ov-tags">
        Топ по тегам
      </h2>
      <div class="ov-sub">
        Размер плитки — количество игр с этим тегом · показаны {tags.length} самых частых тегов из {totalTags}
      </div>
      <TagTreemap tags={tags} currentSlug={currentSlug} />
      <div class="ov-note">
        <span class="ov-tgrad">
          пройдено <span class="ov-tgrad-bar" /> брошено
        </span>
      </div>

      <GameCarousel
        title="Последние 10 игр"
        id="ov-latest"
        items={latest}
        currentSlug={currentSlug}
        divider={false}
      />

      {awaiting.length > 0 && (
        <GameCarousel
          title="Ожидают"
          id="ov-awaiting"
          items={awaiting}
          currentSlug={currentSlug}
          divider={false}
        />
      )}

      <h2 class="ov-sec" id="ov-all">
        Все игры по оценкам
      </h2>
      <div class="ov-sub">Внутри оценки — недавно игранные выше</div>

      {rated.map((bucket) => {
        const color = ratingColor(bucket.rating);
        const total = bucket.games.length;
        return (
          <section class="ov-group">
            <div class="ov-group-head">
              <div class="ov-gnum" style={{ "--ov-accent": color } as any}>
                {bucket.rating}
              </div>
              <div>
                <h3 class="ov-title" id={`rating-${bucket.rating}`}>
                  Оценка {bucket.rating}
                </h3>
                <div class="ov-gsub">
                  {total} {plural(total, "игра", "игры", "игр")} ·{" "}
                  <span class="ov-pass">{bucket.completed} пройдено</span> ·{" "}
                  <span class="ov-drop">{bucket.dropped} брошено</span>
                </div>
              </div>
            </div>
            <Grid>
              {sortByLastPlayed(bucket.games).map((g) =>
                renderGameCard(g, currentSlug),
              )}
            </Grid>
          </section>
        );
      })}

      {unrated.length > 0 && (
        <section class="ov-group">
          <div class="ov-group-head">
            <div
              class="ov-gnum"
              style={{ "--ov-accent": "var(--gray)" } as any}
            >
              —
            </div>
            <div>
              <h3 class="ov-title" id="rating-none">
                Без оценки
              </h3>
              <div class="ov-gsub">
                {unrated.length} {plural(unrated.length, "игра", "игры", "игр")}{" "}
                · ожидают или ещё без статуса
              </div>
            </div>
          </div>
          <Grid>
            {sortByLastPlayed(unrated).map((g) =>
              renderGameCard(g, currentSlug),
            )}
          </Grid>
        </section>
      )}
    </div>
  );
};

export default (() => GamesOverview) satisfies QuartzComponentConstructor;
