document.addEventListener("nav", () => {
  const ec = document.querySelector(".explorer-content") as HTMLElement | null
  if (!ec) return

  // Определяем скроллируемый контейнер
  function getScrollContainer(): HTMLElement {
    const ecStyle = getComputedStyle(ec!)
    if (ecStyle.overflowY !== "visible" && ec!.scrollHeight > ec!.clientHeight) {
      return ec!
    }
    return document.querySelector(".sidebar.left") as HTMLElement || ec!
  }

  const scrollTarget = getScrollContainer()

  // Кнопка — вставляем прямо в body (вне sidebar, чтобы position:fixed работал корректно)
  let btn = document.querySelector<HTMLElement>(".scroll-to-top")
  if (!btn) {
    btn = document.createElement("button")
    btn.className = "scroll-to-top"
    btn.setAttribute("aria-label", "Наверх")
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path fill-rule="evenodd" d="M8 15a.5.5 0 0 1-.5-.5V3l-3 3a.5.5 0 0 1-.707-.707l4-4a.5.5 0 0 1 .707 0l4 4A.5.5 0 0 1 12 6L9 3v11.5a.5.5 0 0 1-.5.5z"/>
    </svg>`
    document.body.appendChild(btn)
  }

  function updateVisibility() {
    btn!.classList.toggle("visible", scrollTarget.scrollTop > 200)
  }

  scrollTarget.addEventListener("scroll", updateVisibility, { passive: true })
  updateVisibility()

  // Клик — прокрутка наверх
  btn.addEventListener("click", () => {
    scrollTarget.scrollTo({ top: 0, behavior: "smooth" })
  })

  window.addCleanup(() => {
    scrollTarget.removeEventListener("scroll", updateVisibility)
    btn?.remove()
  })
})