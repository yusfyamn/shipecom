"use client"

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react"
import { ArrowUp, ChevronLeft, ChevronRight, Play, X } from "lucide-react"
import { toast } from "sonner"
import { catalogCopy } from "@/features/catalog/copy"
import { ImagePreview } from "@/components/admin/catalog/products/form/image-preview"
import styles from "@/components/admin/catalog/products/form/image-drop.module.css"

const copy = catalogCopy.products.images
const MAX_IMAGES = 24

function isVideo(file: File) {
 return file.type.startsWith("video/")
}

async function uploadFile(file: File): Promise<string | null> {
 try {
 const form = new FormData()
 form.set("file", file)
 const res = await fetch("/api/admin/upload", { method: "POST", body: form })
 if (!res.ok) return null
 const data = (await res.json()) as { url?: string }
 return data.url ?? null
 } catch {
 return null
 }
}

/** Drop zone plus the gallery. Files upload to the configured bucket; without one they stay local to the form. */
export function ImageList({
 urls,
 videoUrl,
 uploadsOn,
 onChange,
 onVideoChange,
}: {
 urls: string[]
 videoUrl: string
 uploadsOn: boolean
 onChange: (urls: string[]) => void
 onVideoChange: (url: string) => void
}) {
 const input = useRef<HTMLInputElement>(null)
 const depth = useRef(0)
 const describedBy = useId()
 const [dragging, setDragging] = useState(false)
 const [openIndex, setOpenIndex] = useState<number | null>(null)
 const [overIndex, setOverIndex] = useState<number | null>(null)
 const dragIndex = useRef<number | null>(null)

 async function add(list: FileList | File[]) {
 const files = Array.from(list)
 const images = files.filter((file) => file.type.startsWith("image/"))
 const videos = files.filter(isVideo)
 if (!images.length && !videos.length) {
 toast.error(copy.onlyMedia)
 return
 }
 const room = MAX_IMAGES - urls.length
 if (images.length > room) toast.error(copy.tooMany)
 const picked = images.slice(0, Math.max(0, room))
 if (picked.length) {
 const uploaded = await Promise.all(picked.map(uploadFile))
 const next = uploaded.filter((url): url is string => url !== null)
 onChange([...urls, ...next])
 if (next.length < picked.length) toast.error(copy.notStored)
 }
 const video = videos[0]
 if (!video) return
 if (videos.length > 1 || videoUrl) toast.message(copy.oneVideo)
 const videoUploaded = await uploadFile(video)
 if (!videoUploaded) {
 toast.error(copy.notStored)
 return
 }
 onVideoChange(videoUploaded)
 }

 function remove(url: string) {
 if (url.startsWith("blob:")) URL.revokeObjectURL(url)
 onChange(urls.filter((item) => item !== url))
 setOpenIndex(null)
 }

 function move(from: number, to: number) {
 if (from === to || from < 0 || to < 0 || to >= urls.length) return
 const next = [...urls]
 const [picked] = next.splice(from, 1)
 if (!picked) return
 next.splice(to, 0, picked)
 onChange(next)
 setOpenIndex((current) => {
 if (current == null) return current
 if (current === from) return to
 if (from < current && to >= current) return current - 1
 if (from > current && to <= current) return current + 1
 return current
 })
 }

 function makeCover(index: number) {
 move(index, 0)
 }

 function removeVideo() {
 if (videoUrl.startsWith("blob:")) URL.revokeObjectURL(videoUrl)
 onVideoChange("")
 }

 return (
 <div className="flex flex-col gap-3">
 {uploadsOn ? null : (
 <p className="text-caption-1-regular text-muted-foreground">{copy.storageOff}</p>
 )}
 <div
 className={`${styles.dropzone} ${dragging ? styles.dragging : ""}`}
 onDragEnter={(event) => {
 if (!event.dataTransfer.types.includes("Files")) return
 event.preventDefault()
 depth.current += 1
 setDragging(true)
 }}
 onDragOver={(event: DragEvent) => {
 if (!event.dataTransfer.types.includes("Files")) return
 event.preventDefault()
 }}
 onDragLeave={() => {
 depth.current = Math.max(0, depth.current - 1)
 if (!depth.current) setDragging(false)
 }}
 onDrop={(event) => {
 event.preventDefault()
 depth.current = 0
 setDragging(false)
 if (event.dataTransfer.files.length) add(event.dataTransfer.files)
 }}
 >
 <svg className={styles.edge} aria-hidden="true">
 <rect width="100%" height="100%" rx="21.5" />
 </svg>
 <button
 type="button"
 className={styles.trigger}
 aria-describedby={describedBy}
 onClick={() => input.current?.click()}
 >
 <span className={styles.sheets} aria-hidden="true">
 <span className={styles.sheet} data-sheet="back" />
 <span className={styles.sheet} data-sheet="side" />
 <span className={styles.sheet} data-sheet="front">
 <ArrowUp size={13} strokeWidth={2} />
 </span>
 </span>
 <strong className={styles.label}>{dragging ? copy.drop : copy.add}</strong>
 <span id={describedBy} className={styles.hint}>{copy.hint}</span>
 <small className={styles.note}>{copy.note}</small>
 </button>
 </div>
 <input
 ref={input}
 className={styles.input}
 type="file"
 accept="image/*,video/*"
 multiple
 tabIndex={-1}
 aria-hidden="true"
 onChange={(event) => {
 if (event.target.files) add(event.target.files)
 event.target.value = ""
 }}
 />
 {urls.length > 0 || videoUrl ? (
 <ul className="grid grid-cols-4 gap-2 sm:gap-3">
 {urls.map((url, index) => (
 <li
 key={url}
 draggable
 onDragStart={() => {
 dragIndex.current = index
 }}
 onDragOver={(event) => {
 if (dragIndex.current == null || event.dataTransfer.types.includes("Files")) return
 event.preventDefault()
 setOverIndex(index)
 }}
 onDragLeave={() => setOverIndex((current) => (current === index ? null : current))}
 onDrop={(event) => {
 if (event.dataTransfer.types.includes("Files")) return
 event.preventDefault()
 event.stopPropagation()
 const from = dragIndex.current
 dragIndex.current = null
 setOverIndex(null)
 if (from != null) move(from, index)
 }}
 onDragEnd={() => {
 dragIndex.current = null
 setOverIndex(null)
 }}
 className={`group relative aspect-[3/4] cursor-grab overflow-hidden rounded-lg border border-border active:cursor-grabbing ${overIndex === index ? "ring-2 ring-foreground" : ""}`}
 >
 <button type="button" className="absolute inset-0" aria-label={copy.preview} onClick={() => setOpenIndex(index)}>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={url} alt="" className="size-full object-cover" />
 </button>
 {index === 0 ? <Badge>{copy.cover}</Badge> : (
 <button
 type="button"
 onClick={() => makeCover(index)}
 className="absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-1.5 py-0.5 text-caption-2-medium text-neutral-800 opacity-0 shadow-sm transition pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100"
 >
 {copy.makeCover}
 </button>
 )}
 <div className="pointer-events-none absolute bottom-1.5 right-1.5 flex gap-1 opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100">
 <OrderButton label={copy.moveEarlier} disabled={index === 0} onClick={() => move(index, index - 1)}>
 <ChevronLeft className="size-3.5" />
 </OrderButton>
 <OrderButton label={copy.moveLater} disabled={index === urls.length - 1} onClick={() => move(index, index + 1)}>
 <ChevronRight className="size-3.5" />
 </OrderButton>
 </div>
 <RemoveButton label={copy.remove} onClick={() => remove(url)} />
 </li>
 ))}
 {videoUrl ? (
 <li className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-neutral-950">
 <video src={videoUrl} muted className="size-full object-cover" />
 <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
 <span className="flex size-8 items-center justify-center rounded-full bg-white/90 text-neutral-900">
 <Play className="size-4" />
 </span>
 </span>
 <Badge>{copy.video}</Badge>
 <RemoveButton label={copy.remove} onClick={removeVideo} />
 </li>
 ) : null}
 </ul>
 ) : null}
 {openIndex != null && urls[openIndex] ? (
 <ImagePreview
 urls={urls}
 index={openIndex}
 onIndex={setOpenIndex}
 onClose={() => setOpenIndex(null)}
 onMakeCover={() => makeCover(openIndex)}
 onRemove={() => remove(urls[openIndex]!)}
 />
 ) : null}
 </div>
 )
}

function Badge({ children }: { children: string }) {
 return (
 <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-1.5 py-0.5 text-caption-2-medium text-white">
 {children}
 </span>
 )
}

function OrderButton({
 label,
 disabled,
 onClick,
 children,
}: {
 label: string
 disabled: boolean
 onClick: () => void
 children: ReactNode
}) {
 return (
 <button
 type="button"
 aria-label={label}
 disabled={disabled}
 onClick={onClick}
 className="flex size-6 items-center justify-center rounded-full bg-white/95 text-neutral-700 shadow-sm disabled:opacity-40"
 >
 {children}
 </button>
 )
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
 return (
 <button
 type="button"
 aria-label={label}
 onClick={onClick}
 className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-white/95 text-neutral-700 opacity-0 shadow-sm transition group-hover:opacity-100"
 >
 <X className="size-3.5" />
 </button>
 )
}
