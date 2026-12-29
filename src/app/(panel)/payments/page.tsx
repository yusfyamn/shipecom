import { AdminPaymentsList } from "@/components/admin/payments-list/admin-payments-list"
import { parseAdminPaymentsSearchParams } from "@/features/payments/filters"
import { loadAdminPaymentsPageData } from "@/features/payments/queries"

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

export default async function AdminPaymentsPage({ searchParams }: PageProps) {
  const initialFilters = parseAdminPaymentsSearchParams(flatSearchParams(await searchParams))

  let initialData: Awaited<ReturnType<typeof loadAdminPaymentsPageData>> | null = null
  try {
    initialData = await loadAdminPaymentsPageData(initialFilters)
  } catch {
    initialData = null
  }
  if (!initialData) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load payments. Make sure you ran <code className="text-xs">npm run db:seed</code>.
      </p>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-6">
      <AdminPaymentsList initialFilters={initialFilters} initialData={initialData} />
    </div>
  )
}
