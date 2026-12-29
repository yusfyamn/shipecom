/** Desktop layout from 1024px; tablet (768–1023) uses mobile layout. */
export const DESKTOP_MIN_WIDTH = 1024
export const MOBILE_MAX_WIDTH = DESKTOP_MIN_WIDTH - 1

export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)` as const
