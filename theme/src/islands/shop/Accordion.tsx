import { useState } from "react"

interface Item {
 title: string
 body: string[]
}

/**
 * One section open at a time. The body height is animated with a grid row
 * trick, so it eases open and shut instead of snapping.
 */
export function Accordion({ items }: { items: Item[] }) {
 const [open, setOpen] = useState<number | null>(null)

 return (
 <div className="mt-6 divide-y divide-[#f0f0f0] border-y border-[#f0f0f0]">
 {items.map((item, index) => {
 const shown = open === index
 return (
 <div key={item.title} className="py-4">
 <button
 type="button"
 aria-expanded={shown}
 onClick={() => setOpen(shown ? null : index)}
 className="flex w-full items-center justify-between text-left text-sm font-medium"
 >
 {item.title}
 <span className={`text-[#a3a3a3] transition-transform duration-300 ${shown ? "rotate-45" : ""}`}>+</span>
 </button>
 <div
 className={`grid transition-[grid-template-rows] duration-300 ease-out ${
 shown ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
 }`}
 >
 <div className="overflow-hidden">
 <div className="space-y-2 pt-3 text-[13px] leading-relaxed text-[#525252]">
 {item.body.map((line) => (
 <p key={line}>{line}</p>
 ))}
 </div>
 </div>
 </div>
 </div>
 )
 })}
 </div>
 )
}
