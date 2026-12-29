import { eq } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { campaigns } from "@/server/db/schema"

export type CampaignInput = {
 code: string
 name: string | null
 status: string
 application: string
 method: string
 value: number
  minSubtotalMinor: number | null
  requirementMinor: number | null
  buyQuantity: number | null
  getQuantity: number | null
  scope: "order" | "products" | "collection"
 scopeId: string | null
 usageLimit: number | null
 startsAt: string | null
 endsAt: string | null
}

/** Campaign (promotion) writes for the panel. Reads live in catalog-store. */
export const campaignStore = {
  async create(input: CampaignInput): Promise<string> {
    const id = `camp_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
    await getDb()
      .insert(campaigns)
      .values({ id, ...input, usageCount: 0, createdAt: new Date().toISOString() })
    return id
  },

  async update(id: string, input: CampaignInput): Promise<void> {
    await getDb().update(campaigns).set(input).where(eq(campaigns.id, id))
  },

  async remove(id: string): Promise<void> {
    await getDb().delete(campaigns).where(eq(campaigns.id, id))
  },

  async campaign(id: string) {
 const db = getDb()
 const [row] = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1)
 return row ?? null
 },

 async codeTaken(code: string, exceptId?: string): Promise<boolean> {
    const rows = await getDb().select({ id: campaigns.id }).from(campaigns).where(eq(campaigns.code, code))
    return rows.some((entry) => entry.id !== exceptId)
  },
}
