import { toast } from "sonner"
import { orderCopy as copy } from "@/features/orders/copy"
import type { ExportFormat } from "@/features/orders/export-fields"

export type OrderExportFilters = {
  q: string
  status: string
  dateFrom: string
  dateTo: string
}

export async function runOrderExport(
  format: ExportFormat,
  selectedFields: Set<string>,
  filters: OrderExportFilters,
  selectedIds: string[],
): Promise<void> {
  if (selectedFields.size === 0) {
    toast.error(copy.export.pickField)
    return
  }

  const params = new URLSearchParams()
  params.set("format", format)
  params.set("fields", Array.from(selectedFields).join(","))
  if (filters.q.trim()) params.set("q", filters.q.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom)
  if (filters.dateTo) params.set("dateTo", filters.dateTo)
  if (selectedIds.length > 0) params.set("ids", selectedIds.join(","))

  const res = await fetch(`/api/admin/orders/export?${params}`, {
    credentials: "include",
    cache: "no-store",
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "Bilinmeyen hata" }))
    throw new Error((body as { error?: string }).error ?? `Error ${res.status}`)
  }

  const blob = await res.blob()
  const disposition = res.headers.get("Content-Disposition")
  const match = disposition?.match(/filename="?(.+?)"?$/)
  const filename = match?.[1] ?? `shipecom-orders.${format}`

  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  toast.success(`${(blob.size / 1024).toFixed(0)} KB indirildi`)
}
