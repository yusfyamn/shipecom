import type { ReactNode } from "react"
import { cookies } from "next/headers"
import { APP_NAME } from "@/config/store"
import { adminInter } from "@/lib/fonts/inter"
import { ADMIN_UI_THEME_STORAGE_KEY } from "@/lib/admin/ui/ui-theme"
import "./globals.css"

export const metadata = { title: APP_NAME }

export default async function RootLayout({ children }: { children: ReactNode }) {
 const theme = (await cookies()).get(ADMIN_UI_THEME_STORAGE_KEY)?.value
 return (
 <html lang="en" className={adminInter.variable} {...(theme === "dark" ? { "data-admin-theme": "dark" } : {})}>
 <body>
 {theme === "system" ? (
 <script
 dangerouslySetInnerHTML={{
 __html: `try{if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.setAttribute("data-admin-theme","dark")}catch(e){}`,
 }}
 />
 ) : null}
 {children}
 </body>
 </html>
 )
}
