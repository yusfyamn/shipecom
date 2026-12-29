import { forwardRef, type SVGProps } from "react"
import type { LucideIcon } from "lucide-react"
import type { AdminIconComponent } from "./types"

type SvgRef = SVGSVGElement

export type AdminIconSvgProps = SVGProps<SVGSVGElement> & { strokeWidth?: number }

/** Lucide — admin icon stroke: 1.75 px, rounded caps, 2 px corner radius */
export function adaptLucideIcon(Icon: LucideIcon): AdminIconComponent {
 const Wrapped = forwardRef<SvgRef, AdminIconSvgProps>(function LucideNavIcon(
 { className, style, color, "aria-hidden": ariaHidden, "aria-label": ariaLabel },
 ref
 ) {
 return (
 <Icon
 ref={ref}
 className={className}
 style={style}
 color={typeof color === "string" ? color : "currentColor"}
 size="100%"
 strokeWidth={2}
 absoluteStrokeWidth={false}
 aria-hidden={ariaHidden}
 aria-label={ariaLabel}
 />
 )
 })
 Wrapped.displayName = "LucideNavIcon"
 return Wrapped as AdminIconComponent
}
