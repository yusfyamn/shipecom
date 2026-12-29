import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Admin button variants.
 *
 * `data-admin-button` (set in `Button` below) is what
 * `styles/admin/controls/buttons.css` keys its edge shadows and state
 * overlays on. The classes here are the flat parts: size, type, color,
 * radius. No `border` and no `bg-clip-padding` — the edge is an inset
 * box-shadow, and a transparent border would read as a second outline.
 */
const buttonVariants = cva(
 "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border-0 bg-clip-border font-medium whitespace-nowrap outline-none transition-[background-color,box-shadow,color,transform] duration-150 select-none focus-visible:ring-0 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
 {
 variants: {
 variant: {
 default: "bg-transparent",
 outline: "bg-(--button-tab) text-foreground",
 secondary: "bg-(--button-tab) text-foreground",
 ghost: "bg-transparent text-foreground",
 },
 size: {
 // 28px, 13px type. list-toolbar.css used to force this onto every button.
 default: "h-7 gap-1.5 rounded-(--admin-control-radius) px-2 text-body-2-medium",
 xs: "h-7 gap-1 rounded-(--button-primary-radius-sm) px-2.5 text-caption-2-medium [&_svg:not([class*='size-'])]:size-3",
 sm: "h-7.5 gap-1 rounded-md px-2.75 text-body-2-medium [&_svg:not([class*='size-'])]:size-3.25",
 lg: "h-7 gap-1.5 rounded-(--admin-control-radius) px-2 text-body-2-medium",
 icon: "size-7 rounded-(--button-primary-radius-sm) p-1",
 "icon-xs": "size-6 rounded-(--button-primary-radius-sm) [&_svg:not([class*='size-'])]:size-3",
 "icon-sm": "size-8 rounded-(--button-primary-radius-sm)",
 "icon-lg": "size-9 rounded-(--button-primary-radius)",
 },
 },
 defaultVariants: {
 variant: "default",
 size: "default",
 },
 }
)

/** Which edge treatment in buttons.css a variant wears. */
const buttonChrome = {
 default: "primary",
 outline: "neutral",
 secondary: "neutral",
 ghost: "ghost",
} as const

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
 const resolved = variant ?? "default"
 return (
 <ButtonPrimitive
 data-slot="button"
 data-variant={resolved}
 data-size={size ?? "default"}
 data-admin-button={buttonChrome[resolved]}
 className={cn(buttonVariants({ variant, size, className }))}
 {...props}
 />
 )
}

export { Button, buttonVariants }
