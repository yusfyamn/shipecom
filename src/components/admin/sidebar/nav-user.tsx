"use client"

import { useRef, useState } from "react"
import {
 NavUserButton,
 NavUserSidebarMenu,
} from "@/components/admin/sidebar/nav-user-sidebar-menu"
import type { AdminShellUser } from "@/lib/admin/nav/shell-user"

export function NavUser({ user }: { user: AdminShellUser }) {
 const [menuOpen, setMenuOpen] = useState(false)
  const sidebarUserRef = useRef<HTMLDivElement>(null)
  const currentAvatar = user.avatar || user.email
  const currentName = user.name

 return (
 <div className="flex shrink-0 items-center py-[0.3125rem] pl-[7px] pr-[0.625rem] group-data-[collapsible=icon]:justify-start group-data-[collapsible=icon]:pr-0">
 <div ref={sidebarUserRef} className="relative flex min-w-0 flex-1 items-center">
 <NavUserButton
 email={user.email}
 name={currentName}
 avatar={currentAvatar}
 sidebarMode
 onClick={() => setMenuOpen((value) => !value)}
 />
 <NavUserSidebarMenu
 open={menuOpen}
 name={currentName}
 email={user.email}
 avatar={currentAvatar}
 anchorRef={sidebarUserRef}
 onClose={() => setMenuOpen(false)}
 />
 </div>
 </div>
 )
}
