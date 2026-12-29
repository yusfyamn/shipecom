"use client"

import { AdminNavList } from "@/components/admin/sidebar/admin-nav-list"
import { useNavAccordionState } from "@/components/admin/sidebar/use-nav-accordion-state"
import { SidebarGroup, SidebarGroupContent, useSidebar } from "@/components/ui/sidebar"

export function AdminNavGroups({ permissions }: { permissions: readonly string[] }) {
  const { openGroups, setOpenGroups, pathname } = useNavAccordionState()
 const { state } = useSidebar()
 const collapsed = state === "collapsed"

  return (
    <SidebarGroup className="p-0">
      <SidebarGroupContent className="p-0">
 <AdminNavList
 pathname={pathname}
 collapsed={collapsed}
 permissions={permissions}
 openGroups={openGroups}
 setOpenGroups={setOpenGroups}
 />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
