// ─── Order export: shared types and field list (client-safe) ───────────────

export type OrderExportField = {
  key: string
  label: string
  group: "core" | "customer" | "financial" | "items" | "shipping" | "time"
}

export type ExportFormat = "csv" | "xlsx" | "xml"

export const ORDER_EXPORT_FIELDS: OrderExportField[] = [
  // Core
  { key: "displayId",    label: "Order No (#)",    group: "core" },
  { key: "id",           label: "Order ID",       group: "core" },
  { key: "status",       label: "Order status",    group: "core" },
  { key: "paymentStatus",label: "Payment status",      group: "core" },
  { key: "channel",      label: "Sales channel",      group: "core" },

  // Customer
  { key: "customerName",  label: "Customer name",      group: "customer" },
  { key: "customerEmail", label: "Email",           group: "customer" },
  { key: "customerPhone", label: "Phone",           group: "customer" },
  { key: "customerType",  label: "Customer type",      group: "customer" },
  { key: "shippingName",  label: "Shipping name",      group: "customer" },
  { key: "shippingAddress","label": "Shipping address",group: "customer" },
  { key: "shippingCity",  label: "City",               group: "customer" },
  { key: "shippingDistrict","label":"District",           group: "customer" },
  { key: "shippingZip",   label: "Postal code",        group: "customer" },
  { key: "billingName",   label: "Billing name",        group: "customer" },
  { key: "billingAddress",label: "Billing address",     group: "customer" },
  { key: "taxOffice",     label: "Tax office",     group: "customer" },
  { key: "taxNumber",     label: "Tax ID",     group: "customer" },

  // Financial
  { key: "totalAmount",         label: "Total amount",          group: "financial" },
  { key: "subtotalAmount",      label: "Subtotal",          group: "financial" },
  { key: "shippingAmount",      label: "Shipping fee",          group: "financial" },
  { key: "discountAmount",      label: "Discount",               group: "financial" },
  { key: "promoCode",           label: "Coupon code",                group: "financial" },
  { key: "paymentType",         label: "Payment type",                group: "financial" },
  { key: "installmentCount",    label: "Installment count",             group: "financial" },
  { key: "installmentTotal",    label: "Installment total",   group: "financial" },

  // Items
  { key: "itemCount",    label: "Item count",        group: "items" },
  { key: "itemsSummary", label: "Items summary",        group: "items" },
  { key: "itemsDetail",  label: "Line-item details (one row per product)", group: "items" },

  // Shipping
  { key: "cargoCompany",   label: "Carrier",   group: "shipping" },
  { key: "trackingNumber", label: "Tracking number",         group: "shipping" },

  // Time
  { key: "createdAt", label: "Order date",        group: "time" },
  { key: "updatedAt", label: "Last updated",        group: "time" },
]

export const ORDER_FIELD_GROUP_LABELS: Record<string, string> = {
  core:    "Core fields",
  customer:  "Customer & address",
  financial: "Financial",
  items:  "Products",
  shipping:    "Shipping",
  time:    "Dates & times",
}
