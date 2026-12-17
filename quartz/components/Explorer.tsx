import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/explorer.scss"

// @ts-ignore
// @ts-ignore
import script from "./scripts/explorer.inline"
// @ts-ignore
import scrollToTopScript from "./scripts/scroll-to-top.inline"
// @ts-ignore
import webmcpScript from "./scripts/webmcp.inline"
import { classNames } from "../util/lang"
import { FileTrieNode } from "../util/fileTrie"
import { concatenateResources } from "../util/resources"

type OrderEntries = "sort" | "filter" | "map"

export interface Options {
  title?: string
  folderDefaultState: "collapsed" | "open"
  folderClickBehavior: "collapse" | "link"
  useSavedState: boolean
  sortFn: (a: FileTrieNode, b: FileTrieNode) => number
  filterFn: (node: FileTrieNode) => boolean
  mapFn: (node: FileTrieNode) => void
  order: OrderEntries[]
}

const defaultOptions: Options = {
  folderDefaultState: "collapsed",
  folderClickBehavior: "link",
  useSavedState: true,
  mapFn: (node) => {
    return node
  },
  sortFn: (a, b) => {
    if ((!a.isFolder && !b.isFolder) || (a.isFolder && b.isFolder)) {
      return a.displayName.localeCompare(b.displayName, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    }

    if (!a.isFolder && b.isFolder) {
      return 1
    } else {
      return -1
    }
  },
  filterFn: (node) => node.slugSegment !== "tags",
  order: ["filter", "map", "sort"],
}

export type FolderState = {
  path: string
  collapsed: boolean
}

let numExplorers = 0
export default ((userOpts?: Partial<Options>) => {
  const opts: Options = { ...defaultOptions, ...userOpts }

  const Explorer: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
    const id = `explorer-${numExplorers++}`

    return (
      <div class={classNames(displayClass, "explorer")} data-behavior={opts.folderClickBehavior} data-collapsed={opts.folderDefaultState} data-savestate={opts.useSavedState} data-data-fns={JSON.stringify({ order: opts.order, sortFn: opts.sortFn.toString(), filterFn: opts.filterFn.toString(), mapFn: opts.mapFn.toString() })}>
        {/* Гамбургер и заголовок "Проводник" удалены.
            Гамбургер → отдельный компонент SidebarToggle (position: fixed).
            На десктопе explorer-content виден всегда, без сворачивания. */}

        {/* Навигационное дерево — прямой ul, без OverflowList.
            На мобильном .explorer-content = единственный scroll-контейнер (как site-sidebar в markdown-publish). */}
        <nav id={id} class="explorer-content" aria-expanded={false} role="group">
          <ul class="explorer-ul"></ul>
        </nav>

        {/* Шаблоны для рекурсивного построения дерева в JS */}
        <template id="template-file">
          <li><a href="#"></a></li>
        </template>
        <template id="template-folder">
          <li class="folder-item is-collapsed">
            <div class="folder-container">
              <span class="folder-icon"></span>
              <div>
                <button class="folder-button"><span class="folder-title"></span></button>
              </div>
            </div>
            <ul class="content folder-children"></ul>
          </li>
        </template>
      </div>
    )
  }

  Explorer.css = style
  Explorer.afterDOMLoaded = concatenateResources(script, scrollToTopScript, webmcpScript)
  return Explorer
}) satisfies QuartzComponentConstructor
