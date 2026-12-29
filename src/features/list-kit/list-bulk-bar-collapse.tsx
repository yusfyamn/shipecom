"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
 open: boolean
 children: ReactNode
}

/**
 * Animate bulk bar height on select mode enter/exit (orders/customers).
 * `grid-template-rows` animates from 0fr to 1fr, which a utility cannot.
 */
export function ListBulkBarCollapse({ open, children }: Props) {
 return (
 <div
 className={cn(
 "grid grid-rows-[0fr] transition-[grid-template-rows] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
 open && "grid-rows-[1fr]",
 )}
 >
 <div className="min-h-0 overflow-hidden">{children}</div>
 </div>
 )
}
