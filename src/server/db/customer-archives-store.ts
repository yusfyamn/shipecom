import { requirePermission } from "@/server/auth/permissions"
import { archiveAggregate } from "./customer-archives"

export const customerArchivesStore = {
 /** Hide a list row. See `archiveAggregate` for which store the id lands in. */
 async archiveAggregate(aggregateId: string, at: string) {
 await requirePermission("customers")
 await archiveAggregate(aggregateId, at)
 },
}
