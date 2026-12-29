"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AdminDateRangePicker } from "@/components/admin/shared/admin-date-range-picker"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { AdminToolbarIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { dashboardCopy as copy } from "@/features/dashboard/copy"
import {
 DASHBOARD_PRESETS,
 dashboardRangeHref,
 type DashboardPreset,
 type DashboardRange,
} from "@/features/dashboard/range"
import { dateFilterTooltipLabel } from "@/lib/admin/format/date-filter-tooltip"
import { formatAdminTime } from "@/lib/admin/format/locale"
import { RefreshCw } from "@/lib/admin/icons"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"

const PRESET_LABEL: Record<(typeof DASHBOARD_PRESETS)[number], string> = {
 today: copy.range.today,
 yesterday: copy.range.yesterday,
 "7d": copy.range.days7,
 "30d": copy.range.days30,
 "90d": copy.range.months6,
 "1y": copy.range.year1,
}

/** ISO from the picker comes back as a timestamp. The range only keeps the day. */
function dayOf(iso: string): string {
 return iso.slice(0, 10)
}

/**
 * The period bar. Presets and a custom range live in the URL, so the page
 * re-reads the dashboard for them. Refresh re-reads the same address.
 */
export function DashboardToolbar({ range }: { range: DashboardRange }) {
 const router = useRouter()
 const [isPending, startTransition] = useTransition()
 const [spinning, setSpinning] = useState(false)
 const [lastUpdated, setLastUpdated] = useState(() => new Date())
 // Derived, not an effect: the spin ends the moment the refresh settles,
 // and a period change never starts one.
 const refreshing = spinning && isPending
 if (spinning && !isPending) setSpinning(false)

 const presetOptions = useMemo(
 () => DASHBOARD_PRESETS.map((preset) => ({ value: preset, label: PRESET_LABEL[preset] })),
 [],
 )
 const preset = range.preset === "custom" ? null : range.preset

 const go = (next: DashboardRange) => {
 startTransition(() => router.push(dashboardRangeHref(next)))
 }

 const onPreset = (preset: Exclude<DashboardPreset, "custom">) => {
 go({ preset, from: "", to: "" })
 }

 const onCustomRange = ({ from, to }: { from: string; to: string }) => {
 if (!from || !to) {
 onPreset("30d")
 return
 }
 go({ preset: "custom", from: dayOf(from), to: dayOf(to) })
 }

 const refresh = () => {
 setSpinning(true)
 setLastUpdated(new Date())
 startTransition(() => router.refresh())
 }

 const custom = range.preset === "custom"
 const dateLabel = custom ? dateFilterTooltipLabel(range.from, range.to) : copy.range.dateRange
 const refreshedAt = formatAdminTime(lastUpdated, { hour: "2-digit", minute: "2-digit" })

 return (
 <div
 className={cn(
 "flex min-w-0 max-w-full flex-wrap items-center gap-2",
 isPending && !refreshing && "pointer-events-none opacity-60",
 )}
 aria-busy={isPending}
 >
 <AdminSegmentedControl
 className="admin-seg--on-gray min-w-0 max-w-full"
 size="sm"
 aria-label={copy.range.label}
 options={presetOptions}
 value={preset}
 onChange={onPreset}
 />
 <div className="ml-auto flex items-center gap-2">
 <AdminDateRangePicker
 from={custom ? range.from : ""}
 to={custom ? range.to : ""}
 aria-label={dateLabel}
 placeholder={copy.range.date}
 className={adminSurface.pageDatePickerCompact}
 triggerClassName={cn(
 "admin-tab admin-tab--list-toolbar box-border inline-flex h-8 w-auto shrink-0 items-center justify-start gap-1.5 px-3 text-body-2-medium font-medium whitespace-nowrap",
 custom && "admin-tab--active",
 )}
 onRangeChange={onCustomRange}
 />
 <AdminToolbarIconTab
 icon={RefreshCw}
 label={copy.range.refreshedAt(refreshedAt)}
 disabled={refreshing}
 iconClassName={cn(refreshing && "animate-spin")}
 onClick={refresh}
 />
 </div>
 </div>
 )
}
