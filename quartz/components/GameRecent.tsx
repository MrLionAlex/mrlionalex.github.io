import {
    QuartzComponent,
    QuartzComponentConstructor,
    QuartzComponentProps,
} from "./types"
import { resolveRelative } from "../util/path"

const ICON_KEYS: Record<string, string> = {
    "fullpc": "ПК + монитор",
    "pc": "ПК",
    "kb": "клавиатура",
    "mouse": "мышь",
    "controller": "контроллер",
    "switch": "Nintendo Switch",
    "pad": "консоль",
    "twitch": "на стриме",
    "tv": "телевизор",
    "co-op": "кооператив",
}

function renderPlatform(raw: unknown) {
    if (!raw) return null
        const tokens: string[] = Array.isArray(raw)
        ? raw.map(String)
        : String(raw).trim().split(/\s+/)
        if (tokens.length === 0) return null
            return (
                <div class="game-platform">
                {tokens.map(t => {
                    const key = t.toLowerCase()
                    return (
                        <span
                        class={`badge badge-${key}`}
                        title={ICON_KEYS[key]}
                        />
                    )
                })}
                </div>
            )
}

const GameRecent: QuartzComponent = ({ allFiles, fileData }: QuartzComponentProps) => {
    if (fileData.slug !== "index") return null

        const games = allFiles
        .filter(f => f.slug?.startsWith("games/") && f.slug !== "games/index")
        .sort((a, b) => {
            const da = Date.parse(String(a.frontmatter?.last_played ?? ""))
            const db = Date.parse(String(b.frontmatter?.last_played ?? ""))
            const va = Number.isNaN(da) ? -Infinity : da
            const vb = Number.isNaN(db) ? -Infinity : db
            return vb - va
        })
        .slice(0, 10)

        if (games.length === 0) return null

            return (
                <div class="game-recent">
                    <h2>Последние игры</h2>
                    <div class="game-recent-track">
                        {games.map(g => {
                            const fm = g.frontmatter ?? {};
                            const rating = fm.rating;
                            return (
                                <a class="game-card" href={resolveRelative(fileData.slug!, g.slug!)}>
                                    <div class="game-cover">
                                        <img src={String(fm.cover ?? "")} alt={String(fm.title ?? "")} loading="lazy" />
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
                            // <a href={resolveRelative(fileData.slug!, slug)} class="game-recent-card">
                            // {fm.cover && <img src={fm.cover} alt={fm.title ?? ""} loading="lazy" />}
                            // <div class="game-recent-body">
                            //     <h3>{fm.title}</h3>
                            //     {fm.status && <span class={`game-status status-${fm.status}`}>{fm.status}</span>}
                            // </div>
                            // </a>
                        })}
                    </div>
                </div>
            )
}

export default (() => GameRecent) satisfies QuartzComponentConstructor
