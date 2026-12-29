"use client"

import { useEffect } from "react"
import { registerAdminScrollDismiss } from "@/lib/admin/ui/floating-ui-scroll"

/** Calls `onDismiss` when the user scrolls or wheels on an open overlay. */
export function useAdminDismissOnScroll(isOpen: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!isOpen) return
    return registerAdminScrollDismiss(onDismiss)
  }, [isOpen, onDismiss])
}
