import {
    QuartzComponent,
    QuartzComponentConstructor,
    QuartzComponentProps,
} from "./types"
import { resolveRelative } from "../util/path"
import { Root, Element, ElementContent } from "hast"

const ICON_KEYS: Record<string, string> = {
    fullpc: "ПК + монитор",
    pc: "ПК",
    kb: "клавиатура",
    mouse: "мышь",
    controller: "контроллер",
    switch: "Nintendo Switch",
    pad: "консоль",
    twitch: "на стриме",
    tv: "телевизор",
    "co-op": "кооператив",
}

// Цветовые классы для бейджа
const STATUS_CLASS: Record<string, string> = {
  "Пройдено": "game-status-completed",
  "Играю": "game-status-playing",
  "Брошено": "game-status-dropped",
  "Ожидает": "game-status-await",
}

type Section = {
    type: string
    folder?: string
    filter?: string
    filterValue?: string
    order?: string
    limit?: number
    title: string
    link?: string
}

// Разбирает маркер-элемент <div class="carousel-marker" data-type=... data-folder=... ...>
function parseMarker(node: Element): Partial<Section> | null {
    const cls = (node.properties?.className ?? []) as string[]
    if (!cls.includes("carousel-marker")) return null

    const props = node.properties ?? {}
    // hast нормализует в camelCase
    const get = (...keys: string[]) => {
        for (const k of keys) if (props[k] != null) return String(props[k])
        return undefined
    }
    const type = get("Type", "type") ?? ""
    if (!type) return null

    return {
        type,
        folder: get("folder") || undefined,
        filter: get("filter") || undefined,
        filterValue: get("filterValue","filter-value") || undefined,
        order: get("order") || undefined,
        limit: Number(get("limit") ?? 10),
    }
}

// Собирает текст из hast-узла (включая вложенные <a>, span и т.п.)
function textOf(node: Element | ElementContent): string {
    if ("value" in node && typeof node.value === "string") return node.value
    if (!("children" in node)) return ""
    return node.children.map((c) => textOf(c)).join("")
}

// Ищет ссылку <a> во всех детях узла, игнорируя якоря (#...) — для выбора wiki-ссылки
function findExternalLink(node: Element | ElementContent): string | undefined {
    if (!("children" in node)) return undefined
    for (const child of node.children) {
        if (child.type === "element" && child.tagName === "a") {
            const href = child.properties?.href as string | undefined
            // пропускаем автолинк-якоря заголовка и внешние/анкорные ссылки
            if (typeof href === "string" && !href.startsWith("#")) return href
        }
        const nested = findExternalLink(child)
        if (nested) return nested
    }
    return undefined
}

// Извлекает секции из hast-дерева страницы.
// Каждый .carousel-marker содержит wiki-ссылку — title и link читаются из него.
function extractSections(tree: Root): Section[] {
    const sections: Section[] = []

    for (const node of tree.children) {
        if (node.type === "element" && ((node.properties?.className ?? []) as string[]).includes("carousel-marker")) {
            const parsed = parseMarker(node)
            if (parsed) {
                const link = findExternalLink(node)
                const title = textOf(node).trim() || undefined
                sections.push({ ...parsed, title: title ?? "", link } as Section)
            }
        }
    }

    return sections.filter((s) => s.type)
}

// Платформы/бейджи (перенесено из GameRecent)
function renderPlatform(raw: unknown) {
    if (!raw) return null
    const tokens: string[] = Array.isArray(raw)
        ? raw.map(String)
        : String(raw).trim().split(/\s+/)
    if (tokens.length === 0) return null
    return (
        <div class="game-platform">
            {tokens.map((t) => {
                const key = t.toLowerCase()
                return <span class={`badge badge-${key}`} title={ICON_KEYS[key]} />
            })}
        </div>
    )
}

// Рендер карточки по типу Game
function renderGameCard(g: any, currentSlug: string): JSX.Element {
    const fm = g.frontmatter ?? {}
    const rating = Number(fm.rating ?? 0)
    const status = String(fm.game_status)
    return (
        <a class="game-card" href={resolveRelative(currentSlug as any, g.slug)}>
            <div class="game-cover">
                <img src={String(fm.cover ?? "")} alt={String(fm.title ?? "")} loading="lazy" />
                {<span class={`game-status ${STATUS_CLASS[status]}`}>{status}</span>}
                {rating > 0 && (
                  <span class="rating">{"★".repeat(rating)}</span>
                )}
            </div>
            <div class="game-card-body">
                <h3>{String(fm.title ?? "")}</h3>
                {renderPlatform(fm.platform)}
            </div>
        </a>
    )
}

// Ссылка уже относительная (из hast) — не пересчитывать через resolveRelative
function isAbsolute(href: string): boolean {
    return href.startsWith("./") || href.startsWith("/") || href.startsWith("http")
}

const CarouselSections: QuartzComponent = ({ tree, allFiles, fileData }: QuartzComponentProps) => {
    if (fileData.slug !== "index") return null

    const sections = extractSections(tree)
    if (sections.length === 0) return null

    return (
        <div class="carousel-sections">
            {   
            sections.map((s, i) => {
                const folder = s.folder ?? s.type.toLowerCase()
                const orderField = s.order ?? ""

                const items = allFiles
                    .filter(
                        (f) =>
                            f.slug?.startsWith(`${folder}/`) &&
                            f.frontmatter?.type === s.type
                    )
                    .filter(
                        (f) => 
                            f.frontmatter?.[s.filter] === s.filterValue
                    )
                    .sort((a, b) => {
                        const da = Date.parse(String(a.frontmatter?.[orderField] ?? ""))
                        const db = Date.parse(String(b.frontmatter?.[orderField] ?? ""))
                        const va = Number.isNaN(da) ? -Infinity : da
                        const vb = Number.isNaN(db) ? -Infinity : db
                        return vb - va
                    })
                    .slice(0, s.limit)

                if (items.length === 0) return null

                const linkTarget = s.link ?? `${folder}/index`

                return (
                        
                        <section class="carousel-section" data-type={s.type}>
                            
                            <h2>
                                <a href={isAbsolute(linkTarget) ? linkTarget : resolveRelative(fileData.slug!, linkTarget as any)}>{s.title}</a>
                            </h2>
                            <div class="carousel-track">
                                {items.map((g) => renderGameCard(g, fileData.slug!))}
                            </div>
                            <hr class="carousel-divider" /> 
                        </section>
                )
            })}
        </div>
    )
}

export default (() => CarouselSections) satisfies QuartzComponentConstructor
