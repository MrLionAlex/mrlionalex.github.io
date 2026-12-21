import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "./types";
import { FullSlug, resolveRelative } from "../util/path";
import { QuartzPluginData } from "../plugins/vfile";
import { Root, Element, ElementContent } from "hast";
import { renderGameCard } from "./gameUtils";

type Section = {
  type: string;
  folder?: string;
  filter?: string;
  filterValue?: string;
  order?: string;
  limit: number;
  title: string;
  link?: string;
};

const DEFAULT_LIMIT = 10;

// Разбирает маркер-элемент <div class="carousel-marker" type=... folder=... ...>
function parseMarker(node: Element): Section | null {
  const cls = (node.properties?.className ?? []) as string[];
  if (!cls.includes("carousel-marker")) return null;

  const props = node.properties ?? {};
  // hast нормализует известные атрибуты в camelCase, остальные оставляет как есть
  const get = (...keys: string[]) => {
    for (const k of keys) if (props[k] != null) return String(props[k]);
    return undefined;
  };
  const type = get("type") ?? "";
  if (!type) return null;

  const rawLimit = Number(get("limit") ?? DEFAULT_LIMIT);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.floor(rawLimit)
      : DEFAULT_LIMIT;

  return {
    type,
    folder: get("folder") || undefined,
    filter: get("filter") || undefined,
    filterValue: get("filterValue", "filter-value") || undefined,
    order: get("order") || undefined,
    limit,
    title: "",
  };
}

// Собирает текст из hast-узла (включая вложенные <a>, span и т.п.)
function textOf(node: Element | ElementContent): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if (!("children" in node)) return "";
  return node.children.map((c) => textOf(c)).join("");
}

// Ищет первую ссылку <a> во вложенных узлах, игнорируя якоря (#...)
function findLink(node: Element | ElementContent): string | undefined {
  if (!("children" in node)) return undefined;
  for (const child of node.children) {
    if (child.type === "element" && child.tagName === "a") {
      const href = child.properties?.href as string | undefined;
      if (typeof href === "string" && !href.startsWith("#")) return href;
    }
    const nested = findLink(child);
    if (nested) return nested;
  }
  return undefined;
}

// Рекурсивный сбор маркеров: работает, даже если маркер обёрнут в другой элемент
function collectMarkers(
  node: Root | Element | ElementContent,
  out: Element[],
): void {
  if (node.type === "element") {
    const cls = (node.properties?.className ?? []) as string[];
    if (cls.includes("carousel-marker")) {
      out.push(node);
      return;
    }
  }
  if ("children" in node) {
    for (const child of node.children) collectMarkers(child, out);
  }
}

function extractSections(tree: Root): Section[] {
  const markers: Element[] = [];
  collectMarkers(tree, markers);

  const sections: Section[] = [];
  for (const node of markers) {
    const parsed = parseMarker(node);
    if (!parsed) continue;
    sections.push({
      ...parsed,
      title: textOf(node).trim(),
      link: findLink(node),
    });
  }
  return sections;
}

// Сравнение по дате (или числу) по убыванию; пустые/невалидные значения — в конец
function compareByField(field: string | undefined) {
  return (a: QuartzPluginData, b: QuartzPluginData): number => {
    if (!field) return 0;
    const rawA = a.frontmatter?.[field];
    const rawB = b.frontmatter?.[field];
    let va = Array.isArray(rawA) ? Number(rawA[0]) : Number.NaN;
    let vb = Array.isArray(rawB) ? Number(rawB[0]) : Number.NaN;
    if (Number.isNaN(va)) {
      const da = Date.parse(String(rawA ?? ""));
      va = Number.isNaN(da) ? -Infinity : da;
    }
    if (Number.isNaN(vb)) {
      const db = Date.parse(String(rawB ?? ""));
      vb = Number.isNaN(db) ? -Infinity : db;
    }
    if (!Number.isFinite(va)) va = -Infinity;
    if (!Number.isFinite(vb)) vb = -Infinity;
    if (va === vb) return 0;
    return vb - va;
  };
}

const CarouselSections: QuartzComponent = ({
  tree,
  allFiles,
  fileData,
}: QuartzComponentProps) => {
  if (fileData.slug !== "index") return null;

  const sections = extractSections(tree);
  if (sections.length === 0) return null;

  const currentSlug = fileData.slug as FullSlug;

  return (
    <div class="carousel-sections">
      {sections.map((s) => {
        const folder = s.folder ?? s.type.toLowerCase();

        const items = allFiles
          .filter(
            (f) =>
              f.slug?.startsWith(`${folder}/`) &&
              f.frontmatter?.type === s.type &&
              (s.filter && s.filterValue !== undefined
                ? f.frontmatter?.[s.filter] === s.filterValue
                : true),
          )
          .sort(compareByField(s.order))
          .slice(0, s.limit);

        if (items.length === 0) return null;

        const linkTarget = s.link ?? `${folder}/index`;
        const href =
          linkTarget.startsWith("./") ||
          linkTarget.startsWith("/") ||
          linkTarget.startsWith("http")
            ? linkTarget
            : resolveRelative(currentSlug, linkTarget as FullSlug);

        return (
          <section class="carousel-section" data-type={s.type}>
            <h2>
              <a href={href}>{s.title}</a>
            </h2>
            <div class="carousel-track">
              {items.map((g) => renderGameCard(g, currentSlug))}
            </div>
            <hr class="carousel-divider" />
          </section>
        );
      })}
    </div>
  );
};

export default (() => CarouselSections) satisfies QuartzComponentConstructor;
