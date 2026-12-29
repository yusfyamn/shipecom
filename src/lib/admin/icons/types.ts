import type { ComponentType, SVGProps } from "react"

/** Admin icon component — normalized from Tabler (`adaptTablerIcon`) and Lucide. */
export type AdminIconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { strokeWidth?: number; size?: number | string }
>
