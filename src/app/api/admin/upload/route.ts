import { requirePermission } from "@/server/auth/permissions"
import { putObject, storageConfigured } from "@/server/services/storage"

const MAX_BYTES = 10 * 1024 * 1024

function extension(name: string, type: string): string {
  const fromName = name.includes(".") ? name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : ""
  if (fromName) return fromName
  return type.split("/").pop() ?? "bin"
}

/** Product media upload to the configured object storage bucket. */
export async function POST(request: Request) {
  await requirePermission("products")
  if (!storageConfigured()) {
    return Response.json({ error: "Storage is not configured. Set the storage env keys or paste an image URL." }, { status: 501 })
  }
  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return Response.json({ error: "No file." }, { status: 400 })
  if (file.size > MAX_BYTES) return Response.json({ error: "File is too large (max 10 MB)." }, { status: 413 })
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
    return Response.json({ error: "Only image or video files." }, { status: 415 })
  }
  const key = `products/${crypto.randomUUID()}.${extension(file.name, file.type)}`
  const url = await putObject(key, Buffer.from(await file.arrayBuffer()), file.type)
  if (!url) return Response.json({ error: "Upload failed." }, { status: 502 })
  return Response.json({ url })
}
