"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Archive, MoreHorizontal, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { OrderFulfillmentListLabel } from "@/components/admin/shared/admin-order-status-badge"
import { formatCurrency, formatDateTime } from "@/components/admin/shared/order-list-helpers"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { formatRelativeTime } from "@/lib/admin/format/format-relative-time"
import type { AdminCustomerDetail as CustomerDetail } from "@/features/customers/detail-types"
import { archiveCustomerAction, deleteCustomerAction } from "@/features/customers/actions"
import {
 AdminListDetailRow,
 AdminListExpandedBlock,
 listDetailType,
} from "@/components/admin/shared/admin-list-expanded"
import { FormSection } from "@/components/admin/catalog/products/form/section"
import { customerAuthLabel, customerDisplayName } from "@/components/admin/customers-list/customer-list-helpers"
import { customerCopy as copy } from "@/features/customers/copy"

function paymentLabel(status: string): string {
 if (status === "captured" || status === "paid") return copy.payment.paid
 if (status === "refunded") return copy.payment.refunded
 if (status === "pending" || status === "awaiting") return copy.payment.awaiting
 return status
}

export function AdminCustomerDetail({ detail }: { detail: CustomerDetail }) {
 const router = useRouter()
 const [confirm, setConfirm] = useState<"archive" | "delete" | null>(null)
 const [busy, setBusy] = useState(false)
 const customer = detail.customer
 const name = customerDisplayName(customer)
 useAdminCrumb(name)
 const marketing = customer.marketingOptIn

 async function confirmAction() {
 setBusy(true)
 const result = confirm === "delete"
 ? await deleteCustomerAction(customer.id)
 : await archiveCustomerAction(customer.id)
 setBusy(false)
 if (!result.ok) {
 toast.error(confirm === "delete" ? copy.deleteFailed : copy.archiveFailed)
 return
 }
 toast.success(confirm === "delete" ? copy.deleted : copy.archived)
 router.push(adminRoutes.customers)
 }

 return (
 <div className="flex min-w-0 flex-1 flex-col gap-5">
 <div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
 <div className="flex min-w-0 flex-col gap-3">
 <FormSection title={copy.orders(detail.orders.length)}>
 {detail.orders.length === 0 ? (
 <p className={`${listDetailType.bodyMuted} italic`}>{copy.noOrders}</p>
 ) : (
 <div className={adminSurface.list}>
 {detail.orders.map((order) => (
 <div
 key={order.id}
 className="flex items-center justify-between gap-3 border-b border-[var(--card-border)] py-2.5 last:border-b-0 first:pt-0 last:pb-0"
 >
 <div className="flex min-w-0 items-center gap-2.5">
 <a
 href={adminRoutes.orderDetail(order.id)}
 className="admin-order-no shrink-0 tabular-nums underline-offset-2 hover:underline"
 >
 #{order.displayId ?? order.id.slice(0, 8)}
 </a>
 <OrderFulfillmentListLabel status={order.status} />
 <span className={listDetailType.meta}>{paymentLabel(order.paymentStatus)}</span>
 </div>
 <div className="shrink-0 text-right">
 <p className={listDetailType.primarySemibold}>{formatCurrency(order.totalAmount, order.currencyCode)}</p>
 <p className={listDetailType.meta} title={formatDateTime(order.createdAt)}>
 {formatRelativeTime(order.createdAt)}
 </p>
 </div>
 </div>
 ))}
 </div>
 )}
 </FormSection>

 {detail.addresses.length > 0 ? (
 <FormSection title={copy.addresses(detail.addresses.length)}>
 <ul className={adminSurface.list}>
 {detail.addresses.map((addr) => (
 <li key={addr.id} className="border-b border-[var(--card-border)] py-2.5 last:border-b-0">
 <p className={listDetailType.primaryMedium}>
 {addr.firstName} {addr.lastName}
 {addr.isDefaultShipping ? copy.defaultShipping : null}
 </p>
 <p className={listDetailType.bodyMuted}>
 {[addr.address1, addr.address2, addr.city, addr.province, addr.postalCode, addr.countryCode]
 .filter(Boolean)
 .join(", ")}
 </p>
 </li>
 ))}
 </ul>
 </FormSection>
 ) : null}
 </div>

 <div className="flex min-w-0 w-full flex-col gap-3">
 <FormSection
 title={copy.summary}
 action={
 <DropdownMenu>
 <DropdownMenuTrigger className={cn(adminSurface.outlineBtnSm, "admin-btn-outline--icon")} aria-label={copy.archive}>
 <MoreHorizontal className="size-4" />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" sideOffset={6} className="w-44 p-1">
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={busy} onClick={() => setConfirm("archive")}>
 <Archive className="size-3.5" />
 {copy.archive}
 </DropdownMenuItem>
 <DropdownMenuItem variant="destructive" className="gap-2.5 text-[13px]" disabled={busy} onClick={() => setConfirm("delete")}>
 <Trash2 className="size-3.5" />
 {copy.delete}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 }
 >
 <dl>
 <AdminListDetailRow label={copy.ordersLabel} value={detail.stats.ordersCount.toLocaleString("en-US")} />
 <AdminListDetailRow label={copy.totalSpent} value={formatCurrency(detail.stats.totalSpent, detail.stats.currencyCode ?? undefined)} />
 <AdminListDetailRow label={copy.created} value={formatDateTime(customer.createdAt)} />
 </dl>
 </FormSection>

 <AdminListExpandedBlock title={copy.account}>
 <dl>
 <AdminListDetailRow label={copy.customerId} value={customer.id} mono />
 {customer.email?.trim() ? <AdminListDetailRow label={copy.email} value={customer.email} /> : null}
 {customer.firstName?.trim() ? <AdminListDetailRow label={copy.firstName} value={customer.firstName} /> : null}
 {customer.lastName?.trim() ? <AdminListDetailRow label={copy.lastName} value={customer.lastName} /> : null}
 <AdminListDetailRow label={copy.phone} value={customer.phone?.trim() ? customer.phone : "—"} />
 <AdminListDetailRow label={copy.signIn} value={customerAuthLabel(customer)} />
 {customer.isCheckoutLead ? null : (
 <>
 <AdminListDetailRow
 label={copy.passwordReset}
 value={
 customer.hasPendingPasswordReset
 ? copy.resetActive(customer.passwordResetExpiresAt ? formatDateTime(customer.passwordResetExpiresAt) : null)
 : copy.resetNone
 }
 />
 <AdminListDetailRow label={copy.campaignEmail} value={marketing ? copy.optedIn : copy.optedOut} />
 </>
 )}
 </dl>
 </AdminListExpandedBlock>
 </div>
 </div>

 <AdminConfirmDialog
 open={confirm !== null}
 title={confirm === "delete" ? copy.deleteTitle : copy.archiveTitle}
 description={confirm === "delete" ? copy.deleteDescription : copy.archiveDescription}
 confirmLabel={confirm === "delete" ? copy.delete : copy.archive}
 cancelLabel={copy.cancel}
 variant={confirm === "delete" ? "danger" : "warning"}
 loading={busy}
 onConfirm={() => void confirmAction()}
 onCancel={() => setConfirm(null)}
 />
 </div>
 )
}
