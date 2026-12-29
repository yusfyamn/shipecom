import { cn } from "@/lib/utils"

export function AdminSelectBox({ checked }: { checked: boolean }) {
 return (
 <span
 className={cn(
 "grid size-4 shrink-0 place-items-center rounded-[5px] border",
 checked
 ? "border-foreground bg-foreground text-background transition-[background-color,border-color] duration-150"
 : "border-foreground/20 bg-background hover:border-foreground/40"
 )}
 aria-hidden
 >
 <svg
 viewBox="0 0 12 12"
 className="size-3"
 fill="none"
 aria-hidden
 style={{ opacity: checked ? 1 : 0 }}
 >
 <path
 d="M2.4 6.2 4.7 8.5 9.6 3.5"
 strokeWidth="1.85"
 strokeLinecap="round"
 strokeLinejoin="round"
 style={{
 stroke: checked ? "var(--background)" : "transparent",
 strokeDasharray: 12,
 strokeDashoffset: checked ? 0 : 12,
 transition: checked ? "stroke-dashoffset 200ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
 }}
 />
 </svg>
 </span>
 )
}
