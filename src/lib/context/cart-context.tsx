"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { HttpTypes, StoreCartShippingOption } from "@medusajs/types"
import {
  ConsolidatedCartItem,
  CartSummaryData,
  FreeShippingProgressData,
  buildLocalCartView,
} from "@lib/util/cart-helpers"
import {
  CART_STORE_STORAGE_KEY,
  CHECKOUT_SYNC_FP_KEY,
  clearCheckoutSyncFingerprint,
  getCartSyncFingerprint,
  useCartStore,
} from "@lib/store/cart-store"
import {
  CATALOG_SYNC_QUERY_KEY,
  fetchCatalogProducts,
} from "@lib/util/catalog-sync"
import { trackAddToCart } from "@lib/util/analytics"

export const CART_QUERY_KEY = ["cart"] as const

export type AddToCartInput = {
  variantId: string
  productId?: string
  quantity?: number
  title?: string
  variantTitle?: string
  price?: number
  originalPrice?: number
  thumbnail?: string | null
  handle?: string
  openDrawer?: boolean
}

export type UndoableDeletedItem = {
  variantId?: string
  title: string
  variantTitle: string
  price: number
  originalPrice?: number
  thumbnail?: string | null
  handle?: string
  quantity: number
}

export type CartAddPulseEvent = {
  id: number
  delta: number
}

export type CartContextValue = {
  cart: HttpTypes.StoreCart | null
  items: ConsolidatedCartItem[]
  summary: CartSummaryData
  freeShippingProgress: FreeShippingProgressData | null
  shippingOptions: StoreCartShippingOption[]
  isInitialLoading: boolean
  isFetching: boolean
  isDrawerOpen: boolean
  isBadgePulsing: boolean
  lastCartAddEvent: CartAddPulseEvent | null
  toastMessage: string | null
  undoItem: UndoableDeletedItem | null
  hasStockIssues: boolean
  skeletonVariantIds: Set<string>
  dimmedVariantIds: Set<string>
  isSummarySkeleton: boolean
  isSummaryDimmed: boolean
  isPromoMutating: boolean
  promoError: string | null
  openDrawer: () => void
  closeDrawer: () => void
  dismissToast: () => void
  dismissUndo: () => void
  undoLastDelete: () => void
  addItem: (input: AddToCartInput) => void
  addItemsBatch: (
    inputs: AddToCartInput[],
    opts?: { promoCode?: string; isAutomatic?: boolean; openDrawer?: boolean }
  ) => Promise<boolean>
  updateItemQuantity: (variantIdOrLineId: string, nextQuantity: number) => void
  deleteItem: (variantIdOrLineId: string) => void
  reconcileCartWithCloudflare: () => Promise<void>
  applyPromoCode: (code: string) => Promise<{ success: boolean; error?: string }>
  removePromoCode: (code: string) => Promise<{ success: boolean; error?: string }>
  clearPromoError: () => void
  flushSync: () => Promise<boolean>
  clearCartState: () => void
  setShippingOptions: (options: StoreCartShippingOption[]) => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({
  children,
}: {
  children: React.ReactNode
  initialCart?: HttpTypes.StoreCart | null
  shippingOptions?: StoreCartShippingOption[]
}) {
  const queryClient = useQueryClient()

  const localItems = useCartStore((s) => s.items)
  const variantOrder = useCartStore((s) => s.variantOrder)
  const hasHydrated = useCartStore((s) => s._hasHydrated)

  const [shippingOptions, setShippingOptions] = useState<StoreCartShippingOption[]>([])
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isBadgePulsing, setIsBadgePulsing] = useState(false)
  const [lastCartAddEvent, setLastCartAddEvent] = useState<CartAddPulseEvent | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [undoItem, setUndoItem] = useState<UndoableDeletedItem | null>(null)
  const [isReconciling, setIsReconciling] = useState(false)

  const badgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dropSeqRef = useRef(0)
  const reconcilingRef = useRef(false)

  useEffect(() => {
    return () => {
      if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    }
  }, [])

  // Lock body scroll & Escape key handling for Cart Drawer
  useEffect(() => {
    if (typeof document === "undefined") return
    document.body.style.overflow = isDrawerOpen ? "hidden" : ""
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) {
        setIsDrawerOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isDrawerOpen])

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 4200)
  }, [])

  const dismissToast = useCallback(() => {
    setToastMessage(null)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  const dismissUndo = useCallback(() => {
    setUndoItem(null)
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
  }, [])

  const emitFloatingCartDrop = useCallback((delta: number = 1) => {
    dropSeqRef.current += 1
    setLastCartAddEvent({ id: dropSeqRef.current, delta: Math.max(1, delta) })
  }, [])

  /**
   * Verifies local Zustand items against Cloudflare-cached `/api/search-products`
   * when Cart Drawer or Cart Page opens, updating stale titles/prices/discounts/images/stock.
   */
  const reconcileCartWithCloudflare = useCallback(async () => {
    const storeState = useCartStore.getState()
    if (!storeState._hasHydrated || storeState.items.length === 0) return
    if (reconcilingRef.current) return

    reconcilingRef.current = true
    setIsReconciling(true)
    const startedAt = Date.now()

    try {
      const products = await queryClient.fetchQuery({
        queryKey: CATALOG_SYNC_QUERY_KEY,
        queryFn: fetchCatalogProducts,
        staleTime: 0,
      })

      const elapsed = Date.now() - startedAt
      if (elapsed < 180) {
        await new Promise((resolve) => setTimeout(resolve, 180 - elapsed))
      }

      if (products && products.length > 0) {
        useCartStore.getState().reconcileWithCatalog(products)
      }
    } catch (err) {
      console.warn("[Cart] Cloudflare catalog check skipped:", err)
    } finally {
      reconcilingRef.current = false
      setIsReconciling(false)
    }
  }, [queryClient])

  const openDrawer = useCallback(() => {
    setIsDrawerOpen(true)
    void reconcileCartWithCloudflare()
  }, [reconcileCartWithCloudflare])

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  // 1. Add Item (100% local Zustand + 0ms Golden Honey Drop, zero Render requests)
  const addItem = useCallback(
    (input: AddToCartInput) => {
      if (!input.variantId) return
      const store = useCartStore.getState()
      const hadItemBefore = store.items.some((i) => i.variantId === input.variantId)
      const result = store.addItem(input)

      if (result.capped && !result.added) {
        showToast("সর্বোচ্চ স্টক বা ২০টি পণ্যের সীমা পূর্ণ হয়েছে।")
        if (input.openDrawer === true) openDrawer()
        return
      }

      if (result.added) {
        emitFloatingCartDrop(result.delta)
        trackAddToCart([
          {
            item_id: input.productId || input.variantId,
            item_name: input.title || "খাঁটি প্রাকৃতিক মধু",
            item_variant: input.variantTitle,
            price: Number(input.price) || 0,
            quantity: result.delta > 0 ? result.delta : 1,
          },
        ])
        if (!hadItemBefore) {
          setIsBadgePulsing(true)
          if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
          badgeTimerRef.current = setTimeout(() => setIsBadgePulsing(false), 550)
        }
      }

      if (input.openDrawer === true) {
        openDrawer()
      }
    },
    [emitFloatingCartDrop, openDrawer, showToast]
  )

  // 2. Add Batch (Bundles / Custom Combo / Buy X Get Y -> 0ms Zustand update, zero Render requests)
  const addItemsBatch = useCallback(
    async (
      inputs: AddToCartInput[],
      opts?: { promoCode?: string; isAutomatic?: boolean; openDrawer?: boolean }
    ): Promise<boolean> => {
      if (!inputs || inputs.length === 0) return false
      const { addedCount } = useCartStore.getState().addItemsBatch(inputs, {
        promoCode: opts?.promoCode,
        isAutomatic: opts?.isAutomatic,
      })

      if (addedCount > 0) {
        emitFloatingCartDrop(addedCount)
        trackAddToCart(
          inputs.map((inp) => ({
            item_id: inp.productId || inp.variantId,
            item_name: inp.title || "খাঁটি প্রাকৃতিক মধু",
            item_variant: inp.variantTitle,
            price: Number(inp.price) || 0,
            quantity: Math.max(1, Number(inp.quantity) || 1),
          }))
        )
        setIsBadgePulsing(true)
        if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
        badgeTimerRef.current = setTimeout(() => setIsBadgePulsing(false), 550)
      }

      if (opts?.openDrawer === true) {
        openDrawer()
      }
      return true
    },
    [emitFloatingCartDrop, openDrawer]
  )

  // 3. Delete Item (0ms Zustand removal + Undo Banner)
  const deleteItem = useCallback((variantIdOrLineId: string) => {
    const removed = useCartStore.getState().deleteItem(variantIdOrLineId)
    if (removed) {
      setUndoItem({
        variantId: removed.variantId,
        title: removed.title,
        variantTitle: removed.variantTitle,
        price: removed.price,
        originalPrice: removed.originalPrice,
        thumbnail: removed.thumbnail,
        handle: removed.handle,
        quantity: removed.quantity,
      })
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      undoTimerRef.current = setTimeout(() => setUndoItem(null), 4500)
    }
  }, [])

  // 4. Update Quantity (0ms Zustand update, zero Render requests)
  const updateItemQuantity = useCallback(
    (variantIdOrLineId: string, nextQuantity: number) => {
      const result = useCartStore
        .getState()
        .updateItemQuantity(variantIdOrLineId, nextQuantity)

      if (result.capped) {
        showToast("সর্বোচ্চ স্টক বা ২০টি পণ্যের সীমা পূর্ণ হয়েছে।")
        return
      }
      if (result.delta > 0) {
        emitFloatingCartDrop(result.delta)
        const updated = useCartStore
          .getState()
          .items.find((it) => it.variantId === variantIdOrLineId)
        if (updated) {
          trackAddToCart([
            {
              item_id: updated.productId || updated.variantId,
              item_name: updated.title,
              item_variant: updated.variantTitle,
              price: updated.price,
              quantity: result.delta,
            },
          ])
        }
      }
    },
    [emitFloatingCartDrop, showToast]
  )

  const undoLastDelete = useCallback(() => {
    if (!undoItem || !undoItem.variantId) return
    const snapshot = undoItem
    dismissUndo()
    addItem({
      variantId: snapshot.variantId!,
      quantity: snapshot.quantity,
      title: snapshot.title,
      variantTitle: snapshot.variantTitle,
      price: snapshot.price,
      originalPrice: snapshot.originalPrice,
      thumbnail: snapshot.thumbnail,
      handle: snapshot.handle,
      openDrawer: false,
    })
  }, [addItem, dismissUndo, undoItem])

  // 5. Sync local Zustand cart to Medusa (Render) ONLY when navigating to Checkout
  const flushSync = useCallback(async (): Promise<boolean> => {
    const { regionId, items: currentItems, pendingPromoCodes } =
      useCartStore.getState()

    if (!currentItems || currentItems.length === 0) {
      showToast("আপনার শপিং কার্টে কোনো পণ্য নেই।")
      return false
    }

    const outOfStockLocal = currentItems.some((it) => it.inStock === false)
    const exceedsLocalStock = currentItems.some(
      (it) =>
        Boolean(it.manageInventory) &&
        !it.allowBackorder &&
        typeof it.inventoryQuantity === "number" &&
        it.quantity > it.inventoryQuantity
    )
    if (outOfStockLocal || exceedsLocalStock) {
      showToast(
        "দুঃখিত, কার্টে থাকা স্টক-আউট বা অপর্যাপ্ত স্টকের পণ্যটি বাদ দিয়ে বা পরিমাণ কমিয়ে আবার চেষ্টা করুন।"
      )
      return false
    }

    const fp = getCartSyncFingerprint(regionId, currentItems, pendingPromoCodes)
    if (typeof window !== "undefined") {
      try {
        if (sessionStorage.getItem(CHECKOUT_SYNC_FP_KEY) === fp) {
          return true
        }
      } catch {}
    }

    try {
      const res = await fetch("/api/cart/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regionId,
          desiredItems: currentItems.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          promoCodes: pendingPromoCodes,
          clearAll: false,
        }),
        keepalive: true,
      })

      const data = await res.json().catch(() => null)

      if (!res.ok || !data?.success) {
        if (data?.code === "OUT_OF_STOCK") {
          useCartStore
            .getState()
            .markStockIssues(
              data.outOfStockVariantIds || [],
              data.availableQuantities
            )
          showToast(
            data.error ||
              "দুঃখিত, এক বা একাধিক পণ্যের স্টক বর্তমানে শেষ হয়ে গেছে।"
          )
          return false
        }
        showToast(
          data?.error ||
            "চেকআউটে তথ্য পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
        )
        return false
      }

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(CHECKOUT_SYNC_FP_KEY, fp)
        } catch {}
      }

      if (data?.cart) {
        queryClient.setQueryData(CART_QUERY_KEY, data.cart)
      }
      return true
    } catch (err) {
      console.error("[Cart] Checkout sync error:", err)
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।")
      return false
    }
  }, [queryClient, showToast])

  const clearCartState = useCallback(() => {
    useCartStore.getState().clearCart()
    clearCheckoutSyncFingerprint()
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(CART_STORE_STORAGE_KEY)
        localStorage.removeItem("purehoney_cart_v2")
        localStorage.removeItem("purehoney_promotions")
        sessionStorage.removeItem("medusa_cart_map")
      } catch {}
    }
    queryClient.setQueryData(CART_QUERY_KEY, null)
  }, [queryClient])

  const { items, summary, hasStockIssues } = useMemo(
    () => buildLocalCartView(localItems, variantOrder),
    [localItems, variantOrder]
  )

  const skeletonVariantIds = useMemo(() => {
    if (!isReconciling) return new Set<string>()
    return new Set(items.map((i) => i.variantId || i.id).filter(Boolean))
  }, [isReconciling, items])

  const emptyDimmed = useMemo(() => new Set<string>(), [])

  const applyPromoCode = useCallback(async () => ({ success: false }), [])
  const removePromoCode = useCallback(async () => ({ success: false }), [])
  const clearPromoError = useCallback(() => {}, [])

  const value = useMemo<CartContextValue>(
    () => ({
      cart: null,
      items,
      summary,
      freeShippingProgress: null,
      shippingOptions,
      isInitialLoading: !hasHydrated,
      isFetching: isReconciling,
      isDrawerOpen,
      isBadgePulsing,
      lastCartAddEvent,
      toastMessage,
      undoItem,
      hasStockIssues,
      skeletonVariantIds,
      dimmedVariantIds: emptyDimmed,
      isSummarySkeleton: isReconciling,
      isSummaryDimmed: false,
      isPromoMutating: false,
      promoError: null,
      openDrawer,
      closeDrawer,
      dismissToast,
      dismissUndo,
      undoLastDelete,
      addItem,
      addItemsBatch,
      updateItemQuantity,
      deleteItem,
      reconcileCartWithCloudflare,
      applyPromoCode,
      removePromoCode,
      clearPromoError,
      flushSync,
      clearCartState,
      setShippingOptions,
    }),
    [
      items,
      summary,
      shippingOptions,
      hasHydrated,
      isReconciling,
      isDrawerOpen,
      isBadgePulsing,
      lastCartAddEvent,
      toastMessage,
      undoItem,
      hasStockIssues,
      skeletonVariantIds,
      emptyDimmed,
      openDrawer,
      closeDrawer,
      dismissToast,
      dismissUndo,
      undoLastDelete,
      addItem,
      addItemsBatch,
      updateItemQuantity,
      deleteItem,
      reconcileCartWithCloudflare,
      applyPromoCode,
      removePromoCode,
      clearPromoError,
      flushSync,
      clearCartState,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCartContext() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCartContext must be used inside CartProvider")
  }
  return ctx
}
