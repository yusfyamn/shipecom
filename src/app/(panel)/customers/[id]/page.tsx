import { notFound } from "next/navigation"
import { AdminCustomerDetail } from "@/components/admin/customers-detail/admin-customer-detail"
import { loadAdminCustomerDetail } from "@/features/customers/customer-detail"

export const dynamic = "force-dynamic"

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params
 const detail = await loadAdminCustomerDetail(decodeURIComponent(id))
 if (!detail) notFound()
 return <AdminCustomerDetail detail={detail} />
}
