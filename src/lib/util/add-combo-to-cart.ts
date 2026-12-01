"use client"

import { addToCart, applyComboPromotionCode } from "@lib/data/cart"
import type { HoneyProductItem } from "@modules/products/components/honey-product-card"

type AddComboToCartParams = {
  items: HoneyProductItem[]
  promoCode?: string
  isAutomatic?: boolean
}

/**
 * Adds a bundle of products to the cart atomically, syncs with Medusa,
 * and dynamically applies a non-automatic combo promotion code when present.
 */
export async function addComboItemsToCart({
  items,
  promoCode,
  isAutomatic = false,
}: AddComboToCartParams): Promise<boolean> {
  if (!items || items.length === 0) return false

  // Group duplicate selections by variantId so quantities add cleanly
  const groupedMap = new Map<string, { item: HoneyProductItem; quantity: number }>()
  for (const item of items) {
    const key = item.variantId || item.id
    if (!key) continue
    const existing = groupedMap.get(key)
    if (existing) {
      existing.quantity += 1
    } else {
      groupedMap.set(key, { item, quantity: 1 })
    }
  }

  const grouped = Array.from(groupedMap.values())
  if (grouped.length === 0) return false

  const flushSync =
    typeof window !== "undefined" ? (window as any).__FLUSH_CART_SYNC__ : null

  if (typeof window !== "undefined" && typeof flushSync === "function") {
    grouped.forEach(({ item, quantity }, idx) => {
      window.dispatchEvent(
        new CustomEvent("cart:item-added", {
          detail: {
            id: `opt_${Date.now()}_${idx}`,
            title: item.title,
            variant: item.weight || "১ কেজি",
            price: item.price,
            thumbnail: item.thumbnail,
            handle: item.handle,
            variantId: item.variantId,
            quantity,
            openDrawer: idx === grouped.length - 1,
          },
        })
      )
    })

    // Allow CartDropdown's event listener to update itemsRef before flushing batch sync
    await new Promise((resolve) => setTimeout(resolve, 40))
    await flushSync()
  } else {
    for (const { item, quantity } of grouped) {
      if (item.variantId) {
        await addToCart({
          variantId: item.variantId,
          quantity,
          countryCode: "bd",
        })
      }
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cart:item-added", {
          detail: { openDrawer: true },
        })
      )
    }
  }

  // Dynamically apply non-automatic promotion code onto the synced server cart
  if (!isAutomatic && promoCode && promoCode.trim().length > 0) {
    const promoRes = (await applyComboPromotionCode(promoCode.trim())) as any
    if (promoRes?.success && promoRes?.cart && typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cart:promo-updated", {
          detail: {
            promotions: promoRes.cart.promotions || [],
            discount_total: promoRes.cart.discount_total ?? 0,
            subtotal: promoRes.cart.subtotal,
            total: promoRes.cart.total,
          },
        })
      )
    }
  }

  return true
}
