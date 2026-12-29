import { DashboardView } from "@/features/dashboard/dashboard-view"
import { parseDashboardRange } from "@/features/dashboard/range"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function first(value: string | string[] | undefined): string | undefined {
	return Array.isArray(value) ? value[0] : value
}

export default async function EmbedDashboardPage({ searchParams }: PageProps) {
	const raw = await searchParams
	const range = parseDashboardRange({
		range: first(raw.range),
		from: first(raw.from),
		to: first(raw.to),
	})

	return <DashboardView range={range} />
}
