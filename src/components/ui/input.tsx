import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
 className={cn(
 // The panel look, so form-fields.css no longer has to override it. h-8 is
 // 32px, rounded-lg is 8px, and the ring is the same hairline the CSS paints.
 "h-8 w-full min-w-0 rounded-lg border-0 bg-(--admin-field-bg,--bg-base) px-2 py-1.5 text-body-regular text-(--fg-base) shadow-[var(--admin-field-ring)] transition-[background-color,box-shadow] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-body-medium file:text-foreground placeholder:text-(--fg-muted)/60 hover:bg-(--admin-field-bg-hover,--bg-base) hover:shadow-[var(--admin-field-ring-hover)] focus-visible:bg-(--admin-field-bg,--bg-base) focus-visible:shadow-[var(--admin-field-ring-focus)] disabled:cursor-not-allowed disabled:bg-(--bg-disabled) disabled:text-(--fg-disabled) disabled:shadow-none aria-invalid:shadow-[0_0_0_3px_var(--color-destructive),0_0_0_1px_var(--color-destructive)]",
 className
 )}
      {...props}
    />
  )
}

export { Input }
