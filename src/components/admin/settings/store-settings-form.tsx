"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { FormField, FormSection, textareaClass } from "@/components/admin/catalog/products/form/section"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { STORE_CURRENCIES, minorToMajor } from "@/config/currency"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { saveStoreSettingsAction } from "@/features/settings/actions"
import { settingsCopy as copy } from "@/features/settings/copy"
import type { FeaturedCollectionOption } from "@/features/settings/queries"
import type { StoreSettings } from "@/server/db/store-settings"

function SaveButton() {
 const { pending } = useFormStatus()
 return (
 <button type="submit" disabled={pending} className={`${adminSurface.primaryBtn} w-fit`}>
 {pending ? copy.saving : copy.save}
 </button>
 )
}

function SavedNotice({ savedAt }: { savedAt: number | null }) {
 useEffect(() => {
 if (savedAt == null) return
 toast.success(copy.saved)
 }, [savedAt])
 return null
}

export function StoreSettingsForm({
 settings,
 collections,
}: {
 settings: StoreSettings
 collections: FeaturedCollectionOption[]
}) {
 const [savedAt, save] = useActionState(async (_previous: number | null, formData: FormData) => {
 await saveStoreSettingsAction(formData)
 return Date.now()
 }, null)
 return (
 <>
 <SavedNotice savedAt={savedAt} />
 <form action={save}>
 <FormSection title={copy.title} action={<SaveButton />}>
 <div className="grid gap-4 sm:grid-cols-2">
 <FormField label={copy.name}>
 <Input name="name" defaultValue={settings.name} />
 </FormField>
 <FormField label={copy.announcement}>
 <Input name="announcement" defaultValue={settings.announcement} />
 </FormField>
 <FormField label={copy.currency} hint={copy.currencyHint}>
 <Select name="currency" defaultValue={settings.currency.toLowerCase()}>
 <SelectTrigger className="w-full">
 <SelectValue />
 </SelectTrigger>
 <SelectContent>
 {STORE_CURRENCIES.map((currency) => (
 <SelectItem key={currency.code} value={currency.code}>
 {currency.code.toUpperCase()} — {currency.name}
 </SelectItem>
 ))}
 </SelectContent>
 </Select>
 </FormField>
 <FormField label={copy.featured} hint={copy.featuredHint}>
 <Select name="featuredCollection" defaultValue={settings.featuredCollection}>
 <SelectTrigger className="w-full">
 <SelectValue />
 </SelectTrigger>
 <SelectContent>
 {collections.map((collection) => (
 <SelectItem key={collection.handle} value={collection.handle}>
 {collection.title}
 </SelectItem>
 ))}
 {collections.length === 0 && (
 <SelectItem value={settings.featuredCollection}>{copy.featuredEmpty}</SelectItem>
 )}
 </SelectContent>
 </Select>
 </FormField>
 </div>
 <FormField label={copy.email} hint={copy.emailHint}>
 <Input name="email" type="email" defaultValue={settings.email} />
 </FormField>
 <FormField label={copy.shippingFee} hint={copy.shippingFeeHint}>
 <Input
 name="shippingFee"
 inputMode="decimal"
 defaultValue={minorToMajor(settings.shippingAmountMinor, settings.currency)}
 />
 </FormField>
 <FormField label={copy.shipping}>
 <textarea name="shippingDetail" defaultValue={settings.shippingDetail} rows={2} className={textareaClass} />
 </FormField>
 <FormField label={copy.returns}>
 <textarea name="returnsDetail" defaultValue={settings.returnsDetail} rows={2} className={textareaClass} />
 </FormField>
 </FormSection>
 </form>
 </>
 )
}
