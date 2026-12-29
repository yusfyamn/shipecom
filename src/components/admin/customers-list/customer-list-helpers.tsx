import { customerCopy as copy } from "@/features/customers/copy"
import type { AdminCustomerListRow } from "@/features/customers/types"

export function customerDisplayName(c: {
  firstName: string | null
  lastName: string | null
  email: string
}) {
  const name = `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim()
  return name || "Unnamed customer"
}

export type CustomerAuthKind = "guest" | "registered"

export function customerAuthKind(customer: { isCheckoutLead?: boolean }): CustomerAuthKind {
 if (customer.isCheckoutLead) return "guest"
 return "registered"
}

export function customerAuthLabel(customer: { isCheckoutLead?: boolean }): string {
 return customerAuthKind(customer) === "guest" ? "Guest" : "Registered"
}

export function CustomerAuthBadge({
 customer,
}: {
 customer: { isCheckoutLead?: boolean }
}) {
 // Registered is the default, so the list only flags the exception.
 if (customerAuthKind(customer) === "guest") {
 return (
 <span
 className="admin-customer-auth-badge admin-customer-auth-badge--guest"
 title={copy.guestTitle}
 >
 {copy.guest}
 </span>
 )
 }
 return null
}

export type CustomerRow = AdminCustomerListRow
