import { adminRoutes } from "@/config/admin-routes"

/** Presets the dashboard bar offers. A custom range is the date button, not a segment. */
export const DASHBOARD_PRESETS = ["today", "yesterday", "7d", "30d", "90d", "1y"] as const

export type DashboardPreset = (typeof DASHBOARD_PRESETS)[number] | "custom"

export const DASHBOARD_DEFAULT_PRESET: DashboardPreset = "30d"

/** Inclusive length of a preset. `90d` is the legacy key; the bar reads it as six months. */
const PRESET_DAYS: Record<Exclude<DashboardPreset, "custom" | "yesterday">, number> = {
 today: 1,
 "7d": 7,
 "30d": 30,
 "90d": 180,
 "1y": 365,
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export type DashboardRange = {
 preset: DashboardPreset
 /** `YYYY-MM-DD`, inclusive. Empty unless the preset is `custom`. */
 from: string
 to: string
}

/** `YYYY-MM-DD` shifted by whole days. Noon keeps the calendar date stable. */
export function shiftIsoDate(iso: string, days: number): string {
 const date = new Date(`${iso}T12:00:00.000Z`)
 date.setUTCDate(date.getUTCDate() + days)
 return date.toISOString().slice(0, 10)
}

function isPreset(value: string): value is DashboardPreset {
 return value === "custom" || (DASHBOARD_PRESETS as readonly string[]).includes(value)
}

function isIsoDate(value: string | undefined): value is string {
 return typeof value === "string" && ISO_DATE.test(value)
}

/** Anything the URL does not recognise falls back to the last 30 days. */
export function parseDashboardRange(sp: { range?: string; from?: string; to?: string }): DashboardRange {
 if (sp.range && isPreset(sp.range)) {
 if (sp.range === "custom" && isIsoDate(sp.from) && isIsoDate(sp.to) && sp.from <= sp.to) {
 return { preset: "custom", from: sp.from, to: sp.to }
 }
 if (sp.range !== "custom") return { preset: sp.range, from: "", to: "" }
 }
 return { preset: DASHBOARD_DEFAULT_PRESET, from: "", to: "" }
}

/** The default period stays off the URL, so a fresh visit reads as the page itself. */
export function dashboardRangeHref(range: DashboardRange): string {
 if (range.preset === DASHBOARD_DEFAULT_PRESET) return adminRoutes.dashboard
 const params = new URLSearchParams()
 params.set("range", range.preset)
 if (range.preset === "custom") {
 params.set("from", range.from)
 params.set("to", range.to)
 }
 return `${adminRoutes.dashboard}?${params.toString()}`
}

/**
 * The days the query reads. Today is `to`; the previous period is the same
 * number of days ending the day before `from`.
 */
export function resolveDashboardPeriod(range: DashboardRange, today: string) {
 if (range.preset === "custom") {
 const from = range.from
 const to = range.to < today ? range.to : today
 const days = Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000) + 1
 return { from, to, previousTo: shiftIsoDate(from, -1), days }
 }
 if (range.preset === "yesterday") {
 const day = shiftIsoDate(today, -1)
 return { from: day, to: day, previousTo: shiftIsoDate(day, -1), days: 1 }
 }
 const days = PRESET_DAYS[range.preset]
 const from = shiftIsoDate(today, -(days - 1))
 return { from, to: today, previousTo: shiftIsoDate(from, -1), days }
}
