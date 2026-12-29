import { AdminCustomersList } from "@/components/admin/customers-list/admin-customers-list"
import { parseAdminCustomersSearchParams } from "@/features/customers/filters"
import { loadAdminCustomersPageData } from "@/features/customers/queries"

export const dynamic = "force-dynamic"

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function flatSearchParams(raw: Record<string, string | string[] | undefined>) {
  const out: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(raw)) {
    out[key] = Array.isArray(value) ? value[0] : value
  }
  return out
}

export default async function CustomersPage({ searchParams }: PageProps) {
  const initialFilters = parseAdminCustomersSearchParams(flatSearchParams(await searchParams))

  let initialData: Awaited<ReturnType<typeof loadAdminCustomersPageData>> | null = null
  try {
    initialData = await loadAdminCustomersPageData(initialFilters)
  } catch {
    initialData = null
  }
  if (!initialData) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load customers. Make sure you ran <code className="text-xs">npm run db:seed</code>.
      </p>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-6">
      <AdminCustomersList initialFilters={initialFilters} initialData={initialData} />
    </div>
  )
}
