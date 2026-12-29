/**
 * Standing pages a store always needs. One template renders them all. The
 * owner edits the shipping line, the returns line, and the contact email in
 * the panel; the rest of these pages is the built-in wording. `{email}` is
 * filled from that contact email and the paragraph is dropped when it is empty.
 */
export const PAGES: Record<string, { title: string; body: string[] }> = {
  shipping: {
 title: "Shipping",
 body: [
 "",
      "Orders are packed and handed to the carrier within two business days. You will get an email with tracking as soon as your order ships.",
      "If an address cannot be delivered to, the carrier will return the parcel to us and we will contact you to arrange a new shipment.",
    ],
  },
  returns: {
 title: "Returns",
 body: [
 "",
      "To start a return, contact us with your order number. Items must be unworn, unwashed, and still tagged.",
      "Refunds go back to the original payment method once the return arrives and is checked.",
    ],
  },
  privacy: {
    title: "Privacy",
    body: [
 "We collect the details needed to take and deliver your order: name, address, email, and order history.",
 "Payment details are handled by our payment provider and never touch our servers. We do not sell personal data.",
 "To ask what we hold about you, or to have it deleted, write to {email}.",
    ],
  },
  terms: {
    title: "Terms",
    body: [
 "Prices are shown in the store currency and include any taxes stated at checkout.",
 "An order is confirmed once payment is captured. If an item sells out before then, we will refund that item in full.",
 "Questions about these terms: {email}.",
    ],
  },
}
