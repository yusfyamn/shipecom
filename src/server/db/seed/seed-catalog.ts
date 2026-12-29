import type { DbTx } from "@/server/db/tx"
import {
 abandonedCarts,
 campaigns,
 categories,
 collections,
 productCollections,
 productVariants,
 products,
 reviews,
} from "@/server/db/schema"
import type { ProductMetadata } from "@/server/db/schema/metadata"

const now = "2026-10-15T20:00:00.000Z"
const earlier = "2026-09-20T12:00:00.000Z"

const categoryRows: (typeof categories.$inferInsert)[] = [
 { id: "cat_tees", name: "Tees", handle: "tees", parentId: null, isActive: true, rank: 0 },
 { id: "cat_sweats", name: "Sweatshirts", handle: "sweatshirts", parentId: null, isActive: true, rank: 1 },
 { id: "cat_joggers", name: "Joggers", handle: "joggers", parentId: null, isActive: true, rank: 2 },
]

/**
 * Demo photos ship with the repo, under public/VARN-Products, so a fresh
 * install shows the same catalog without uploading anything.
 */
function gallery(folder: string, file: string, related: string[]): ProductMetadata {
 const base = `/VARN-Products/${encodeURIComponent(folder)}`
 return {
 galleryUrls: ["", "-1", "-2"].map((suffix) => `${base}/${encodeURIComponent(`${file}${suffix}.webp`)}`),
 videoUrl: "",
 documentUrls: [],
 shippingNotes: "",
 deliveryNotes: "",
 careNotes: "",
 dimensions: { width: "", height: "", depth: "", weight: "", material: "" },
 seo: { title: "", description: "", keywords: "" },
 optionLabels: { color: "", size: "", material: "", style: "" },
 variants: [],
 relatedProductIds: related,
 }
}

const SIZES = ["S", "M", "L", "XL"]
/** Units per size. XL is intentionally out of stock, so the product total is the rest. */
const SIZE_STOCK = (size: string) => (size === "XL" ? 0 : 8)

type DemoProduct = {
 id: string
 title: string
 handle: string
 sku: string
 price: number
 compareAt: number | null
 categoryId: string
 color: string
 summary: string
 folder: string
 file: string
 /** Other products shown in the "Goes with" row. */
 related: string[]
}

const demos: DemoProduct[] = [
 { id: "prod_black_tee", title: "Heavyweight tee", handle: "heavyweight-tee", sku: "TEE-BLK", price: 4800, compareAt: 6200, categoryId: "cat_tees", color: "Black", summary: "260 gsm cotton. Oversized, dropped shoulder.", folder: "VARN-Black-Tshirt", file: "VARN-Black-Tshirt", related: ["prod_wash_tee", "prod_gray_jogger"] },
 { id: "prod_wash_tee", title: "Acid wash tee", handle: "acid-wash-tee", sku: "TEE-WSH", price: 5400, compareAt: null, categoryId: "cat_tees", color: "Grey", summary: "Garment dyed cotton. Faded wash, boxy fit.", folder: "VARN-Wash Effect-Tshirt", file: "VARN-Wash Effect-Tshirt", related: ["prod_wash_sweat", "prod_wash_jogger"] },
 { id: "prod_black_sweat", title: "Crewneck sweatshirt", handle: "crewneck-sweatshirt", sku: "SWT-BLK", price: 9800, compareAt: null, categoryId: "cat_sweats", color: "Black", summary: "Brushed fleece. Ribbed cuffs and hem.", folder: "VARN-Black-Sweat", file: "VARN-Black-Sweat", related: ["prod_black_tee", "prod_gray_jogger"] },
 { id: "prod_gray_sweat", title: "Logo sweatshirt", handle: "logo-sweatshirt", sku: "SWT-GRY", price: 10800, compareAt: 12800, categoryId: "cat_sweats", color: "Grey", summary: "Heavy fleece. Tonal logo across the chest.", folder: "VARN-Gray-sweat", file: "VARN-Gray-sweat", related: ["prod_gray_jogger", "prod_black_tee"] },
 { id: "prod_wash_sweat", title: "Acid wash sweatshirt", handle: "acid-wash-sweatshirt", sku: "SWT-WSH", price: 11200, compareAt: null, categoryId: "cat_sweats", color: "Grey", summary: "Washed fleece. Relaxed through the body.", folder: "VARN-Wash Effect-Sweat", file: "VARN-Wash Effect-Sweat", related: ["prod_wash_tee", "prod_wash_jogger"] },
 { id: "prod_gray_jogger", title: "Relaxed joggers", handle: "relaxed-joggers", sku: "JOG-GRY", price: 8800, compareAt: null, categoryId: "cat_joggers", color: "Grey", summary: "Fleece back cotton. Elastic cuff, side pockets.", folder: "VARN-Gray-Joggers", file: "VARN-Gray-Jogger", related: ["prod_gray_sweat", "prod_black_tee"] },
 { id: "prod_wash_jogger", title: "Acid wash joggers", handle: "acid-wash-joggers", sku: "JOG-WSH", price: 9400, compareAt: 11000, categoryId: "cat_joggers", color: "Grey", summary: "Washed fleece. Tapered leg, drawstring waist.", folder: "VARN-Wash Effect-Jogger", file: "VARN-Wash Effect-Jogger", related: ["prod_wash_sweat", "prod_wash_tee"] },
]

const productRows: (typeof products.$inferInsert)[] = demos.map((demo) => ({
 id: demo.id,
 title: demo.title,
 handle: demo.handle,
 status: "published",
 sku: demo.sku,
 brand: "VÄRN",
 priceAmountMinor: demo.price,
 compareAtAmountMinor: demo.compareAt,
 stockQuantity: SIZES.reduce((sum, size) => sum + SIZE_STOCK(size), 0),
 categoryId: demo.categoryId,
 shortDescription: demo.summary,
 metadata: gallery(demo.folder, demo.file, demo.related),
 createdAt: earlier,
 updatedAt: now,
}))

const variantRows: (typeof productVariants.$inferInsert)[] = demos.flatMap((demo) =>
 SIZES.map((size, rank) => ({
 id: `${demo.id}_${size.toLowerCase()}`,
 productId: demo.id,
 title: `${demo.color} / ${size}`,
 sku: `${demo.sku}-${size}`,
 priceAmountMinor: demo.price,
 compareAtAmountMinor: demo.compareAt,
 stockQuantity: SIZE_STOCK(size),
 color: demo.color,
 size,
 rank,
 createdAt: earlier,
 updatedAt: now,
 })),
)

const collectionRows: (typeof collections.$inferInsert)[] = [
 { id: "col_new", title: "New arrivals", handle: "new-arrivals", isActive: true, rank: 0 },
 { id: "col_wash", title: "Acid wash", handle: "acid-wash", isActive: true, rank: 1 },
 { id: "col_archive", title: "Last season", handle: "last-season", isActive: false, rank: 2 },
]

const membershipRows: (typeof productCollections.$inferInsert)[] = [
 { productId: "prod_black_tee", collectionId: "col_new" },
 { productId: "prod_black_sweat", collectionId: "col_new" },
 { productId: "prod_gray_sweat", collectionId: "col_new" },
 { productId: "prod_gray_jogger", collectionId: "col_new" },
 { productId: "prod_wash_tee", collectionId: "col_wash" },
 { productId: "prod_wash_sweat", collectionId: "col_wash" },
 { productId: "prod_wash_jogger", collectionId: "col_wash" },
]

const cartRows: (typeof abandonedCarts.$inferInsert)[] = [
 {
 id: "cart_1001",
 customerName: "John Smith",
 customerEmail: "john@example.com",
 kind: "registered",
 itemsCount: 2,
 totalAmountMinor: 14600,
 reminderStatus: "sent",
 updatedAt: now,
 items: [
 { variantId: "prod_black_tee_m", quantity: 1, title: "Heavyweight tee — Black / M", unitAmountMinor: 4800 },
 { variantId: "prod_black_sweat_l", quantity: 1, title: "Crewneck sweatshirt — Black / L", unitAmountMinor: 9800 },
 ],
 },
 {
 id: "cart_1002",
 customerName: "Emily Davis",
 customerEmail: "emily@example.com",
 kind: "guest",
 itemsCount: 1,
 totalAmountMinor: 10800,
 reminderStatus: "awaiting",
 updatedAt: earlier,
 items: [{ variantId: "prod_gray_sweat_s", quantity: 1, title: "Logo sweatshirt — Grey / S", unitAmountMinor: 10800 }],
 },
 {
 id: "cart_1003",
 customerName: null,
 customerEmail: "",
 kind: "anonymous",
 itemsCount: 4,
 totalAmountMinor: 23600,
 reminderStatus: "awaiting",
 updatedAt: earlier,
 items: [
 { variantId: "prod_gray_jogger_m", quantity: 1, title: "Relaxed joggers — Grey / M", unitAmountMinor: 8800 },
 { variantId: "prod_wash_tee_l", quantity: 2, title: "Acid wash tee — Grey / L", unitAmountMinor: 5400 },
 { variantId: "prod_wash_jogger_xl", quantity: 1, title: "Acid wash joggers — Grey / XL", unitAmountMinor: 4000 },
 ],
 },
]

const reviewRows: (typeof reviews.$inferInsert)[] = [
 { id: "rev_1001", productId: "prod_black_tee", productTitle: "Heavyweight tee", customerName: "John Smith", customerEmail: "john@example.com", rating: 5, content: "Heavy fabric, holds its shape after washing.", status: "approved", hasReply: true, hasPhotos: false, createdAt: now },
 { id: "rev_1002", productId: "prod_gray_sweat", productTitle: "Logo sweatshirt", customerName: "Emily Davis", customerEmail: "emily@example.com", rating: 4, content: "Soft fleece. The logo sits well.", status: "pending", hasReply: false, hasPhotos: true, createdAt: earlier },
 { id: "rev_1003", productId: "prod_gray_jogger", productTitle: "Relaxed joggers", customerName: "Acme Corp", customerEmail: "orders@acme.example", rating: 2, content: "The grey is darker than the photo.", status: "rejected", hasReply: true, hasPhotos: true, createdAt: earlier },
]

const campaignRows: (typeof campaigns.$inferInsert)[] = [
  { id: "cmp_welcome", code: "WELCOME10", name: "Welcome", status: "active", application: "code", method: "percent", value: 10, usageCount: 42, usageLimit: 500, startsAt: earlier, endsAt: null, createdAt: earlier },
 { id: "cmp_summer", code: "SUMMER", name: "Summer sale", status: "active", application: "automatic", method: "percent", value: 15, usageCount: 310, usageLimit: null, startsAt: "2026-06-01T00:00:00.000Z", endsAt: "2026-08-31T00:00:00.000Z", createdAt: earlier },
 { id: "cmp_launch", code: "LAUNCH25", name: "Launch", status: "active", application: "code", method: "fixed", value: 2500, usageCount: 0, usageLimit: 200, startsAt: "2026-11-01T00:00:00.000Z", endsAt: "2026-11-30T00:00:00.000Z", createdAt: now },
]

export async function seedCatalog(db: DbTx) {
  await db.insert(categories).values(categoryRows)
  await db.insert(products).values(productRows)
 await db.insert(productVariants).values(variantRows)
  await db.insert(collections).values(collectionRows)
  await db.insert(productCollections).values(membershipRows)
  await db.insert(abandonedCarts).values(cartRows)
  await db.insert(reviews).values(reviewRows)
  await db.insert(campaigns).values(campaignRows)
  console.log(
    `catalog seeded: ${productRows.length} products, ${categoryRows.length} categories, ${collectionRows.length} collections, ${cartRows.length} carts, ${reviewRows.length} reviews, ${campaignRows.length} campaigns`,
  )
}
