import { PageLayout, SharedLayout } from "./quartz/cfg";
import * as Component from "./quartz/components";

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [],
  footer: Component.Footer({
    links: {
      twitch: "https://www.twitch.tv/mrlionalex",
      telegram: "https://t.me/MrLionAlex",
      boosty: "https://boosty.to/mrlionalex",
      github: "https://github.com/starscreator",
    },
  }),
};

// ─── Левый сайдбар (общий для всех layout) ────────────────────────────────
const sidebarLeft = [
  Component.Flex({
    components: [
      {
        Component: Component.Search(),
        grow: true,
      },
      { Component: Component.HomeButton() },
      { Component: Component.Darkmode() },
      { Component: Component.DesktopOnly(Component.ReaderMode()) },
    ],
  }),
  Component.Explorer({ folderClickBehavior: "collapse" }),
];

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.SidebarToggle(),

    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.GameHeader(),
    Component.MovieHeader(),
    Component.SeriesHeader(),
    Component.AnimeHeader(),
    Component.TagList(),
  ],
  left: sidebarLeft,
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
  afterBody: [
    Component.ConditionalRender({
      component: Component.CarouselSections(),
      condition: (page) => page.fileData.slug === "index",
    }),
  ],
};

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.SidebarToggle(),
    Component.Breadcrumbs(),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.GamesOverview(),
  ],
  left: sidebarLeft,
  right: [Component.OverviewNav()],
};
