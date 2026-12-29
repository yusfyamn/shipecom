export type CampaignState = "active" | "scheduled" | "expired" | "disabled"

/**
 * What a campaign row shows. "disabled" is stored on the row; the other three
 * follow the date window, so a campaign becomes scheduled or expired on its own.
 */
export function campaignState(
 row: { status: string; startsAt: string | null; endsAt: string | null },
 now: number,
): CampaignState {
 if (row.status === "disabled") return "disabled"
 if (row.startsAt && Date.parse(row.startsAt) > now) return "scheduled"
 if (row.endsAt && Date.parse(row.endsAt) <= now) return "expired"
 return "active"
}
