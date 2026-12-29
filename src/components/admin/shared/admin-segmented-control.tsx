"use client"

import {
  useEffect,
  useLayoutEffect,
 useRef,
 type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

export type AdminSegmentOption<T extends string = string> = {
  value: T
  label?: ReactNode
  icon?: ReactNode
  count?: number | string
  badge?: ReactNode
 disabled?: boolean
 ariaLabel?: string
}

export type AdminSegmentedControlProps<T extends string = string> = {
  options: AdminSegmentOption<T>[]
 value?: T | null
 onChange?: (value: T, origin?: HTMLElement | null) => void
 size?: "sm" | "md" | "lg"
 fullWidth?: boolean
  disabled?: boolean
  "aria-label"?: string
  "aria-labelledby"?: string
  className?: string
}

export function AdminSegmentedControl<T extends string = string>({
 options,
 value,
 onChange,
 size = "md",
 fullWidth = false,
 disabled = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
}: AdminSegmentedControlProps<T>) {
 const current = value !== undefined && value !== null ? value : undefined

  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
 const latest = useRef(current)
 useEffect(() => {
 latest.current = current
 })
  const gliding = useRef(false)
  const glideTimer = useRef(0)
  const placed = useRef<T | undefined>(undefined)
  const press = useRef<{ id: number; touch: boolean; drag: boolean; x: number; moved: boolean } | null>(
    null
  )

  const buttons = () =>
    Array.from(track.current?.querySelectorAll<HTMLElement>(":scope > .admin-seg__opt") ?? [])
  const activeIndex = current !== undefined ? options.findIndex((o) => o.value === current) : -1
  const tabbable = activeIndex >= 0 ? activeIndex : options.findIndex((o) => !o.disabled)

 const select = (v: T, origin?: HTMLElement | null) => {
 const opt = options.find((o) => o.value === v)
 if (!opt || opt.disabled || disabled || v === latest.current) return
 latest.current = v
 // The theme transition grows a circle from this element. A click passes the
 // button itself; keyboard selection falls back to the track, which sits
 // where the switch is.
 onChange?.(v, origin ?? track.current)
 }

  const measure = () => {
    const els = buttons()
    const first = els[0]
    if (!first || !track.current) return
    const cs = getComputedStyle(first)
    const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
    const widths = els.map((b) => (b.firstElementChild as HTMLElement).offsetWidth + pad)
    if (fullWidth) {
      track.current.style.setProperty("--admin-seg-min", `${Math.max(...widths)}px`)
      els.forEach((b) => {
        b.style.width = ""
      })
    } else {
      els.forEach((b, i) => {
        b.style.width = `${widths[i]}px`
      })
    }
  }

  const place = (animate: boolean) => {
    const t = track.current
    const p = pill.current
    if (!t || !p) return
    const btn = t.querySelector<HTMLElement>(":scope > .admin-seg__opt[data-active]")
    if (!btn || !btn.offsetWidth) {
      p.style.opacity = "0"
      return
    }
 const x = btn.offsetLeft
 const w = btn.offsetWidth
 const instant = !p.dataset.ready || (!animate && !gliding.current)
    const prev = parseFloat(p.style.left) || 0
    if (!instant && x !== prev) p.dataset.dir = x > prev ? "right" : "left"
    if (instant) p.style.transition = "none"
    p.style.opacity = "1"
    p.style.left = `${x}px`
    p.style.right = `${t.clientWidth - x - w}px`
    if (instant) {
      p.dataset.ready = "1"
      void p.offsetWidth
      p.style.transition = ""
    }
  }

  const fades = () => {
    const s = scroller.current
    if (!s) return
    const max = s.scrollWidth - s.clientWidth
    root.current?.toggleAttribute("data-overflow", max > 1)
    s.style.setProperty("--admin-seg-fade-l", s.scrollLeft > 1 ? "24px" : "0px")
    s.style.setProperty("--admin-seg-fade-r", s.scrollLeft < max - 1 ? "24px" : "0px")
  }

  const reveal = (smooth: boolean) => {
    const s = scroller.current
    const t = track.current
    const btn = t?.querySelector<HTMLElement>(":scope > .admin-seg__opt[data-active]")
    if (!s || !t || !btn || s.scrollWidth <= s.clientWidth + 1) return
    const left = t.offsetLeft + btn.offsetLeft - (s.clientWidth - btn.offsetWidth) / 2
    s.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" })
  }

  useLayoutEffect(() => {
    const t = track.current
    const s = scroller.current
    if (!t || !s) return
    const sync = () => {
      measure()
      place(false)
      fades()
    }
    sync()
    const ready = requestAnimationFrame(() => root.current?.setAttribute("data-ready", ""))
    let frame = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(sync)
    })
    ro.observe(s)
    ro.observe(t)
    t.querySelectorAll(".admin-seg__opt, .admin-seg__content").forEach((el) => ro.observe(el))
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(ready)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.length, fullWidth, size])

  useLayoutEffect(() => {
    if (placed.current === current) return
    const first = placed.current === undefined
    placed.current = current
    if (!first) {
      gliding.current = true
      clearTimeout(glideTimer.current)
      glideTimer.current = window.setTimeout(() => {
        gliding.current = false
      }, 440)
    }
    place(!first)
    reveal(!first)
    const t = track.current
    if (!first && t && t.contains(document.activeElement)) {
      buttons()[activeIndex]?.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  useEffect(() => () => clearTimeout(glideTimer.current), [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabled = options.filter((o) => !o.disabled)
    if (!enabled.length || disabled) return
 const prevKeys = ["ArrowLeft", "ArrowUp"]
 const nextKeys = ["ArrowRight", "ArrowDown"]
    const at = enabled.findIndex((o) => o.value === latest.current)
    let target: AdminSegmentOption<T> | undefined
    if (prevKeys.includes(e.key)) target = enabled[(at - 1 + enabled.length) % enabled.length]
    else if (nextKeys.includes(e.key)) target = enabled[(at + 1) % enabled.length]
    else if (e.key === "Home") target = enabled[0]
    else if (e.key === "End") target = enabled[enabled.length - 1]
    if (!target) return
    e.preventDefault()
    select(target.value)
    buttons()[options.indexOf(target)]?.focus()
  }

  const optionAt = (clientX: number) => {
    let best = -1
    let dist = Infinity
    buttons().forEach((b, i) => {
      const r = b.getBoundingClientRect()
      const d = clientX < r.left ? r.left - clientX : clientX > r.right ? clientX - r.right : 0
      if (d < dist) {
        dist = d
        best = i
      }
    })
    return options[best]
  }

  const endPress = () => {
    press.current = null
    root.current?.removeAttribute("data-pressed")
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return
    const opt = optionAt(e.clientX)
    if (!opt || opt.disabled) return
    const touch = e.pointerType === "touch"
    const drag = !touch || opt.value === latest.current
    press.current = { id: e.pointerId, touch, drag, x: e.clientX, moved: false }
    if (drag) root.current?.setAttribute("data-pressed", "")
    if (!touch) {
      select(opt.value)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* optional */
      }
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current
    if (!p || p.id !== e.pointerId) return
    if (!p.moved && Math.abs(e.clientX - p.x) < (p.touch ? 8 : 3)) return
    p.moved = true
    if (!p.drag) return
    const opt = optionAt(e.clientX)
    if (opt && !opt.disabled) select(opt.value)
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current
    if (!p || p.id !== e.pointerId) return
    if (p.touch && !p.moved) {
      const opt = optionAt(e.clientX)
      if (opt) select(opt.value)
    }
    endPress()
  }

 return (
    <div
      ref={root}
      className={cn("admin-seg", className)}
 data-size={size}
 data-variant="tray"
 data-full={fullWidth || undefined}
      data-disabled={disabled || undefined}
    >
      <div ref={scroller} className="admin-seg__scroller" onScroll={fades}>
        <div
          ref={track}
          className="admin-seg__track"
 role="radiogroup"
 aria-label={ariaLabel}
 aria-labelledby={ariaLabelledby}
 aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={endPress}
          onLostPointerCapture={endPress}
        >
          <span ref={pill} className="admin-seg__pill" aria-hidden="true" />
          {options.map((o, i) => {
            const active = i === activeIndex
            return (
              <button
                key={`${String(o.value)}-${i}`}
                type="button"
                className="admin-seg__opt"
 role="radio"
 aria-checked={active}
                aria-label={o.ariaLabel}
                data-active={active || undefined}
                disabled={o.disabled || disabled}
                tabIndex={i === tabbable ? 0 : -1}
                onClick={(event) => select(o.value, event.currentTarget)}
              >
                <span className="admin-seg__content">
                  {o.icon ? <span className="admin-seg__icon">{o.icon}</span> : null}
                  {o.label != null ? (
                    <span className="admin-seg__label">
                      <span className="admin-seg__text">{o.label}</span>
                      <span className="admin-seg__text admin-seg__text-bold" aria-hidden="true">
                        {o.label}
                      </span>
                    </span>
                  ) : null}
                  {o.count != null ? (
                    <span key={String(o.count)} className="admin-seg__count">
                      {o.count}
                    </span>
                  ) : null}
                  {o.badge != null ? <span>{o.badge}</span> : null}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
