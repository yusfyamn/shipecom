"use client"

import { useEffect, useState } from "react"
import { Loader2, ShoppingBag } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { adminDisplayCurrency } from "@/lib/admin/ui/ui-classes"
import { formatCurrency } from "@/components/admin/order-list/list-display"
import { Input } from "@/components/ui/input"
import { createManualOrderAction, searchSellableAction } from "@/features/orders/actions"
import { sharedCopy as copy } from "@/components/admin/shared/copy"
import type { SellableHit } from "@/server/db/sellable-search"

type Line = SellableHit & { quantity: number }

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

export function AdminCreateOrderDialog({ open, onOpenChange, onCreated }: Props) {
  const [saving, setSaving] = useState(false)
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [query, setQuery] = useState("")
  const [hits, setHits] = useState<SellableHit[]>([])
  const [settledQuery, setSettledQuery] = useState("")
  const [lines, setLines] = useState<Line[]>([])
  const currency = adminDisplayCurrency()

  function reset() {
    setCustomerName("")
    setCustomerEmail("")
    setQuery("")
    setHits([])
    setSettledQuery("")
    setLines([])
  }

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) return
    let cancelled = false
    const handle = setTimeout(() => {
      void searchSellableAction(term).then((next) => {
        if (cancelled) return
        setHits(next)
        setSettledQuery(term)
      })
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(handle)
    }
  }, [query])

  function addHit(hit: SellableHit) {
    if (hit.stockQuantity < 1) return
    setLines((current) => {
      const existing = current.find((line) => line.id === hit.id)
      if (!existing) return [...current, { ...hit, quantity: 1 }]
      return current.map((line) =>
        line.id === hit.id ? { ...line, quantity: Math.min(hit.stockQuantity, line.quantity + 1) } : line,
      )
    })
    setQuery("")
    setHits([])
  }

  const total = lines.reduce((sum, line) => sum + line.unitAmountMinor * line.quantity, 0)

  async function submit() {
    const name = customerName.trim()
    const email = customerEmail.trim()
    if (!name || !email || lines.length === 0) {
      toast.error(copy.manualLinesRequired)
      return
    }
    setSaving(true)
    try {
      const result = await createManualOrderAction({
        customerName: name,
        customerEmail: email,
        lines: lines.map((line) => ({ variantId: line.id, quantity: line.quantity })),
      })
      if (!result.ok) {
        toast.error(
          result.error === "stock" ? copy.notEnoughStock : result.error === "unavailable" ? copy.productUnavailable : copy.manualLinesRequired,
        )
        return
      }
      toast.success(copy.orderCreated)
      reset()
      onOpenChange(false)
      onCreated?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : copy.manualLinesRequired)
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <AdminModal open={open} onClose={() => onOpenChange(false)} size="md">
      <AdminModalHeader
        title={
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="size-4 shrink-0" />
            {copy.manualOrder}
          </span>
        }
        onClose={() => onOpenChange(false)}
      />
      <AdminModalBody>
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-caption-1-medium text-foreground">{copy.customerName}</span>
            <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-caption-1-medium text-foreground">{copy.email}</span>
            <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-caption-1-medium text-foreground">{copy.productSearch}</span>
            <Input
              value={query}
              placeholder={copy.productSearchPlaceholder}
              onChange={(e) => {
                setQuery(e.target.value)
                if (e.target.value.trim().length < 2) setHits([])
              }}
            />
          </label>
          {settledQuery.length >= 2 && settledQuery === query.trim() && hits.length === 0 ? (
            <p className="text-caption-1-regular text-muted-foreground">{copy.noProductMatches}</p>
          ) : null}
          {hits.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {hits.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-body-regular hover:bg-muted disabled:opacity-50"
                    disabled={hit.stockQuantity < 1}
                    onClick={() => addHit(hit)}
                  >
                    <span className="min-w-0 truncate">{hit.title}</span>
                    <span className="shrink-0 text-caption-1-regular text-muted-foreground">
                      {formatCurrency(hit.unitAmountMinor, currency)}
                      {" · "}
                      {hit.stockQuantity < 1 ? copy.outOfStock : copy.inStock(hit.stockQuantity)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {lines.length > 0 ? (
            <ul className="flex flex-col gap-2 border-t border-border/40 pt-3">
              {lines.map((line) => (
                <li key={line.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-body-regular">{line.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Input
                      inputMode="numeric"
                      className="w-16"
                      value={String(line.quantity)}
                      onChange={(e) => {
                        const quantity = Math.min(line.stockQuantity, Math.max(1, parseInt(e.target.value, 10) || 1))
                        setLines((current) => current.map((item) => (item.id === line.id ? { ...item, quantity } : item)))
                      }}
                    />
                    <span className="w-20 text-right text-body-regular tabular-nums">
                      {formatCurrency(line.unitAmountMinor * line.quantity, currency)}
                    </span>
                    <button
                      type="button"
                      className="text-caption-1-medium text-foreground underline"
                      onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}
                    >
                      {copy.removeLine}
                    </button>
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between text-body-semibold">
                <span>{copy.lineTotal}</span>
                <span className="tabular-nums">{formatCurrency(total, currency)}</span>
              </li>
            </ul>
          ) : null}
        </div>
      </AdminModalBody>
      <AdminModalFooter>
        <button type="button" className="admin-modal-cancel" onClick={() => onOpenChange(false)}>
          {copy.cancel}
        </button>
        <button type="button" className={adminSurface.primaryBtnSm} disabled={saving} onClick={() => void submit()}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          {copy.create}
        </button>
      </AdminModalFooter>
    </AdminModal>
  )
}
