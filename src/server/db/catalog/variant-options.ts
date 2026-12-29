import type { ProductMetadata } from "../schema/metadata"

const legacy = [["color", "Color"], ["size", "Size"], ["material", "Material"], ["style", "Style"]] as const

/** Existing stores are upgraded per product when its variants are saved. */
export function variantOptions(
  metadata: ProductMetadata | null,
  row: { id: string } & Partial<Record<(typeof legacy)[number][0], string | null>>,
) {
  const options = metadata?.variantOptions
  if (options && Object.hasOwn(options, row.id)) return options[row.id]
  return legacy.flatMap(([key, title]) => {
    const value = row[key]?.trim()
    return value ? [{ title, value }] : []
  })
}
