/**
 * The currencies a store can charge in. One store charges in one of them; the
 * owner picks it in Store settings. There is no exchange rate: every price in
 * the database is already in the chosen currency, so switching it changes what
 * the numbers mean rather than converting them.
 *
 * `digits` is the number of decimal places the minor unit sits behind
 * (ISO 4217). Most currencies have cents; a few, like the yen, have none.
 */

export type StoreCurrency = {
 /** ISO 4217, lowercase. */
 code: string
 name: string
 /** BCP 47 locale that formats this currency the way its market expects. */
 locale: string
 /** Decimal places of the minor unit. 0 means the major unit is the minor unit. */
 digits: number
}

export const STORE_CURRENCIES: readonly StoreCurrency[] = [
 { code: "usd", name: "US dollar", locale: "en-US", digits: 2 },
 { code: "eur", name: "Euro", locale: "de-DE", digits: 2 },
 { code: "gbp", name: "British pound", locale: "en-GB", digits: 2 },
 { code: "try", name: "Turkish lira", locale: "tr-TR", digits: 2 },
 { code: "jpy", name: "Japanese yen", locale: "ja-JP", digits: 0 },
 { code: "cad", name: "Canadian dollar", locale: "en-CA", digits: 2 },
 { code: "aud", name: "Australian dollar", locale: "en-AU", digits: 2 },
 { code: "chf", name: "Swiss franc", locale: "de-CH", digits: 2 },
 { code: "sek", name: "Swedish krona", locale: "sv-SE", digits: 2 },
 { code: "nok", name: "Norwegian krone", locale: "nb-NO", digits: 2 },
 { code: "dkk", name: "Danish krone", locale: "da-DK", digits: 2 },
 { code: "pln", name: "Polish zloty", locale: "pl-PL", digits: 2 },
 { code: "inr", name: "Indian rupee", locale: "en-IN", digits: 2 },
 { code: "brl", name: "Brazilian real", locale: "pt-BR", digits: 2 },
 { code: "mxn", name: "Mexican peso", locale: "es-MX", digits: 2 },
 { code: "krw", name: "South Korean won", locale: "ko-KR", digits: 0 },
] as const

const BY_CODE = new Map(STORE_CURRENCIES.map((currency) => [currency.code, currency]))

/** A known currency, or null when the code is not one the core charges in. */
export function findCurrency(code: string | null | undefined): StoreCurrency | null {
 if (!code) return null
 return BY_CODE.get(code.trim().toLowerCase()) ?? null
}

/** Decimal places of a currency's minor unit. Unknown codes fall back to cents. */
export function minorDigits(code: string | null | undefined): number {
 return findCurrency(code)?.digits ?? 2
}

/** How many minor units make one major unit: 100 for cents, 1 for the yen. */
export function minorFactor(code: string | null | undefined): number {
 return 10 ** minorDigits(code)
}

/** "54" or "19.99" as typed in a form, turned into minor units of `code`. */
export function majorToMinor(value: string, code?: string | null): number {
 const factor = minorFactor(code)
 return Math.round(Number(value) * factor)
}

/** Minor units back to the string a form shows. Whole amounts drop the ".00". */
export function minorToMajor(value: number, code?: string | null): string {
 const digits = minorDigits(code)
 if (digits === 0) return String(Math.round(value))
 const text = (value / minorFactor(code)).toFixed(digits)
 // "54.00" reads as "54"; "0.50" keeps the decimal that makes it half a unit.
 return text.includes(".") ? text.replace(/\.00$/, "") : text
}
