import { AdminOrdersList } from "@/components/admin/orders-list/admin-orders-list"
import { parseAdminOrdersSearchParams } from "@/features/orders/filters"
import { loadAdminOrdersPageData } from "@/features/orders/queries"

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

export default async function OrdersPage({ searchParams }: PageProps) {
  const initialFilters = parseAdminOrdersSearchParams(flatSearchParams(await searchParams))

  let initialData: Awaited<ReturnType<typeof loadAdminOrdersPageData>> | null = null
  try {
    initialData = await loadAdminOrdersPageData(initialFilters)
  } catch {
    initialData = null
  }
  if (!initialData) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load orders. Make sure you ran <code className="text-xs">npm run db:seed</code>.
      </p>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-6">
      <AdminOrdersList initialFilters={initialFilters} initialData={initialData} />
    </div>
  )
}
