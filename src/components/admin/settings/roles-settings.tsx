"use client"

import { useState } from "react"
import { toast } from "sonner"
import { KeyRound, Plus, Shield, Trash2, UserRound } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { CatalogRowMenu } from "@/components/admin/catalog/row-menu"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableCell, TableRow } from "@/components/ui/table"
import { AccountDialog, PasswordDialog, RoleDialog, type Member, type Role } from "@/components/admin/settings/roles-dialogs"
import { formatAdminDate } from "@/lib/admin/format/locale"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { SimpleList } from "@/features/list-kit/simple-list"
import { rolesCopy as copy } from "@/features/roles/copy"
import { ROLES_PAGE_SIZE, rolesFiltersToHref, type RolesFilters } from "@/features/roles/filters"
import { removeStaffAction, setStaffRoleAction } from "@/features/staff/actions"

export function RolesSettings({
 roles,
 rows,
 total,
 currentId,
 initialFilters,
}: {
 roles: Role[]
 rows: Member[]
 total: number
 currentId: string
 initialFilters: RolesFilters
}) {
 const [addingAccount, setAddingAccount] = useState(false)
 const [passwordFor, setPasswordFor] = useState<Member | null>(null)
 const [roleDialog, setRoleDialog] = useState<Role | "new" | null>(null)
 const [removeId, setRemoveId] = useState<string | null>(null)
 const [busy, setBusy] = useState(false)

 const roleName = (roleId: string) => roles.find((role) => role.id === roleId)?.name ?? roleId

 async function changeRole(id: string, roleId: string) {
 const result = await setStaffRoleAction(id, roleId)
 if (!result.ok) toast.error(result.error)
 }

 async function confirmRemove() {
 if (!removeId) return
 setBusy(true)
 const result = await removeStaffAction(removeId)
 setBusy(false)
 setRemoveId(null)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.accountRemoved)
 }

 return (
 <>
 <SimpleList
 initialFilters={initialFilters}
 initialRows={rows}
 initialTotal={total}
 pageSize={ROLES_PAGE_SIZE}
 toHref={rolesFiltersToHref}
 searchPlaceholder={copy.searchAccounts}
 refresh={false}
 columns={[
 { label: copy.user },
 { label: copy.role },
 { label: copy.permissions },
 { label: copy.addedOn },
 { label: "", className: "w-12" },
 ]}
 emptyIcon={UserRound}
 emptyTitle={copy.accountsEmptyTitle}
 emptyDescription={copy.accountsEmpty}
 summary={currentId === "env" ? <p className="text-caption-1-regular text-muted-foreground">{copy.envNote}</p> : null}
 actions={
 <>
 <button type="button" className={adminSurface.primaryBtnSm} onClick={() => setRoleDialog("new")}>
 <Plus className="size-4" />
 {copy.add}
 </button>
 <button type="button" className={adminSurface.primaryBtnSm} onClick={() => setAddingAccount(true)}>
 <Plus className="size-4" />
 {copy.addAccount}
 </button>
 </>
 }
 renderRow={(member) => {
 const role = roles.find((item) => item.id === member.roleId)
 return (
 <TableRow key={member.id}>
 <TableCell>
 <p className="text-body-medium leading-none">
 {member.name}
 {member.id === currentId ? <span className="ml-2 text-caption-1-regular text-muted-foreground">{copy.you}</span> : null}
 </p>
 <p className="mt-0.5 text-caption-1-regular text-muted-foreground">{member.email}</p>
 </TableCell>
 <TableCell>
 <Select value={member.roleId} onValueChange={(roleId) => { if (roleId) void changeRole(member.id, roleId) }}>
 <SelectTrigger className="w-36">
 <SelectValue>{roleName(member.roleId)}</SelectValue>
 </SelectTrigger>
 <SelectContent>
 {roles.map((item) => (
 <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
 ))}
 </SelectContent>
 </Select>
 </TableCell>
 <TableCell className="text-muted-foreground">
 {role?.builtin ? copy.fullAccess : `${role?.permissions.length ?? 0} ${copy.pages}`}
 </TableCell>
 <TableCell className="text-muted-foreground">{formatAdminDate(member.createdAt)}</TableCell>
 <TableCell className="w-12 text-right">
 <CatalogRowMenu label={copy.rowActions}>
 {role && !role.builtin ? (
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={() => setRoleDialog(role)}>
 <AdminIcon icon={Shield} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.editRole}
 </DropdownMenuItem>
 ) : null}
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={() => setPasswordFor(member)}>
 <AdminIcon icon={KeyRound} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.changePassword}
 </DropdownMenuItem>
 {member.id === currentId ? null : (
 <DropdownMenuItem className="gap-2.5 text-[13px] text-destructive" onClick={() => setRemoveId(member.id)}>
 <AdminIcon icon={Trash2} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.removeAccount}
 </DropdownMenuItem>
 )}
 </CatalogRowMenu>
 </TableCell>
 </TableRow>
 )
 }}
 />

 {addingAccount ? <AccountDialog roles={roles} onClose={() => setAddingAccount(false)} /> : null}
 {passwordFor ? <PasswordDialog member={passwordFor} onClose={() => setPasswordFor(null)} /> : null}
 {roleDialog ? (
 <RoleDialog role={roleDialog === "new" ? undefined : roleDialog} onClose={() => setRoleDialog(null)} />
 ) : null}

 <AdminConfirmDialog
 open={removeId !== null}
 title={copy.removeAccountTitle}
 description={copy.removeAccountDescription}
 confirmLabel={copy.removeAccount}
 loading={busy}
 onConfirm={() => void confirmRemove()}
 onCancel={() => setRemoveId(null)}
 />
 </>
 )
}
