# MrLionAlex — сайт-блог на Quartz 4

## Обзор

Статический сайт **MrLionAlex** (mrlionalex.github.io) — игровая библиотека + стримерские активности. Построен на **Quartz 4.5.x**, контент в Markdown, деплой через GitHub Actions → GitHub Pages по push в `main`.

| Аспект | Значение |
|--------|----------|
| Фреймворк | Quartz 4.5.2 (статический генератор) |
| Locale | ru-RU |
| Тема | Nord (Polar Night + Frost акценты) |
| Шрифт | JetBrains Mono |
| Контент | `content/` — 352 заметки в `games/`, главная страница с каруселями |
| Сборка | `npx quartz build --serve` → `http://localhost:8080` |

## Структура репозитория

```
mrlionalex.github.io/
├── content/               # Markdown-контент (352 файла в games/)
│   ├── index.md            # Главная страница
│   └── games/*.md          # Игровые заметки
├── quartz/                 # Кастомизация Quartz
│   ├── components/         # Компоненты (.tsx)
│   │   ├── Explorer.tsx    # Дерево файлов (sidebar)
│   │   ├── HomeButton.tsx  # Кнопка "домик" → /
│   │   ├── SidebarToggle.tsx # Гамбургер для мобильного sidebar
│   │   ├── Darkmode.tsx    # Переключатель темы
│   │   ├── ReaderMode.tsx  # Режим чтения (desktop-only)
│   │   ├── GameGrid.tsx    # Сетка карточек игр (folder pages)
│   │   └── ...             # Standard Quartz компоненты
│   ├── components/scripts/ # Inline TypeScript скрипты
│   │   ├── explorer.inline.ts       # Toggle папок, навигация
│   │   ├── scroll-to-top.inline.ts  # Кнопка "наверх" (mobile)
│   │   ├── sidebar-toggle.inline.ts # Открытие/закрытие sidebar
│   │   └── search.inline.ts          # FlexSearch по contentIndex
│   ├── components/styles/  # Стили компонентов (.scss)
│   ├── styles/              # Глобальные стили
│   │   ├── base.scss        # .desktop-only, .mobile-only, typography
│   │   └── icons.scss       # CSS mask-image для иконок
│   ├── static/icons/         # 25 SVG-иконок (Bootstrap Icons)
│   └── plugins/emitters/     # contentIndex emitter
├── quartz.config.ts          # Тема, плагины, locale
├── quartz.layout.ts           # sidebarLeft (общий), defaultContentPageLayout, defaultListPageLayout
└── public/                    # Сгенерированный вывод (в .gitignore)
```

## Ключевые компоненты сайдбара

### Flex-панель (`sidebarLeft` в quartz.layout.ts)
Общий констант для обоих layout:
1. **Search** — растянутая кнопка поиска (FlexSearch по contentIndex.json)
2. **HomeButton** — ссылка на `/` с mask-image иконкой домика
3. **Darkmode** — переключатель темы, sun/moon через CSS mask по `data-theme`
4. **DesktopOnly(ReaderMode)** — скрыт на мобильном

### Explorer (дерево файлов)
- `folderClickBehavior: "link"` — клик по папке открывает `/games/`
- `folderDefaultState: "collapsed"`, `useSavedState: true` (localStorage)
- Иконки папок через `<span class="folder-icon">` + CSS mask-image
- На мобильном скроллится `.sidebar.left`, не `.explorer-content`

### SidebarToggle
- `position: fixed; top: 16px; left: 14px; z-index: 200` — гамбургер вне sidebar
- Открывает/закрывает мобильный sidebar (`.sidebar.left`)

### Scroll-to-top
- `position: fixed; bottom: 16px; right: 14px; z-index: 200` — в `<body>`, не в sidebar
- Показывается при `scrollTop > 200px` скроллируемого контейнера
- Mobile-only через `@media (max-width: 800px)`

## Иконки

Все UI-иконки через **CSS mask-image** на `::before`:
- SVG хранятся в `quartz/static/icons/` (25 файлов, ~12 KB)
- Цвет задаётся через `background-color` (наследуется от темы)
- Тёмная/светлая тема: sun/moon переключаются по `[data-theme="dark"]`

## Стили

| Файл | Назначение |
|------|-----------|
| `base.scss` | `.desktop-only`, `.mobile-only`, типографика, sidebar layout |
| `icons.scss` | mask-image для home-button, darkmode (sun/moon), readermode |
| `explorer.scss` | Дерево файлов, folder-icon, scroll-to-top кнопка |
| `darkmode.scss` | Кнопка переключения темы |
| `readermode.scss` | Кнопка режима чтения + highlight при активном reader-mode |

## Layout-система (quartz.layout.ts)

```ts
const sidebarLeft = [Flex(Search, HomeButton, Darkmode, DesktopOnly(ReaderMode)), Explorer]

defaultContentPageLayout.left = sidebarLeft   // обычные страницы
defaultListPageLayout.left    = sidebarLeft   // папки/списки (/games/)
```

Оба layout используют один и тот же `sidebarLeft` — кнопки не дублируются.

## Сборка и запуск

```bash
# Разработка (сервер)
npx quartz build --serve              # http://localhost:8080

# Продакшн-сборка
npx quartz build                      # → public/

# Проверка в браузере
node /home/alex/.npm/_npx/e41f203b7505f1fb/node_modules/playwright-core/index.js
```

## WebMCP (AI-агент доступ)

Скрипт `webmcp.inline.ts` регистрирует инструменты через `navigator.modelContext`:
- `search_notes` — поиск по заметкам (query, limit)
- `get_note` — полная markdown-заметка по slug
- `list_notes` — список всех заметок
- `get_backlinks` — обратные ссылки на заметку

Данные: `contentIndex.json` (318 документов с `{slug, title, tags, content}`). Polyfill в `model-context-polyfill.ts` для браузеров без нативной поддержки.

## Данные для агентов

| Ресурс | Путь | Содержимое |
|---------|------|-----------|
| ContentIndex | `public/static/contentIndex.json` | slug, title, tags, content (318 док.) |
| Иконки | `quartz/static/icons/*.svg` | 25 SVG для mask-image |
| Layout | `quartz.layout.ts` | sidebarLeft, page layouts |
| Конфиг | `quartz.config.ts` | Тема Nord, плагины, locale ru-RU |
