"use client"

import { useActionState, useEffect, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { clearSessionAction, loginAction } from "@/features/auth/actions"
import { Input } from "@/components/ui/input"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"

export function LoginForm({ appName }: { appName: string }) {
 const [state, action, pending] = useActionState(loginAction, null)
 const [showPassword, setShowPassword] = useState(false)
 // Arriving here means the session was missing or belonged to someone who was
 // removed. Drop whatever cookie is left so the next page does not reject it.
 useEffect(() => {
 void clearSessionAction()
 }, [])

 return (
 <form action={action} className="w-full max-w-[22rem]">
 <span
 aria-hidden="true"
 className="admin-sidebar-avatar-frame mx-auto mb-5 flex items-center justify-center"
 style={{
  ["--admin-sidebar-avatar-size-outer" as string]: "2.75rem",
  ["--admin-sidebar-avatar-size-inner" as string]: "2.45rem",
  ["--admin-sidebar-avatar-radius-outer" as string]: "12px",
 }}
 >
 <span className="admin-sidebar-avatar-frame__inner flex items-center justify-center text-2xl leading-none font-semibold text-foreground">
 {appName.slice(0, 1).toUpperCase()}
 </span>
 </span>
 <h1 id="login-heading" className="text-center text-2xl font-semibold tracking-tight text-(--fg-base)">Sign in</h1>
 <p className="mt-2 text-center text-sm text-(--fg-muted)">Enter your credentials to open the admin panel.</p>
 <div className="mt-8 flex flex-col gap-4">
 <div className="space-y-1.5">
 <label htmlFor="login-email" className="block text-sm font-medium text-(--fg-base)">Email</label>
 <Input
 id="login-email"
 name="email"
 type="email"
 autoComplete="username"
 required
 placeholder="name@example.com"
 className="h-11 px-3"
 />
 </div>
 <div className="space-y-1.5">
 <label htmlFor="login-password" className="block text-sm font-medium text-(--fg-base)">Password</label>
 <div className="relative">
 <Input
 id="login-password"
 name="password"
 type={showPassword ? "text" : "password"}
 autoComplete="current-password"
 required
 className="h-11 px-3 pr-12"
 />
 <button
 type="button"
 onClick={() => setShowPassword((visible) => !visible)}
 aria-label={showPassword ? "Hide password" : "Show password"}
 className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-lg text-(--fg-muted) hover:text-(--fg-base) focus-visible:outline-2 focus-visible:-outline-offset-2"
 >
 {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
 </button>
 </div>
 </div>
 {state?.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
 <button type="submit" disabled={pending} className={cn(adminSurface.primaryBtn, "h-11! w-full justify-center")}>
 {pending ? "Signing in…" : "Sign in"}
 </button>
 </div>
 </form>
 )
}
