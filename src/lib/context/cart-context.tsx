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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { HttpTypes, StoreCartShippingOption } from "@medusajs/types"
import { applyComboPromotionCode, applyPromotions } from "@lib/data/cart"
import {
  ConsolidatedCartItem,
  CartSummaryData,
  FreeShippingProgressData,
  MAX_ITEM_QUANTITY,
  consolidateCartItems,
  getCartSummary,
  getFreeShippingProgress,
} from "@lib/util/cart-helpers"

export const CART_QUERY_KEY = ["cart"] as const

export type AddToCartInput = {
  variantId: string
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
  addItemsBatch: (inputs: AddToCartInput[], opts?: { promoCode?: string; isAutomatic?: boolean; openDrawer?: boolean }) => Promise<boolean>
  updateItemQuantity: (variantIdOrLineId: string, nextQuantity: number) => void
  deleteItem: (variantIdOrLineId: string) => void
  applyPromoCode: (code: string) => Promise<{ success: boolean; error?: string }>
  removePromoCode: (code: string) => Promise<{ success: boolean; error?: string }>
  clearPromoError: () => void
  flushSync: () => Promise<boolean>
  clearCartState: () => void
  setShippingOptions: (options: StoreCartShippingOption[]) => void
}

export const CartContext = createContext<CartContextValue | null>(null)

async function fetchCartFromApi(): Promise<HttpTypes.StoreCart | null> {
  const res = await fetch("/api/cart", {
    method: "GET",
    cache: "no-store",
  })
  if (!res.ok) {
    throw new Error("Failed to fetch cart")
  }
  const data = await res.json()
  return data?.cart ?? null
}

function buildOptimisticLineItem(input: AddToCartInput, qty: number): HttpTypes.StoreCartLineItem {
  const unitPrice = Number(input.price ?? 0)
  return {
    id: `opt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: input.title || "খাঁটি প্রাকৃতিক মধু",
    subtitle: input.variantTitle || "১ কেজি",
    thumbnail: input.thumbnail ?? null,
    quantity: qty,
    variant_id: input.variantId,
    product_handle: input.handle,
    product_title: input.title || "খাঁটি প্রাকৃতিক মধু",
    unit_price: unitPrice,
    compare_at_unit_price: input.originalPrice ?? null,
    original_total: unitPrice * qty,
    total: unitPrice * qty,
    subtotal: unitPrice * qty,
    created_at: new Date().toISOString(),
    variant: {
      id: input.variantId,
      title: input.variantTitle || "১ কেজি",
      product: {
        title: input.title || "খাঁটি প্রাকৃতিক মধু",
        handle: input.handle,
        thumbnail: input.thumbnail ?? null,
      },
    } as any,
    adjustments: [],
  } as unknown as HttpTypes.StoreCartLineItem
}

function findTargetVariantKey(
  items: HttpTypes.StoreCartLineItem[],
  variantIdOrLineId: string
): string | null {
  const found = items.find(
    (i) => i.variant_id === variantIdOrLineId || i.variant?.id === variantIdOrLineId || i.id === variantIdOrLineId
  )
  return found ? found.variant_id || found.variant?.id || found.id : null
}

export function CartProvider({
  children,
  initialCart = null,
  shippingOptions: initialShippingOptions = [],
}: {
  children: React.ReactNode
  initialCart?: HttpTypes.StoreCart | null
  shippingOptions?: StoreCartShippingOption[]
}) {
  const queryClient = useQueryClient()
  const [shippingOptions, setShippingOptions] = useState<StoreCartShippingOption[]>(initialShippingOptions)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isBadgePulsing, setIsBadgePulsing] = useState(false)
  const [lastCartAddEvent, setLastCartAddEvent] = useState<CartAddPulseEvent | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [undoItem, setUndoItem] = useState<UndoableDeletedItem | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [variantOrder, setVariantOrder] = useState<string[]>(() =>
    (initialCart?.items || []).map((i) => i.variant_id || i.id)
  )

  // Granular loading states for Partial Inline Skeleton & Flicker-free Dim
  const [skeletonVariantIds, setSkeletonVariantIds] = useState<Set<string>>(() => new Set())
  const [dimmedVariantIds, setDimmedVariantIds] = useState<Set<string>>(() => new Set())
  const [isSummarySkeleton, setIsSummarySkeleton] = useState(false)
  const [isSummaryDimmed, setIsSummaryDimmed] = useState(false)

  // Refs for coalesced server synchronization & rapid-click protection
  const syncTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isSyncingRef = useRef(false)
  const pendingResyncRef = useRef(false)
  const syncWaitersRef = useRef<Array<(ok: boolean) => void>>([])
  const badgeTimerRef = useRef<NodeJS.Timeout | null>(null)
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null)
  const undoTimerRef = useRef<NodeJS.Timeout | null>(null)
  const rapidClicksRef = useRef<Record<string, number>>({})
  const rapidResetTimersRef = useRef<Record<string, NodeJS.Timeout>>({})
  const prevInitialCartRef = useRef<HttpTypes.StoreCart | null | undefined>(initialCart)
  const hasClientMutatedRef = useRef(false)
  const mutationSeqRef = useRef(0)
  const itemMutationSeqRef = useRef(0)
  const lastSyncedItemSeqRef = useRef(0)
  const inFlightItemSeqRef = useRef(0)
  const dropSeqRef = useRef(0)
  const isPromoMutatingRef = useRef(false)
  const promoInFlightRef = useRef<Promise<unknown> | null>(null)

  const {
    data: cart = null,
    isLoading,
    isFetching,
  } = useQuery<HttpTypes.StoreCart | null>({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      const seqAtStart = mutationSeqRef.current
      if (isSyncingRef.current || syncTimerRef.current) {
        return queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ?? null
      }
      const fetched = await fetchCartFromApi()
      if (mutationSeqRef.current !== seqAtStart || isSyncingRef.current || syncTimerRef.current) {
        return queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ?? null
      }
      return fetched
    },
    initialData: initialCart,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  })

  // Keep shippingOptions updated from SSR props
  useEffect(() => {
    if (initialShippingOptions && initialShippingOptions.length > 0) {
      setShippingOptions(initialShippingOptions)
    }
  }, [initialShippingOptions])

  // Sync SSR initialCart updates ONLY if no client mutation has taken place yet
  useEffect(() => {
    if (prevInitialCartRef.current === initialCart) return
    prevInitialCartRef.current = initialCart
    if (!hasClientMutatedRef.current && !isSyncingRef.current && !syncTimerRef.current) {
      queryClient.setQueryData(CART_QUERY_KEY, initialCart ?? null)
    }
  }, [initialCart, queryClient])

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
      if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      Object.values(rapidResetTimersRef.current).forEach((t) => clearTimeout(t))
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
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200)
  }, [])

  const dismissToast = useCallback(() => {
    setToastMessage(null)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  const dismissUndo = useCallback(() => {
    setUndoItem(null)
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
  }, [])

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const clearLoadingIndicators = useCallback(() => {
    setSkeletonVariantIds(new Set())
    setDimmedVariantIds(new Set())
    setIsSummarySkeleton(false)
    setIsSummaryDimmed(false)
  }, [])

  // Core batch sync mutation against /api/cart/batch -> returns full live StoreCart
  const performBatchSync = useCallback(async (): Promise<boolean> => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current)
      syncTimerRef.current = null
    }

    if (isSyncingRef.current) {
      if (itemMutationSeqRef.current !== inFlightItemSeqRef.current) {
        pendingResyncRef.current = true
      }
      return new Promise<boolean>((resolve) => {
        syncWaitersRef.current.push(resolve)
      })
    }

    isSyncingRef.current = true
    const syncSeq = mutationSeqRef.current
    const syncItemSeq = itemMutationSeqRef.current
    inFlightItemSeqRef.current = syncItemSeq
    let overallSuccess = true

    try {
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })

      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const consolidated = consolidateCartItems(currentCart)
      const desiredItems = consolidated
        .filter((i) => Boolean(i.variantId) && i.quantity > 0)
        .map((i) => ({ variantId: i.variantId!, quantity: i.quantity }))

      const res = await fetch("/api/cart/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          desiredItems,
          clearAll: desiredItems.length === 0,
        }),
        keepalive: true,
      })

      if (!res.ok) {
        overallSuccess = false
        throw new Error("Cart sync failed")
      }

      const data = await res.json()
      lastSyncedItemSeqRef.current = syncItemSeq

      if (itemMutationSeqRef.current !== syncItemSeq && !syncTimerRef.current) {
        pendingResyncRef.current = true
      }

      const isLatest = mutationSeqRef.current === syncSeq && !pendingResyncRef.current && !syncTimerRef.current
      if (isLatest) {
        if (data?.cartDeleted || desiredItems.length === 0) {
          queryClient.setQueryData(CART_QUERY_KEY, null)
        } else if (data?.cart) {
          queryClient.setQueryData(CART_QUERY_KEY, data.cart)
        }
      }
    } catch (err) {
      console.error("[useCart] batch sync error:", err)
      overallSuccess = false
      if (!pendingResyncRef.current && !syncTimerRef.current) {
        await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
      }
      showToast("কার্ট আপডেট করতে সমস্যা হয়েছে, সার্ভারের সাথে পুনরায় সিঙ্ক করা হয়েছে।")
    } finally {
      isSyncingRef.current = false
      inFlightItemSeqRef.current = 0
      if (pendingResyncRef.current) {
        pendingResyncRef.current = false
        const nextOk = await performBatchSync()
        const waiters = syncWaitersRef.current.splice(0)
        waiters.forEach((fn) => fn(nextOk))
        overallSuccess = nextOk
      } else {
        if (!syncTimerRef.current && !isPromoMutatingRef.current && mutationSeqRef.current === syncSeq) {
          clearLoadingIndicators()
        }
        if (!syncTimerRef.current) {
          const waiters = syncWaitersRef.current.splice(0)
          waiters.forEach((fn) => fn(overallSuccess))
        }
      }
    }

    return overallSuccess
  }, [clearLoadingIndicators, queryClient, showToast])

  const scheduleSync = useCallback(
    (delayMs: number = 250) => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
      syncTimerRef.current = setTimeout(() => {
        syncTimerRef.current = null
        void performBatchSync()
      }, delayMs)
    },
    [performBatchSync]
  )

  const flushItemSync = useCallback(async (): Promise<boolean> => {
    const hasTimer = Boolean(syncTimerRef.current)
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current)
      syncTimerRef.current = null
    }

    if (isSyncingRef.current) {
      if (hasTimer || itemMutationSeqRef.current !== inFlightItemSeqRef.current) {
        pendingResyncRef.current = true
      }
      return new Promise<boolean>((resolve) => {
        syncWaitersRef.current.push(resolve)
      })
    }

    const hasUnsyncedItems =
      hasTimer ||
      pendingResyncRef.current ||
      itemMutationSeqRef.current !== lastSyncedItemSeqRef.current

    if (!hasUnsyncedItems) {
      return true
    }

    pendingResyncRef.current = false
    return performBatchSync()
  }, [performBatchSync])

  const flushSync = useCallback(async (): Promise<boolean> => {
    const itemSynced = await flushItemSync()
    if (promoInFlightRef.current) {
      try {
        await promoInFlightRef.current
      } catch {
        // Promo errors are surfaced via promoError state
      }
    }
    return itemSynced
  }, [flushItemSync])

  const trackRapidClick = useCallback(
    (variantKey: string) => {
      const nextClicks = (rapidClicksRef.current[variantKey] || 0) + 1
      rapidClicksRef.current[variantKey] = nextClicks
      if (rapidResetTimersRef.current[variantKey]) {
        clearTimeout(rapidResetTimersRef.current[variantKey])
      }
      rapidResetTimersRef.current[variantKey] = setTimeout(() => {
        rapidClicksRef.current[variantKey] = 0
      }, 900)

      if (nextClicks >= 5) {
        rapidClicksRef.current[variantKey] = 0
        void performBatchSync()
      } else {
        scheduleSync(260)
      }
    },
    [performBatchSync, scheduleSync]
  )

  const emitFloatingCartDrop = useCallback((delta: number = 1) => {
    dropSeqRef.current += 1
    setLastCartAddEvent({ id: dropSeqRef.current, delta: Math.max(1, delta) })
  }, [])

  // 1. Add Item (0ms Optimistic Update + Partial Inline Skeleton for new item)
  const addItem = useCallback(
    (input: AddToCartInput) => {
      if (!input.variantId) return
      const addQty = Math.max(1, input.quantity || 1)

      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const currentItems = currentCart?.items || []
      const existing = currentItems.filter(
        (i) => i.variant_id === input.variantId || i.variant?.id === input.variantId
      )

      const existingTotalQty = existing.reduce((s, i) => s + (i.quantity || 0), 0)
      if (existingTotalQty >= MAX_ITEM_QUANTITY) {
        showToast("সর্বোচ্চ ২০টি পণ্য অর্ডার করা যাবে")
        if (input.openDrawer === true) setIsDrawerOpen(true)
        return
      }

      const nextQty = Math.min(MAX_ITEM_QUANTITY, existingTotalQty + addQty)
      const isNewItem = existing.length === 0

      hasClientMutatedRef.current = true
      mutationSeqRef.current += 1
      itemMutationSeqRef.current += 1
      void queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })

      emitFloatingCartDrop(addQty)

      if (isNewItem) {
        setIsBadgePulsing(true)
        if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
        badgeTimerRef.current = setTimeout(() => setIsBadgePulsing(false), 550)

        setVariantOrder((prev) => [input.variantId, ...prev.filter((k) => k !== input.variantId)])
      }

      // Lock skeleton ONLY on this item + summary until final sync completes
      setSkeletonVariantIds((prev) => new Set(prev).add(input.variantId))
      setIsSummarySkeleton(true)

      queryClient.setQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY, (prev) => {
        const baseCart: any = prev || {
          id: "optimistic_cart",
          currency_code: "bdt",
          items: [],
          promotions: [],
          discount_total: 0,
        }

        const baseItems = [...(baseCart.items || [])]
        if (isNewItem) {
          const optItem = buildOptimisticLineItem(input, nextQty)
          return {
            ...baseCart,
            items: [optItem, ...baseItems],
          }
        }

        let updatedFirst = false
        const nextItems = baseItems
          .map((item) => {
            if (item.variant_id === input.variantId || item.variant?.id === input.variantId) {
              if (!updatedFirst) {
                updatedFirst = true
                return {
                  ...item,
                  quantity: nextQty,
                  total: item.unit_price * nextQty,
                  original_total: (item.original_unit_price || item.unit_price) * nextQty,
                }
              }
              return null
            }
            return item
          })
          .filter(Boolean)

        return {
          ...baseCart,
          items: nextItems,
        }
      })

      if (input.openDrawer === true) {
        setIsDrawerOpen(true)
      }

      if (isNewItem) {
        // Brand new items sync immediately so skeleton resolves as fast as possible
        scheduleSync(80)
      } else {
        trackRapidClick(input.variantId)
      }
    },
    [emitFloatingCartDrop, queryClient, scheduleSync, showToast, trackRapidClick]
  )

  // 2. Add Combo / Multiple Items Atomically
  const addItemsBatch = useCallback(
    async (
      inputs: AddToCartInput[],
      opts?: { promoCode?: string; isAutomatic?: boolean; openDrawer?: boolean }
    ): Promise<boolean> => {
      if (!inputs || inputs.length === 0) return false

      // Group duplicates by variantId
      const groupedMap = new Map<string, AddToCartInput & { quantity: number }>()
      for (const item of inputs) {
        if (!item.variantId) continue
        const qty = Math.max(1, item.quantity || 1)
        const existing = groupedMap.get(item.variantId)
        if (existing) {
          existing.quantity += qty
        } else {
          groupedMap.set(item.variantId, { ...item, quantity: qty })
        }
      }

      const grouped = Array.from(groupedMap.values())
      if (grouped.length === 0) return false

      hasClientMutatedRef.current = true
      mutationSeqRef.current += 1
      itemMutationSeqRef.current += 1
      void queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })

      setIsBadgePulsing(true)
      if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
      badgeTimerRef.current = setTimeout(() => setIsBadgePulsing(false), 550)
      const batchQty = grouped.reduce((s, g) => s + g.quantity, 0)
      emitFloatingCartDrop(batchQty)

      setSkeletonVariantIds((prev) => {
        const next = new Set(prev)
        grouped.forEach((g) => next.add(g.variantId))
        return next
      })
      setIsSummarySkeleton(true)

      setVariantOrder((prev) => {
        const addedKeys = grouped.map((g) => g.variantId)
        return [...addedKeys, ...prev.filter((k) => !addedKeys.includes(k))]
      })

      queryClient.setQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY, (prev) => {
        const baseCart: any = prev || {
          id: "optimistic_cart",
          currency_code: "bdt",
          items: [],
          promotions: [],
          discount_total: 0,
        }
        const nextItems = [...(baseCart.items || [])]

        for (const g of grouped) {
          const idx = nextItems.findIndex(
            (it) => it.variant_id === g.variantId || it.variant?.id === g.variantId
          )
          if (idx !== -1) {
            const existing = nextItems[idx]
            const newQty = Math.min(MAX_ITEM_QUANTITY, (existing.quantity || 0) + g.quantity)
            nextItems[idx] = {
              ...existing,
              quantity: newQty,
              total: existing.unit_price * newQty,
              original_total: (existing.original_unit_price || existing.unit_price) * newQty,
            }
          } else {
            nextItems.unshift(buildOptimisticLineItem(g, Math.min(MAX_ITEM_QUANTITY, g.quantity)))
          }
        }

        return {
          ...baseCart,
          items: nextItems,
        }
      })

      if (opts?.openDrawer === true) {
        setIsDrawerOpen(true)
      }

      const synced = await flushSync()

      if (synced && !opts?.isAutomatic && opts?.promoCode && opts.promoCode.trim().length > 0) {
        setIsSummarySkeleton(true)
        const promoRes = (await applyComboPromotionCode(opts.promoCode)) as any
        if (promoRes?.success && promoRes?.cart) {
          queryClient.setQueryData(CART_QUERY_KEY, promoRes.cart)
        }
        setIsSummarySkeleton(false)
      }

      return synced
    },
    [emitFloatingCartDrop, flushSync, queryClient]
  )

  // 4. Delete Item (0ms Optimistic Removal + Undo Toast)
  const deleteItem = useCallback(
    (variantIdOrLineId: string) => {
      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const currentItems = currentCart?.items || []
      const targetKey = findTargetVariantKey(currentItems, variantIdOrLineId) || variantIdOrLineId

      const consolidated = consolidateCartItems(currentCart)
      const removed = consolidated.find(
        (i) => i.variantId === targetKey || i.id === variantIdOrLineId || i.lineIds.includes(variantIdOrLineId)
      )

      if (removed) {
        setUndoItem({
          variantId: removed.variantId,
          title: removed.title,
          variantTitle: removed.variantTitle,
          price: removed.originalUnitPrice || removed.unitPrice,
          thumbnail: removed.thumbnail,
          handle: removed.productHandle,
          quantity: removed.quantity,
        })
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
        undoTimerRef.current = setTimeout(() => setUndoItem(null), 4500)
      }

      hasClientMutatedRef.current = true
      mutationSeqRef.current += 1
      itemMutationSeqRef.current += 1
      void queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })

      setVariantOrder((prev) => prev.filter((k) => k !== targetKey))
      // Summary totals/promos recalculate on delete; unrelated remaining items do NOT skeleton
      setSkeletonVariantIds((prev) => {
        if (!prev.has(targetKey)) return prev
        const next = new Set(prev)
        next.delete(targetKey)
        return next
      })
      setIsSummarySkeleton(true)

      queryClient.setQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY, (prev) => {
        if (!prev) return null
        const remaining = (prev.items || []).filter(
          (i) =>
            i.id !== variantIdOrLineId &&
            i.variant_id !== targetKey &&
            i.variant?.id !== targetKey
        )
        return {
          ...prev,
          items: remaining,
        }
      })

      scheduleSync(60)
    },
    [queryClient, scheduleSync]
  )

  // 3. Update Item Quantity (0ms Optimistic, steady values without flicker)
  const updateItemQuantity = useCallback(
    (variantIdOrLineId: string, nextQuantity: number) => {
      if (nextQuantity <= 0) {
        deleteItem(variantIdOrLineId)
        return
      }
      if (nextQuantity > MAX_ITEM_QUANTITY) {
        showToast("সর্বোচ্চ ২০টি পণ্য অর্ডার করা যাবে")
        return
      }

      hasClientMutatedRef.current = true
      mutationSeqRef.current += 1
      itemMutationSeqRef.current += 1
      void queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })

      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const targetKey =
        findTargetVariantKey(currentCart?.items || [], variantIdOrLineId) || variantIdOrLineId
      const prevQty = (currentCart?.items || [])
        .filter(
          (i) =>
            i.id === variantIdOrLineId ||
            i.variant_id === targetKey ||
            i.variant?.id === targetKey
        )
        .reduce((s, i) => s + (i.quantity || 0), 0)

      if (nextQuantity > prevQty) {
        emitFloatingCartDrop(nextQuantity - prevQty)
      }

      // Continuous Skeleton Lock from 1st click through last click ONLY on this item & summary
      setSkeletonVariantIds((prev) => new Set(prev).add(targetKey))
      setIsSummarySkeleton(true)

      queryClient.setQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY, (prev) => {
        if (!prev) return prev
        let updatedFirst = false
        const nextItems = (prev.items || [])
          .map((item) => {
            const matches =
              item.id === variantIdOrLineId ||
              item.variant_id === targetKey ||
              item.variant?.id === targetKey
            if (matches) {
              if (!updatedFirst) {
                updatedFirst = true
                const oldQty = Math.max(1, item.quantity || 1)
                const ratio = nextQuantity / oldQty
                const prevTotal = typeof (item as any).total === "number" ? (item as any).total : item.unit_price * oldQty
                const prevOrigTotal = typeof (item as any).original_total === "number" ? (item as any).original_total : item.unit_price * oldQty
                const nextAdjs = Array.isArray((item as any).adjustments)
                  ? (item as any).adjustments.map((a: any) => ({
                      ...a,
                      amount: Math.round(Number(a?.amount || 0) * ratio),
                    }))
                  : []
                return {
                  ...item,
                  quantity: nextQuantity,
                  total: Math.round(prevTotal * ratio),
                  original_total: Math.round(prevOrigTotal * ratio),
                  adjustments: nextAdjs,
                }
              }
              return null
            }
            return item
          })
          .filter(Boolean) as HttpTypes.StoreCartLineItem[]

        return {
          ...prev,
          items: nextItems,
        }
      })

      trackRapidClick(targetKey)
    },
    [deleteItem, emitFloatingCartDrop, queryClient, showToast, trackRapidClick]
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
      thumbnail: snapshot.thumbnail,
      handle: snapshot.handle,
      openDrawer: false,
    })
  }, [addItem, dismissUndo, undoItem])

  // 5. Promo Code Mutations via TanStack Query useMutation
  const promoMutation = useMutation({
    mutationFn: async (codes: string[]) => {
      // Ensure any pending cart item sync finishes first so server cart exists and has latest items
      await flushItemSync()
      const res = await applyPromotions(codes)
      if (res?.success && res?.cart) {
        mutationSeqRef.current += 1
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      }
      return res
    },
    onMutate: async () => {
      isPromoMutatingRef.current = true
      hasClientMutatedRef.current = true
      mutationSeqRef.current += 1
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
      setPromoError(null)
      setIsSummarySkeleton(true)
      const currentItems = consolidateCartItems(
        queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      )
      setSkeletonVariantIds(
        new Set(currentItems.map((i) => i.variantId || i.id).filter(Boolean) as string[])
      )
    },
    onSuccess: async (res: any) => {
      if (res?.success && res?.cart) {
        mutationSeqRef.current += 1
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      } else if (res && !res.success) {
        setPromoError(res.error || "প্রোমো কোডটি সঠিক নয় বা এর মেয়াদ শেষ হয়ে গেছে।")
      } else {
        await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
      }
    },
    onError: () => {
      setPromoError("প্রোমো কোড প্রয়োগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
    },
    onSettled: () => {
      isPromoMutatingRef.current = false
      if (!isSyncingRef.current && !syncTimerRef.current) {
        clearLoadingIndicators()
      }
    },
  })

  const applyPromoCode = useCallback(
    async (rawCode: string): Promise<{ success: boolean; error?: string }> => {
      const cleanCode = rawCode.trim()
      if (!cleanCode) {
        const msg = "দয়া করে একটি সঠিক প্রোমো কোড লিখুন।"
        setPromoError(msg)
        return { success: false, error: msg }
      }

      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const currentPromos: any[] = (currentCart as any)?.promotions || []
      if (
        currentPromos.some(
          (p) => p?.code && p.code.trim().toLowerCase() === cleanCode.toLowerCase()
        )
      ) {
        const msg = "এই প্রোমো কোডটি ইতিমধ্যে প্রয়োগ করা হয়েছে।"
        setPromoError(msg)
        return { success: false, error: msg }
      }

      const existingManualCodes = currentPromos
        .filter((p) => !p?.is_automatic && p?.code)
        .map((p) => String(p.code))
      const promoPromise = promoMutation.mutateAsync([...existingManualCodes, cleanCode])
      promoInFlightRef.current = promoPromise
      try {
        const res = await promoPromise
        if (res && !res.success) {
          return { success: false, error: res.error }
        }
        return { success: true }
      } finally {
        if (promoInFlightRef.current === promoPromise) {
          promoInFlightRef.current = null
        }
      }
    },
    [promoMutation, queryClient]
  )

  const removePromoCode = useCallback(
    async (codeToRemove: string): Promise<{ success: boolean; error?: string }> => {
      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      const currentPromos: any[] = (currentCart as any)?.promotions || []
      const remainingManualCodes = currentPromos
        .filter(
          (p) =>
            !p?.is_automatic &&
            p?.code &&
            p.code.trim().toLowerCase() !== codeToRemove.trim().toLowerCase()
        )
        .map((p) => String(p.code))

      const promoPromise = promoMutation.mutateAsync(remainingManualCodes)
      promoInFlightRef.current = promoPromise
      try {
        const res = await promoPromise
        if (res && !res.success) {
          return { success: false, error: res.error }
        }
        return { success: true }
      } finally {
        if (promoInFlightRef.current === promoPromise) {
          promoInFlightRef.current = null
        }
      }
    },
    [promoMutation, queryClient]
  )

  const clearCartState = useCallback(() => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current)
      syncTimerRef.current = null
    }
    pendingResyncRef.current = false
    itemMutationSeqRef.current = 0
    lastSyncedItemSeqRef.current = 0
    setVariantOrder([])
    clearLoadingIndicators()
    queryClient.setQueryData(CART_QUERY_KEY, null)
  }, [clearLoadingIndicators, queryClient])

  const items = useMemo(
    () => consolidateCartItems(cart, variantOrder),
    [cart, variantOrder]
  )

  const summary = useMemo(() => getCartSummary(cart, items), [cart, items])

  const freeShippingProgress = useMemo(
    () => getFreeShippingProgress(cart, shippingOptions, summary.subtotal),
    [cart, shippingOptions, summary.subtotal]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      items,
      summary,
      freeShippingProgress,
      shippingOptions,
      isInitialLoading: isLoading && !cart,
      isFetching,
      isDrawerOpen,
      isBadgePulsing,
      lastCartAddEvent,
      toastMessage,
      undoItem,
      skeletonVariantIds,
      dimmedVariantIds,
      isSummarySkeleton,
      isSummaryDimmed,
      isPromoMutating: promoMutation.isPending,
      promoError,
      openDrawer,
      closeDrawer,
      dismissToast,
      dismissUndo,
      undoLastDelete,
      addItem,
      addItemsBatch,
      updateItemQuantity,
      deleteItem,
      applyPromoCode,
      removePromoCode,
      clearPromoError: () => setPromoError(null),
      flushSync,
      clearCartState,
      setShippingOptions,
    }),
    [
      cart,
      items,
      summary,
      freeShippingProgress,
      shippingOptions,
      isLoading,
      isFetching,
      isDrawerOpen,
      isBadgePulsing,
      lastCartAddEvent,
      toastMessage,
      undoItem,
      skeletonVariantIds,
      dimmedVariantIds,
      isSummarySkeleton,
      isSummaryDimmed,
      promoMutation.isPending,
      promoError,
      openDrawer,
      closeDrawer,
      dismissToast,
      dismissUndo,
      undoLastDelete,
      addItem,
      addItemsBatch,
      updateItemQuantity,
      deleteItem,
      applyPromoCode,
      removePromoCode,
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
