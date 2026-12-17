import { FileTrieNode } from "../../util/fileTrie"
import { FullSlug, resolveRelative, simplifySlug } from "../../util/path"
import { ContentDetails } from "../../plugins/emitters/contentIndex"

type MaybeHTMLElement = HTMLElement | undefined

interface ParsedOptions {
  folderClickBehavior: "collapse" | "link"
  folderDefaultState: "collapsed" | "open"
  useSavedState: boolean
  sortFn: (a: FileTrieNode, b: FileTrieNode) => number
  filterFn: (node: FileTrieNode) => boolean
  mapFn: (node: FileTrieNode) => void
  order: "sort" | "filter" | "map"[]
}

type FolderState = {
  path: string
  collapsed: boolean
}

const currentExplorerState: FolderState[] = []

// ─── Toggle папки ──────────────────────────────────────────────────────────
function toggleFolder(evt: MouseEvent) {
  evt.stopPropagation()
  const target = evt.target as MaybeHTMLElement
  if (!target) return

  // Иконка может быть <span class="folder-icon"> (внутри .folder-container)
  // или legacy SVG. Для span — parentElement даёт .folder-container.
  const folderContainer = (target.closest(".folder-container") ?? target.parentElement) as MaybeHTMLElement
  if (!folderContainer) return

  const childUl = folderContainer.nextElementSibling as HTMLUListElement | null
  if (!childUl || childUl.tagName !== "UL") return

  const li = folderContainer.parentElement!
  const isCollapsed = li.classList.toggle("is-collapsed")

  // Обновляем сохранённое состояние
  const currentFolderState = currentExplorerState.find(
    (item) => item.path === folderContainer.dataset.folderpath,
  )
  if (currentFolderState) {
    currentFolderState.collapsed = isCollapsed
  } else {
    currentExplorerState.push({ path: folderContainer.dataset.folderpath as FullSlug, collapsed: isCollapsed })
  }

  localStorage.setItem("fileTree", JSON.stringify(currentExplorerState))
}

// ─── Узел файла ─────────────────────────────────────────────────────────────
function createFileNode(currentSlug: FullSlug, node: FileTrieNode): HTMLLIElement {
  const template = document.getElementById("template-file") as HTMLTemplateElement
  const clone = template.content.cloneNode(true) as DocumentFragment
  const li = clone.querySelector("li") as HTMLLIElement
  const a = li.querySelector("a") as HTMLAnchorElement
  a.href = resolveRelative(currentSlug, node.slug)
  a.dataset.for = node.slug
  a.textContent = node.displayName

  if (currentSlug === node.slug) {
    a.classList.add("active")
  }

  return li
}

// ─── Узел папки ──────────────────────────────────────────────────────────────
function createFolderNode(currentSlug: FullSlug, folder: FileTrieNode, opts: ParsedOptions): HTMLElement {
  const template = document.getElementById("template-folder") as HTMLTemplateElement
  const path = simplifySlug(folder.slug)
  const clone = template.content.cloneNode(true) as DocumentFragment

  const li = clone.querySelector("li") as HTMLLIElement
  const folderContainer = li.querySelector(".folder-container") as HTMLElement
  const titleDiv = folderContainer.querySelector("div") as HTMLElement
  const childUl = li.querySelector("ul.folder-children") as HTMLUListElement

  folderContainer.dataset.folderpath = path
  titleDiv.dataset.folderpath = path

  if (opts.folderClickBehavior === "link") {
    // Заменяем кнопку на ссылку для link behavior
    const button = titleDiv.querySelector(".folder-button") as HTMLElement
    const a = document.createElement("a")
    a.href = resolveRelative(currentSlug, folder.slug)
    a.dataset.for = folder.slug
    a.className = "folder-title"
    a.textContent = folder.displayName
    button.replaceWith(a)
  } else {
    const span = titleDiv.querySelector(".folder-title") as HTMLElement
    span.textContent = folder.displayName
  }

  // Состояние свёртки
  const isCollapsed = currentExplorerState.find((item) => item.path === path)?.collapsed ??
    opts.folderDefaultState === "collapsed"

  // Если папка содержит текущую страницу — принудительно открываем
  const simpleFolderPath = simplifySlug(folder.slug)
  const folderIsPrefixOfCurrentSlug = simpleFolderPath === currentSlug.slice(0, simpleFolderPath.length)

  if (!isCollapsed || folderIsPrefixOfCurrentSlug) {
    li.classList.remove("is-collapsed")
  } else {
    li.classList.add("is-collapsed")
  }

  if (childUl) {
    for (const child of folder.children) {
      childUl.appendChild(
        child.isFolder ? createFolderNode(currentSlug, child, opts) : createFileNode(currentSlug, child),
      )
    }
  }

  return li
}

// ─── Построение дерева ──────────────────────────────────────────────────────
async function setupExplorer(currentSlug: FullSlug) {
  const allExplorers = document.querySelectorAll("div.explorer") as NodeListOf<HTMLElement>

  for (const explorer of allExplorers) {
    const dataFns = JSON.parse(explorer.dataset.dataFns || "{}")
    const opts: ParsedOptions = {
      folderClickBehavior: (explorer.dataset.behavior || "collapse") as "collapse" | "link",
      folderDefaultState: (explorer.dataset.collapsed || "collapsed") as "collapsed" | "open",
      useSavedState: explorer.dataset.savestate === "true",
      order: dataFns.order || ["filter", "map", "sort"],
      sortFn: new Function("return " + (dataFns.sortFn || "undefined"))(),
      filterFn: new Function("return " + (dataFns.filterFn || "undefined"))(),
      mapFn: new Function("return " + (dataFns.mapFn || "undefined"))(),
    }

    const storageTree = localStorage.getItem("fileTree")
    const serializedExplorerState = storageTree && opts.useSavedState ? JSON.parse(storageTree) : []
    const oldIndex = new Map<string, boolean>(serializedExplorerState.map((entry: FolderState) => [entry.path, entry.collapsed]))

    const data = await fetchData
    const entries = [...Object.entries(data)] as [FullSlug, ContentDetails][]
    const trie = FileTrieNode.fromEntries(entries)

    for (const fn of opts.order) {
      switch (fn) {
        case "filter": if (opts.filterFn) trie.filter(opts.filterFn); break
        case "map": if (opts.mapFn) trie.map(opts.mapFn); break
        case "sort": if (opts.sortFn) trie.sort(opts.sortFn); break
      }
    }

    const folderPaths = trie.getFolderPaths()
    currentExplorerState.length = 0
    for (const path of folderPaths) {
      const previousState = oldIndex.get(path)
      currentExplorerState.push({ path, collapsed: previousState === undefined ? opts.folderDefaultState === "collapsed" : previousState })
    }

    const explorerUl = explorer.querySelector(".explorer-ul")
    if (!explorerUl) continue

    // Строим дерево в fragment
    const fragment = document.createDocumentFragment()
    for (const child of trie.children) {
      const node = child.isFolder ? createFolderNode(currentSlug, child, opts) : createFileNode(currentSlug, child)
      fragment.appendChild(node)
    }

    explorerUl.innerHTML = ""
    explorerUl.appendChild(fragment)

    // Прокрутка к активному элементу
    if (opts.useSavedState && serializedExplorerState.length > 0) {
      const scrollTop = localStorage.getItem("scrollTop")
      const ec = document.querySelector(".explorer-content") as HTMLElement | null
      if (ec) ec.scrollTop = parseInt(scrollTop)
    } else {
      const activeElement = explorerUl.querySelector(".active")
      if (activeElement) activeElement.scrollIntoView({ behavior: "smooth" })
    }

    // Обработчики folder-button при collapse behavior
    if (opts.folderClickBehavior === "collapse") {
      const folderButtons = explorer.getElementsByClassName("folder-button") as HTMLCollectionOf<HTMLElement>
      for (const button of folderButtons) {
        button.addEventListener("click", toggleFolder)
        window.addCleanup(() => button.removeEventListener("click", toggleFolder))
      }
    }

    // Обработчики на иконки папок
    const folderIcons = explorer.getElementsByClassName("folder-icon") as HTMLCollectionOf<HTMLElement>
    for (const icon of folderIcons) {
      icon.addEventListener("click", toggleFolder)
      window.addCleanup(() => icon.removeEventListener("click", toggleFolder))
    }

    // Сохраняем scrollTop при уходе
    const ec = document.querySelector(".explorer-content") as HTMLElement | null
    if (ec && opts.useSavedState) {
      const saveScrollTop = () => localStorage.setItem("scrollTop", ec.scrollTop.toString())
      window.addEventListener("beforeunload", saveScrollTop)
      window.addCleanup(() => window.removeEventListener("beforeunload", saveScrollTop))
    }
  }
}

// ─── Навигация ──────────────────────────────────────────────────────────────
document.addEventListener("prenav", async () => {
  const scrollTop = document.querySelector<HTMLElement>(".explorer-content")?.scrollTop ?? 0
  localStorage.setItem("scrollTop", JSON.stringify(scrollTop))
})

document.addEventListener("nav", async (e: CustomEventMap["nav"]) => {
  const currentSlug = e.detail.url
  await setupExplorer(currentSlug)
})
