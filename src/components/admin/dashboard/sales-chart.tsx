"use client"

import { useId, useState } from "react"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { AdminCard } from "@/components/admin/shared/admin-surface"
import { dashboardCopy as copy } from "@/features/dashboard/copy"
import type { DashboardDay } from "@/features/dashboard/types"
import { DASHBOARD_MOTION_MS } from "@/hooks/use-smooth-number"
import { formatPrice } from "@/lib/utils"
import "./sales-chart.css"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function dayLabel(date: string): string {
 const [, month, day] = date.split("-")
 return `${Number(day)} ${MONTHS[Number(month) - 1]}`
}

/** "$1.2K" for the axis, the full amount everywhere else. */
function axisAmount(minor: number): string {
 const major = minor / 100
 if (major >= 1000) return `$${(major / 1000).toFixed(1)}K`
 return `$${Math.round(major)}`
}

/** The current period. The panel's own ink, not a status color: the chart is
 the one graph, and a colored line would compete with the status bars. */
const STROKE = "var(--fg-base)"
/** The previous period, drawn behind it so the two read as one comparison. */
const PREVIOUS = "var(--fg-muted)"

/** Reduced motion skips the draw, the way the KPI count does. False on the
 server, so the first paint and the markup agree. */
function useChartMotion() {
 const [on] = useState(() =>
 typeof window !== "undefined" ? !window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
 )
 return on
}

export function DashboardSalesChart({ series }: { series: DashboardDay[] }) {
 const gradientId = useId().replace(/:/g, "")
 const [active, setActive] = useState<DashboardDay | null>(null)
 const motion = useChartMotion()
 const total = series.reduce((sum, day) => sum + day.revenueMinor, 0)
 // A line needs two days. One day is a point, and a point with the dot off is
 // a blank chart, which is what Today and Yesterday were.
 const lone = series.length < 2
 const quiet = series.every((day) => day.revenueMinor === 0 && day.previousRevenueMinor === 0)
 // The chart only replays when its data is a new object. The period is the
 // identity: the same range refreshing must not redraw the line.
 const period = series.length ? `${series[0].date}:${series[series.length - 1].date}` : "empty"
 const days = series.map((day) => ({ ...day, label: dayLabel(day.date) }))
 // One point has no range to sit in, so Recharts pins it to the left edge.
 // The same day on both ends centers it, and the axis labels it once.
 const data = lone && days[0] ? [{ ...days[0], label: "" }, days[0], { ...days[0], label: "" }] : days
 // The line is drawn through the dot's center, so a filled dot shows it as a
 // stripe. The hole is the card's color and wider than the stroke, which
 // covers the line. Drawn after both areas, so it sits on top of them.
 const point = { r: 4.5, fill: "var(--card)", strokeWidth: 2 }

 return (
 <AdminCard className="admin-form-card">
 <div className="admin-card-title">
 <div className="min-w-0">
 <h2 className="!text-headline-medium !font-medium !text-foreground">{active ? dayLabel(active.date) : copy.sales}</h2>
 <p className="text-caption-2-regular text-muted-foreground">
 {active
 ? `${formatPrice(active.revenueMinor)} · ${copy.ordersOnDay(active.orders)} · ${formatPrice(active.previousRevenueMinor)} before`
 : copy.salesHint}
 </p>
 </div>
 <p className="shrink-0 text-body-2-medium tabular-nums text-foreground">{formatPrice(total)}</p>
 </div>

 {quiet ? (
 <p className="flex h-72 items-center justify-center px-5 text-sm text-muted-foreground">{copy.salesEmpty}</p>
 ) : (
 <div className="admin-sales-chart h-72 w-full px-2 pt-3 pr-4 pb-4 [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
 <ResponsiveContainer width="100%" height="100%">
 <AreaChart
 key={period}
 data={data}
 style={{ outline: "none" }}
 margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
 onMouseMove={(state) => {
 const index = Number(state?.activeTooltipIndex)
 setActive(lone ? series[0] ?? null : series[index] ?? null)
 }}
 onMouseLeave={() => setActive(null)}
 >
 <defs>
 <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
 <stop offset="0%" stopColor={STROKE} stopOpacity={0.12} />
 <stop offset="100%" stopColor={STROKE} stopOpacity={0} />
 </linearGradient>
 </defs>
 <XAxis
 dataKey="label"
 interval={series.length > 60 ? 29 : series.length > 14 ? 6 : series.length > 7 ? 1 : 0}
 tickLine={false}
 axisLine={false}
 tickMargin={8}
 tick={{ fontSize: 12, fill: "var(--fg-muted)" }}
 />
 <YAxis
 width={52}
 tickLine={false}
 axisLine={false}
 tickCount={4}
 tickFormatter={axisAmount}
 tick={{ fontSize: 12, fill: "var(--fg-muted)" }}
 />
 <Tooltip
 cursor={{ stroke: "var(--fg-muted)", strokeDasharray: "3 3" }}
 content={() => null}
 />
 <Area
 type="monotone"
 dataKey="revenueMinor"
 stroke="none"
 fill={`url(#${gradientId})`}
 dot={false}
 activeDot={false}
 isAnimationActive={motion && !lone}
 animationDuration={DASHBOARD_MOTION_MS}
 animationEasing="ease-out"
 />
 <Area
 type="monotone"
 dataKey="revenueMinor"
 stroke={STROKE}
 strokeWidth={2}
 fill="none"
 dot={lone ? { ...point, stroke: STROKE } : false}
 activeDot={{ r: 4.5, fill: "var(--card)", stroke: STROKE, strokeWidth: 2 }}
 isAnimationActive={motion && !lone}
 animationDuration={DASHBOARD_MOTION_MS}
 animationEasing="ease-out"
 />
 <Area
 type="monotone"
 dataKey="previousRevenueMinor"
 stroke={PREVIOUS}
 strokeWidth={1.5}
 strokeDasharray="4 4"
 fill="none"
 dot={lone ? { r: 3.5, fill: PREVIOUS, stroke: "none" } : false}
 activeDot={false}
 isAnimationActive={motion && !lone}
 animationDuration={DASHBOARD_MOTION_MS}
 animationEasing="ease-out"
 />
 </AreaChart>
 </ResponsiveContainer>
 </div>
 )}
 </AdminCard>
 )
}
