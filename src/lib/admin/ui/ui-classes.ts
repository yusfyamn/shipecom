import { getAdminCurrencyCode, getDefaultAdminCurrency } from "@/config/store"
/**
 * Admin layout class names — visual style `src/styles/admin/` (form-fields, list-toolbar, …).
 * Layout only/width classes live here; border/radius/ring do not add.
 */
/** Width comes from `admin-list-toolbar-search-row` (lg:max-w-xs), same as orders list. */
export const adminSearchFieldClass = "admin-search-field min-w-0 w-full max-w-none"

export const adminFilterFieldLabelClass = "text-caption-2-medium leading-[1.35] text-muted-foreground"

/** Filter input/select — admin/form-fields.css */
export const adminFilterControlClass = "w-full"

export function adminDisplayCurrency(): string {
  if (typeof document !== "undefined") {
    return getAdminCurrencyCode().toUpperCase()
  }
  return getDefaultAdminCurrency().toUpperCase()
}

export { adminSurface } from "@/lib/admin/ui/surface-classes"