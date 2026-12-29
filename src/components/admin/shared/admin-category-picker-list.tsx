"use client"

import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export type AdminCategoryPickerOption = {
  id: string
  label: string
  depth: number
}

type AdminCategoryPickerListProps = {
  options: readonly AdminCategoryPickerOption[]
  selectionMode: "single" | "multiple"
  selectedIds: string | readonly string[]
  onToggle: (id: string, checked: boolean) => void
  /** Dropdown menu inside — while scrolling prevents dismiss */
  surface?: "field" | "menu"
  className?: string
  listClassName?: string
}

export function AdminCategoryPickerList({
  options,
  selectionMode,
  selectedIds,
  onToggle,
  surface = "field",
  className,
  listClassName = "max-h-64",
}: AdminCategoryPickerListProps) {
  const isSelected = (id: string) =>
    selectionMode === "single"
      ? selectedIds === id
      : (selectedIds as readonly string[]).includes(id)

  const rowLabel = (option: AdminCategoryPickerOption, checked: boolean) => (
    <>
      <AdminSelectBox checked={checked} />
      {option.depth > 0 ? (
        <span className="text-muted-foreground/70" aria-hidden>›</span>
      ) : null}
      <span
        className={cn(
          "min-w-0 truncate text-body-regular",
          option.depth === 0 && "font-medium"
        )}
        title={option.label}
      >
        {option.label}
      </span>
    </>
  )

  const listBody = options.map((option) => {
    const checked = isSelected(option.id)
    const padLeft = 12 + option.depth * 16

    if (surface === "menu") {
      return (
        <DropdownMenuCheckboxItem
          key={option.id}
          checked={checked}
          closeOnClick={false}
          onCheckedChange={(next) => {
            if (selectionMode === "single") {
              if (next) onToggle(option.id, true)
              return
            }
            onToggle(option.id, next)
          }}
          className={cn(
            "gap-2 rounded-none py-1.5 pr-1.5 text-[13px]",
            "focus:bg-[var(--bg-base-hover)] data-highlighted:bg-[var(--bg-base-hover)]",
            "[&_[data-slot=dropdown-menu-checkbox-item-indicator]]:hidden"
          )}
          style={{ paddingLeft: padLeft }}
        >
          {rowLabel(option, checked)}
        </DropdownMenuCheckboxItem>
      )
    }

    return (
      <button
        key={option.id}
        type="button"
        onClick={() => {
          if (selectionMode === "single") {
            onToggle(option.id, true)
            return
          }
          onToggle(option.id, !checked)
        }}
        className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-[var(--bg-base-hover)]"
        style={{ paddingLeft: padLeft }}
        aria-pressed={checked}
      >
        {rowLabel(option, checked)}
      </button>
    )
  })

  const scrollClass = cn(
    "overflow-y-auto overscroll-contain py-1",
    listClassName
  )

  if (surface === "menu") {
    return (
      <div
        className={cn("overflow-hidden rounded-lg border", className)}
        style={{ backgroundColor: "var(--bg-field)", borderColor: "var(--border-base)" }}
        data-admin-scroll-dismiss-ignore
      >
        <div className={scrollClass} data-admin-scroll-dismiss-ignore>{listBody}</div>
      </div>
    )
  }

  return (
    <div
      className={cn("overflow-hidden rounded-lg border", className)}
      style={{ backgroundColor: "var(--bg-field)", borderColor: "var(--border-base)" }}
    >
      <div className={scrollClass} data-admin-scroll-dismiss-ignore>
        {listBody}
      </div>
    </div>
  )
}
