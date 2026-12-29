import { RolesSettings } from "@/components/admin/settings/roles-settings"
import { parseRolesFilters } from "@/features/roles/filters"
import { loadRoles } from "@/features/roles/queries"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function RolesPage({ searchParams }: PageProps) {
 const raw = await searchParams
 const flat: Record<string, string | undefined> = {}
 for (const [key, value] of Object.entries(raw)) flat[key] = Array.isArray(value) ? value[0] : value
 const filters = parseRolesFilters(flat)
 const data = await loadRoles(filters)
 return <RolesSettings {...data} initialFilters={filters} />
}
