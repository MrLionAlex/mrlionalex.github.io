// @ts-ignore
import toggleScript from "./scripts/sidebar-toggle.inline"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/**
 * Кнопка открытия/закрытия sidebar на мобильном.
 * position: fixed, вне .sidebar.left (как .nav-toggle в markdown-publish).
 */
const SidebarToggle: QuartzComponent = () => {
  return (
    <button type="button" class="sidebar-toggle" aria-label="Открыть навигацию">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
      </svg>
    </button>
  )
}

SidebarToggle.css = `
.sidebar-toggle {
  position: fixed;
  top: 16px;
  left: 14px;
  z-index: 200;
  display: none; /* скрыт по умолчанию, показываем на мобильном */
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid var(--lightgray);
  border-radius: 8px;
  background-color: var(--light);
  color: var(--dark);
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.sidebar-toggle svg { pointer-events: none; }

@media screen and (max-width: 800px) {
  .sidebar-toggle { display: flex; }
}
`

SidebarToggle.afterDOMLoaded = toggleScript

export default (() => SidebarToggle) satisfies QuartzComponentConstructor
