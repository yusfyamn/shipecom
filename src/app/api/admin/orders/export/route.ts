import { exportFieldValue, listOrdersForExport } from "@/features/orders/list-export"
import { requirePermission } from "@/server/auth/permissions"
import { ORDER_EXPORT_FIELDS } from "@/features/orders/export-fields"

export async function GET(request: Request) {
  await requirePermission("orders")
  const url = new URL(request.url)
  const format = url.searchParams.get("format") ?? "csv"
  const fieldsParam = url.searchParams.get("fields") ?? ""
  const keys = fieldsParam
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean)
  const fieldDefs = keys.length
    ? ORDER_EXPORT_FIELDS.filter((f) => keys.includes(f.key))
    : ORDER_EXPORT_FIELDS.filter((f) =>
        ["displayId", "customerName", "customerEmail", "status", "paymentStatus", "totalAmount", "createdAt"].includes(
          f.key,
        ),
      )

  const ids = url.searchParams.get("ids")?.split(",").filter(Boolean)
  const rows = await listOrdersForExport({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    dateFrom: url.searchParams.get("dateFrom") ?? undefined,
    dateTo: url.searchParams.get("dateTo") ?? undefined,
    ids,
  })

  const header = fieldDefs.map((f) => f.label)
  const lines = rows.map((row) =>
    fieldDefs
      .map((f) => {
        const value = exportFieldValue(row, f.key)
        return `"${value.replace(/"/g, '""')}"`
      })
      .join(","),
  )
  const csv = [header.map((h) => `"${h.replace(/"/g, '""')}"`).join(","), ...lines].join("\n")

  const ext = format === "xml" ? "xml" : format === "xlsx" ? "xlsx" : "csv"
  const body =
    format === "xml"
      ? `<?xml version="1.0"?><orders>${rows
          .map(
            (row) =>
              `<order>${fieldDefs
                .map((f) => `<${f.key}>${exportFieldValue(row, f.key)}</${f.key}>`)
                .join("")}</order>`,
          )
          .join("")}</orders>`
      : csv

  const mime =
    format === "xml" ? "application/xml" : format === "xlsx" ? "application/vnd.ms-excel" : "text/csv"

  return new Response(body, {
    headers: {
      "Content-Type": `${mime}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="shipecom-orders.${ext}"`,
    },
  })
}
