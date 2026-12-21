import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { QuartzPluginData } from "../plugins/vfile";
import { FullSlug } from "../util/path";
import { renderGameCard } from "./gameUtils";

function isGame(f: QuartzPluginData): boolean {
  return (
    f.frontmatter?.type === "Game" && Boolean(f.slug?.startsWith("games/"))
  );
}

const GameGrid: QuartzComponent = ({
  allFiles,
  fileData,
}: QuartzComponentProps) => {
  if (fileData.slug !== "games/index") return null;

  const games = allFiles
    .filter((f) => f.slug !== "games/index" && isGame(f))
    .sort((a, b) => {
      const da = Date.parse(String(a.frontmatter?.last_played ?? ""));
      const db = Date.parse(String(b.frontmatter?.last_played ?? ""));
      const va = Number.isNaN(da) ? -Infinity : da;
      const vb = Number.isNaN(db) ? -Infinity : db;
      return vb - va;
    });

  if (games.length === 0) return null;

  const currentSlug = fileData.slug as FullSlug;

  return (
    <div class="game-grid">
      {games.map((g) => renderGameCard(g, currentSlug))}
    </div>
  );
};

export default (() => GameGrid) satisfies QuartzComponentConstructor;
