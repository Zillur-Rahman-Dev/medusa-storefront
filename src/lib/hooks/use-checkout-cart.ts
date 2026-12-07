"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { HttpTypes } from "@medusajs/types"
import { applyPromotions, setShippingMethod } from "@lib/data/cart"
import { CART_QUERY_KEY } from "@lib/context/cart-context"
import { consolidateCartItems, getCartSummary } from "@lib/util/cart-helpers"

export const CHECKOUT_PROMO_MUTATION_KEY = ["checkout", "promo"] as const
export const CHECKOUT_SHIPPING_MUTATION_KEY = ["checkout", "shipping"] as const

// Shared across all hook callers on the page so one component never overwrites another's mutation
let lastCheckoutSeededCartId: string | null = null
let hasCheckoutMutated = false

async function fetchCheckoutCartFromApi(): Promise<HttpTypes.StoreCart | null> {
  const res = await fetch("/api/cart", { method: "GET", cache: "no-store" })
  if (!res.ok) return null
  const data = await res.json()
  return data?.cart ?? null
}

/**
 * Server-First TanStack Query hook for Checkout.
 * Shares the ['cart'] query cache and cart-helpers.ts with Cart Drawer and Cart Page,
 * and exposes global mutation locks without CustomEvents, router.refresh(), or stale SSR overwrites.
 */
export function useCheckoutCart(initialCart?: HttpTypes.StoreCart | null) {
  const queryClient = useQueryClient()
  const [promoError, setPromoError] = useState<string | null>(null)
  const seededOnceRef = useRef(false)

  const promoMutatingCount = useIsMutating({
    mutationKey: CHECKOUT_PROMO_MUTATION_KEY,
  })
  const shippingMutatingCount = useIsMutating({
    mutationKey: CHECKOUT_SHIPPING_MUTATION_KEY,
  })

  const isPromoMutating = promoMutatingCount > 0
  const isShippingMutating = shippingMutatingCount > 0
  const isCheckoutBusy = isPromoMutating || isShippingMutating

  // Seed SSR initialCart ONLY once per cart ID (never overwrite after a client mutation)
  useEffect(() => {
    if (!initialCart?.id) return
    if (lastCheckoutSeededCartId !== initialCart.id) {
      lastCheckoutSeededCartId = initialCart.id
      hasCheckoutMutated = false
      seededOnceRef.current = true
      queryClient.setQueryData(CART_QUERY_KEY, initialCart)
    } else if (!seededOnceRef.current && !hasCheckoutMutated && !isCheckoutBusy) {
      seededOnceRef.current = true
      const existing = queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY)
      if (!existing) {
        queryClient.setQueryData(CART_QUERY_KEY, initialCart)
      }
    }
  }, [initialCart, isCheckoutBusy, queryClient])

  const { data: cart = initialCart ?? null } = useQuery<HttpTypes.StoreCart | null>({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      if (isCheckoutBusy) {
        return (
          queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ??
          initialCart ??
          null
        )
      }
      return fetchCheckoutCartFromApi()
    },
    initialData: () => {
      return (
        queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ??
        initialCart ??
        undefined
      )
    },
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  })

  const promoMutation = useMutation({
    mutationKey: CHECKOUT_PROMO_MUTATION_KEY,
    mutationFn: async (codes: string[]) => {
      const res = await applyPromotions(codes)
      // Commit updated server cart to cache BEFORE mutation settles so skeleton hides straight into new data with zero blink
      if (res?.success && res?.cart) {
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      }
      return res
    },
    onMutate: async () => {
      hasCheckoutMutated = true
      setPromoError(null)
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
    },
    onSuccess: async (res: any) => {
      if (res?.success && res?.cart) {
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      } else if (res && !res.success) {
        setPromoError(
          res.error || "প্রোমো কোডটি সঠিক নয় বা এর মেয়াদ শেষ হয়ে গেছে।"
        )
      } else {
        await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
      }
    },
    onError: () => {
      setPromoError(
        "প্রোমো কোড প্রয়োগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      )
    },
  })

  const shippingMutation = useMutation({
    mutationKey: CHECKOUT_SHIPPING_MUTATION_KEY,
    mutationFn: async ({
      cartId,
      shippingMethodId,
    }: {
      cartId: string
      shippingMethodId: string
    }) => {
      const res = await setShippingMethod({ cartId, shippingMethodId })
      if (res?.cart) {
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      }
      return res
    },
    onMutate: async () => {
      hasCheckoutMutated = true
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
    },
    onSuccess: async (res: any) => {
      if (res?.cart) {
        queryClient.setQueryData(CART_QUERY_KEY, res.cart)
      } else {
        await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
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

      const currentCart =
        queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ??
        cart
      const currentPromos: any[] = (currentCart as any)?.promotions || []
      if (
        currentPromos.some(
          (p) =>
            p?.code && p.code.trim().toLowerCase() === cleanCode.toLowerCase()
        )
      ) {
        const msg = "এই প্রোমো কোডটি ইতিমধ্যে প্রয়োগ করা হয়েছে।"
        setPromoError(msg)
        return { success: false, error: msg }
      }

      const existingManualCodes = currentPromos
        .filter((p) => !p?.is_automatic && p?.code)
        .map((p) => String(p.code))

      const res = await promoMutation.mutateAsync([
        ...existingManualCodes,
        cleanCode,
      ])
      if (res && !res.success) {
        return { success: false, error: res.error }
      }
      return { success: true }
    },
    [cart, promoMutation, queryClient]
  )

  const removePromoCode = useCallback(
    async (
      codeToRemove: string
    ): Promise<{ success: boolean; error?: string }> => {
      const currentCart =
        queryClient.getQueryData<HttpTypes.StoreCart | null>(CART_QUERY_KEY) ??
        cart
      const currentPromos: any[] = (currentCart as any)?.promotions || []
      const remainingManualCodes = currentPromos
        .filter(
          (p) =>
            !p?.is_automatic &&
            p?.code &&
            p.code.trim().toLowerCase() !== codeToRemove.trim().toLowerCase()
        )
        .map((p) => String(p.code))

      const res = await promoMutation.mutateAsync(remainingManualCodes)
      if (res && !res.success) {
        return { success: false, error: res.error }
      }
      return { success: true }
    },
    [cart, promoMutation, queryClient]
  )

  const selectShippingMethod = useCallback(
    async (cartId: string, shippingMethodId: string) => {
      return shippingMutation.mutateAsync({ cartId, shippingMethodId })
    },
    [shippingMutation]
  )

  const items = useMemo(() => consolidateCartItems(cart), [cart])
  const summary = useMemo(() => getCartSummary(cart, items), [cart, items])

  return {
    cart,
    items,
    summary,
    isPromoMutating,
    isShippingMutating,
    isCheckoutBusy,
    promoError,
    clearPromoError: () => setPromoError(null),
    applyPromoCode,
    removePromoCode,
    selectShippingMethod,
  }
}
