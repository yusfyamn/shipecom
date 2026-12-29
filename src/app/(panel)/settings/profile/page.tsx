import { ProfileSettings } from "@/components/admin/settings/profile-settings"
import { requireAdmin } from "@/server/auth/permissions"
import { findStaffById } from "@/server/db/staff-store"

export const dynamic = "force-dynamic"

export default async function ProfilePage() {
 const session = await requireAdmin()
 const member = session.id === "env" ? null : await findStaffById(session.id)
 return <ProfileSettings profile={member ? { id: member.id, name: member.name, email: member.email } : null} />
}
