"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"

type NavigateOptions = { scroll?: boolean }

/** Next default `scroll: true` — panel scroll `.admin-main-scroll` inside. */
export function useAdminRouter() {
  const router = useRouter()

  return useMemo(
    () => ({
      ...router,
      push(href: string, options?: NavigateOptions) {
        return router.push(href, { ...options, scroll: options?.scroll ?? false })
      },
      replace(href: string, options?: NavigateOptions) {
        return router.replace(href, { ...options, scroll: options?.scroll ?? false })
      },
    }),
    [router]
  )
}
