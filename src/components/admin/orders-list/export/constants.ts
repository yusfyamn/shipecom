import { ORDER_EXPORT_FIELDS, type ExportFormat } from "@/features/orders/export-fields"

export const EXPORT_FORMAT_OPTIONS: { value: ExportFormat; label: string }[] = [
  { value: "xlsx", label: "Excel" },
  { value: "csv", label: "CSV" },
  { value: "xml", label: "XML" },
]

export const DEFAULT_EXPORT_FIELD_KEYS = new Set(
  ORDER_EXPORT_FIELDS.filter(
    (f) => !["itemsDetail", "billingAddress", "billingName", "taxOffice", "taxNumber"].includes(f.key),
  ).map((f) => f.key),
)
