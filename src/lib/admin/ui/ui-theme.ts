/** Admin panel theme. The attribute lives on <html> so portaled menus, which
 render on <body> outside .admin-root, follow it as well.
 The choice is a cookie, not localStorage: the root layout reads it on the
 server and writes the attribute into the first HTML, so there is no boot
 script for React to warn about and no flash of the wrong theme. */

export const ADMIN_UI_THEME_STORAGE_KEY = "shipecom-admin-theme"
export const ADMIN_THEME_ATTRIBUTE = "data-admin-theme"

export type AdminThemePreference = "light" | "dark" | "system"

function cookiePreference(): string {
 const match = document.cookie.match(new RegExp(`(?:^|; )${ADMIN_UI_THEME_STORAGE_KEY}=([^;]*)`))
 return match ? decodeURIComponent(match[1]) : "light"
}

export function readAdminThemePreference(): AdminThemePreference {
 if (typeof document === "undefined") return "light"
 const value = cookiePreference()
 if (value === "dark" || value === "light" || value === "system") return value
 return "light"
}

function systemIsDark(): boolean {
 return window.matchMedia("(prefers-color-scheme: dark)").matches
}

function writeTheme(preference: AdminThemePreference): void {
 const dark = preference === "dark" || (preference === "system" && systemIsDark())
 const root = document.documentElement
 if (dark) root.setAttribute(ADMIN_THEME_ATTRIBUTE, "dark")
 else root.removeAttribute(ADMIN_THEME_ATTRIBUTE)
 document.cookie = `${ADMIN_UI_THEME_STORAGE_KEY}=${preference}; Path=/; Max-Age=31536000; SameSite=Lax`
}

let systemWatchStarted = false

/** While the choice is System, follow the operating system as it changes. */
export function watchSystemTheme(): void {
 if (typeof window === "undefined" || systemWatchStarted) return
 systemWatchStarted = true
 const media = window.matchMedia("(prefers-color-scheme: dark)")
 media.addEventListener("change", () => {
 if (readAdminThemePreference() === "system") writeTheme("system")
 })
}

/** The new theme opens as a circle from the switch and grows to cover the
 page. The old theme is a snapshot taken before the tokens change, so the
 page itself never repaints color by color. Browsers without the view
 transition fall through and the theme changes at once. */
export function applyAdminThemePreference(preference: AdminThemePreference, origin?: HTMLElement | null): void {
 if (typeof document === "undefined") return
 const start = document.startViewTransition?.bind(document)
 if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
 writeTheme(preference)
 return
 }
 const box = origin?.getBoundingClientRect()
 const x = box ? box.left + box.width / 2 : window.innerWidth / 2
 const y = box ? box.top + box.height / 2 : 0
 const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
 const root = document.documentElement
 root.style.setProperty("--admin-theme-x", `${x}px`)
 root.style.setProperty("--admin-theme-y", `${y}px`)
 root.style.setProperty("--admin-theme-reach", `${reach}px`)
 start(() => writeTheme(preference))
}
