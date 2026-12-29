"use client"

import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import { Input } from "@/components/ui/input"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { changePasswordAction, updateProfileAction } from "@/features/profile/actions"
import { profileCopy as copy } from "@/features/profile/copy"

function SubmitButton({ label }: { label: string }) {
 const { pending } = useFormStatus()
 return (
 <button type="submit" disabled={pending} className={`${adminSurface.primaryBtnSm} w-fit`}>
 {pending ? copy.saving : label}
 </button>
 )
}

type Profile = { id: string; name: string; email: string }

export function ProfileSettings({ profile }: { profile: Profile | null }) {
 if (!profile) {
 return (
 <FormSection title={copy.title}>
 <p className="text-body-2-regular text-muted-foreground">{copy.envNote}</p>
 </FormSection>
 )
 }

 async function save(formData: FormData) {
 const result = await updateProfileAction(formData)
 toast[result.ok ? "success" : "error"](result.ok ? copy.saved : result.error)
 }

 async function changePassword(formData: FormData) {
 const result = await changePasswordAction(formData)
 toast[result.ok ? "success" : "error"](result.ok ? copy.passwordSaved : result.error)
 }

 return (
 <>
 <form action={save}>
 <FormSection title={copy.title}>
 <div className="grid gap-4 sm:grid-cols-2">
 <FormField label={copy.name}>
 <Input name="name" defaultValue={profile.name} required />
 </FormField>
 <FormField label={copy.email}>
 <Input name="email" type="email" defaultValue={profile.email} required />
 </FormField>
 </div>
 <SubmitButton label={copy.save} />
 </FormSection>
 </form>

 <form action={changePassword}>
 <FormSection title={copy.newPassword}>
 <div className="grid gap-4 sm:grid-cols-2">
 <FormField label={copy.currentPassword}>
 <Input name="current" type="password" autoComplete="current-password" required />
 </FormField>
 <FormField label={copy.newPassword}>
 <Input name="next" type="password" minLength={8} autoComplete="new-password" required />
 </FormField>
 </div>
 <SubmitButton label={copy.newPassword} />
 </FormSection>
 </form>
 </>
 )
}
