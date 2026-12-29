"use client"

import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import {
  ORDER_EXPORT_FIELDS,
  ORDER_FIELD_GROUP_LABELS,
  type OrderExportField,
} from "@/features/orders/export-fields"

type Props = {
  selectedFields: Set<string>
  onToggle: (key: string) => void
}

export function ExportFieldPicker({ selectedFields, onToggle }: Props) {
  const groups = ORDER_EXPORT_FIELDS.reduce<Record<string, OrderExportField[]>>((acc, f) => {
    if (!acc[f.group]) acc[f.group] = []
    acc[f.group]!.push(f)
    return acc
  }, {})

  return (
    <div className="space-y-4">
      {Object.entries(groups).map(([groupName, fields]) => {
        const groupLabel = ORDER_FIELD_GROUP_LABELS[groupName] ?? groupName
        return (
          <div key={groupName}>
            <p className="mb-1 text-caption-2-medium uppercase leading-4 tracking-wider text-muted-foreground">
              {groupLabel}
            </p>
            <div className="grid grid-cols-2 gap-x-8">
              {fields.map((f) => {
                const on = selectedFields.has(f.key)
                return (
                  <button
                    key={f.key}
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-2 py-1.5 text-left"
                    onClick={() => onToggle(f.key)}
                  >
                    <AdminSelectBox checked={on} />
                    <span className="min-w-0 truncate py-px text-body-2-regular leading-snug">{f.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
