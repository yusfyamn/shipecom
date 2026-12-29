"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { Input } from "@/components/ui/input"
import { Sheet } from "@/components/ui/sheet"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { minorFactor } from "@/config/currency"
import { getAdminCurrencyCode } from "@/config/store"
import { cn, formatPrice } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { bulkProductBarcodeAction, bulkProductPriceAction, bulkProductStockAction } from "@/features/catalog/products/product-transfer-actions"
import { ApplyButton, Change, numberOf, ProductLine, SheetShell, ValueField } from "@/components/admin/catalog/products/list/bulk-sheet-shell"
import type { ProductRow } from "@/components/admin/catalog/products/list/types"

const copy = catalogCopy.products

type PriceMode = "percent" | "fixed" | "set"

export function BulkPriceSheet({ open, products, onOpenChange, onApplied }: {
 open: boolean
 products: ProductRow[]
 onOpenChange: (open: boolean) => void
 onApplied: () => void
}) {
 const [target, setTarget] = useState("sale")
 const [mode, setMode] = useState<PriceMode>("percent")
 const [direction, setDirection] = useState("up")
 const [value, setValue] = useState("")
 const [busy, setBusy] = useState(false)
 const [confirm, setConfirm] = useState(false)
 const amount = numberOf(value)
 const signed = direction === "down" ? -Math.abs(amount) : amount

 const currency = getAdminCurrencyCode()
 const rows = useMemo(() => {
 const factor = minorFactor(currency)
 return products.map((product) => {
 const currentMinor = target === "compare" ? product.compareAtAmountMinor ?? 0 : product.priceAmountMinor
 const current = currentMinor / factor
 const next = Number.isNaN(amount)
 ? current
 : mode === "set"
 ? Math.max(0, amount)
 : mode === "percent"
 ? Math.max(0, current * (1 + signed / 100))
 : Math.max(0, current + signed)
 const nextMinor = Math.round(next * factor)
 return { product, currentMinor, nextMinor, changed: nextMinor !== currentMinor }
 })
 }, [products, target, mode, amount, signed, currency])

 const changed = rows.filter((row) => row.changed)

 async function apply() {
 setBusy(true)
 const result = await bulkProductPriceAction(
 changed.map((row) => row.product.id),
 target === "compare" ? "compare" : "sale",
 mode,
 mode === "set" ? amount : signed,
 )
 setBusy(false)
 setConfirm(false)
 setValue("")
 onOpenChange(false)
 toast.success(copy.priceApplied(result.count))
 onApplied()
 }

 return (
 <>
 <Sheet open={open} onOpenChange={onOpenChange}>
 <SheetShell
 title={copy.bulkPrice}
 count={products.length}
 footer={<ApplyButton count={changed.length} busy={busy} disabled={busy || Number.isNaN(amount)} onApply={() => setConfirm(true)} />}
 >
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkPrice} value={target} onChange={setTarget} options={[
 { value: "sale", label: copy.priceSale },
 { value: "compare", label: copy.priceCompare },
 ]} />
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkPrice} value={mode} onChange={(next) => setMode(next as PriceMode)} options={[
 { value: "percent", label: copy.pricePercent },
 { value: "fixed", label: copy.priceFixed },
 { value: "set", label: copy.priceSet },
 ]} />
 {mode === "set" ? null : (
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkPrice} value={direction} onChange={setDirection} options={[
 { value: "up", label: mode === "percent" ? copy.priceUp : copy.stockIn },
 { value: "down", label: mode === "percent" ? copy.priceDown : copy.stockOut },
 ]} />
 )}
 <ValueField value={value} onChange={setValue} prefix={mode === "fixed" || mode === "set" ? currency.toUpperCase() : undefined} suffix={mode === "percent" ? "%" : undefined} placeholder={mode === "set" ? "25.00" : "10"} />
 <ul className="flex flex-col gap-2">
 {rows.map((row) => (
 <ProductLine
 key={row.product.id}
 product={row.product}
 aside={row.changed ? <Change from={formatPrice(row.currentMinor)} to={formatPrice(row.nextMinor)} /> : <span className="text-caption-2-regular text-muted-foreground">{formatPrice(row.currentMinor)}</span>}
 />
 ))}
 </ul>
 {Number.isNaN(amount) || changed.length > 0 ? null : <p className="text-caption-1-regular text-muted-foreground">{copy.unchanged}</p>}
 </SheetShell>
 </Sheet>
 <AdminConfirmDialog open={confirm} title={copy.bulkPrice} description={copy.priceConfirm(changed.length)} confirmLabel={copy.apply} cancelLabel={copy.cancel} loading={busy} onConfirm={() => void apply()} onCancel={() => setConfirm(false)} />
 </>
 )
}

export function BulkStockSheet({ open, products, onOpenChange, onApplied }: {
 open: boolean
 products: ProductRow[]
 onOpenChange: (open: boolean) => void
 onApplied: () => void
}) {
 const [mode, setMode] = useState("adjust")
 const [direction, setDirection] = useState("in")
 const [value, setValue] = useState("")
 const [busy, setBusy] = useState(false)
 const [confirm, setConfirm] = useState(false)
 const amount = numberOf(value)
 const signed = direction === "out" ? -Math.abs(amount) : amount

 const rows = useMemo(() => products.map((product) => {
 const next = Number.isNaN(amount)
 ? product.stockQuantity
 : Math.max(0, Math.round(mode === "set" ? amount : product.stockQuantity + signed))
 return { product, next, changed: next !== product.stockQuantity }
 }), [products, mode, amount, signed])

 const changed = rows.filter((row) => row.changed)

 async function apply() {
 setBusy(true)
 const result = await bulkProductStockAction(
 changed.map((row) => row.product.id),
 mode === "set" ? "set" : "fixed",
 mode === "set" ? amount : signed,
 )
 setBusy(false)
 setConfirm(false)
 setValue("")
 onOpenChange(false)
 toast.success(copy.stockApplied(result.count))
 onApplied()
 }

 return (
 <>
 <Sheet open={open} onOpenChange={onOpenChange}>
 <SheetShell
 title={copy.bulkStock}
 count={products.length}
 footer={<ApplyButton count={changed.length} busy={busy} disabled={busy || Number.isNaN(amount)} onApply={() => setConfirm(true)} />}
 >
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkStock} value={mode} onChange={setMode} options={[
 { value: "adjust", label: copy.stockAdd },
 { value: "set", label: copy.stockSet },
 ]} />
 {mode === "set" ? null : (
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkStock} value={direction} onChange={setDirection} options={[
 { value: "in", label: copy.stockIn },
 { value: "out", label: copy.stockOut },
 ]} />
 )}
 <ValueField value={value} onChange={setValue} suffix={copy.units} placeholder={mode === "set" ? "50" : "10"} />
 <ul className="flex flex-col gap-2">
 {rows.map((row) => (
 <ProductLine
 key={row.product.id}
 product={row.product}
 aside={row.changed ? <Change from={String(row.product.stockQuantity)} to={String(row.next)} /> : <span className="text-caption-2-regular text-muted-foreground">{row.product.stockQuantity}</span>}
 />
 ))}
 </ul>
 {Number.isNaN(amount) || changed.length > 0 ? null : <p className="text-caption-1-regular text-muted-foreground">{copy.unchanged}</p>}
 </SheetShell>
 </Sheet>
 <AdminConfirmDialog open={confirm} title={copy.bulkStock} description={copy.stockConfirm(changed.length)} confirmLabel={copy.apply} cancelLabel={copy.cancel} loading={busy} onConfirm={() => void apply()} onCancel={() => setConfirm(false)} />
 </>
 )
}

export function BulkBarcodeSheet({ open, products, onOpenChange, onApplied }: {
 open: boolean
 products: ProductRow[]
 onOpenChange: (open: boolean) => void
 onApplied: () => void
}) {
 const [drafts, setDrafts] = useState<Record<string, string>>({})
 const [start, setStart] = useState("")
 const [fill, setFill] = useState("missing")
 const [busy, setBusy] = useState(false)
 const [confirm, setConfirm] = useState(false)

 const valueOf = (product: ProductRow) => drafts[product.id] ?? product.barcode ?? ""
 const updates = products.flatMap((product) => {
 const barcode = valueOf(product).trim()
 return barcode && barcode !== (product.barcode ?? "") ? [{ id: product.id, barcode }] : []
 })

 function generate() {
 if (!/^\d+$/.test(start.trim())) {
 toast.error(copy.barcodeStartInvalid)
 return
 }
 const from = Number(start.trim())
 const next = { ...drafts }
 let offset = 0
 for (const product of products) {
 if (fill === "missing" && (next[product.id]?.trim() || product.barcode)) continue
 next[product.id] = String(from + offset)
 offset += 1
 }
 setDrafts(next)
 }

 async function apply() {
 setBusy(true)
 const result = await bulkProductBarcodeAction(updates)
 setBusy(false)
 setConfirm(false)
 setDrafts({})
 onOpenChange(false)
 toast.success(copy.barcodeApplied(result.count))
 onApplied()
 }

 return (
 <>
 <Sheet open={open} onOpenChange={onOpenChange}>
 <SheetShell
 title={copy.bulkBarcode}
 count={products.length}
 footer={<ApplyButton count={updates.length} busy={busy} disabled={busy} onApply={() => setConfirm(true)} />}
 >
 <AdminSegmentedControl fullWidth size="sm" aria-label={copy.bulkBarcode} value={fill} onChange={setFill} options={[
 { value: "missing", label: copy.barcodeFill },
 { value: "all", label: copy.barcodeReplace },
 ]} />
 <div className="flex gap-2">
 <Input className="h-9 font-mono" value={start} inputMode="numeric" placeholder="8690000000001" aria-label={copy.barcode} onChange={(event) => setStart(event.target.value)} />
 <button type="button" className={cn(adminSurface.secondaryBtnSm, "shrink-0")} onClick={generate}>{copy.generate}</button>
 </div>
 <ul className="flex flex-col gap-2">
 {products.map((product) => (
 <li key={product.id}>
 <span className="flex items-center gap-2.5">
 {product.thumbnailUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={product.thumbnailUrl} alt="" className="h-9 aspect-[3/4] w-auto shrink-0 rounded-md border border-border object-cover" />
 ) : null}
 <span className="min-w-0 flex-1">
 <span className="block truncate text-caption-1-medium">{product.title}</span>
 <span className="block truncate font-mono text-caption-2-regular text-muted-foreground">
 {product.barcode ?? copy.barcodeMissing}
 </span>
 </span>
 </span>
 <Input
 className="h-9 font-mono"
 value={valueOf(product)}
 placeholder={copy.barcode}
 aria-label={product.title}
 onChange={(event) => setDrafts((current) => ({ ...current, [product.id]: event.target.value }))}
 />
 </li>
 ))}
 </ul>
 </SheetShell>
 </Sheet>
 <AdminConfirmDialog open={confirm} title={copy.bulkBarcode} description={copy.barcodeConfirm(updates.length)} confirmLabel={copy.save} cancelLabel={copy.cancel} loading={busy} onConfirm={() => void apply()} onCancel={() => setConfirm(false)} />
 </>
 )
}
