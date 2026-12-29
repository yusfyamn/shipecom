const ADMIN_FLOATING_SCROLL_IGNORE =
  "[data-admin-scroll-dismiss-ignore], [data-slot='select-content'], [data-slot='dropdown-menu-content'], [data-slot='popover-content'], [role='listbox'], .admin-list-filter-panel"

const scrollDismissHandlers = new Set<() => void>()

let listenersInstalled = false

function shouldDismissAdminFloatingUiOnScroll(event: Event): boolean {
  const target = event.target
  if (!(target instanceof Element)) return true
  if (target.closest(ADMIN_FLOATING_SCROLL_IGNORE)) return false
  return true
}

function dismissRegisteredOverlays(): void {
  for (const handler of scrollDismissHandlers) {
    handler()
  }
}

function runScrollDismiss(event: Event): void {
  if (!shouldDismissAdminFloatingUiOnScroll(event)) return
  if (scrollDismissHandlers.size === 0) return
  dismissRegisteredOverlays()
}

function ensureScrollDismissListeners(): void {
  if (listenersInstalled || typeof document === "undefined") return
  listenersInstalled = true
  document.addEventListener("scroll", runScrollDismiss, true)
  document.addEventListener(
    "wheel",
    (event) => {
      if (event.deltaX === 0 && event.deltaY === 0) return
      runScrollDismiss(event)
    },
    { passive: true, capture: true },
  )
}

export function registerAdminScrollDismiss(handler: () => void): () => void {
  ensureScrollDismissListeners()
  scrollDismissHandlers.add(handler)
  return () => {
    scrollDismissHandlers.delete(handler)
  }
}
