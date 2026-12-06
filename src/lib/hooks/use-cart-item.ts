"use client"

import { useCallback, useMemo } from "react"
import { useCart } from "@lib/hooks/use-cart"

/**
 * Reads and updates a specific product variant's quantity directly from
 * the single-source-of-truth TanStack Query ['cart'] cache.
 */
export function useCartItem(variantId?: string, productHandle?: string) {
  const { items, updateItemQuantity } = useCart()

  const matchedItem = useMemo(() => {
    if (variantId) {
      return items.find((i) => i.variantId === variantId)
    }
    if (productHandle) {
      return items.find((i) => i.productHandle === productHandle)
    }
    return undefined
  }, [items, variantId, productHandle])

  const quantity = matchedItem?.quantity ?? 0

  const setQuantity = useCallback(
    (newQty: number) => {
      const targetKey = variantId || matchedItem?.id
      if (targetKey) {
        updateItemQuantity(targetKey, newQty)
      }
    },
    [variantId, matchedItem?.id, updateItemQuantity]
  )

  return { quantity, setQuantity }
}
