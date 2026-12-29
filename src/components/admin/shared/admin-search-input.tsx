"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { Search, X } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"
import { adminSearchFieldClass } from "@/lib/admin/ui/ui-classes"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

interface AdminSearchInputProps extends Omit<ComponentProps<"input">, "onChange" | "value" | "defaultValue"> {
  /** Current search value (from URL or local state). */
  value?: string
  /** Called after debounce — returns new query string */
  onChange: (q: string) => void
  /** Show clear button — shown automatically when value is non-empty */
  clearable?: boolean
  /** Debounce duration ms (default: 500) */
  debounceMs?: number
  placeholder?: string
  className?: string
}

/**
 * AdminSearchInput — admin lists debounce + clear.
 * Local state while typing; URL updates on debounce or Enter.
 */
export function AdminSearchInput({
  value = "",
  onChange,
  clearable = true,
  debounceMs = 500,
  placeholder = "Search…",
  className,
  ...props
}: AdminSearchInputProps) {
  const [draft, setDraft] = useState(value)
  const committedRef = useRef(value)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
 const onChangeRef = useRef(onChange)
 useEffect(() => {
 onChangeRef.current = onChange
 })

 const [seenValue, setSeenValue] = useState(value)
 if (seenValue !== value) {
 setSeenValue(value)
 setDraft((current) => (current === value ? current : value))
 }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function commit(q: string) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
    if (q === committedRef.current) return
    committedRef.current = q
    onChangeRef.current(q)
  }

  function scheduleCommit(q: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => commit(q), debounceMs)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value
    setDraft(q)
    scheduleCommit(q)
  }

  function handleClear() {
    setDraft("")
    commit("")
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      commit(draft)
    }
  }

  const showClear = clearable && draft.length > 0

  return (
    <div className={cn(adminSearchFieldClass, className)}>
      <AdminIcon icon={Search} size="md" className="pointer-events-none text-muted-foreground/60" />
      <input
        data-admin-search-input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-body-regular text-[var(--fg-base)] outline-none placeholder:text-muted-foreground/60"
        {...props}
      />
      {showClear ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label={copy.clearSearch}
          className="shrink-0 rounded p-0.5 text-muted-foreground/60 transition-colors hover:text-foreground"
        >
          <AdminIcon icon={X} size="sm" />
        </button>
      ) : null}
    </div>
  )
}
