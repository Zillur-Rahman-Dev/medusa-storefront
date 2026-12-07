"use client"

import React, { createContext, useCallback, useContext, useMemo, useState } from "react"

export type UIContextValue = {
  isMobileSearchOpen: boolean
  openMobileSearch: () => void
  closeMobileSearch: () => void
  toggleMobileSearch: () => void
}

const UIContext = createContext<UIContextValue | null>(null)

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  const openMobileSearch = useCallback(() => setIsMobileSearchOpen(true), [])
  const closeMobileSearch = useCallback(() => setIsMobileSearchOpen(false), [])
  const toggleMobileSearch = useCallback(
    () => setIsMobileSearchOpen((prev) => !prev),
    []
  )

  const value = useMemo(
    () => ({
      isMobileSearchOpen,
      openMobileSearch,
      closeMobileSearch,
      toggleMobileSearch,
    }),
    [isMobileSearchOpen, openMobileSearch, closeMobileSearch, toggleMobileSearch]
  )

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) {
    throw new Error("useUI must be used inside UIProvider")
  }
  return ctx
}
