import { minorToMajor, majorToMinor } from "@/config/currency"
import type { ProductTransferInput, ProductTransferRow } from "@/server/db/catalog/catalog-products-bulk"

/** Column order of the spreadsheet. Labels are what the file shows. */
export const PRODUCT_TRANSFER_COLUMNS = [
 { key: "handle", label: "Handle" },
 { key: "title", label: "Title" },
 { key: "status", label: "Status" },
 { key: "sku", label: "SKU" },
 { key: "barcode", label: "Barcode" },
 { key: "price", label: "Price" },
 { key: "compareAt", label: "Compare at price" },
 { key: "stock", label: "Stock" },
 { key: "brand", label: "Brand" },
 { key: "category", label: "Category" },
 { key: "description", label: "Description" },
] as const

type ColumnKey = (typeof PRODUCT_TRANSFER_COLUMNS)[number]["key"]

function cell(value: string): string {
 return `"${value.replace(/"/g, '""')}"`
}

function columnValue(row: ProductTransferRow, key: ColumnKey, currency: string): string {
 switch (key) {
 case "price":
 return row.priceAmountMinor == null ? "" : minorToMajor(row.priceAmountMinor, currency)
 case "compareAt":
 return row.compareAtAmountMinor == null ? "" : minorToMajor(row.compareAtAmountMinor, currency)
 case "stock":
 return String(row.stockQuantity)
 case "category":
 return row.categoryName ?? ""
 default:
 return row[key] ?? ""
 }
}

export function productsToCsv(rows: ProductTransferRow[], currency: string): string {
 const header = PRODUCT_TRANSFER_COLUMNS.map((column) => cell(column.label)).join(",")
 const lines = rows.map((row) =>
 PRODUCT_TRANSFER_COLUMNS.map((column) => cell(columnValue(row, column.key, currency))).join(","),
 )
 return [header, ...lines].join("\n")
}

/** Split one CSV line, keeping commas inside quotes. */
function splitLine(line: string): string[] {
 const cells: string[] = []
 let current = ""
 let quoted = false
 for (let index = 0; index < line.length; index += 1) {
 const char = line[index]
 if (quoted) {
 if (char === '"' && line[index + 1] === '"') {
 current += '"'
 index += 1
 } else if (char === '"') {
 quoted = false
 } else {
 current += char
 }
 } else if (char === '"') {
 quoted = true
 } else if (char === ",") {
 cells.push(current)
 current = ""
 } else {
 current += char
 }
 }
 cells.push(current)
 return cells
}

function numberOf(value: string | undefined): number {
 const parsed = Number((value ?? "").trim().replace(",", "."))
 return Number.isFinite(parsed) ? parsed : 0
}

export type ParsedProductRow = { row: ProductTransferInput; categoryName: string }

/**
 * Turn a CSV back into product rows. Unknown category names come back as names
 * so the caller can resolve them; rows without a title and handle are skipped.
 */
export function csvToProducts(csv: string, currency: string): ParsedProductRow[] {
 const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim())
 const [header, ...body] = lines
 if (!header) return []
 const labels = splitLine(header).map((label) => label.trim().toLowerCase())
 const indexOf = (key: ColumnKey) => {
 const column = PRODUCT_TRANSFER_COLUMNS.find((item) => item.key === key)
 return column ? labels.indexOf(column.label.toLowerCase()) : -1
 }
 return body.flatMap((line) => {
 const cells = splitLine(line)
 const value = (key: ColumnKey) => {
 const index = indexOf(key)
 return index >= 0 ? (cells[index] ?? "").trim() : ""
 }
 const title = value("title")
 const handle = value("handle")
 if (!title || !handle) return []
 const status = value("status") === "published" ? "published" : "draft"
 const compareAt = value("compareAt")
 return [
 {
 row: {
 title,
 handle,
 status,
 sku: value("sku") || null,
 barcode: value("barcode") || null,
 priceAmountMinor: majorToMinor(value("price"), currency),
 compareAtAmountMinor: compareAt ? majorToMinor(compareAt, currency) : null,
 stockQuantity: Math.max(0, Math.round(numberOf(value("stock")))),
 brand: value("brand"),
 categoryId: null,
 description: value("description"),
 shortDescription: "",
 },
 categoryName: value("category"),
 },
 ]
 })
}
