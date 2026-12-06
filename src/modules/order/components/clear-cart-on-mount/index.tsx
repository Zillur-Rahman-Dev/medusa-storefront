"use client"

import { useEffect } from "react"
import { useCart } from "@lib/hooks/use-cart"

export default function ClearCartOnMount() {
  const { clearCartState } = useCart()

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("purehoney_cart_v2")
        localStorage.removeItem("purehoney_promotions")
        sessionStorage.removeItem("medusa_cart_map")
      } catch (e) {
        console.warn("Failed to clear local cart storage:", e)
      }
    }
    clearCartState()
  }, [clearCartState])

  return null
}
