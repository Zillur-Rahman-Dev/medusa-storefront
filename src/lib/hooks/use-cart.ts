"use client"

import { useContext, useMemo } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { HttpTypes } from "@medusajs/types"
import {
  CART_QUERY_KEY,
  CartContext,
  CartContextValue,
} from "@lib/context/cart-context"
import { consolidateCartItems, getCartSummary } from "@lib/util/cart-helpers"

async function fetchCartFallback(): Promise<HttpTypes.StoreCart | null> {
  const res = await fetch("/api/cart", { method: "GET", cache: "no-store" })
  if (!res.ok) return null
  const data = await res.json()
  return data?.cart ?? null
}

/**
 * Unified TanStack Query Cart Hook (Single Source of Truth).
 * Uses CartProvider when available, and gracefully falls back to the shared
 * TanStack Query ['cart'] cache on routes outside (main) layout (e.g. /checkout, /order).
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  const queryClient = useQueryClient()

  const { data: fallbackCart = null, isLoading, isFetching } = useQuery<HttpTypes.StoreCart | null>({
    queryKey: CART_QUERY_KEY,
    queryFn: fetchCartFallback,
    enabled: !ctx,
    staleTime: 10 * 1000,
  })

  const fallbackItems = useMemo(
    () => (ctx ? [] : consolidateCartItems(fallbackCart)),
    [ctx, fallbackCart]
  )
  const fallbackSummary = useMemo(
    () => (ctx ? null : getCartSummary(fallbackCart, fallbackItems)),
    [ctx, fallbackCart, fallbackItems]
  )

  if (ctx) {
    return ctx
  }

  return {
    cart: fallbackCart,
    items: fallbackItems,
    summary: fallbackSummary!,
    freeShippingProgress: null,
    shippingOptions: [],
    isInitialLoading: isLoading && !fallbackCart,
    isFetching,
    isDrawerOpen: false,
    isBadgePulsing: false,
    lastCartAddEvent: null,
    toastMessage: null,
    undoItem: null,
    skeletonVariantIds: new Set(),
    dimmedVariantIds: new Set(),
    isSummarySkeleton: false,
    isSummaryDimmed: false,
    isPromoMutating: false,
    promoError: null,
    openDrawer: () => {},
    closeDrawer: () => {},
    dismissToast: () => {},
    dismissUndo: () => {},
    undoLastDelete: () => {},
    addItem: () => {},
    addItemsBatch: async () => false,
    updateItemQuantity: () => {},
    deleteItem: () => {},
    applyPromoCode: async () => ({ success: false }),
    removePromoCode: async () => ({ success: false }),
    clearPromoError: () => {},
    flushSync: async () => true,
    clearCartState: () => queryClient.setQueryData(CART_QUERY_KEY, null),
    setShippingOptions: () => {},
  }
}
