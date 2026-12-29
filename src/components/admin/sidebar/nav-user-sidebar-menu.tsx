"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FileText, LogOut, Monitor, Moon, MoreHorizontal, Settings, Sun } from "@/lib/admin/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { adminRoutes } from "@/config/admin-routes"
import { adminAvatarUrl } from "@/lib/admin/nav/admin-avatar"
import {
 applyAdminThemePreference,
 readAdminThemePreference,
 watchSystemTheme,
 type AdminThemePreference,
} from "@/lib/admin/ui/ui-theme"
import { cn } from "@/lib/utils"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { sidebarCopy as copy } from "@/components/admin/sidebar/copy"

export function NavUserSidebarMenu({
  open,
  name,
  email,
 avatar,
 anchorRef,
 onClose,
}: {
 open: boolean
 name: string
 email: string
 avatar: string
 anchorRef: React.RefObject<HTMLDivElement | null>
 onClose: () => void
}) {
  const router = useRouter()
  const rootRef = useRef<HTMLDivElement>(null)
 const [mounted, setMounted] = useState(open)
 const [visible, setVisible] = useState(false)
 const [logoutBusy, setLogoutBusy] = useState(false)
 const [theme, setTheme] = useState<AdminThemePreference>(readAdminThemePreference)
 useEffect(() => {
 watchSystemTheme()
 }, [])
 const [box, setBox] = useState<{ left: number; bottom: number; width: number } | null>(null)

 useEffect(() => {
 const anchor = anchorRef.current
 if (!mounted || !anchor) return
 function place() {
 const rect = anchor!.getBoundingClientRect()
 const selected = document.querySelector(".admin-nav-link--active")
 if (selected) {
 const item = selected.getBoundingClientRect()
 setBox({ left: item.left - 2, bottom: window.innerHeight - rect.top + 6, width: item.width + 4 })
 return
 }
 setBox({ left: rect.left, bottom: window.innerHeight - rect.top + 6, width: rect.width })
 }
 place()
 window.addEventListener("resize", place)
 window.addEventListener("scroll", place, true)
 return () => {
 window.removeEventListener("resize", place)
 window.removeEventListener("scroll", place, true)
 }
 }, [anchorRef, mounted])

 useEffect(() => {
 if (open) {
 // Mount first, then fade in on the next frame so the transition has a start state.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setMounted(true)
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(frame)
    }
    setVisible(false)
  }, [open])

  function handleTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "opacity") return
    if (!visible) setMounted(false)
  }

  useEffect(() => {
    if (!mounted) return
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (anchorRef.current?.contains(target) || rootRef.current?.contains(target)) return
      onClose()
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [anchorRef, mounted, onClose])

  if (!mounted || !box) return null

  async function logout() {
    if (logoutBusy) return
    setLogoutBusy(true)
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" })
      router.push(adminRoutes.login)
      router.refresh()
    } finally {
      setLogoutBusy(false)
    }
  }

 return createPortal(
 <div
 ref={rootRef}
 style={{ left: box.left, bottom: box.bottom, width: box.width }}
 className={cn("admin-user-menu fixed z-50 flex min-w-0 flex-col gap-1.5 rounded-[14px] border border-(--admin-sidebar-border,#e5e5e5) p-1 opacity-0 shadow-(--card-shadow-hover) transition-opacity duration-150", visible && "is-visible opacity-100")}
      role="menu"
      aria-hidden={!visible}
      onTransitionEnd={handleTransitionEnd}
    >
 <div className="flex flex-col rounded-[10px] border border-(--admin-sidebar-border,#e5e5e5) bg-(--admin-sidebar-bg,#fff) p-1.5">
 <div className="flex items-center gap-2.5 px-2 pt-1.5 pb-2">
 <span className="flex size-8 shrink-0 overflow-hidden rounded-full">
 <Avatar className="size-full rounded-full after:hidden">
 <AvatarImage src={adminAvatarUrl(avatar)} alt={name} className="rounded-full" />
 <AvatarFallback className="rounded-full bg-[var(--palette-avatar-fallback)] text-[10px] font-semibold text-white">
 {email.slice(0, 1).toUpperCase()}
 </AvatarFallback>
 </Avatar>
 </span>
 <div className="min-w-0">
 <div className="truncate text-[0.8125rem] font-semibold text-(--admin-sidebar-fg-base,#171717)">{name}</div>
 <div className="truncate text-[0.6875rem] text-(--admin-sidebar-fg-muted,#737373)">{email}</div>
 </div>
 </div>
 <Link
 href={adminRoutes.store}
 className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[0.8125rem] text-(--admin-sidebar-fg-base,#171717) hover:bg-(--admin-sidebar-nav-hover-bg,#f5f5f5)"
 onClick={onClose}
 >
 <Settings className="size-4 shrink-0 text-(--admin-sidebar-fg-muted,#737373)" strokeWidth={1.75} />
 <span>{copy.settings}</span>
 </Link>
 <button
 type="button"
 className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[0.8125rem] text-(--admin-sidebar-fg-base,#171717) hover:bg-(--admin-sidebar-nav-hover-bg,#f5f5f5)"
 onClick={onClose}
 >
 <FileText className="size-4 shrink-0 text-(--admin-sidebar-fg-muted,#737373)" strokeWidth={1.75} />
 <span>{copy.docs}</span>
 </button>
 <button
 type="button"
 className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[0.8125rem] text-(--admin-sidebar-fg-base,#171717) hover:bg-(--admin-sidebar-nav-hover-bg,#f5f5f5)"
 disabled={logoutBusy}
 onClick={() => void logout()}
 >
 <LogOut className="size-4 shrink-0 text-(--admin-sidebar-fg-muted,#737373)" strokeWidth={1.75} />
 <span>{copy.signOut}</span>
 </button>
 </div>
 <div className="flex items-center justify-between gap-3 px-2 py-1.5">
 <span className="text-[0.8125rem] text-(--admin-sidebar-fg-base,#171717)">{copy.theme}</span>
 <AdminSegmentedControl
 size="sm"
 aria-label={copy.theme}
 value={theme}
 onChange={(next, origin) => {
 setTheme(next)
 applyAdminThemePreference(next, origin)
 }}
 options={[
 { value: "light", icon: <Sun className="size-3.5" />, ariaLabel: copy.themeLight },
 { value: "system", icon: <Monitor className="size-3.5" />, ariaLabel: copy.themeSystem },
 { value: "dark", icon: <Moon className="size-3.5" />, ariaLabel: copy.themeDark },
 ]}
 />
 </div>
 </div>,
 document.body,
 )
}

export function NavUserButton({
  email,
  name,
  avatar,
  sidebarMode = false,
  onClick,
}: {
  email: string
  name: string
  avatar: string
  sidebarMode?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={sidebarMode ? undefined : `Account — ${name}`}
      className={cn(
        "flex items-center outline-none transition-colors hover:bg-(--admin-sidebar-nav-hover-bg) hover:text-(--admin-sidebar-fg-base) aria-expanded:bg-(--admin-sidebar-nav-hover-bg) aria-expanded:text-(--admin-sidebar-fg-base)",
        sidebarMode
          ? "admin-chrome-caption w-full gap-2.5 rounded-md py-[0.4375rem] pl-2 pr-[0.625rem] text-[0.8125rem] text-(--fg-base) group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:pl-[5px]"
          : "h-8 w-8 shrink-0 justify-center rounded-lg p-0",
      )}
    >
      <div className="relative shrink-0">
        {sidebarMode ? (
 <span className="admin-sidebar-avatar-frame admin-sidebar-avatar-frame--plain flex shrink-0 items-center justify-center">
 <span className="admin-sidebar-avatar-frame__inner flex items-center justify-center overflow-hidden">
              <Avatar className="size-full rounded-none after:hidden">
                <AvatarImage
                  src={adminAvatarUrl(avatar)}
                  alt={name}
                  className="admin-sidebar-avatar-frame__img"
                />
                <AvatarFallback className="admin-sidebar-avatar-frame__img bg-[var(--palette-avatar-fallback)] text-[10px] font-semibold leading-none text-white">
                  {email.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </span>
          </span>
        ) : (
          <span className="flex size-7 shrink-0 overflow-hidden rounded-[5px]">
            <Avatar className="size-full rounded-[5px] after:hidden">
              <AvatarImage src={adminAvatarUrl(avatar)} alt={name} className="rounded-[5px]" />
              <AvatarFallback className="rounded-[5px] bg-[var(--palette-avatar-fallback)] text-caption-2-bold text-white">
                {email.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </span>
        )}
        {!sidebarMode ? (
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-emerald-500" />
        ) : null}
      </div>
      {sidebarMode ? (
        <>
 <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-left group-data-[collapsible=icon]:hidden">
 <p className="truncate leading-tight">{name}</p>
 </div>
 <MoreHorizontal className="size-4 shrink-0 text-(--admin-sidebar-fg-muted) group-data-[collapsible=icon]:hidden" strokeWidth={1.5} />
        </>
      ) : null}
    </button>
  )
}
