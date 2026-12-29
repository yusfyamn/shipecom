import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
 variant: {
 // Neutral tag. The admin panel has no brand-colored badge; status
 // pills opt out of this via the admin-status-badge class.
 default:
 "border border-(--tag-neutral-border) bg-(--tag-neutral-bg) text-(--tag-neutral-text)",
 secondary:
 "border border-(--tag-neutral-border) bg-(--tag-neutral-bg) text-(--tag-neutral-text)",
 destructive:
 "border-transparent bg-status-rose-background text-(--color-rose-900)",
 outline: "border border-current/20 bg-transparent text-muted-foreground",
 ghost: "border-transparent hover:bg-muted hover:text-muted-foreground",
 link: "border-transparent text-primary underline-offset-4 hover:underline",
 },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
