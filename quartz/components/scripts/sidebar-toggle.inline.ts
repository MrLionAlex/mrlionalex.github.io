document.addEventListener("nav", () => {
  const sidebar = document.querySelector(".sidebar.left") as HTMLElement | null
  if (!sidebar) return

  function setOpen(open: boolean) {
    sidebar.classList.toggle("open", open)
  }

  // Escape — закрыть на мобильном
  document.addEventListener("keydown", function (e: KeyboardEvent) {
    if (e.key === "Escape" && getComputedStyle(sidebar).position === "fixed") {
      setOpen(false)
    }
  })

  // При клике на ссылку внутри sidebar — закрыть на мобильном
  sidebar.addEventListener("click", (e: MouseEvent) => {
    const link = e.target.closest("a")
    if (link && getComputedStyle(sidebar).position === "fixed") {
      setOpen(false)
    }
  })
})

// Делегирование клика на гамбургер — работает после micromorph
document.addEventListener("click", (e: MouseEvent) => {
  const toggle = e.target.closest(".sidebar-toggle")
  if (!toggle) return

  e.preventDefault()
  const sidebar = document.querySelector(".sidebar.left") as HTMLElement | null
  if (!sidebar) return

  const isOpen = sidebar.classList.contains("open")
  sidebar.classList.toggle("open", !isOpen)
})
