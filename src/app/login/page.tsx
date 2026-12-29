import { LoginForm } from "@/app/login/login-form"
import { APP_NAME } from "@/config/store"

export default function LoginPage() {
 return (
  <main className="admin-root grid min-h-svh bg-(--bg-base)! p-2 md:grid-cols-2 md:gap-1.5 md:p-1.5">
   <div className="hidden flex-col justify-between rounded-2xl bg-[#30271b] p-8 text-white md:flex lg:p-10">
    <span className="text-xl font-semibold tracking-tight">{APP_NAME}</span>
    <p className="max-w-[25ch] text-2xl leading-tight font-medium tracking-tight text-balance lg:text-3xl">
     Manage your store. Orders, products, and customers in one place.
    </p>
   </div>
   <section aria-labelledby="login-heading" className="flex flex-col items-center justify-center rounded-2xl bg-(--bg-subtle) px-5 py-9 ring-1 ring-(--border-base) ring-inset sm:px-8 sm:py-12">
    <LoginForm appName={APP_NAME} />
   </section>
  </main>
 )
}
