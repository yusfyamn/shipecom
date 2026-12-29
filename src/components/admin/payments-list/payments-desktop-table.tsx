"use client"

import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import type { PaymentAttemptListItem } from "@/features/payments/types"
import { PaymentsTableRows } from "./payments-table-rows"
import { paymentCopy as copy } from "@/features/payments/copy"

type Props = {
 payments: PaymentAttemptListItem[]
 loading: boolean
 hasActiveFilter: boolean
 onResetFilters: () => void
 onCancel: (id: string) => void
}

export function PaymentsDesktopTable(props: Props) {
  return (
    <div className="hidden lg:block">
      <Table>
        <TableHeader>
          <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
 <TableHead className={cn(adminSurface.tableHeadList)}>{copy.columns.registered}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList)}>{copy.columns.customer}</TableHead>
            <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>
 {copy.columns.status}
 </TableHead>
 <TableHead className={cn(adminSurface.tableHeadList)}>{copy.columns.amount}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg)}>
 {copy.columns.date}
 </TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)} />
 </TableRow>
        </TableHeader>
        <PaymentsTableRows {...props} />
      </Table>
    </div>
  )
}
