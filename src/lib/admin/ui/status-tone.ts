/** Semantic status chips. Colors live in theme.css; each tone is text, fill and border.
 The border token only feeds the hairline mix in badges.css — the class sets
 --status-pill-edge and --status-pill-fill, and that mix is what paints. */
export const ADMIN_STATUS_TONE = {
 success: "border-status-lime-border bg-status-lime-background text-status-lime-text [--status-pill-edge:var(--color-status-lime-border)] [--status-pill-fill:var(--color-status-lime-background)]",
 warning: "border-status-yellow-border bg-status-yellow-background text-status-yellow-text [--status-pill-edge:var(--color-status-yellow-border)] [--status-pill-fill:var(--color-status-yellow-background)]",
 danger: "border-status-rose-border bg-status-rose-background text-status-rose-text [--status-pill-edge:var(--color-status-rose-border)] [--status-pill-fill:var(--color-status-rose-background)]",
 info: "border-status-blue-border bg-status-blue-background text-status-blue-text [--status-pill-edge:var(--color-status-blue-border)] [--status-pill-fill:var(--color-status-blue-background)]",
 purple: "border-status-purple-border bg-status-purple-background text-status-purple-text [--status-pill-edge:var(--color-status-purple-border)] [--status-pill-fill:var(--color-status-purple-background)]",
 orange: "border-status-orange-border bg-status-orange-background text-status-orange-text [--status-pill-edge:var(--color-status-orange-border)] [--status-pill-fill:var(--color-status-orange-background)]",
 cyan: "border-status-cyan-border bg-status-cyan-background text-status-cyan-text [--status-pill-edge:var(--color-status-cyan-border)] [--status-pill-fill:var(--color-status-cyan-background)]",
 muted: "border-status-muted-border bg-status-muted-background text-status-muted-text [--status-pill-edge:var(--color-status-muted-border)] [--status-pill-fill:var(--color-status-muted-background)]",
} as const

export type AdminStatusTone = keyof typeof ADMIN_STATUS_TONE
