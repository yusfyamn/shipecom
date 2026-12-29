/** Inset: page scroll’u window’da; flat: `.admin-main-scroll` inside. */
export function resetAdminMainScroll() {
  if (typeof window === "undefined") return
  const main = document.querySelector<HTMLElement>(".admin-main-scroll")
  if (main) {
    main.scrollTo({ top: 0, behavior: "smooth" })
    return
  }
  window.scrollTo({ top: 0, behavior: "smooth" })
}
