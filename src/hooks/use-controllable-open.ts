"use client"

import { useCallback, useState } from "react"

/** Controlled + uncontrolled open state (for floating menus). */
export function useControllableOpen(openProp: boolean | undefined, defaultOpen = false) {
  const isControlled = openProp !== undefined
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = isControlled ? openProp : uncontrolledOpen

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
    },
    [isControlled],
  )

  return { open, setOpenState, isControlled }
}
