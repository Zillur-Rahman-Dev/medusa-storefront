"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { BANGLADESH_REGION_ID } from "@lib/constants"
import { MAX_ITEM_QUANTITY } from "@lib/util/cart-helpers"
import {
  CatalogProduct,
  buildVariantCatalogLookup,
} from "@lib/util/catalog-sync"

export const CART_STORE_STORAGE_KEY = "purehoney_cart_store_v1"
export const CHECKOUT_SYNC_FP_KEY = "purehoney_checkout_sync_fp"

export type LocalCartItem = {
  variantId: string
  productId?: string
  quantity: number
  title: string
  variantTitle: string
  price: number
  originalPrice?: number
  thumbnail?: string | null
  handle?: string
  inStock?: boolean
  manageInventory?: boolean
  inventoryQuantity?: number | null
  allowBackorder?: boolean
}

export type AddLocalCartInput = {
  variantId: string
  productId?: string
  quantity?: number
  title?: string
  variantTitle?: string
  price?: number
  originalPrice?: number
  thumbnail?: string | null
  handle?: string
}

type CartStoreState = {
  regionId: string
  currencyCode: string
  items: LocalCartItem[]
  variantOrder: string[]
  pendingPromoCodes: string[]
  _hasHydrated: boolean
  setHasHydrated: (hydrated: boolean) => void
  setRegionId: (regionId: string) => void
  addItem: (input: AddLocalCartInput) => { added: boolean; capped: boolean; delta: number }
  addItemsBatch: (
    inputs: AddLocalCartInput[],
    opts?: { promoCode?: string; isAutomatic?: boolean }
  ) => { addedCount: number }
  updateItemQuantity: (
    variantId: string,
    nextQuantity: number
  ) => { delta: number; capped: boolean }
  deleteItem: (variantId: string) => LocalCartItem | null
  reconcileWithCatalog: (products: CatalogProduct[]) => boolean
  markStockIssues: (
    outOfStockVariantIds: string[],
    availableQuantities?: Record<string, number>
  ) => void
  clearPendingPromoCodes: () => void
  clearCart: () => void
}

function resolveSyncedVariantOrder(
  items: LocalCartItem[],
  currentOrder: string[],
  prioritizeVariantIds: string[] = []
): string[] {
  const validIds = new Set(items.map((i) => i.variantId))
  const seen = new Set<string>()
  const next: string[] = []

  for (const id of [...prioritizeVariantIds, ...currentOrder, ...items.map((i) => i.variantId)]) {
    if (id && validIds.has(id) && !seen.has(id)) {
      seen.add(id)
      next.push(id)
    }
  }
  return next
}

export function getCartSyncFingerprint(
  regionId: string,
  items: LocalCartItem[],
  pendingPromoCodes: string[] = []
): string {
  const itemPart = [...items]
    .sort((a, b) => a.variantId.localeCompare(b.variantId))
    .map((i) => `${i.variantId}:${i.quantity}`)
    .join("|")
  const promoPart = [...pendingPromoCodes]
    .map((c) => c.trim())
    .filter(Boolean)
    .sort()
    .join("|")
  return `${regionId}::${itemPart}::${promoPart}`
}

export function clearCheckoutSyncFingerprint() {
  if (typeof window === "undefined") return
  try {
    sessionStorage.removeItem(CHECKOUT_SYNC_FP_KEY)
  } catch {}
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      regionId: BANGLADESH_REGION_ID,
      currencyCode: "bdt",
      items: [],
      variantOrder: [],
      pendingPromoCodes: [],
      _hasHydrated: false,

      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),

      setRegionId: (regionId) =>
        set({ regionId: regionId || BANGLADESH_REGION_ID }),

      addItem: (input) => {
        if (!input.variantId) return { added: false, capped: false, delta: 0 }
        const reqQty = Math.max(1, input.quantity || 1)
        const state = get()
        const existing = state.items.find((i) => i.variantId === input.variantId)

        if (existing) {
          if (existing.quantity >= MAX_ITEM_QUANTITY) {
            return { added: false, capped: true, delta: 0 }
          }
          const maxStockCap =
            existing.manageInventory &&
            !existing.allowBackorder &&
            typeof existing.inventoryQuantity === "number" &&
            existing.inventoryQuantity > 0
              ? Math.min(MAX_ITEM_QUANTITY, existing.inventoryQuantity)
              : MAX_ITEM_QUANTITY

          if (existing.inStock === false) {
            return { added: false, capped: true, delta: 0 }
          }

          const nextQty = Math.min(maxStockCap, existing.quantity + reqQty)
          const delta = nextQty - existing.quantity
          if (delta <= 0) {
            return { added: false, capped: true, delta: 0 }
          }

          clearCheckoutSyncFingerprint()
          const nextItems = state.items.map((it) =>
            it.variantId === input.variantId ? { ...it, quantity: nextQty } : it
          )
          set({
            items: nextItems,
            variantOrder: resolveSyncedVariantOrder(nextItems, state.variantOrder),
          })
          return { added: true, capped: nextQty >= maxStockCap && existing.quantity + reqQty > maxStockCap, delta }
        }

        clearCheckoutSyncFingerprint()
        const initialQty = Math.min(MAX_ITEM_QUANTITY, reqQty)
        const nextItem: LocalCartItem = {
          variantId: input.variantId,
          productId: input.productId,
          quantity: initialQty,
          title: input.title || "খাঁটি প্রাকৃতিক মধু",
          variantTitle: input.variantTitle || "১ কেজি",
          price: Number(input.price ?? 0),
          originalPrice:
            typeof input.originalPrice === "number" &&
            input.originalPrice > Number(input.price ?? 0)
              ? input.originalPrice
              : undefined,
          thumbnail: input.thumbnail ?? null,
          handle: input.handle,
          inStock: true,
        }

        const nextItems = [nextItem, ...state.items]
        set({
          items: nextItems,
          variantOrder: resolveSyncedVariantOrder(nextItems, state.variantOrder, [
            input.variantId,
          ]),
        })
        return { added: true, capped: false, delta: initialQty }
      },

      addItemsBatch: (inputs, opts) => {
        if (!inputs || inputs.length === 0) return { addedCount: 0 }

        const grouped = new Map<string, LocalCartItem>()
        for (const inp of inputs) {
          if (!inp.variantId) continue
          const qty = Math.max(1, inp.quantity || 1)
          const prev = grouped.get(inp.variantId)
          if (prev) {
            prev.quantity += qty
          } else {
            grouped.set(inp.variantId, {
              variantId: inp.variantId,
              productId: inp.productId,
              quantity: qty,
              title: inp.title || "খাঁটি প্রাকৃতিক মধু",
              variantTitle: inp.variantTitle || "১ কেজি",
              price: Number(inp.price ?? 0),
              originalPrice:
                typeof inp.originalPrice === "number" &&
                inp.originalPrice > Number(inp.price ?? 0)
                  ? inp.originalPrice
                  : undefined,
              thumbnail: inp.thumbnail ?? null,
              handle: inp.handle,
              inStock: true,
            })
          }
        }

        const batchList = Array.from(grouped.values())
        if (batchList.length === 0) return { addedCount: 0 }

        clearCheckoutSyncFingerprint()
        const state = get()
        const nextItems = [...state.items]
        const addedVariantIds: string[] = []
        let addedCount = 0

        for (const b of batchList) {
          const idx = nextItems.findIndex((i) => i.variantId === b.variantId)
          if (idx !== -1) {
            const existing = nextItems[idx]
            const nextQty = Math.min(MAX_ITEM_QUANTITY, existing.quantity + b.quantity)
            const diff = Math.max(0, nextQty - existing.quantity)
            addedCount += diff
            nextItems[idx] = { ...existing, quantity: nextQty }
          } else {
            const cappedQty = Math.min(MAX_ITEM_QUANTITY, b.quantity)
            addedCount += cappedQty
            nextItems.unshift({ ...b, quantity: cappedQty })
            addedVariantIds.push(b.variantId)
          }
        }

        let nextPromoCodes = state.pendingPromoCodes
        if (!opts?.isAutomatic && opts?.promoCode && opts.promoCode.trim().length > 0) {
          const clean = opts.promoCode.trim()
          if (
            !nextPromoCodes.some(
              (c) => c.trim().toLowerCase() === clean.toLowerCase()
            )
          ) {
            nextPromoCodes = [...nextPromoCodes, clean]
          }
        }

        set({
          items: nextItems,
          variantOrder: resolveSyncedVariantOrder(
            nextItems,
            state.variantOrder,
            addedVariantIds
          ),
          pendingPromoCodes: nextPromoCodes,
        })

        return { addedCount }
      },

      updateItemQuantity: (variantId, nextQuantity) => {
        const state = get()
        const target = state.items.find((i) => i.variantId === variantId)
        if (!target) return { delta: 0, capped: false }

        if (nextQuantity <= 0) {
          clearCheckoutSyncFingerprint()
          const remaining = state.items.filter((i) => i.variantId !== variantId)
          set({
            items: remaining,
            variantOrder: state.variantOrder.filter((id) => id !== variantId),
          })
          return { delta: -target.quantity, capped: false }
        }

        if (nextQuantity > MAX_ITEM_QUANTITY) {
          return { delta: 0, capped: true }
        }

        const stockMax =
          target.manageInventory &&
          !target.allowBackorder &&
          typeof target.inventoryQuantity === "number" &&
          target.inventoryQuantity >= 0
            ? Math.min(MAX_ITEM_QUANTITY, target.inventoryQuantity)
            : MAX_ITEM_QUANTITY

        if (nextQuantity > target.quantity && target.manageInventory && !target.allowBackorder && nextQuantity > stockMax) {
          return { delta: 0, capped: true }
        }

        clearCheckoutSyncFingerprint()
        const delta = nextQuantity - target.quantity
        const nextItems = state.items.map((it) =>
          it.variantId === variantId ? { ...it, quantity: nextQuantity } : it
        )
        set({ items: nextItems })
        return { delta, capped: false }
      },

      deleteItem: (variantId) => {
        const state = get()
        const target = state.items.find((i) => i.variantId === variantId) || null
        if (!target) return null

        clearCheckoutSyncFingerprint()
        const remaining = state.items.filter((i) => i.variantId !== variantId)
        set({
          items: remaining,
          variantOrder: state.variantOrder.filter((id) => id !== variantId),
          pendingPromoCodes: remaining.length === 0 ? [] : state.pendingPromoCodes,
        })
        return target
      },

      reconcileWithCatalog: (products) => {
        if (!Array.isArray(products) || products.length === 0) {
          return false
        }

        const state = get()
        if (state.items.length === 0) return false

        const { byVariantId, byHandle } = buildVariantCatalogLookup(products)
        let changed = false

        const nextItems = state.items.map((item) => {
          let match = byVariantId.get(item.variantId)
          if (!match && item.handle) {
            const productMatch = byHandle.get(item.handle)
            if (productMatch) {
              const vMatch =
                productMatch.variants?.find((v) => v.id === item.variantId) ||
                productMatch.variants?.find(
                  (v) =>
                    item.variantTitle &&
                    v.title.trim().toLowerCase() === item.variantTitle.trim().toLowerCase()
                )
              if (vMatch) {
                match = { product: productMatch, variant: vMatch }
              }
            }
          }

          if (!match) {
            if (item.inStock !== false) {
              changed = true
              return {
                ...item,
                inStock: false,
                manageInventory: true,
                allowBackorder: false,
                inventoryQuantity: 0,
              }
            }
            return item
          }

          const { product, variant } = match
          const nextTitle = product.title || item.title
          const nextVariantTitle = variant.title || item.variantTitle
          const nextPrice = variant.price > 0 ? variant.price : item.price
          const nextOrig =
            typeof variant.originalPrice === "number" &&
            variant.originalPrice > nextPrice
              ? variant.originalPrice
              : undefined
          const nextThumb =
            variant.thumbnail || product.thumbnail || item.thumbnail || null
          const nextHandle = product.handle || item.handle
          const nextInStock = variant.inStock
          const nextManageInv = variant.manageInventory
          const nextAllowBack = variant.allowBackorder
          const nextInvQty = variant.inventoryQuantity

          if (
            item.productId !== product.id ||
            item.title !== nextTitle ||
            item.variantTitle !== nextVariantTitle ||
            item.price !== nextPrice ||
            item.originalPrice !== nextOrig ||
            item.thumbnail !== nextThumb ||
            item.handle !== nextHandle ||
            item.inStock !== nextInStock ||
            item.manageInventory !== nextManageInv ||
            item.allowBackorder !== nextAllowBack ||
            item.inventoryQuantity !== nextInvQty
          ) {
            changed = true
            return {
              ...item,
              productId: product.id,
              title: nextTitle,
              variantTitle: nextVariantTitle,
              price: nextPrice,
              originalPrice: nextOrig,
              thumbnail: nextThumb,
              handle: nextHandle,
              inStock: nextInStock,
              manageInventory: nextManageInv,
              allowBackorder: nextAllowBack,
              inventoryQuantity: nextInvQty,
            }
          }

          return item
        })

        if (changed) {
          clearCheckoutSyncFingerprint()
          set({ items: nextItems })
        }

        return changed
      },

      markStockIssues: (outOfStockVariantIds, availableQuantities) => {
        if (!outOfStockVariantIds?.length && !availableQuantities) return
        const oosSet = new Set(outOfStockVariantIds || [])
        const state = get()
        const nextItems = state.items.map((item) => {
          const isOos = oosSet.has(item.variantId)
          const avail = availableQuantities?.[item.variantId]
          if (isOos) {
            return {
              ...item,
              inStock: false,
              manageInventory: true,
              allowBackorder: false,
              inventoryQuantity: typeof avail === "number" ? avail : 0,
            }
          }
          if (typeof avail === "number") {
            return {
              ...item,
              inStock: avail > 0,
              manageInventory: true,
              allowBackorder: false,
              inventoryQuantity: avail,
            }
          }
          return item
        })
        clearCheckoutSyncFingerprint()
        set({ items: nextItems })
      },

      clearPendingPromoCodes: () => set({ pendingPromoCodes: [] }),

      clearCart: () => {
        clearCheckoutSyncFingerprint()
        set({
          regionId: BANGLADESH_REGION_ID,
          currencyCode: "bdt",
          items: [],
          variantOrder: [],
          pendingPromoCodes: [],
        })
      },
    }),
    {
      name: CART_STORE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        regionId: state.regionId,
        currencyCode: state.currencyCode,
        items: state.items,
        variantOrder: state.variantOrder,
        pendingPromoCodes: state.pendingPromoCodes,
      }),
      onRehydrateStorage: () => (state) => {
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("purehoney_promotions")
          } catch {}
        }
        state?.setHasHydrated(true)
      },
    }
  )
)
