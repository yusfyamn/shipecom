"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ComponentProps,
} from "react"
import { cn } from "@/lib/utils"
import { adminSurface } from "@/lib/admin/ui/surface-classes"

export { adminSurface } from "@/lib/admin/ui/surface-classes"

const PILL_SPRING =
  "transform 0.32s cubic-bezier(0.32, 0.72, 0, 1), width 0.32s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.14s ease"

export function AdminPage({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(adminSurface.pageShellX, adminSurface.page, "admin-page", className)}
      {...props}
    >
      {children}
    </div>
  )
}

/** Outer gray card wrapper */
export function AdminCard({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn(adminSurface.card, className)} {...props}>
      {children}
    </div>
  )
}

export function AdminTabs({
  className,
  variant = "action",
  children,
  ...props
}: ComponentProps<"div"> & { variant?: "action" | "segment" }) {
  const tabsClass = variant === "segment" ? adminSurface.tabsSegment : adminSurface.tabs

  if (variant === "segment") {
    return <SegmentTabsRoot className={cn(tabsClass, className)} {...props}>{children}</SegmentTabsRoot>
  }

  return (
    <div className={cn(tabsClass, className)} {...props}>
      {children}
    </div>
  )
}

/**
 * Segment tab container: one absolute pill slides via CSS transform (no layout shift).
 */
function SegmentTabsRoot({ className, children, ...props }: ComponentProps<"div">) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [pillStyle, setPillStyle] = useState<CSSProperties | null>(null)
  const [canTransition, setCanTransition] = useState(false)
  const hadActive = useRef(false)

  // Measure active tab position relative to container and position pill
  const measureActive = () => {
    const container = containerRef.current
    if (!container) return
    const activeBtn = container.querySelector<HTMLElement>("[data-segment-active='true']")
    if (!activeBtn) {
      hadActive.current = false
      setPillStyle(null)
      return
    }
    const c = container.getBoundingClientRect()
    const t = activeBtn.getBoundingClientRect()
    // getBoundingClientRect = border box; absolute inset is padding box
    setPillStyle({
      width: t.width,
      height: t.height,
      transform: `translate3d(${t.left - c.left - container.clientLeft}px, ${t.top - c.top - container.clientTop}px, 0)`,
    })
    if (!hadActive.current) {
      hadActive.current = true
      setCanTransition(false)
      requestAnimationFrame(() => setCanTransition(true))
    } else {
      setCanTransition(true)
    }
  }

  useEffect(() => {
    measureActive()
    const container = containerRef.current
    if (!container) return

    // Size changes (responsive)
    const ro = new ResizeObserver(measureActive)
    ro.observe(container)
    window.addEventListener("resize", measureActive, { passive: true })

    // data-segment-active attribute change = active tab switch
    const mo = new MutationObserver(measureActive)
    mo.observe(container, { attributes: true, attributeFilter: ["data-segment-active"], subtree: true })

    return () => {
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener("resize", measureActive)
    }
 }, [])

  return (
    <div ref={containerRef} className={cn("relative", className)} {...props}>
      {pillStyle && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-[5px] will-change-transform"
          style={{
            ...pillStyle,
            transition: canTransition ? PILL_SPRING : "opacity 0.12s ease",
          }}
        />
      )}
      {children}
    </div>
  )
}

export function AdminTab({
  active,
  variant = "action",
  className,
  children,
  ...props
}: ComponentProps<"button"> & { active?: boolean; variant?: "action" | "segment" }) {
  const tabClass =
    variant === "segment"
      ? cn(adminSurface.tabSegment, active && adminSurface.tabSegmentActive)
      : cn(adminSurface.tab, active && adminSurface.tabActive)

  if (variant === "segment") {
    return (
      <button
        type="button"
        data-segment-active={active ? "true" : undefined}
        className={cn(tabClass, "relative z-10", className)}
        {...props}
      >
        {children}
      </button>
    )
  }

  return (
    <button type="button" className={cn(tabClass, className)} {...props}>
      {children}
    </button>
  )
}

/**
 * In-table row skeleton — while loading `TableBody` inside used.
 * cols: column count, rows: number of skeleton rows
 */
export function AdminTableSkeleton({
 cols = 5,
 rows = 8,
}: {
 cols?: number
 rows?: number
}) {
 return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-border/30">
          <td colSpan={cols} className="px-3 py-2.5">
            <div
              className="h-9 animate-pulse rounded-md bg-[var(--bg-component)]"
              style={{ opacity: 1 - i * (0.07) }}
            />
          </td>
        </tr>
      ))}
    </>
  )
}

