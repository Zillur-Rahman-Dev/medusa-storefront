"use client"

import { Home, ShoppingBag, Search, User } from "lucide-react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"
import { useCart } from "@lib/hooks/use-cart"
import { useUI } from "@lib/context/ui-context"
import { formatSize } from "@lib/util/money"
import { usePathname } from "next/navigation"

export default function MobileBottomNav() {
  const { summary, openDrawer } = useCart()
  const { toggleMobileSearch } = useUI()
  const pathname = usePathname()
  const cartCount = summary.totalItems
  const isProductPage = /^\/[^/]+\/products\/[^/]+$/.test(pathname)
  const isCartPage = /^\/[^/]+\/cart$/.test(pathname)

  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault()
    toggleMobileSearch()
  }

  const handleCartClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (typeof window !== "undefined" && window.location.pathname.includes("/checkout")) {
      window.location.href = "/bd/checkout"
      return
    }
    openDrawer()
  }

  if (isProductPage || isCartPage) {
    return null
  }

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-amber-600 dark:bg-amber-700 text-white shadow-2xl border-t border-amber-500/40 px-2 py-1.5 transition-colors duration-300">
      <div className="grid grid-cols-4 items-center text-center">
        {/* 1. HOME */}
        <LocalizedClientLink
          href="/"
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-white hover:text-amber-100 active:scale-95 transition-all"
        >
          <Home className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-bold tracking-wider">হোম</span>
        </LocalizedClientLink>

        {/* 2. CART */}
        <button
          type="button"
          onClick={handleCartClick}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-white hover:text-amber-100 active:scale-95 transition-all relative w-full cursor-pointer focus:outline-none"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-zinc-900 dark:bg-black text-white font-black text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-md border border-white/20">
                {formatSize(String(cartCount))}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold tracking-wider">কার্ট</span>
        </button>

        {/* 3. SEARCH */}
        <button
          type="button"
          onClick={handleSearchClick}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-white hover:text-amber-100 active:scale-95 transition-all cursor-pointer focus:outline-none"
        >
          <Search className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-bold tracking-wider">খুঁজুন</span>
        </button>

        {/* 4. ACCOUNT */}
        <LocalizedClientLink
          href="/account"
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-white hover:text-amber-100 active:scale-95 transition-all"
        >
          <User className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-bold tracking-wider">অ্যাকাউন্ট</span>
        </LocalizedClientLink>
      </div>
    </div>
  )
}
