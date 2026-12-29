"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { FormField } from "@/components/admin/catalog/products/form/section"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { addRoleAction, removeRoleAction, updateRoleAction } from "@/features/roles/actions"
import { rolesCopy as copy } from "@/features/roles/copy"
import { addStaffAction, setStaffPasswordAction } from "@/features/staff/actions"
import { PERMISSION_GROUPS, PERMISSION_LABELS, type Permission } from "@/server/auth/permission-catalog"

export type Role = { id: string; name: string; permissions: Permission[]; builtin: boolean; people: number }
export type Member = { id: string; email: string; name: string; roleId: string; createdAt: string }

function SubmitButton({ label }: { label: string }) {
 const { pending } = useFormStatus()
 return (
 <button type="submit" disabled={pending} className={adminSurface.primaryBtnSm}>
 {pending ? copy.saving : label}
 </button>
 )
}

function PermissionGroups({
 granted,
 onToggle,
 onToggleGroup,
}: {
 granted: Permission[]
 onToggle: (permission: Permission) => void
 onToggleGroup: (permissions: Permission[], on: boolean) => void
}) {
 return (
 <div className="flex flex-col gap-4">
 {PERMISSION_GROUPS.map((group) => {
 const allOn = group.permissions.every((permission) => granted.includes(permission))
 return (
 <div key={group.label}>
 <label className="flex cursor-pointer items-center gap-2 pb-1 text-caption-1-semibold tracking-wider text-muted-foreground uppercase">
 <input
 type="checkbox"
 checked={allOn}
 onChange={() => onToggleGroup(group.permissions, !allOn)}
 className="size-4 accent-foreground"
 />
 {group.label}
 </label>
 <div className="ml-6 flex flex-col gap-1">
 {group.permissions.map((permission) => (
 <label key={permission} className="flex cursor-pointer items-center gap-2 py-0.5 text-body-regular text-foreground">
 <input
 type="checkbox"
 checked={granted.includes(permission)}
 onChange={() => onToggle(permission)}
 className="size-4 accent-foreground"
 />
 {PERMISSION_LABELS[permission]}
 </label>
 ))}
 </div>
 </div>
 )
 })}
 </div>
 )
}

export function AccountDialog({ roles, onClose }: { roles: Role[]; onClose: () => void }) {
 const defaultRole = roles.find((role) => role.id === "staff")?.id ?? roles[0]?.id ?? ""
 const [roleId, setRoleId] = useState(defaultRole)

 async function add(formData: FormData) {
 const result = await addStaffAction(formData)
 toast[result.ok ? "success" : "error"](result.ok ? copy.accountAdded : result.error)
 if (result.ok) onClose()
 }

 return (
 <AdminModal open onClose={onClose}>
 <form action={add} className="flex min-h-0 flex-col">
 <AdminModalHeader title={copy.addAccount} onClose={onClose} />
 <AdminModalBody className="flex flex-col gap-4 overflow-y-auto">
 <FormField label={copy.name}>
 <Input name="name" required autoComplete="off" />
 </FormField>
 <FormField label={copy.email}>
 <Input name="email" type="email" required autoComplete="off" />
 </FormField>
 <FormField label={copy.password}>
 <Input name="password" type="password" minLength={8} required autoComplete="new-password" />
 </FormField>
 <FormField label={copy.role}>
 <input type="hidden" name="roleId" value={roleId} />
 <Select value={roleId} onValueChange={(value) => value && setRoleId(value)}>
 <SelectTrigger className="w-full">
 <SelectValue>{roles.find((role) => role.id === roleId)?.name}</SelectValue>
 </SelectTrigger>
 <SelectContent>
 {roles.map((role) => (
 <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
 ))}
 </SelectContent>
 </Select>
 </FormField>
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={onClose}>{copy.cancel}</button>
 <SubmitButton label={copy.addAccount} />
 </AdminModalFooter>
 </form>
 </AdminModal>
 )
}

export function PasswordDialog({ member, onClose }: { member: Member; onClose: () => void }) {
 async function save(formData: FormData) {
 const password = String(formData.get("password") ?? "")
 if (password !== String(formData.get("confirm") ?? "")) {
 toast.error(copy.passwordMismatch)
 return
 }
 const result = await setStaffPasswordAction(member.id, formData)
 toast[result.ok ? "success" : "error"](result.ok ? copy.passwordSaved : result.error)
 if (result.ok) onClose()
 }

 return (
 <AdminModal open onClose={onClose} size="sm">
 <form action={save} className="flex min-h-0 flex-col">
 <AdminModalHeader title={copy.changePassword} description={member.email} onClose={onClose} />
 <AdminModalBody className="flex flex-col gap-4">
 <FormField label={copy.newPassword}>
 <Input name="password" type="password" minLength={8} required autoComplete="new-password" />
 </FormField>
 <FormField label={copy.confirmPassword}>
 <Input name="confirm" type="password" minLength={8} required autoComplete="new-password" />
 </FormField>
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={onClose}>{copy.cancel}</button>
 <SubmitButton label={copy.save} />
 </AdminModalFooter>
 </form>
 </AdminModal>
 )
}

export function RoleDialog({ role, onClose }: { role?: Role; onClose: () => void }) {
 const [granted, setGranted] = useState<Permission[]>(role?.permissions ?? [])
 const [removing, setRemoving] = useState(false)

 async function remove() {
 if (!role) return
 setRemoving(true)
 const result = await removeRoleAction(role.id)
 setRemoving(false)
 toast[result.ok ? "success" : "error"](result.ok ? copy.removed : result.error)
 if (result.ok) onClose()
 }

 function toggle(permission: Permission) {
 setGranted((current) =>
 current.includes(permission) ? current.filter((item) => item !== permission) : [...current, permission],
 )
 }

 function toggleGroup(permissions: Permission[], on: boolean) {
 setGranted((current) => {
 const rest = current.filter((item) => !permissions.includes(item))
 return on ? [...rest, ...permissions] : rest
 })
 }

 async function save(formData: FormData) {
 for (const permission of granted) formData.append("permissions", permission)
 const result = role ? await updateRoleAction(role.id, formData) : await addRoleAction(formData)
 toast[result.ok ? "success" : "error"](result.ok ? (role ? copy.saved : copy.added) : result.error)
 if (result.ok) onClose()
 }

 return (
 <AdminModal open onClose={onClose} className="max-w-[420px]">
 <form action={save} className="flex min-h-0 flex-col">
 <AdminModalHeader title={role?.name ?? copy.add} description={copy.chooseRole} onClose={onClose} />
 <AdminModalBody className="flex flex-col gap-4 overflow-y-auto">
 <FormField label={copy.name} className="max-w-xs">
 <Input name="name" defaultValue={role?.name} required autoFocus={!role} />
 </FormField>
 {role ? (
 <p className="text-caption-1-regular text-muted-foreground">{role.people} {copy.holdsRole}</p>
 ) : null}
 <PermissionGroups granted={granted} onToggle={toggle} onToggleGroup={toggleGroup} />
 </AdminModalBody>
 <AdminModalFooter>
 {role ? (
 <button type="button" disabled={removing} className="mr-auto text-body-medium text-destructive" onClick={() => void remove()}>
 {copy.remove}
 </button>
 ) : null}
 <button type="button" className="admin-modal-cancel" onClick={onClose}>{copy.cancel}</button>
 <SubmitButton label={role ? copy.save : copy.add} />
 </AdminModalFooter>
 </form>
 </AdminModal>
 )
}
