/** Tracking URL for known carriers; otherwise null. */
export function resolveShipmentTrackingUrl(cargoCompany: string, trackingNumber: string): string | null {
  const code = trackingNumber.trim()
  if (!code) return null
  const cargo = cargoCompany.trim().toLowerCase()
  if (cargo.includes("ups")) {
    return `https://www.ups.com/track?tracknum=${encodeURIComponent(code)}`
  }
  if (cargo.includes("fedex")) {
    return `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(code)}`
  }
  if (cargo.includes("dhl")) {
    return `https://www.dhl.com/en/express/tracking.html?AWB=${encodeURIComponent(code)}`
  }
  if (cargo.includes("usps")) {
    return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(code)}`
  }
  return null
}
