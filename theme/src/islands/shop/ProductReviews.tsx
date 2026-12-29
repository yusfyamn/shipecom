import { useEffect, useState, type FormEvent } from "react"

type Review = { id: string; rating: number; content: string; reviewerName: string | null; createdAt: string }

const inputClass =
 "w-full rounded-lg border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-[#a3a3a3] focus:border-[#0a0a0a]"

function Stars({ rating }: { rating: number }) {
 return (
 <span className="text-[#0a0a0a]" aria-label={`${rating} out of 5`}>
 {"★".repeat(rating)}
 <span className="text-[#e5e5e5]">{"★".repeat(5 - rating)}</span>
 </span>
 )
}

/** Approved reviews, plus a form whose submission waits for approval. */
export function ProductReviews({ productId }: { productId: string }) {
 const [reviews, setReviews] = useState<Review[] | null>(null)
 const [rating, setRating] = useState(5)
 const [sent, setSent] = useState(false)
 const [error, setError] = useState<string | null>(null)

 useEffect(() => {
 void fetch(`/api/store/reviews?product=${encodeURIComponent(productId)}`)
 .then((response) => (response.ok ? response.json() : null))
 .then((data: { reviews?: Review[] } | null) => setReviews(data?.reviews ?? []))
 .catch(() => setReviews([]))
 }, [productId])

 async function submit(event: FormEvent<HTMLFormElement>) {
 event.preventDefault()
 setError(null)
 const form = new FormData(event.currentTarget)
 const response = await fetch("/api/store/reviews", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 productId,
 name: String(form.get("name") ?? ""),
 email: String(form.get("email") ?? ""),
 content: String(form.get("content") ?? ""),
 rating,
 }),
 })
 const data = (await response.json().catch(() => null)) as { error?: string } | null
 if (!response.ok) {
 setError(data?.error ?? "The review could not be sent.")
 return
 }
 setSent(true)
 }

 return (
 <section className="mt-14 border-t border-[#f0f0f0] pt-10">
 <h2 className="text-lg font-medium tracking-tight">Reviews</h2>

 {reviews === null ? null : reviews.length === 0 ? (
 <p className="mt-4 text-sm text-[#737373]">No reviews yet.</p>
 ) : (
 <ul className="mt-6 divide-y divide-[#f0f0f0]">
 {reviews.map((review) => (
 <li key={review.id} className="py-4">
 <div className="flex items-center justify-between gap-3">
 <p className="text-sm font-medium">{review.reviewerName ?? "Customer"}</p>
 <Stars rating={review.rating} />
 </div>
 <p className="mt-1.5 text-sm leading-relaxed text-[#404040]">{review.content}</p>
 </li>
 ))}
 </ul>
 )}

 {sent ? (
 <p className="mt-8 rounded-lg bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
 Thanks. Your review will appear once it is approved.
 </p>
 ) : (
 <form onSubmit={submit} className="mt-8 grid max-w-lg gap-4">
 <p className="text-sm font-medium">Write a review</p>
 <div className="flex gap-1">
 {[1, 2, 3, 4, 5].map((value) => (
 <button
 key={value}
 type="button"
 onClick={() => setRating(value)}
 aria-label={`${value} star${value > 1 ? "s" : ""}`}
 className={value <= rating ? "text-[#0a0a0a]" : "text-[#e5e5e5]"}
 >
 ★
 </button>
 ))}
 </div>
 <div className="grid gap-4 sm:grid-cols-2">
 <input name="name" required placeholder="Name" autoComplete="name" className={inputClass} />
 <input name="email" type="email" required placeholder="Email" autoComplete="email" className={inputClass} />
 </div>
 <textarea name="content" required rows={4} placeholder="How does it wear?" className={inputClass} />
 {error && <p className="text-sm text-[#b91c1c]">{error}</p>}
 <button type="submit" className="w-fit rounded-full bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white">
 Submit review
 </button>
 </form>
 )}
 </section>
 )
}
