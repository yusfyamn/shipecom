import { useEffect, useState, type FormEvent } from "react"
import { siteContainer } from "@/lib/layout"
import { formatPrice } from "@/lib/money"

type Customer = { id: string; email: string; firstName: string | null; lastName: string | null; phone: string | null }
type Order = {
  id: string
  display_id: number
  status: string
  payment_status: string
  created_at: string
  total: number
  tracking_number: string | null
  cargo_company: string | null
  items: { id: string; title: string; quantity: number; unit_price: number }[]
}
type Address = {
  id: string
  first_name: string
  last_name: string
  address_1: string
  city: string
  postal_code: string | null
  country_code: string
}

const inputClass =
  "w-full rounded-lg border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-[#a3a3a3] focus:border-[#0a0a0a]"
const labelClass = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#737373]"

async function post(path: string, body: unknown) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = (await response.json().catch(() => null)) as { error?: string } | null
  if (!response.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.")
  return data
}

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const isRegister = mode === "register"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const form = new FormData(event.currentTarget)
    try {
      if (isRegister) {
        await post("/api/store/auth/register", {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
          first_name: String(form.get("firstName") ?? ""),
          last_name: String(form.get("lastName") ?? ""),
        })
      } else {
        await post("/api/store/auth/login", {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        })
      }
      window.location.href = "/account"
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
      setBusy(false)
    }
  }

  return (
    <section className={`${siteContainer} flex justify-center py-16`}>
      <div className="w-full max-w-sm">
        <h1 className="text-center text-3xl font-medium tracking-tight">{isRegister ? "Create account" : "Sign in"}</h1>
        <form onSubmit={submit} className="mt-8 space-y-4">
          {isRegister && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelClass}>First name</span>
                <input name="firstName" autoComplete="given-name" required className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Last name</span>
                <input name="lastName" autoComplete="family-name" required className={inputClass} />
              </label>
            </div>
          )}
          <label className="block">
            <span className={labelClass}>Email</span>
            <input name="email" type="email" autoComplete="email" required className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Password</span>
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={8}
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#0a0a0a] py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[#737373]">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <a href="/login" className="font-medium text-[#0a0a0a] underline">
                Sign in
              </a>
            </>
          ) : (
            <>
              New here?{" "}
              <a href="/register" className="font-medium text-[#0a0a0a] underline">
                Create an account
              </a>
            </>
          )}
        </p>
      </div>
    </section>
  )
}

export function LoginPage() {
  return <AuthForm mode="login" />
}

export function RegisterPage() {
  return <AuthForm mode="register" />
}

/** Signed-in view: profile summary plus order history. Redirects to /login when there is no session. */
export function AccountPage() {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function loadAddresses() {
    const res = await fetch("/api/store/auth/addresses")
    const data = (await res.json().catch(() => null)) as { addresses?: Address[] } | null
    setAddresses(data?.addresses ?? [])
  }

  useEffect(() => {
    void (async () => {
      try {
        const me = await fetch("/api/store/auth/me")
        const meData = (await me.json().catch(() => null)) as { customer?: Customer | null } | null
        if (!meData?.customer) {
          window.location.href = "/login"
          return
        }
        setCustomer(meData.customer)
        const res = await fetch("/api/store/orders")
        const data = (await res.json().catch(() => null)) as { orders?: Order[] } | null
        setOrders(data?.orders ?? [])
        await loadAddresses()
      } finally {
        setReady(true)
      }
    })()
  }, [])

  async function logout() {
    await fetch("/api/store/auth/logout", { method: "POST" }).catch(() => null)
    window.location.href = "/"
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    const form = new FormData(event.currentTarget)
    try {
      const res = await fetch("/api/store/auth/update-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: String(form.get("firstName") ?? ""),
          last_name: String(form.get("lastName") ?? ""),
          phone: String(form.get("phone") ?? ""),
        }),
      })
      const data = (await res.json().catch(() => null)) as { customer?: Customer; error?: string } | null
      if (!res.ok || !data?.customer) throw new Error(data?.error ?? "Could not save.")
      setCustomer(data.customer)
      setNotice("Profile saved.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.")
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    const form = new FormData(event.currentTarget)
    try {
      await post("/api/store/auth/change-password", {
        old_password: String(form.get("oldPassword") ?? ""),
        new_password: String(form.get("newPassword") ?? ""),
      })
      event.currentTarget.reset()
      setNotice("Password updated.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password.")
    }
  }

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    const form = new FormData(event.currentTarget)
    try {
      await post("/api/store/auth/addresses", {
        first_name: String(form.get("firstName") ?? ""),
        last_name: String(form.get("lastName") ?? ""),
        address_1: String(form.get("address1") ?? ""),
        city: String(form.get("city") ?? ""),
        postal_code: String(form.get("postalCode") ?? ""),
        country_code: String(form.get("countryCode") ?? "US"),
      })
      event.currentTarget.reset()
      await loadAddresses()
      setNotice("Address added.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add address.")
    }
  }

  async function removeAddress(id: string) {
    await fetch(`/api/store/auth/addresses/${id}`, { method: "DELETE" }).catch(() => null)
    await loadAddresses()
  }

  if (!ready || !customer) return <section className={`${siteContainer} py-16`} />

  const name = `${customer.firstName ?? ""} ${customer.lastName ?? ""}`.trim()

  return (
    <section className={`${siteContainer} py-12 pb-16`}>
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-medium tracking-tight">Account</h1>
            <p className="mt-2 text-sm text-[#737373]">
              {name ? `${name} · ` : ""}
              {customer.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-[#e5e5e5] bg-white px-5 py-2.5 text-sm font-medium transition-colors hover:border-[#0a0a0a]"
          >
            Sign out
          </button>
        </div>

        {notice && <p className="rounded-xl bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">{notice}</p>}
        {error && (
          <p role="alert" className="rounded-xl bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">
            {error}
          </p>
        )}

        <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
          <h2 className="text-lg font-medium tracking-tight">Orders</h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-[#737373]">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#f0f0f0]">
              {orders.map((order) => (
                <li key={order.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">Order #{order.display_id}</p>
                    <p className="text-sm tabular-nums">{formatPrice(order.total)}</p>
                  </div>
                  <p className="mt-1 text-xs text-[#a3a3a3]">
                    {new Date(order.created_at).toLocaleDateString("en-US")} · {order.status} · {order.payment_status}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-[#525252]">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.title} × {item.quantity}
                      </li>
                    ))}
                  </ul>
                  {order.tracking_number && (
                    <p className="mt-2 text-xs text-[#737373]">
                      Tracking: {order.cargo_company ? `${order.cargo_company} · ` : ""}
                      {order.tracking_number}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
          <h2 className="text-lg font-medium tracking-tight">Profile</h2>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelClass}>First name</span>
                <input name="firstName" defaultValue={customer.firstName ?? ""} className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Last name</span>
                <input name="lastName" defaultValue={customer.lastName ?? ""} className={inputClass} />
              </label>
            </div>
            <label className="block">
              <span className={labelClass}>Phone</span>
              <input name="phone" defaultValue={customer.phone ?? ""} className={inputClass} />
            </label>
            <button type="submit" className="rounded-full bg-[#0a0a0a] px-6 py-2.5 text-sm font-semibold text-white">
              Save profile
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
          <h2 className="text-lg font-medium tracking-tight">Password</h2>
          <form onSubmit={savePassword} className="mt-4 space-y-4">
            <label className="block">
              <span className={labelClass}>Current password</span>
              <input name="oldPassword" type="password" autoComplete="current-password" required className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>New password</span>
              <input name="newPassword" type="password" autoComplete="new-password" required minLength={8} className={inputClass} />
            </label>
            <button type="submit" className="rounded-full border border-[#e5e5e5] px-6 py-2.5 text-sm font-medium">
              Update password
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
          <h2 className="text-lg font-medium tracking-tight">Addresses</h2>
          {addresses.length === 0 ? (
            <p className="mt-3 text-sm text-[#737373]">No saved addresses.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {addresses.map((address) => (
                <li key={address.id} className="flex items-start justify-between gap-3 rounded-lg border border-[#f0f0f0] p-4 text-sm">
                  <span>
                    <span className="block font-medium">
                      {address.first_name} {address.last_name}
                    </span>
                    <span className="block text-[#525252]">{address.address_1}</span>
                    <span className="block text-[#525252]">
                      {address.city}
                      {address.postal_code ? ` · ${address.postal_code}` : ""} · {address.country_code}
                    </span>
                  </span>
                  <button type="button" onClick={() => removeAddress(address.id)} className="text-xs font-medium text-[#b91c1c]">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addAddress} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelClass}>First name</span>
                <input name="firstName" required className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Last name</span>
                <input name="lastName" required className={inputClass} />
              </label>
            </div>
            <label className="block">
              <span className={labelClass}>Address</span>
              <input name="address1" required className={inputClass} />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className={labelClass}>City</span>
                <input name="city" required className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Postal code</span>
                <input name="postalCode" className={inputClass} />
              </label>
              <label className="block">
                <span className={labelClass}>Country</span>
                <input name="countryCode" defaultValue="US" maxLength={2} className={inputClass} />
              </label>
            </div>
            <button type="submit" className="rounded-full bg-[#0a0a0a] px-6 py-2.5 text-sm font-semibold text-white">
              Add address
            </button>
          </form>
        </section>
      </div>
    </section>
  )
}
