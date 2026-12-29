import { useEffect, useRef, useState } from "react"

interface Option {
 value: string
 label: string
 href: string
}

/**
 * Sort control that looks like the rest of the site. The native select menu
 * cannot be styled, so the options render in our own panel and each one
 * links to the page with that sort applied.
 */
export function SortMenu({ options, active }: { options: Option[]; active: string }) {
 const [open, setOpen] = useState(false)
 const root = useRef<HTMLDivElement>(null)
 const current = options.find((option) => option.value === active) ?? options[0]

 useEffect(() => {
  function onPointer(event: PointerEvent) {
   if (!root.current?.contains(event.target as Node)) setOpen(false)
  }
  function onKey(event: KeyboardEvent) {
   if (event.key === "Escape") setOpen(false)
  }
  document.addEventListener("pointerdown", onPointer)
  document.addEventListener("keydown", onKey)
  return () => {
   document.removeEventListener("pointerdown", onPointer)
   document.removeEventListener("keydown", onKey)
  }
 }, [])

 return (
  <div ref={root} className="relative">
   <button
    type="button"
    aria-haspopup="listbox"
    aria-expanded={open}
    onClick={() => setOpen((value) => !value)}
    className={`flex h-9 items-center gap-2 rounded-full border bg-white pl-4 pr-3 text-[13px] text-[#404040] transition-colors hover:border-[#d4d4d4] ${
     open ? "border-[#0a0a0a]" : "border-[#e5e5e5]"
    }`}
   >
    {current?.label}
    <svg
     viewBox="0 0 24 24"
     className={`h-3.5 w-3.5 text-[#737373] transition-transform ${open ? "rotate-180" : ""}`}
     fill="none"
     stroke="currentColor"
     strokeWidth="1.7"
     strokeLinecap="round"
     strokeLinejoin="round"
     aria-hidden="true"
    >
     <path d="m6 9 6 6 6-6" />
    </svg>
   </button>

   {open && (
    <ul
     role="listbox"
     aria-label="Sort"
     className="absolute left-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-[#f0f0f0] bg-white py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
    >
     {options.map((option) => {
      const selected = option.value === active
      return (
       <li key={option.value}>
        <a
         href={option.href}
         role="option"
         aria-selected={selected}
         className={`flex items-center justify-between px-4 py-2 text-[13px] transition-colors hover:bg-[#fafafa] ${
          selected ? "font-medium text-[#0a0a0a]" : "text-[#525252]"
         }`}
        >
         {option.label}
         {selected && (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
           <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
          </svg>
         )}
        </a>
       </li>
      )
     })}
    </ul>
   )}
  </div>
 )
}
