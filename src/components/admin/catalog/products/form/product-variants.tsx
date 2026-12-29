"use client"

import { SlidersHorizontal as SlidersHorizontalIcon } from "lucide-react"
import { Plus, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductVariant } from "@/features/catalog/products/product-form-model"
import { FormSection } from "@/components/admin/catalog/products/form/section"

const copy = catalogCopy.products

export function ProductVariantsSection({
  variants,
  onChange,
}: {
  variants: ProductVariant[]
  onChange: (variants: ProductVariant[]) => void
}) {
  function patch(index: number, change: Partial<ProductVariant>) {
    onChange(variants.map((variant, i) => (i === index ? { ...variant, ...change } : variant)))
  }

  const axes = variants[0]?.options.map(o => o.title) ?? copy.options.defaults
  function changeAxis(index: number, title: string | null) {
    onChange(variants.map(row => ({
      ...row,
      options: title === null ? row.options.filter((_, i) => i !== index)
        : row.options.map((option, i) => i === index ? { ...option, title } : option),
    })))
  }
  const style = { gridTemplateColumns: `repeat(${axes.length}, minmax(9rem, 1fr)) 7rem 6rem 2rem` }
  return (
    <FormSection icon={SlidersHorizontalIcon} title={copy.sections.options} action={
      <div className="flex flex-wrap gap-2">
        {variants.length > 0 && axes.length < 8 && (
          <button type="button" className={adminSurface.outlineBtnSm}
            onClick={() => onChange(variants.map(v => ({ ...v, options: [...v.options, { title: "", value: "" }] })))}>
            {copy.options.addAxis}
          </button>
        )}
        <button type="button" className={adminSurface.outlineBtnSm}
          onClick={() => onChange([...variants, { id: "", options: axes.map(title => ({ title, value: "" })), price: "", stock: "0" }])}>
          <Plus className="size-3.5" />{copy.options.add}
        </button>
      </div>
    }>
      {variants.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-border bg-(--bg-base) py-6 text-center">
          <p className="text-body-regular text-muted-foreground">{copy.options.empty}</p>
          <p className="text-caption-1-regular text-muted-foreground">{copy.options.emptyHint}</p>
        </div>
      ) : (
        <ul className="flex max-h-[32rem] flex-col gap-2 overflow-auto">
          <li style={style} className="sticky top-0 z-10 grid items-center gap-2 bg-(--bg-base) py-2 text-xs">
            {axes.map((title, i) => (
              <div key={i} className="flex items-center gap-1">
                <Input value={title} maxLength={80} aria-label={copy.options.axis + " " + (i+1)}
                  placeholder={copy.options.axis} onChange={e => changeAxis(i, e.target.value)} />
                {axes.length > 1 && <button type="button" aria-label={copy.options.removeAxis + " " + title}
                  onClick={() => changeAxis(i, null)}><Trash2 className="size-3.5" /></button>}
              </div>
            ))}
            <span>{copy.fields.price}</span><span>{copy.fields.stock}</span>
          </li>
          {variants.map((variant, index) => (
            <li key={index} style={style} className="grid items-center gap-2">
              {variant.options.map((option, i) => (
                <Input key={i} aria-label={option.title} placeholder={option.title} value={option.value}
                  onChange={e => patch(index, { options: variant.options.map((o,j) => j === i ? { ...o, value: e.target.value } : o) })} />
              ))}
              <Input
                aria-label={copy.fields.price}
                placeholder={copy.fields.price}
                inputMode="decimal"
                value={variant.price}
                onChange={(event) => patch(index, { price: event.target.value })}
              />
              <Input
                aria-label={copy.fields.stock}
                placeholder={copy.fields.stock}
                inputMode="numeric"
                value={variant.stock}
                onChange={(event) => patch(index, { stock: event.target.value })}
              />
              <button
                type="button"
                aria-label={copy.options.remove}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={() => onChange(variants.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </FormSection>
  )
}
