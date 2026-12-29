"use client"

import { type ReactNode, useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

const SIZE_CLASS = {
 sm: "max-w-[400px]",
 md: "max-w-[480px]",
 lg: "max-w-[640px]",
} as const

export type AdminModalSize = keyof typeof SIZE_CLASS

type AdminModalProps = {
  open: boolean
  onClose: () => void
  children: ReactNode
  size?: AdminModalSize
  className?: string
  zIndex?: number
}

export function AdminModal({
  open,
  onClose,
  children,
  size = "md",
  className,
  zIndex = 50,
}: AdminModalProps) {
 const [mounted, setMounted] = useState(false)
 const [present, setPresent] = useState(false)
 useEffect(() => {
 // The portal needs document.body, which does not exist while rendering on the server.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setMounted(true)
 }, [])
 useEffect(() => {
  if (open) setPresent(true)
 }, [open])

  if (!present || !mounted) return null

  return createPortal(
 <div
  className="admin-modal-layer fixed inset-0 flex items-center justify-center p-3 sm:p-6"
  data-open={open ? "true" : "false"}
  style={{ zIndex }}
  role="presentation"
  onAnimationEnd={(event) => {
   if (!open && event.animationName === "admin-modal-out") setPresent(false)
  }}
 >
 <button
 type="button"
 className="admin-modal-layer__backdrop absolute inset-0 bg-black/35"
 aria-label={copy.close}
 onClick={onClose}
 />
 <div
 role="dialog"
 aria-modal="true"
 className={cn("admin-root admin-modal relative z-10 flex w-full max-h-[min(92dvh,880px)] flex-col overflow-hidden rounded-2xl bg-(--palette-neutral-0) text-foreground", SIZE_CLASS[size], className)}
 onClick={(e) => e.stopPropagation()}
 >
 {children}
 </div>
    </div>,
    document.body,
  )
}

type AdminModalHeaderProps = {
  title: ReactNode
  description?: ReactNode
  onClose?: () => void
  children?: ReactNode
  className?: string
}

export function AdminModalHeader({
  title,
  description,
  onClose,
  children,
  className,
}: AdminModalHeaderProps) {
  return (
 <div className={cn("admin-modal-header flex items-start justify-between gap-3 px-5 py-4", className)}>
 <div className="min-w-0 flex-1">
 <h2 className={cn(adminSurface.sectionTitle, "min-w-0")}>{title}</h2>
 {description ? (
 <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</div>
 ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {children}
        {onClose ? (
          <button type="button" onClick={onClose} className="-my-1 -mr-1.5 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" aria-label={copy.close}>
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function AdminModalBody({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-5", className)}>{children}</div>
}

export function AdminModalFooter({ children, className }: { children: ReactNode; className?: string }) {
 return <div className={cn("flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-(--border-base) px-5 py-3", className)}>{children}</div>
}
