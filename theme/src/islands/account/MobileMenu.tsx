import { Menu, X } from "lucide-react"
import { useEffect, useState } from "react"

interface MenuLink {
  label: string
  href: string
}

/** Mobile navigation. The desktop nav is hidden below md, so this is the only way to reach the shop on a phone. */
export function MobileMenu({ links }: { links: MenuLink[] }) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (open) {
      setShown(true)
      return
    }
    setActive(false)
  }, [open])

  useEffect(() => {
    if (!shown || !open) return
    const frame = requestAnimationFrame(() => setActive(true))
    return () => cancelAnimationFrame(frame)
  }, [shown, open])

  useEffect(() => {
    if (open || !shown) return
    const timer = window.setTimeout(() => setShown(false), 300)
    return () => window.clearTimeout(timer)
  }, [open, shown])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Menu"
        className="rounded-full p-2 transition-colors hover:bg-black/5 md:hidden"
      >
        <Menu className="h-[21px] w-[21px]" strokeWidth={1.7} aria-hidden="true" />
      </button>

      {shown && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={`absolute left-0 top-0 flex h-full w-full max-w-xs flex-col bg-white shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              active ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex h-16 shrink-0 items-center justify-between px-6">
              <span className="font-display text-lg font-bold tracking-[0.12em]">Menu</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-[#737373] transition-colors hover:bg-[#fafafa] hover:text-[#0a0a0a]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col px-6 py-2">
              {links.map((link) => (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-[#f0f0f0] py-4 text-base font-medium text-[#0a0a0a]"
                >
                  {link.label}
                </a>
              ))}
              <a href="/account" onClick={() => setOpen(false)} className="py-4 text-base font-medium text-[#0a0a0a]">
                Account
              </a>
            </nav>
          </aside>
        </div>
      )}
    </>
  )
}
