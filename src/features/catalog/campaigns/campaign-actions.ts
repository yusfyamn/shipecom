"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { majorToMinor } from "@/config/currency"
import { campaignStore, type CampaignInput } from "@/server/db/catalog/catalog-campaigns"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import type { TaxonomyResult } from "@/features/catalog/collections/actions"

export type CampaignActionResult = { ok: true; id: string } | { ok: false; error: string }

function clean(value: FormDataEntryValue | null, max = 120): string {
 return typeof value === "string" ? value.trim().slice(0, max) : ""
}

/** A date input comes in as "YYYY-MM-DD"; store it as the start of that UTC day. */
function dayStart(value: string): string | null {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
 return new Date(`${value}T00:00:00.000Z`).toISOString()
}

const scopes = ["order", "products", "collection"] as const
const methods = ["percent", "fixed", "amount_off", "buy_x_get_y"] as const

/** A whole number above zero, or null when the field was left empty. */
function positiveInt(raw: string): number | null | "invalid" {
  if (!raw) return null
  const value = Number(raw)
  return Number.isInteger(value) && value > 0 ? value : "invalid"
}

/** Automatic campaigns have no code the customer types, but the column is unique, so one is derived. */
function codeFromName(name: string): string {
  const base = name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16) || "AUTO"
  return `${base}${crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase()}`
}

function readInput(formData: FormData, currency: string): CampaignInput | { error: string } {
 const money = (value: number) => majorToMinor(String(value), currency)
  const application = clean(formData.get("application"), 20) === "automatic" ? "automatic" : "code"
  const name = clean(formData.get("name"))
  const typed = clean(formData.get("code"), 60).toUpperCase().replace(/[^A-Z0-9]/g, "")
  if (application === "code" && !typed) return { error: "A code is required." }
  const code = typed || codeFromName(name)

  const methodValue = clean(formData.get("method"), 20)
  const method = methods.find((entry) => entry === methodValue) ?? "percent"
  const rawValue = Number(clean(formData.get("value"), 20))
  if (method !== "buy_x_get_y" && (!Number.isFinite(rawValue) || rawValue <= 0)) {
    return { error: "Enter a discount value above zero." }
  }
  if (method === "percent" && rawValue > 100) return { error: "A percent discount cannot exceed 100." }

  const buyQuantity = positiveInt(clean(formData.get("buyQuantity"), 10))
  const getQuantity = positiveInt(clean(formData.get("getQuantity"), 10))
  if (method === "buy_x_get_y" && (buyQuantity === "invalid" || getQuantity === "invalid" || !buyQuantity || !getQuantity)) {
    return { error: "Enter how many to buy and how many are free." }
  }

  const usageRaw = clean(formData.get("usageLimit"), 10)
 const usageLimit = usageRaw ? Number(usageRaw) : null
 if (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1)) {
 return { error: "Usage limit must be a whole number above zero, or empty." }
 }

  const minRaw = clean(formData.get("minSubtotal"), 20)
  const minSubtotal = minRaw ? Number(minRaw) : null
  if (minSubtotal !== null && (!Number.isFinite(minSubtotal) || minSubtotal <= 0)) {
    return { error: "Minimum order amount must be above zero, or empty." }
  }
  if (method === "amount_off" && minSubtotal === null) return { error: "Enter the amount the customer must spend." }

  const requirementRaw = clean(formData.get("requirement"), 20)
  const requirement = requirementRaw ? Number(requirementRaw) : null
  if (requirement !== null && (!Number.isFinite(requirement) || requirement <= 0)) {
    return { error: "Minimum purchase must be above zero, or empty." }
  }

 const scopeValue = clean(formData.get("scope"), 20)
 const scope = scopes.find((entry) => entry === scopeValue) ?? "order"
 const scopeId = scope === "order" ? null : clean(formData.get("scopeId"), 2000) || null
 if (scope !== "order" && !scopeId) return { error: "Choose what the discount applies to." }

 const startsAt = dayStart(clean(formData.get("startsAt"), 10))
 const endsAt = dayStart(clean(formData.get("endsAt"), 10))
 if (startsAt && endsAt && endsAt < startsAt) return { error: "The end date must be after the start date." }

  return {
    code,
    name: name || null,
    status: clean(formData.get("status"), 20) === "disabled" ? "disabled" : "active",
    application,
 method,
 value: method === "percent" || method === "buy_x_get_y" ? Math.round(rawValue) || 0 : money(rawValue),
 minSubtotalMinor: minSubtotal === null ? null : money(minSubtotal),
 requirementMinor: requirement === null ? null : money(requirement),
    buyQuantity: method === "buy_x_get_y" && buyQuantity !== "invalid" ? buyQuantity : null,
    getQuantity: method === "buy_x_get_y" && getQuantity !== "invalid" ? getQuantity : null,
 scope,
 scopeId,
 usageLimit,
 startsAt,
 endsAt,
 }
}

function revalidate(id?: string) {
 revalidatePath(adminRoutes.campaigns)
 if (id) revalidatePath(adminRoutes.campaignEdit(id))
}

export async function createCampaignAction(formData: FormData): Promise<CampaignActionResult> {
 await requirePermission("marketing")
 const input = readInput(formData, await getStoreCurrencyCode())
 if ("error" in input) return { ok: false, error: input.error }
 if (await campaignStore.codeTaken(input.code)) return { ok: false, error: "That code is already used." }
 const id = await campaignStore.create(input)
 revalidate()
 return { ok: true, id }
}

export async function updateCampaignAction(id: string, formData: FormData): Promise<TaxonomyResult> {
  await requirePermission("marketing")
  const current = await campaignStore.campaign(id)
  if (!current) return { ok: false, error: "Campaign not found." }
 const input = readInput(formData, await getStoreCurrencyCode())
 if ("error" in input) return { ok: false, error: input.error }
 // An automatic campaign keeps the code it was created with unless a new one is typed.
  if (input.application === "automatic" && !clean(formData.get("code"), 60)) input.code = current.code
  if (await campaignStore.codeTaken(input.code, id)) return { ok: false, error: "That code is already used." }
 await campaignStore.update(id, input)
 revalidate(id)
 return { ok: true }
}

export async function setCampaignStatusAction(id: string, status: "active" | "disabled"): Promise<TaxonomyResult> {
 await requirePermission("marketing")
 const current = await campaignStore.campaign(id)
 if (!current) return { ok: false, error: "Campaign not found." }
 await campaignStore.update(id, {
 code: current.code,
 name: current.name,
 status,
 application: current.application,
 method: current.method,
 value: current.value,
    minSubtotalMinor: current.minSubtotalMinor,
    requirementMinor: current.requirementMinor,
    buyQuantity: current.buyQuantity,
    getQuantity: current.getQuantity,
    scope: current.scope === "products" || current.scope === "collection" ? current.scope : "order",
 scopeId: current.scopeId,
 usageLimit: current.usageLimit,
 startsAt: current.startsAt,
 endsAt: current.endsAt,
 })
 revalidate(id)
 return { ok: true }
}

export async function deleteCampaignAction(id: string): Promise<TaxonomyResult> {
 await requirePermission("marketing")
 await campaignStore.remove(id)
 revalidate()
 return { ok: true }
}
