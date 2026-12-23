import { ComponentChildren } from "preact";
import { QuartzPluginData } from "../../plugins/vfile";
import { FullSlug } from "../../util/path";
import { renderGameCard } from "../gameUtils";

type GameCarouselProps = {
  title?: ComponentChildren;
  items: QuartzPluginData[];
  currentSlug: FullSlug;
  type?: string;
  divider?: boolean;
};

/** Горизонтальная лента карточек (чистый CSS scroll-snap). */
export function GameCarousel({
  title,
  id,
  items,
  currentSlug,
  type,
  divider = true,
}: GameCarouselProps) {
  if (items.length === 0) return null;
  return (
    <section class="carousel-section" data-type={type}>
      {title && <h2 id={id}>{title}</h2>}
      <div class="carousel-track">
        {items.map((g) => renderGameCard(g, currentSlug))}
      </div>
      {divider && <hr class="carousel-divider" />}
    </section>
  );
}
