import { minorDigits, minorFactor } from "@/config/currency"
import { localeForCurrency } from "@/config/store"

/**
 * Transactional mail behind one small interface. Resend today; the core only
 * knows `sendMail`. Without RESEND_API_KEY mail is skipped silently, so a
 * self-hosted install works before any provider is connected.
 */

function formatMoney(amountMinor: number, currency: string): string {
 const code = currency.toUpperCase()
 const digits = minorDigits(code)
 return new Intl.NumberFormat(localeForCurrency(code), {
 style: "currency",
 currency: code,
 minimumFractionDigits: digits,
 maximumFractionDigits: digits,
 }).format(amountMinor / minorFactor(code))
}

export type Mail = {
  to: string
  subject: string
  text: string
}

export async function sendMail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.MAIL_FROM?.trim()
  if (!key || !from || !mail.to) return false
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: mail.to, subject: mail.subject, text: mail.text }),
    })
    return res.ok
  } catch {
    return false
  }
}

/** Cart reminder. Returns false when mail is skipped (no provider) or rejected. */
export function sendCartReminder(input: { email: string; itemsCount: number; totalMinor: number; currency?: string }) {
 const total = formatMoney(input.totalMinor, input.currency ?? "usd")
 const items = input.itemsCount === 1 ? "1 item" : `${input.itemsCount} items`
 return sendMail({
 to: input.email,
 subject: "You left items in your cart",
 text: `You still have ${items} (${total}) waiting in your cart. Come back whenever you are ready and we will keep them for you.`,
 })
}

/**
 * Order receipt. `skipped` means no mail provider is configured, so there is
 * nothing to retry until the keys exist. `failed` means the provider was
 * there and said no — the order keeps that and the panel can send it again.
 */
export async function sendOrderConfirmation(input: {
 email: string
 displayId: number
 totalMinor: number
 currency: string
}): Promise<"sent" | "failed" | "skipped"> {
 const key = process.env.RESEND_API_KEY?.trim()
 const from = process.env.MAIL_FROM?.trim()
 if (!key || !from || !input.email) return "skipped"
 const total = formatMoney(input.totalMinor, input.currency)
 const ok = await sendMail({
 to: input.email,
 subject: `Order #${input.displayId} confirmed`,
 text: `Thank you. Your order #${input.displayId} (${total}) is confirmed. We will email tracking as soon as it ships.`,
 })
 return ok ? "sent" : "failed"
}
