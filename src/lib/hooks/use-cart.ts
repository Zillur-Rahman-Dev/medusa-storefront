"use client"

import { useContext, useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  CART_QUERY_KEY,
  CartContext,
  CartContextValue,
} from "@lib/context/cart-context"
import { buildLocalCartView } from "@lib/util/cart-helpers"
import { clearCheckoutSyncFingerprint, useCartStore } from "@lib/store/cart-store"

/**
 * Unified Cart Hook backed by Zustand local-first store inside CartProvider.
 * Outside (main) layout (e.g. /checkout, /order), reads Zustand safely without hitting /api/cart.
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  const queryClient = useQueryClient()

  const localItems = useCartStore((s) => s.items)
  const variantOrder = useCartStore((s) => s.variantOrder)
  const hasHydrated = useCartStore((s) => s._hasHydrated)

  const fallbackView = useMemo(
    () => (ctx ? null : buildLocalCartView(localItems, variantOrder)),
    [ctx, localItems, variantOrder]
  )

  if (ctx) {
    return ctx
  }

  return {
    cart: null,
    items: fallbackView!.items,
    summary: fallbackView!.summary,
    freeShippingProgress: null,
    shippingOptions: [],
    isInitialLoading: !hasHydrated,
    isFetching: false,
    isDrawerOpen: false,
    isBadgePulsing: false,
    lastCartAddEvent: null,
    toastMessage: null,
    undoItem: null,
    hasStockIssues: fallbackView!.hasStockIssues,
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
    reconcileCartWithCloudflare: async () => {},
    applyPromoCode: async () => ({ success: false }),
    removePromoCode: async () => ({ success: false }),
    clearPromoError: () => {},
    flushSync: async () => true,
    clearCartState: () => {
      useCartStore.getState().clearCart()
      clearCheckoutSyncFingerprint()
      queryClient.setQueryData(CART_QUERY_KEY, null)
    },
    setShippingOptions: () => {},
  }
}
