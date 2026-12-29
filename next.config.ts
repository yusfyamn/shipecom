import type { NextConfig } from "next"
import { ADMIN_LEGACY_REDIRECTS } from "./src/config/admin-legacy-redirects"

const embedFrameAncestors =
  process.env.MARKETING_EMBED_ORIGINS ??
  "http://localhost:4321 http://127.0.0.1:4321"

const nextConfig: NextConfig = {
  // Keep the repository's contributor and agent instructions under source control.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors 'self' ${embedFrameAncestors}`,
          },
        ],
      },
    ]
  },
  async redirects() {
    return ADMIN_LEGACY_REDIRECTS.map((r) => ({
      source: r.source,
      destination: r.destination,
      permanent: true,
    }))
  },
}

export default nextConfig
