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

// Цветовые классы для бейджа
const STATUS_CLASS: Record<string, string> = {
  "Пройдено": "game-status-completed",
  "Играю": "game-status-playing",
  "Брошено": "game-status-dropped",
  "Ожидает": "game-status-await",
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

const GameGrid: QuartzComponent = ({ allFiles, fileData }: QuartzComponentProps) => {
  if (fileData.slug !== "games/index") return null

    const games = allFiles
    .filter(f => f.slug?.startsWith("games/") && f.slug !== "games/index")
    .sort((a, b) => {
      const da = Date.parse(String(a.frontmatter?.last_played ?? ""))
      const db = Date.parse(String(b.frontmatter?.last_played ?? ""))
      const va = Number.isNaN(da) ? -Infinity : da
      const vb = Number.isNaN(db) ? -Infinity : db
      return vb - va
    })

    if (games.length === 0) return null

      return (
        <div class="game-grid">
        {games.map(g => {
          const fm = g.frontmatter ?? {}
          const rating = Number(fm.rating) || 0

          return (
            <a class="game-card" href={resolveRelative(fileData.slug!, g.slug!)}>
              <div class="game-cover">
                <img src={String(fm.cover ?? "")} alt={String(fm.title ?? "")} loading="lazy" />
                {<span class={`game-status ${STATUS_CLASS[fm.game_status]}`}>{fm.game_status}</span>}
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
        })}
        </div>
      )
}

export default (() => GameGrid) satisfies QuartzComponentConstructor
