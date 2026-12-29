"use client"

import { useSmoothNumber } from "@/hooks/use-smooth-number"
import { formatAdminNumber } from "@/lib/admin/format/locale"

export function AdminSmoothCount({
  value,
  format,
}: {
  value: number
  format?: (n: number) => string
}) {
 const n = useSmoothNumber(value)
 // A plain count is a whole number. Money keeps its cents: rounding to the
 // nearest unit would freeze a price until it crossed the next one.
 const shown = format ? n : Math.round(n)
 return <>{format ? format(shown) : formatAdminNumber(shown)}</>
}
