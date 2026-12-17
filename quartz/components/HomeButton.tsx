import { QuartzComponent, QuartzComponentConstructor } from "./types"

/** Кнопка-домик — ссылка на главную страницу сайта. */
const HomeButton: QuartzComponent = () => {
  return (
    <a class="home-button" href="/" aria-label="На главную">
      {/* SVG нужен только для загрузки, вид через CSS mask-image в icons.scss */}
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
      </svg>
    </a>
  )
}

HomeButton.css = `
.home-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background: none;
  border: none;
  color: var(--darkgray);
  text-decoration: none;
  flex-shrink: 0;
  cursor: pointer;

  & > svg { display: none; }

  &::before {
    content: "";
    display: block;
    margin: auto;
    width: 16px;
    height: 16px;
    background-color: var(--darkgray);
    -webkit-mask-size: contain;
    mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
  }

  &:hover::before { background-color: var(--tertiary); }
}
`

export default (() => HomeButton) satisfies QuartzComponentConstructor
