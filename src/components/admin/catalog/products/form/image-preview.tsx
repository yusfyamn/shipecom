"use client"

import { useEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, Download, Trash2, X } from "lucide-react"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.products.images

/** Full-screen gallery, laid out like the Medusa media viewer. */
export function ImagePreview({
  urls,
  index,
  onIndex,
  onClose,
  onMakeCover,
  onRemove,
}: {
  urls: string[]
  index: number
  onIndex: (index: number) => void
  onClose: () => void
  onMakeCover: () => void
  onRemove: () => void
}) {
  const url = urls[index]
  const isCover = index === 0

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
      if (event.key === "ArrowLeft" && index > 0) onIndex(index - 1)
      if (event.key === "ArrowRight" && index < urls.length - 1) onIndex(index + 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, onIndex, index, urls.length])

  if (!url) return null

  const root = document.querySelector(".admin-root") ?? document.body

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-8" role="presentation" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.preview}
        className="flex h-[min(820px,90vh)] w-[min(1200px,92vw)] min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-(--palette-neutral-0) shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <IconButton label={copy.close} onClick={onClose}>
              <X className="size-4" />
            </IconButton>
            <span className="text-caption-1-regular text-muted-foreground">{copy.esc}</span>
          </div>
          <div className="flex items-center gap-2">
            <IconButton label={copy.remove} onClick={onRemove}>
              <Trash2 className="size-4" />
            </IconButton>
            <a href={url} download className={iconClass} aria-label={copy.download}>
              <Download className="size-4" />
            </a>
            <button
              type="button"
              disabled={isCover}
              onClick={onMakeCover}
              className="inline-flex h-8 items-center rounded-md border border-border bg-(--palette-neutral-0) px-3 text-body-2-medium text-foreground hover:bg-muted disabled:opacity-40"
            >
              {isCover ? copy.cover : copy.makeCover}
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center px-8 pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" className="max-h-full max-w-full rounded-md object-contain" />
        </div>

        <footer className="flex items-center justify-center gap-3 px-4 py-3">
          <IconButton label={copy.previous} disabled={index === 0} onClick={() => onIndex(index - 1)}>
            <ChevronLeft className="size-4" />
          </IconButton>
          <div className="flex items-center gap-2">
            {urls.map((item, itemIndex) => (
              <button
                key={item}
                type="button"
                aria-label={copy.preview}
                aria-current={itemIndex === index ? "true" : undefined}
                onClick={() => onIndex(itemIndex)}
                className={`size-9 overflow-hidden rounded-md border ${itemIndex === index ? "border-foreground" : "border-border opacity-70"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
          <IconButton label={copy.next} disabled={index === urls.length - 1} onClick={() => onIndex(index + 1)}>
            <ChevronRight className="size-4" />
          </IconButton>
        </footer>
      </div>
    </div>,
    root,
  )
}

const iconClass =
  "inline-flex size-8 items-center justify-center rounded-md border border-border bg-(--palette-neutral-0) text-foreground hover:bg-muted disabled:opacity-40"

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={iconClass}>
      {children}
    </button>
  )
}
