"use client"

import { useEffect, useRef, useState } from "react"

/** KPI count-up duration. */
export const DASHBOARD_MOTION_MS = 360

export const MOTION_FRAME_MS = 48

const motionEaseOut = (t: number) => 1 - (1 - t) ** 4

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Dashboard headline count-up with light throttling. */
export function useSmoothNumber(target: number, durationMs = DASHBOARD_MOTION_MS) {
  const [value, setValue] = useState(target)
  const valueRef = useRef(target)

 useEffect(() => {
 if (prefersReducedMotion()) {
 valueRef.current = target
 // Reduced motion skips the animation, so the number jumps straight to the target.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setValue(target)
 return
 }

    const from = valueRef.current
    const started = performance.now()
    let frame = 0
    let lastPaint = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / durationMs)
      const eased = motionEaseOut(t)
      const next = from + (target - from) * eased
      if (t >= 1) {
        valueRef.current = target
        setValue(target)
      } else {
        valueRef.current = next
        if (now - lastPaint >= MOTION_FRAME_MS) {
          lastPaint = now
          setValue(next)
        }
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return value
}
