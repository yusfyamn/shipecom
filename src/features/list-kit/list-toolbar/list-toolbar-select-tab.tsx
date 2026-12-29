"use client"

import { AdminTab } from "@/components/admin/shared/admin-surface"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { MousePointerClick } from "@/lib/admin/icons"

type Props = {
  selectMode: boolean
  disabled?: boolean
  onToggle: () => void
  ariaLabelSelect?: string
  ariaLabelCancel?: string
}

/** List toolbar — bulk row selection toggle (orders-style). */
export function ListToolbarSelectTab({
  selectMode,
  disabled,
  onToggle,
  ariaLabelSelect = "Select rows",
  ariaLabelCancel = "Cancel selection",
}: Props) {
  return (
    <AdminTab
      active={selectMode}
      disabled={disabled}
      className="admin-tab--list-toolbar"
      aria-label={selectMode ? ariaLabelCancel : ariaLabelSelect}
      onClick={onToggle}
    >
      <AdminIcon icon={MousePointerClick} size="sm" aria-hidden />
      {selectMode ? "Cancel" : "Select"}
    </AdminTab>
  )
}
