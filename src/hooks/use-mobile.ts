import { useSyncExternalStore } from "react"
import { DESKTOP_MIN_WIDTH, MOBILE_MEDIA_QUERY } from "@/lib/breakpoints"

function subscribeMobile(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_MEDIA_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

function getMobileSnapshot() {
  return window.innerWidth < DESKTOP_MIN_WIDTH
}

function getMobileServerSnapshot() {
  return false
}

export function useIsMobile() {
  return useSyncExternalStore(subscribeMobile, getMobileSnapshot, getMobileServerSnapshot)
}
