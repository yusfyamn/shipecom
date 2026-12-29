import { createHmac, createHash } from "node:crypto"

/**
 * File storage behind one small interface, S3-compatible (Cloudflare R2,
 * Amazon S3, MinIO). The core only knows `putObject`. Without the env keys,
 * uploads are unavailable and the panel falls back to pasted image URLs.
 *
 * Env: S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY,
 *      S3_ENDPOINT (e.g. https://<account>.r2.cloudflarestorage.com),
 *      S3_PUBLIC_URL (public base the storefront reads from),
 *      S3_REGION (default "auto" for R2).
 */

type Config = {
  bucket: string
  accessKey: string
  secret: string
  endpoint: string
  publicUrl: string
  region: string
}

function config(): Config | null {
  const bucket = process.env.S3_BUCKET?.trim()
  const accessKey = process.env.S3_ACCESS_KEY_ID?.trim()
  const secret = process.env.S3_SECRET_ACCESS_KEY?.trim()
  const endpoint = process.env.S3_ENDPOINT?.trim().replace(/\/$/, "")
  const publicUrl = process.env.S3_PUBLIC_URL?.trim().replace(/\/$/, "")
  if (!bucket || !accessKey || !secret || !endpoint || !publicUrl) return null
  return { bucket, accessKey, secret, endpoint, publicUrl, region: process.env.S3_REGION?.trim() || "auto" }
}

export function storageConfigured(): boolean {
  return config() !== null
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value).digest()
}

/** Upload bytes and return the public URL, or null when storage is off or fails. */
export async function putObject(key: string, body: Buffer, contentType: string): Promise<string | null> {
  const cfg = config()
  if (!cfg) return null
  const host = new URL(cfg.endpoint).host
  const path = `/${cfg.bucket}/${key}`
  const now = new Date()
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "")
  const date = amzDate.slice(0, 8)
  const payloadHash = createHash("sha256").update(body).digest("hex")
  const headers: Record<string, string> = {
    host,
    "content-type": contentType,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  }
  const signedHeaders = Object.keys(headers).sort().join(";")
  const canonicalHeaders = Object.keys(headers)
    .sort()
    .map((name) => `${name}:${headers[name]}\n`)
    .join("")
  const canonical = ["PUT", path, "", canonicalHeaders, signedHeaders, payloadHash].join("\n")
  const scope = `${date}/${cfg.region}/s3/aws4_request`
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, createHash("sha256").update(canonical).digest("hex")].join("\n")
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${cfg.secret}`, date), cfg.region), "s3"), "aws4_request")
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex")
  headers.authorization =
    `AWS4-HMAC-SHA256 Credential=${cfg.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

  try {
    const res = await fetch(`${cfg.endpoint}${path}`, { method: "PUT", headers, body: new Uint8Array(body) })
    if (!res.ok) return null
    return `${cfg.publicUrl}/${key}`
  } catch {
    return null
  }
}
