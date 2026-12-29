/**
 * Product photos in rows: the first spans the full width, the rest sit two
 * to a row. A trailing single photo is centered instead of stretched.
 */
export function Gallery({ images, title }: { images: string[]; title: string }) {
 if (images.length === 0) {
 return <div className="aspect-[3/4] rounded-md bg-[#fafafa]" />
 }

 const rest = images.slice(1)
 const oddLast = rest.length % 2 === 1

 return (
 <div className="grid grid-cols-2 gap-2">
 {images.map((url, index) => {
 const first = index === 0
 const centered = oddLast && index === images.length - 1
 return (
 <div
 key={url}
 className={`aspect-[3/4] overflow-hidden rounded-md bg-[#fafafa] ${
 first || centered ? "col-span-2" : ""
 } ${centered ? "mx-auto w-1/2" : ""}`}
 >
 <img
 src={url}
 alt={first ? title : `${title} ${index + 1}`}
 className="h-full w-full object-cover"
 loading={first ? "eager" : "lazy"}
 />
 </div>
 )
 })}
 </div>
 )
}
