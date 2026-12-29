"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { catalogStore } from "@/server/db/catalog/catalog-store"

/** A review stays hidden until it is approved, and a rejected one leaves the storefront. */
export async function setReviewStatusAction(ids: string[], status: "approved" | "rejected") {
 await requirePermission("marketing")
 const count = await catalogStore.setReviewStatus(ids, status)
 revalidatePath(adminRoutes.reviews)
 return { ok: true as const, count }
}
