import { FullSlug, resolveRelative } from "../../util/path";
import { squarify } from "../../util/treemap";
import { completionColor, pickTextColor } from "../../util/color";

export type TreemapTag = {
  tag: string;
  total: number;
  completed: number;
  dropped: number;
};

type TagTreemapProps = {
  tags: TreemapTag[];
  currentSlug: FullSlug;
};

const W = 1504;
const H = 560;
const GAP = 6;

const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
const cqw = (v: number) => `${((v / W) * 100).toFixed(3)}cqw`;

export function tagHref(currentSlug: FullSlug, tag: string): string {
  return resolveRelative(currentSlug, `tags/${tag}` as FullSlug);
}

/** Плитки-теги-ссылки: площадь ∝ числу игр, цвет ∝ доле пройденных. */
export function TagTreemap({ tags, currentSlug }: TagTreemapProps) {
  const placed = squarify(
    tags.map((t) => ({ ...t, weight: t.total })),
    W,
    H,
  );

  return (
    <div class="ov-treemap-scroll">
      <div class="ov-treemap">
        {placed.map((p) => {
          const w = p.width - GAP;
          const h = p.height - GAP;
          const minDim = Math.min(w, h);
          const nameFs = Math.max(10, Math.min(26, minDim / 3, w / 6));
          const countFs = Math.max(16, Math.min(40, minDim * 0.28));

          const name = p.tag.replace(/_/g, " ");
          const nameSpace = h - 20 - countFs * 1.15;
          const maxLines = Math.max(
            0,
            Math.min(2, Math.floor(nameSpace / (nameFs * 1.15))),
          );
          const showName = maxLines > 0 && w > 48;
          const showCount = h > 40 && w > 40;

          const bg = completionColor(p.completed, p.total);
          const fg = pickTextColor(bg);

          return (
            <a
              class="ov-tile"
              href={tagHref(currentSlug, p.tag)}
              title={`${name}: ${p.total} игр (${p.completed} пройдено, ${p.dropped} брошено)`}
              style={{
                left: pct((p.x + GAP / 2) / W),
                top: pct((p.y + GAP / 2) / H),
                width: pct(w / W),
                height: pct(h / H),
                background: bg,
                color: fg,
                fontSize: cqw(nameFs),
              }}
            >
              {showName && (
                <span
                  class={
                    maxLines === 1
                      ? "ov-tile-name ov-tile-name-1"
                      : "ov-tile-name"
                  }
                >
                  {name}
                </span>
              )}
              {showCount && (
                <span class="ov-tile-bottom">
                  <span
                    class="ov-tile-count"
                    style={{ fontSize: cqw(countFs) }}
                  >
                    {p.total}
                  </span>
                </span>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}
