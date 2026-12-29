import { Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck, User, type LucideIcon } from "lucide-react"

const icons = {
 user: User,
 truck: Truck,
 returns: RotateCcw,
 shield: ShieldCheck,
 bag: ShoppingBag,
 plus: Plus,
 minus: Minus,
} satisfies Record<string, LucideIcon>

type IconName = keyof typeof icons

/** One Lucide glyph. Size and stroke come from the caller so header and trust bar can differ. */
export function Icon({ name, className, stroke = 1.7 }: { name: IconName; className?: string; stroke?: number }) {
  const Glyph = icons[name]
  return <Glyph className={className ?? "h-[21px] w-[21px]"} strokeWidth={stroke} aria-hidden="true" />
}
