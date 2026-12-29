"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search } from "@/lib/admin/icons"
import { AdminNavIconSlot } from "@/components/admin/shared/admin-nav-item"
import { flattenAdminNav, matchAdminNavItem } from "@/config/admin-nav"
import { canOpen } from "@/lib/admin/nav/nav-permissions"
import type { Permission } from "@/server/auth/permission-catalog"
import { isAdminPathActive } from "@/config/admin-routes"
import { cn } from "@/lib/utils"
import { searchCopy as copy } from "@/features/search/copy"

export function GlobalSearch({ permissions }: { permissions: readonly Permission[] }) {
  const pathname = usePathname()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [present, setPresent] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  const results = useMemo(() => {
    const items = flattenAdminNav().filter((item) => canOpen(permissions, item.href))
    const needle = query.trim()
    if (!needle) return items
    return items.filter((item) => matchAdminNavItem(item, needle))
  }, [permissions, query])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (open) setPresent(true)
  }, [open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    setQuery("")
    setActive(0)
  }

  const go = (href: string) => {
    close()
    router.push(href)
  }

  return (
    <>
      <button
        type="button"
        className="admin-sidebar-search flex h-[1.875rem] w-full cursor-text items-center justify-start gap-2.5 rounded-lg px-2 text-sm leading-normal font-[450] text-(--nx-600)"
        onClick={() => setOpen(true)}
        aria-label={copy.ariaLabel}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-left group-data-[collapsible=icon]:hidden">Search</span>
        <span className="pointer-events-none inline-flex shrink-0 items-center gap-0.5 text-caption-2-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
          <span>⌘</span>
          <span aria-hidden>+</span>
          <span>K</span>
        </span>
      </button>
      {mounted && present
        ? createPortal(
            <div
              className="admin-search-layer fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
              data-open={open ? "true" : "false"}
              role="presentation"
              onAnimationEnd={(event) => {
                if (!open && event.animationName === "admin-search-popup-out") setPresent(false)
              }}
            >
              <button type="button" className="admin-search-layer__backdrop absolute inset-0 bg-black/40" aria-label={copy.ariaLabel} onClick={close} />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={copy.ariaLabel}
                className="admin-root admin-modal admin-search-popup relative z-10 flex w-full max-w-[32rem] flex-col overflow-hidden p-1"
              >
                <div className="admin-search-field">
                  <Search className="size-[1.0625rem] shrink-0 text-muted-foreground" aria-hidden />
                  <input
                    ref={inputRef}
                    data-admin-search-input
                    type="search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setActive(0)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault()
                        setActive((value) => Math.min(value + 1, Math.max(results.length - 1, 0)))
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault()
                        setActive((value) => Math.max(value - 1, 0))
                      } else if (event.key === "Enter") {
                        event.preventDefault()
                        const item = results[active]
                        if (item) go(item.href)
                      }
                    }}
                    placeholder={copy.placeholder}
                    aria-label={copy.ariaLabel}
                    className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </div>
                <div className="admin-search-popup__body flex min-h-0 flex-col">
                <div className="max-h-[min(24rem,50vh)] overflow-y-auto p-1.5" role="listbox" aria-label={copy.resultsLabel}>
                  {query.trim() && results.length === 0 ? (
                    <p className="px-2 py-6 text-center text-body-regular text-muted-foreground">{copy.empty}</p>
                  ) : (
                    <ul className="flex flex-col gap-0.5">
                      {results.map((item, index) => {
                        const current = isAdminPathActive(pathname, item.href, item.exactMatch ? { exact: true } : undefined)
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={close}
                              onMouseEnter={() => setActive(index)}
                              role="option"
                              aria-selected={index === active}
                              className={cn(
                                "admin-search-popup__option flex items-center gap-2.5 rounded-md px-2.5 py-2 text-body-regular",
                                (current || index === active) && "is-active",
                              )}
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center text-muted-foreground">
                                <AdminNavIconSlot icon={item.icon} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-body-medium text-foreground">{item.title}</span>
                                <span className="block truncate text-caption-1-regular text-muted-foreground">{item.groupLabel}</span>
                              </span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
