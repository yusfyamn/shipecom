"use client"

import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  getInitialOpenGroups,
  syncAccordionOpenState,
} from "@/lib/admin/nav/admin-nav-accordion"

export function useNavAccordionState() {
  const pathname = usePathname()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    getInitialOpenGroups(pathname),
  )

  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setOpenGroups((prev) => {
      const next = { ...prev }
      syncAccordionOpenState(next, pathname, true)
      return next
    })
  }

  return { openGroups, setOpenGroups, pathname }
}
