"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

const AdminCrumbContext = createContext<string | null>(null)
const AdminCrumbSetContext = createContext<(label: string | null) => void>(() => {})

export function AdminCrumbProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState<string | null>(null)

  return (
    <AdminCrumbSetContext.Provider value={setLabel}>
      <AdminCrumbContext.Provider value={label}>{children}</AdminCrumbContext.Provider>
    </AdminCrumbSetContext.Provider>
  )
}

export function useAdminCrumb(label: string) {
  const setLabel = useContext(AdminCrumbSetContext)
  useEffect(() => {
    setLabel(label)
    return () => setLabel(null)
  }, [label, setLabel])
}

export function useAdminCrumbLabel() {
  return useContext(AdminCrumbContext)
}
