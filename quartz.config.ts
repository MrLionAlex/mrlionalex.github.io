import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "~/Alex/...",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "ru-RU",
    baseUrl: "mrlionalex.github.io",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "JetBrains Mono",
        body: "JetBrains Mono",
        code: "JetBrainsMono Nerd",
      },
      colors: {
        lightMode: {
          light: "#ECEFF4",
          lightgray: "#D8DEE9",
          gray: "#8F9BAB",
          darkgray: "#3B4252",
          dark: "#2E3440",
          secondary: "#81A1C1",
          tertiary: "#88C0D0",
          highlight: "rgba(94, 129, 172, 0.15)",
          textHighlight: "#EBCB8B",
        },
        darkMode: {
          // Polar Night — фон и поверхности
          light: "#2E3440",       // Nord0 — фон страницы
          lightgray: "#3B4252",   // Nord1 — границы, карточки, разделители
          gray: "#D8DEE9",        // Nord4 — вторичный текст
          darkgray: "#ECEFF4",    // Nord6 — основной текст
          dark: "#ECEFF4",        // заголовки h1/h2 в тексте
          // Frost — акценты (контрастнее на тёмном фоне)
          secondary: "#88C0D0",   // Nord8 — ссылки, hover-акценты
          tertiary: "#8FBCBB",    // Nord7 — заголовки h1/h2 в CSS
          highlight: "rgba(94, 129, 172, 0.25)", // Nord10 с увеличенной прозрачностью
          textHighlight: "#EBCB8B",              // Aurora yellow — выделение текста
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: true }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
