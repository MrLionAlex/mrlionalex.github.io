import { ContentDetails } from "../../plugins/emitters/contentIndex"

/**
 * WebMCP — экспозиция контента сайта для AI-агентов через navigator.modelContext.
 * Инструменты: search_notes, get_note, list_notes, get_backlinks.
 */

interface McpToolResult {
  content: { type: "text"; text: string }[]
  structuredContent?: Record<string, unknown>
  isError?: boolean
}

interface McpToolDef {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (args: Record<string, unknown>) => Promise<McpToolResult> | McpToolResult
}

interface ModelContextLike {
  registerTool(tool: McpToolDef): void
  unregisterTool(name: string): void
  listTools(): { name: string; description: string }[]
  callTool(req: { name: string; arguments?: Record<string, unknown> }): Promise<McpToolResult>
}

function ensureModelContext(): ModelContextLike | null {
  if (typeof navigator === "undefined") return null
  const nav = navigator as any
  if (nav.modelContext) return nav.modelContext

  // Polyfill — реестр инструментов с событиями
  const tools = new Map<string, McpToolDef>()
  const bus = new EventTarget()

  const mc: ModelContextLike = {
    registerTool(tool) {
      tools.set(tool.name, tool)
      bus.dispatchEvent(new Event("toolchange"))
    },
    unregisterTool(name) {
      if (tools.delete(name)) bus.dispatchEvent(new Event("toolchange"))
    },
    listTools() {
      return [...tools.values()].map(({ name, description }) => ({ name, description }))
    },
    async callTool(req) {
      const tool = tools.get(req.name)
      if (!tool) return { content: [{ type: "text", text: `Tool not found: ${req.name}` }], isError: true }
      try {
        return await tool.execute(req.arguments ?? {})
      } catch (err) {
        return { content: [{ type: "text", text: String(err) }], isError: true }
      }
    },
  }

  Object.defineProperty(navigator, "modelContext", { value: mc, configurable: true })
  return mc
}

function ok(payload: Record<string, unknown>): McpToolResult {
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], structuredContent: payload }
}

function fail(message: string): McpToolResult {
  return { content: [{ type: "text", text: message }], isError: true }
}

// ─── Регистрация инструментов ──────────────────────────────────────────────

let cachedIndex: ContentDetails[] | null = null

async function loadContentIndex(): Promise<ContentDetails[]> {
  if (cachedIndex) return cachedIndex
  const res = await fetch("/static/contentIndex.json")
  const raw = await res.json() as Record<string, ContentDetails>
  cachedIndex = Object.values(raw)
  return cachedIndex!
}

// Сбрасываем кэш при SPA-навигации — новый контент может быть заденплоен
document.addEventListener("nav", () => { cachedIndex = null })

document.addEventListener("nav", () => {
  const mc = ensureModelContext()
  if (!mc) return // не браузер — нечего экспортировать

  // search_notes
  mc.registerTool({
    name: "search_notes",
    description: "Поиск по заметкам сайта MrLionAlex. Возвращает title, slug и snippet лучших совпадений.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Текст поиска" },
        limit: { type: "number", description: "Максимум результатов (1–25, default 10)" },
      },
      required: ["query"],
    },
    execute: async (args) => {
      const query = String(args.query ?? "").trim().toLowerCase()
      if (!query) return fail("Пустой запрос")
      const limit = Math.max(1, Math.min(25, Number(args.limit) || 10))
      const docs = await loadContentIndex()

      const terms = query.split(/\s+/).filter(Boolean).map(t => t.toLowerCase())
      const hits: { slug: string; title: string; snippet: string }[] = []

      for (const doc of docs) {
        let score = 0
        const title = (doc.title ?? "").toLowerCase()
        const content = (doc.content ?? "").toLowerCase()
        for (const t of terms) {
          if (title.includes(t)) score += title === t ? 12 : 6
          // Считаем вхождения через split по escaped term
          let occ = 0, pos = 0
          while ((pos = content.indexOf(t, pos)) !== -1) { occ++; pos += t.length }
          score += Math.min(occ, 8)
        }
        if (score > 0) {
          // Snippet — первые 200 символов вокруг первого совпадения в оригинальном тексте
          const origContent = doc.content ?? ""
          const idx = content.indexOf(terms[0])
          const start = Math.max(0, idx - 60)
          hits.push({ slug: doc.slug, title: doc.title ?? "", snippet: origContent.slice(start, start + 200) })
        }
      }

      hits.sort((a, b) => {
        const sa = a.snippet.toLowerCase().split(terms[0]).length - 1
        const sb = b.snippet.toLowerCase().split(terms[0]).length - 1
        return sb - sa
      })

      return ok({ results: hits.slice(0, limit) })
    },
  })

  // get_note — ищем по slug или title (пробелы → дефисы)
  mc.registerTool({
    name: "get_note",
    description: "Получить заметку по slug (как в search_notes или list_notes). Возвращает title, url и markdown-текст.",
    inputSchema: { type: "object", properties: { slug: { type: "string" } }, required: ["slug"] },
    execute: async (args) => {
      const raw = String(args.slug ?? "").replace(/^\//, "")
      try {
        const docs = await loadContentIndex()
        // Пробуем точный slug, потом нормализацию пробелов → дефисы
        const normalized = raw.replace(/\s+/g, "-")
        const doc = docs.find(d => d.slug === raw || d.slug === normalized)
          ?? docs.find(d => (d.title ?? "").toLowerCase() === raw.toLowerCase())
        if (!doc) return fail(`Note not found: ${raw}`)
        return ok({ slug: doc.slug, title: doc.title ?? "", url: `/${doc.slug}`, markdown: doc.content ?? "" })
      } catch {
        return fail(`Error loading note: ${raw}`)
      }
    },
  })

  // list_notes
  mc.registerTool({
    name: "list_notes",
    description: "Список всех заметок сайта (title, slug). Можно использовать для просмотра полного содержимого.",
    inputSchema: { type: "object", properties: {} },
    execute: async () => {
      const docs = await loadContentIndex()
      return ok({ count: docs.length, notes: docs.map(d => ({ title: d.title ?? "", slug: d.slug })) })
    },
  })

  // get_backlinks — из contentIndex (links поле)
  mc.registerTool({
    name: "get_backlinks",
    description: "Список заметок, которые ссылаются на данную заметку.",
    inputSchema: { type: "object", properties: { slug: { type: "string" } }, required: ["slug"] },
    execute: async (args) => {
      const targetSlug = String(args.slug ?? "").replace(/^\//, "")
      try {
        const docs = await loadContentIndex()
        // Находим все заметки которые ссылаются на targetSlug
        const backlinks: string[] = []
        for (const doc of docs) {
          if ((doc.links ?? []).some((l: any) => l === targetSlug || String(l).endsWith(targetSlug))) {
            backlinks.push(doc.slug)
          }
        }
        return ok({ slug: targetSlug, backlinks })
      } catch {
        return fail(`Error loading backlinks for: ${targetSlug}`)
      }
    },
  })

  window.addCleanup(() => {
    mc.unregisterTool("search_notes")
    mc.unregisterTool("get_note")
    mc.unregisterTool("list_notes")
    mc.unregisterTool("get_backlinks")
  })
})